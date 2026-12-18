import { NextStepButton, PreviousStepButton } from '@/components/buttons/step-buttons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { completeOnboarding } from '@/lib/onboarding';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

// Temporary image for all slides. Replace per slide with a screenshot of the app later
// (for a local file use: require('../../assets/images/onboarding/<name>.png')).
const PLACEHOLDER_IMAGE = {
  uri: 'https://adexusa.com/wp-content/uploads/2022/11/Floor-Square-en-rWt2QxfUBxF2UvRz.jpg',
};

const SLIDES = [
  {
    id: 'welcome',
    image: PLACEHOLDER_IMAGE,
    title: 'Välkommen!',
    description:
      'Här planerar du hela din renovering på ett ställe: projekt, rum, produkter, hantverkare och budget.',
  },
  {
    id: 'rooms',
    image: PLACEHOLDER_IMAGE,
    title: 'Rum och kategorier',
    description:
      'Ett projekt består av våningar och rum. Inom varje rum delar du upp arbetet i kategorier, till exempel Golv, Väggar eller El.',
  },
  {
    id: 'items',
    image: PLACEHOLDER_IMAGE,
    title: 'Produkter och tjänster',
    description:
      'Lägg till produkter genom att klistra in en länk, så fyller appen i informationen åt dig. Samma produkt kan användas i flera rum. Tjänster är hantverkare med offert och datum.',
  },
  {
    id: 'budget',
    image: PLACEHOLDER_IMAGE,
    title: 'Håll koll på budgeten',
    description:
      'Markera vad som bara är förslag och vad du faktiskt har köpt, så ser du kostnaden per rum och för hela projektet.',
  },
  {
    id: 'start',
    image: PLACEHOLDER_IMAGE,
    title: 'Redo att börja?',
    description:
      'Skapa ditt första projekt nu, eller hoppa över och gör det senare.',
  },
];

const LAST_STEP = SLIDES.length - 1;
const TOTAL_STEPS = SLIDES.length;

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const slide = SLIDES[step];
  const isLast = step === LAST_STEP;

  function next() {
    setMessage('');
    setStep((s) => Math.min(s + 1, LAST_STEP));
  }

  function back() {
    setMessage('');
    setStep((s) => Math.max(s - 1, 0));
  }

  // Skip the tour -> jump to the last step
  function skipTour() {
    setMessage('');
    setStep(LAST_STEP);
  }

  // Finish onboarding without creating a project
  async function skipProject() {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await completeOnboarding();
      // the root layout moves the user into the app
    } catch {
      setMessage('Något gick fel. Försök igen.');
      setBusy(false);
    }
  }

  // Send the user to the create-project flow, and finish onboarding
  async function startCreateProject() {
    if (busy) return;
    setBusy(true);
    setMessage('');
    // Open the flow first: that route is reachable both during and after onboarding
    router.push('/createProject');
    try {
      await completeOnboarding();
    } catch {
      setMessage('Något gick fel. Försök igen.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          onPress={isLast ? skipProject : skipTour}
          disabled={busy}
          style={[styles.skipButton, busy && styles.skipButtonDisabled]}
        >
          <ThemedText type="smallBold">{isLast ? 'Hoppa över' : 'Hoppa över guiden'}</ThemedText>
        </Pressable>
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Image source={slide.image} style={styles.image} resizeMode="cover" />

        <ThemedText type="heading" accessibilityRole="header" style={styles.title}>
          {slide.title}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.description}>
          {slide.description}
        </ThemedText>

        {message !== '' && <ThemedText style={styles.error}>{message}</ThemedText>}
      </ScrollView>

      <View style={styles.footer}>
        {/* Progress */}
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Steg i introduktionen"
          accessibilityValue={{
            min: 0,
            max: TOTAL_STEPS,
            now: step + 1,
            text: `Steg ${step + 1} av ${TOTAL_STEPS}`,
          }}
          aria-live="polite"
          style={styles.progress}
        >
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i < step && styles.completedDot,
                i === step && styles.currentDot,
              ]}
            />
          ))}
        </View>

        <View style={[styles.stepRow, step === 0 && styles.stepRowEnd]}>
          {step > 0 && <PreviousStepButton onPress={back} disabled={busy} />}
          {isLast ? (
            <NextStepButton
              label={busy ? 'Öppnar...' : 'Skapa projekt'}
              onPress={startCreateProject}
              disabled={busy}
            />
          ) : (
            <NextStepButton onPress={next} />
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, alignSelf: 'stretch' },
  content: { flexGrow: 1, justifyContent: 'center', gap: Spacing.two, paddingVertical: Spacing.four },

  image: { width: '100%', height: 260, borderRadius: 16 },

  title: { textAlign: 'center' },
  description: { textAlign: 'center' },
  error: { color: '#c0392b', textAlign: 'center', marginTop: Spacing.two },

  footer: { gap: Spacing.three, paddingBottom: Spacing.four },
  progress: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.four },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#c4c4c4' },
  completedDot: { backgroundColor: Colors.light.blue },
  currentDot: { backgroundColor: 'transparent', borderWidth: 4, borderColor: Colors.light.blue },

  stepRow: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three },
  stepRowEnd: { justifyContent: 'flex-end' },

  header: { alignSelf: 'stretch', alignItems: 'flex-end' },
  skipButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: 16,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 3px 6px rgba(0, 0, 0, 0.14)',
  },
  skipButtonDisabled: { opacity: 0.5 },
});