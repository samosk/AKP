import { AppHeader } from '@/components/app-header';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ScreenProps = {
  children: React.ReactNode;
  /** Sätt på sidor med vanligt innehåll som kan bli högre än skärmen.
   *  Sätt INTE på sidor som har en FlatList, den scrollar själv. */
  scroll?: boolean;
  /** Fast bakåtknapp. En sträng anger en egen skärmläsartext. */
  back?: boolean | string;
  /** Fast rubrik bredvid bakåtknappen. */
  headerTitle?: string;
};

export function Screen({ children, scroll = false, back = false, headerTitle }: ScreenProps) {
  const contentStyle = [styles.content, back && styles.contentBelowBack];

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <AppHeader
          showBackButton={!!back}
          title={headerTitle}
          label={typeof back === 'string' ? back : undefined}
        />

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
  fill: { flex: 1 },
  // Innehållet börjar uppifrån och fyller bredden, som i Figma
  content: { gap: Spacing.three, paddingTop: Spacing.three },
  contentBelowBack: { paddingTop: Spacing.two },
  scrollContent: { flexGrow: 1, paddingBottom: Spacing.five },
});
