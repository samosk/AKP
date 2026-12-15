import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

type FloorsStepProps = {
  total: number;
  basementCount: number;
  onChangeFloorCount: (change: number) => void;
  onBasementCountChange: (count: number) => void;
};

const floorWidth = 232;
const floorHeight = 44;
const floorSpacing = Spacing.two;
const floorPitch = floorHeight + floorSpacing;
const groundLevel = '70%';
const gripSize = 26;
const snapDuration = 180;

export function FloorsStep({ total, basementCount, onChangeFloorCount, onBasementCountChange }: FloorsStepProps) {
  const maxBasements = total - 1;
  const canRemoveFloor = total > 1;
  const reduceMotion = useReducedMotion();
  const [previewBasements, setPreviewBasements] = useState(basementCount);
  const offset = useSharedValue(basementCount * floorPitch);
  const dragStart = useSharedValue(0);
  const snappedBasements = useSharedValue(basementCount);
  const gripFloor = useSharedValue(basementCount);
  const gripOpacity = useSharedValue(1);

  useEffect(() => {
    if (snappedBasements.get() !== basementCount) {
      snappedBasements.set(basementCount);
      offset.set(withTiming(basementCount * floorPitch, { duration: snapDuration }));
    }
  }, [basementCount, offset, snappedBasements]);

  const drag = usePanGesture({
    enabled: canRemoveFloor,
    maxPointers: 1,
    activeOffsetY: [-5, 5],
    failOffsetX: [-18, 18],
    activeCursor: 'grabbing',
    onActivate: () => {
      'worklet';
      cancelAnimation(offset);
      dragStart.set(offset.get());
    },
    onUpdate: ({ translationY }) => {
      'worklet';
      offset.set(Math.max(0, Math.min(dragStart.get() + translationY, maxBasements * floorPitch)));
    },
    onDeactivate: ({ canceled }) => {
      'worklet';
      const previous = snappedBasements.get();
      const next = canceled ? previous : Math.round(offset.get() / floorPitch);
      offset.set(withTiming(next * floorPitch, { duration: snapDuration }));

      if (next !== previous) {
        snappedBasements.set(next);
        scheduleOnRN(onBasementCountChange, next);
      }
    },
  });

  const houseMotion = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.get() }],
  }));

  const gripMotion = useAnimatedStyle(() => ({
    opacity: gripOpacity.get() * (canRemoveFloor ? 1 : 0.32),
    transform: [
      { translateY: offset.get() - gripFloor.get() * floorPitch - (floorPitch + gripSize) / 2 },
    ],
  }));

  useAnimatedReaction(
    () => snappedBasements.get(),
    (count, previous) => {
      if (previous === null || count === previous) return;

      if (reduceMotion) {
        gripFloor.set(count);
        return;
      }

      gripOpacity.set(withSequence(
        withTiming(0, { duration: 80 }, (finished) => {
          if (finished) gripFloor.set(count);
        }),
        withTiming(1, { duration: 120 }),
      ));
    },
  );

  useAnimatedReaction(
    () => Math.round(offset.get() / floorPitch),
    (count, previous) => {
      if (count !== previous) scheduleOnRN(setPreviewBasements, count);
    },
  );

  return (
    <View style={styles.content}>
      <ThemedText type="caption" style={styles.centered}>
        {canRemoveFloor ? 'Dra i greppet för att flytta våningarna' : 'Lägg till en våning för att kunna välja källarplan'}
      </ThemedText>

      <GestureHandlerRootView style={styles.dragArea}>
        <GestureDetector gesture={drag} touchAction="none" userSelect="none">
          <View
            collapsable={false}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel="Antal källarplan"
            accessibilityValue={{ min: 0, max: maxBasements, now: basementCount }}
            accessibilityActions={[
              { name: 'increment', label: 'Lägg till ett källarplan' },
              { name: 'decrement', label: 'Ta bort ett källarplan' },
            ]}
            onAccessibilityAction={({ nativeEvent: { actionName } }) => {
              if (actionName === 'increment' && basementCount < maxBasements) {
                onBasementCountChange(basementCount + 1);
              } else if (actionName === 'decrement' && basementCount > 0) {
                onBasementCountChange(basementCount - 1);
              }
            }}
            style={styles.preview}
          >
            {/* Both halves show the same moving stack. Clipping keeps the color change at ground level. */}
            <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={styles.layers}>
              {(['above', 'below'] as const).map((layer) => (
                <View key={layer} style={[
                  styles.floorRegion,
                  layer === 'above' ? styles.aboveGroundRegion : styles.belowGroundRegion,
                ]}>
                  <Animated.View style={[styles.house, layer === 'above' ? styles.above : styles.below, houseMotion]}>
                    {layer === 'above' && <View style={styles.roof} />}
                    {Array.from({ length: total }, (_, index) => (
                      <View key={index} style={styles.floorSlot}>
                        <View style={[styles.floor, layer === 'below' && styles.basement]} />
                      </View>
                    ))}
                  </Animated.View>
                </View>
              ))}
              <View style={styles.gripPosition}>
                <Animated.View style={[styles.grip, gripMotion]}>
                  <View style={styles.gripLine} />
                  <View style={styles.gripLine} />
                  <View style={styles.gripLine} />
                </Animated.View>
              </View>
              <View style={styles.ground}>
                <ThemedText style={styles.groundLabel}>Marknivå</ThemedText>
                <View style={styles.groundLine} />
              </View>
            </View>
          </View>
        </GestureDetector>
      </GestureHandlerRootView>

      <View style={styles.controls}>
        <View style={styles.counter}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ta bort en våning"
            accessibilityState={{ disabled: !canRemoveFloor }}
            disabled={!canRemoveFloor}
            onPress={() => onChangeFloorCount(-1)}
            style={[styles.counterButton, !canRemoveFloor && styles.disabled]}
          >
            <Ionicons name="remove" size={26} color={Colors.light.white} aria-hidden />
          </Pressable>
          <ThemedText type="title" style={styles.floorCount}>{total}</ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Lägg till en våning"
            onPress={() => onChangeFloorCount(1)}
            style={styles.counterButton}
          >
            <Ionicons name="add" size={26} color={Colors.light.white} aria-hidden />
          </Pressable>
        </View>
        <View style={styles.floorTotals} aria-live="polite">
          <ThemedText type="smallBold">{`${total} ${total === 1 ? 'våning' : 'våningar'} totalt`}</ThemedText>
          <ThemedText type="caption">Varav {Math.min(previewBasements, maxBasements)} under mark</ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, minHeight: 0, paddingVertical: Spacing.two, gap: Spacing.two },
  centered: { textAlign: 'center' },
  dragArea: { flex: 1, minHeight: 0 },
  preview: { flex: 1 },
  layers: { flex: 1, overflow: 'hidden' },
  floorRegion: { overflow: 'hidden' },
  aboveGroundRegion: { height: groundLevel },
  belowGroundRegion: { flex: 1 },
  house: { position: 'absolute', width: '100%', alignItems: 'center' },
  above: { bottom: 0 },
  below: { bottom: '100%' },
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: floorWidth / 2,
    borderRightWidth: floorWidth / 2,
    borderBottomWidth: 28,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: Colors.light.blue,
    marginBottom: -floorSpacing / 2,
  },
  floorSlot: { height: floorPitch, width: '100%', alignItems: 'center', justifyContent: 'center' },
  floor: { width: '100%', maxWidth: floorWidth, height: floorHeight, borderRadius: 4, backgroundColor: Colors.light.blue },
  basement: { backgroundColor: '#a4def7' },
  gripPosition: {
    position: 'absolute',
    top: groundLevel,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  grip: {
    width: gripSize,
    height: gripSize,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  gripLine: { width: 16, height: 2, borderRadius: 1, backgroundColor: '#147ca8' },
  ground: {
    position: 'absolute',
    top: groundLevel,
    left: 0,
    right: 0,
    height: 18,
    transform: [{ translateY: -9 }],
    flexDirection: 'row',
    alignItems: 'center',
  },
  groundLabel: {
    paddingHorizontal: Spacing.two,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: Colors.light.titleText,
    color: Colors.light.white,
    fontSize: 11,
    lineHeight: 17,
  },
  groundLine: { flex: 1, borderTopWidth: 2, borderStyle: 'dashed', borderColor: Colors.light.titleText },
  controls: { alignItems: 'center', gap: Spacing.two },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.two,
    borderRadius: 34,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 3px 6px rgba(0, 0, 0, 0.14)',
  },
  counterButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#737373',
  },
  disabled: { opacity: 0.4 },
  floorCount: { minWidth: 38, fontVariant: ['tabular-nums'], textAlign: 'center' },
  floorTotals: { alignItems: 'center' },
});
