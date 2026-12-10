import { BackButton } from '@/components/buttons/back-button';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ScreenProps = {
  children: React.ReactNode;
  /** Sätt på sidor med vanligt innehåll som kan bli högre än skärmen.
   *  Sätt INTE på sidor som har en FlatList, den scrollar själv. */
  scroll?: boolean;
  /** Visar en tillbaka-knapp överst. `true` ger "Tillbaka", en sträng ger egen text, t.ex. "Mina projekt". */
  back?: boolean | string;
};

export function Screen({ children, scroll = false, back = false }: ScreenProps) {
  const contentStyle = [styles.content, back && styles.contentBelowBack];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Knappen ligger i flödet ovanför innehållet, så den kan aldrig täcka något */}
        {back && (
          <View style={styles.header}>
            <BackButton label={typeof back === 'string' ? back : undefined} />
          </View>
        )}

        {scroll ? (
          <ScrollView
            style={styles.fill}
            contentContainerStyle={[contentStyle, styles.scrollContent]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, contentStyle]}>{children}</View>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center' },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
  },
  header: { paddingTop: Spacing.three },
  fill: { flex: 1 },
  // Innehållet börjar uppifrån och fyller bredden, som i Figma
  content: { gap: Spacing.three, paddingTop: Spacing.three },
  contentBelowBack: { paddingTop: Spacing.two },
  scrollContent: { flexGrow: 1, paddingBottom: Spacing.five },
});