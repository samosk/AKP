import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Spacing } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type StepButtonProps = {
  onPress: () => void;
  label?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

function StepButton({ direction, label, disabled = false, onPress, style }: StepButtonProps & {
  direction: 'back' | 'forward';
  label: string;
}) {
  const isForward = direction === 'forward';
  const color = disabled ? '#6d6d73' : Colors.light.titleText;
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  function compress() {
    scale.set(withTiming(0.96, { duration: 70, easing: Easing.out(Easing.cubic) }));
  }

  function bounceBack() {
    scale.set(withSequence(
      withTiming(1.015, { duration: 115, easing: Easing.out(Easing.cubic) }),
      withSpring(1, { damping: 15, stiffness: 330, mass: 0.6 }),
    ));
  }

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={disabled || reduceMotion ? undefined : compress}
      onPressOut={reduceMotion ? undefined : bounceBack}
      style={[
        styles.button,
        isForward && styles.forward,
        disabled && styles.disabled,
        style,
        pressStyle,
      ]}
    >
      <Ionicons name={isForward ? 'chevron-forward' : 'chevron-back'} size={21} color={color} aria-hidden />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </AnimatedPressable>
  );
}

export function PreviousStepButton({ label = 'Tillbaka', ...props }: StepButtonProps) {
  return <StepButton {...props} direction="back" label={label} />;
}

export function NextStepButton({ label = 'Nästa', ...props }: StepButtonProps) {
  return <StepButton {...props} direction="forward" label={label} />;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    minWidth: 120,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 16,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 3px 6px rgba(0, 0, 0, 0.14)',
  },
  forward: { flexDirection: 'row-reverse' },
  disabled: { backgroundColor: '#e5e5e8', boxShadow: 'none' },
  label: { flexShrink: 1, fontSize: 18, fontWeight: '600', textAlign: 'center' },
});
