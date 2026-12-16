import { Colors, Spacing } from '@/constants/theme';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

type CloseButtonProps = {
  /** Gå till en bestämd sida i stället för föregående, t.ex. om en popup har flera steg. */
  to?: Href;
  /** Egen hantering, t.ex. för att fråga "Vill du avbryta?" innan man stänger. */
  onPress?: () => void;
};

export function CloseButton({ to, onPress }: CloseButtonProps) {
  const router = useRouter();

  function close() {
    if (onPress) return onPress();
    if (to) return router.dismissTo(to); // backar tills sidan nås, hoppar över stegen i popupen
    if (router.canGoBack()) return router.back();
    router.replace('/'); // t.ex. om appen öppnades direkt på popupen
  }

  return (
    <Pressable
      onPress={close}
      accessibilityRole="button"
      accessibilityLabel="Stäng"
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <MaterialCommunityIcons name="close" size={28} color={Colors.light.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    marginTop: Spacing.two,
    borderRadius: 24,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
  pressed: { opacity: 0.7 },
});