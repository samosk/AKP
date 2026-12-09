import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors, Spacing } from '@/constants/theme';

const statusOptions = {
  suggestion: { label: 'Förslag', color: Colors.light.blue },
  planned: { label: 'Planerad', color: Colors.light.orange },
  completed: { label: 'Färdigt', color: Colors.light.green },
} as const;

export type ServiceStatusValue = keyof typeof statusOptions;

const statusValues = Object.keys(statusOptions) as ServiceStatusValue[];
const iconSize = 20;
const buttonTouchPadding = 3;
const animationDuration = 180;
const menuAnimationDuration = 220;

type Props = {
  value: ServiceStatusValue;
  onChange: (value: ServiceStatusValue) => void;
};

type MenuPosition = { left: number; top: number; width: number };

export function ServiceStatus({ value, onChange }: Props) {
  const anchorRef = useRef<ComponentRef<typeof View>>(null);
  const menuContentHeight = useSharedValue(0);
  const menuHeight = useSharedValue(0);
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const { label, color } = statusOptions[value];
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: withTiming(isOpen ? '90deg' : '0deg', { duration: animationDuration }) },
    ],
  }));
  const menuProgress = useDerivedValue(() => {
    const fullHeight = menuContentHeight.get();
    return fullHeight > 0 ? menuHeight.get() / fullHeight : 0;
  });
  const buttonAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      menuProgress.get(),
      [0, 0.2, 0.75, 1],
      [1, 0.98, 1.02, 1],
      Extrapolation.CLAMP,
    );

    return { transform: [{ scale }] };
  });
  const menuAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(menuProgress.get(), [0, 0.75, 1], [0.98, 1.02, 1], Extrapolation.CLAMP);

    return { height: menuHeight.get(), transform: [{ scale }] };
  });

  function expandMenu(height: number) {
    menuHeight.set(withTiming(height, { duration: menuAnimationDuration }));
  }

  function measureMenuContent({ nativeEvent: { layout } }: LayoutChangeEvent) {
    if (layout.height !== menuContentHeight.get()) {
      menuContentHeight.set(layout.height);
      if (isOpen) {
        expandMenu(layout.height);
      }
    }
  }

  function openMenu() {
    if (menuPosition) return;

    anchorRef.current?.measureInWindow((left, top, width, height) => {
      if (width > 0 && height > 0) {
        const fullHeight = menuContentHeight.get();
        menuHeight.set(0);
        if (fullHeight > 0) {
          expandMenu(fullHeight);
        }
        setMenuPosition({ left, top: top + height - buttonTouchPadding + Spacing.two, width });
        setIsOpen(true);
      }
    });
  }

  function closeMenu() {
    if (!isOpen) return;

    setIsOpen(false);
    menuHeight.set(
      withTiming(0, { duration: menuAnimationDuration }, (finished) => {
        'worklet';
        if (finished) {
          scheduleOnRN(setMenuPosition, null);
        }
      }),
    );
  }

  function selectStatus(nextValue: ServiceStatusValue) {
    closeMenu();

    if (nextValue !== value) {
      onChange(nextValue);
    }
  }

  return (
    <>
      <View ref={anchorRef} collapsable={false} style={styles.container}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tjänstestatus, ${label}`}
          accessibilityState={{ expanded: isOpen }}
          onPress={isOpen ? closeMenu : openMenu}
          style={({ pressed }) => [styles.buttonTouchArea, pressed && styles.pressed]}
        >
          <Animated.View
            style={[
              styles.row,
              styles.button,
              { backgroundColor: color },
              buttonAnimatedStyle,
            ]}
          >
            <Text style={styles.label}>{label}</Text>
            <Animated.View style={chevronStyle}>
              <Ionicons name="chevron-forward" size={iconSize} color={Colors.light.white} />
            </Animated.View>
          </Animated.View>
        </Pressable>
      </View>

      {menuPosition && (
        <Modal
          animationType="fade"
          transparent
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={closeMenu}
        >
          <View style={styles.overlay} onAccessibilityEscape={closeMenu}>
            <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={closeMenu} />
            <Animated.View style={[styles.menu, menuPosition, menuAnimatedStyle]}>
              <View style={styles.menuContent} onLayout={measureMenuContent}>
                {statusValues.map((status) => {
                  const option = statusOptions[status];
                  const isSelected = status === value;

                  return (
                    <Pressable
                      key={status}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      disabled={!isOpen}
                      onPress={() => selectStatus(status)}
                      style={({ pressed }) => [
                        styles.row,
                        { backgroundColor: option.color },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.label}>{option.label}</Text>
                      {isSelected && (
                        <FontAwesome6
                          solid
                          name="check"
                          size={16}
                          color={Colors.light.white}
                          style={styles.checkmark}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </Animated.View>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 122,
    maxWidth: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: Spacing.one,
  },
  buttonTouchArea: {
    paddingVertical: buttonTouchPadding,
  },
  button: {
    minHeight: 38,
    borderRadius: 999,
  },
  label: {
    flexShrink: 1,
    color: Colors.light.white,
    fontSize: 15,
    fontWeight: '700',
  },
  checkmark: {
    width: iconSize,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  overlay: {
    flex: 1,
  },
  menu: {
    position: 'absolute',
    transformOrigin: '50% 0%',
    borderRadius: 19,
    overflow: 'hidden',
  },
  menuContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
