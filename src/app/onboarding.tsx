import { DynamicButton } from '@/components/buttons/dynamic-button';
import { Screen } from '@/components/screen';
import { Colors, Spacing } from '@/constants/theme';
import { completeOnboarding } from '@/lib/onboarding';
import { useProject } from '@/lib/project-context';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

const SLIDES = [
  {
    id: 'welcome',
    title: 'Välkommen!',
    description:
      'Här planerar du hela din renovering på ett ställe: projekt, rum, produkter, hantverkare och budget.',
  },
  {
    id: 'rooms',
    title: 'Rum och kategorier',
    description:
      'Ett projekt består av våningar och rum. Inom varje rum delar du upp arbetet i kategorier, till exempel Golv, Väggar eller El.',
  },
  {
    id: 'items',
    title: 'Produkter och tjänster',
    description:
      'Lägg till produkter genom att klistra in en länk, så fyller appen i informationen åt dig. Samma produkt kan användas i flera rum. Tjänster är hantverkare med offert och datum.',
  },
  {
    id: 'budget',
    title: 'Håll koll på budgeten',
    description:
      'Markera vad som bara är förslag och vad du faktiskt har köpt, så ser du kostnaden per rum och för hela projektet.',
  },
];

const PROJECT_STEP = SLIDES.length; // the step after the last slide
const MAX_FLOORS = 10;

export default function OnboardingScreen() {
  const { setProjectId } = useProject();
  const [step, setStep] = useState(0);

  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');
  const [floors, setFloors] = useState(1);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const slide = SLIDES[step];

  function next() {
    setMessage('');
    setStep((s) => Math.min(s + 1, PROJECT_STEP));
  }

  function back() {
    setMessage('');
    setStep((s) => Math.max(s - 1, 0));
  }

  // Skip the tour -> go straight to the project step
  function skipTour() {
    setMessage('');
    setStep(PROJECT_STEP);
  }

  // Finish without creating a project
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

  // Create the first project, then finish onboarding
  async function createProject() {
    if (busy) return;

    const projectName = name.trim();
    const budgetNum =
      budget.trim() === '' ? null : Number(budget.replace(/\s/g, '').replace(',', '.'));

    if (!projectName) {
      setMessage('Ange ett namn på projektet.');
      return;
    }
    if (budgetNum !== null && (Number.isNaN(budgetNum) || budgetNum < 0)) {
      setMessage('Budgeten måste vara ett tal.');
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Din session har gått ut. Logga in igen.');

      const { data: project, error } = await supabase
        .from('projects')
        .insert({ owner_id: user.id, name: projectName, budget: budgetNum })
        .select('id')
        .single();
      if (error) throw error;

      const floorRows = Array.from({ length: floors }, (_, i) => ({
        project_id: project.id,
        floor_number: i + 1,
      }));
      const { error: floorError } = await supabase.from('floors').insert(floorRows);
      if (floorError) {
        // don't leave a project without floors behind
        await supabase.from('projects').delete().eq('id', project.id);
        throw floorError;
      }

      // Make the new project the active one
      setProjectId(project.id);

      // Only mark onboarding as done once the project exists
      await completeOnboarding();
    } catch (e) {
      setMessage((e as { message?: string }).message ?? 'Något gick fel. Försök igen.');
      setBusy(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Dots */}
          <View style={styles.dots}>
            {Array.from({ length: PROJECT_STEP + 1 }, (_, i) => (
              <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
            ))}
          </View>

          {step < PROJECT_STEP ? (
            <>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.description}>{slide.description}</Text>
            </>
          ) : (
            <>
              <Text style={styles.title}>Skapa ditt första projekt</Text>
              <Text style={styles.description}>
                Du kan också hoppa över detta och skapa ett projekt senare.
              </Text>

              <Text style={styles.label}>Namn</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="t.ex. Hemma"
                placeholderTextColor={Colors.light.textSecondary}
              />

              <Text style={styles.label}>Budget (kr, valfritt)</Text>
              <TextInput
                style={styles.input}
                value={budget}
                onChangeText={setBudget}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={Colors.light.textSecondary}
              />

              <Text style={styles.label}>Antal våningar</Text>
              <View style={styles.stepper}>
                <Pressable
                  style={styles.stepperButton}
                  onPress={() => setFloors((f) => Math.max(1, f - 1))}
                >
                  <Text style={styles.stepperText}>−</Text>
                </Pressable>
                <Text style={styles.stepperValue}>{floors}</Text>
                <Pressable
                  style={styles.stepperButton}
                  onPress={() => setFloors((f) => Math.min(MAX_FLOORS, f + 1))}
                >
                  <Text style={styles.stepperText}>+</Text>
                </Pressable>
              </View>
            </>
          )}

          {message !== '' && <Text style={styles.error}>{message}</Text>}
        </ScrollView>

        {/* Buttons */}
        <View style={styles.footer}>
          {step < PROJECT_STEP ? (
            <>
              <DynamicButton label="Nästa" onPress={next} />
              <View style={styles.linkRow}>
                {step > 0 && (
                  <Pressable onPress={back}>
                    <Text style={styles.link}>Tillbaka</Text>
                  </Pressable>
                )}
                <Pressable onPress={skipTour}>
                  <Text style={styles.link}>Hoppa över guiden</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <DynamicButton
                label={busy ? 'Skapar...' : 'Skapa projekt'}
                onPress={createProject}
                disabled={busy}
              />
              <View style={styles.linkRow}>
                <Pressable onPress={back} disabled={busy}>
                  <Text style={styles.link}>Tillbaka</Text>
                </Pressable>
                <Pressable onPress={skipProject} disabled={busy}>
                  <Text style={styles.link}>Hoppa över</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, alignSelf: 'stretch' },
  content: { flexGrow: 1, justifyContent: 'center', gap: Spacing.two, paddingVertical: Spacing.four },

  dots: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.two, marginBottom: Spacing.four },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ddd' },
  dotActive: { backgroundColor: Colors.light.text },

  title: { fontSize: 30, fontWeight: '700', textAlign: 'center', color: Colors.light.text },
  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: Colors.light.textSecondary,
    marginBottom: Spacing.three,
  },

  label: { marginTop: Spacing.two, color: Colors.light.textSecondary },
  input: {
    padding: Spacing.two,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    color: Colors.light.text,
  },

  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: { fontSize: 22, color: Colors.light.text },
  stepperValue: { fontSize: 20, fontWeight: '600', minWidth: 28, textAlign: 'center', color: Colors.light.text },

  error: { color: '#c0392b', textAlign: 'center', marginTop: Spacing.two },

  footer: { gap: Spacing.three, paddingBottom: Spacing.four },
  linkRow: { flexDirection: 'row', justifyContent: 'space-around' },
  link: { color: Colors.light.textSecondary, fontSize: 16, padding: Spacing.two },
});