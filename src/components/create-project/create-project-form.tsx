import { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { NextStepButton, PreviousStepButton } from '@/components/buttons/step-buttons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

import { DetailsStep } from './details-step';
import { FloorsStep } from './floors-step';
import type { LocalProjectFloor, NewLocalProject } from './local-projects';
import { SummaryStep } from './summary-step';
import { TypeStep, type ProjectType } from './type-step';

const stepTitles = {
  details: 'Vad vill du döpa projektet till?',
  type: 'Ange typ av projekt',
  floors: 'Ange våningar',
  summary: 'Stämmer alla uppgifter?',
};

type Step = keyof typeof stepTitles;

type CreateProjectFormProps = {
  /** Saves the project (e.g. to Supabase). If it throws, the message is shown and the user can retry. */
  onSave: (project: NewLocalProject) => Promise<void>;
  onCancel: () => void;
  /** Called after onSave succeeded. */
  onConfirm: () => void;
};

function parseBudget(value: string) {
  const text = value.trim();
  const budgetFormat = /^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.]\d{1,2})?$/;
  if (!budgetFormat.test(text)) return null;

  const amount = Number(text.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(amount) ? amount : null;
}

function createFloors(totalFloors: number, basementCount: number): LocalProjectFloor[] {
  return Array.from({ length: totalFloors }, (_, index) => ({
    floor_number: index + 1,
    is_basement: index >= totalFloors - basementCount,
  }));
}

export function CreateProjectForm({ onSave, onCancel, onConfirm }: CreateProjectFormProps) {
  const [step, setStep] = useState<Step>('details');
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');
  const [selectedType, setSelectedType] = useState<ProjectType | null>(null);
  const [customType, setCustomType] = useState('');
  const [floorSelection, setFloorSelection] = useState({ total: 1, basements: 0 });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const confirmed = useRef(false);

  const isPlot = selectedType === 'Tomt';
  const steps: readonly Step[] = isPlot
    ? ['details', 'type', 'summary']
    : ['details', 'type', 'floors', 'summary'];
  const stepIndex = steps.indexOf(step);
  const isFirstStep = step === 'details';
  const isSummary = step === 'summary';
  const projectName = name.trim();
  const projectType = selectedType === 'Övrig' ? customType.trim() : selectedType;
  const amount = parseBudget(budget);
  const floors = isSummary && !isPlot ? createFloors(floorSelection.total, floorSelection.basements) : [];

  const nameError = projectName ? undefined : 'Ange ett projektnamn.';
  const budgetError = budget.trim() && amount === null ? 'Ange en giltig budget i kronor.' : undefined;
  const typeError = selectedType === 'Övrig' && !projectType ? 'Ange din projekttyp.' : undefined;
  const forwardDisabled = step === 'details' ? Boolean(nameError || budgetError) : step === 'type' && !projectType;

  function changeFloorCount(change: number) {
    setFloorSelection((current) => {
      const total = Math.max(1, current.total + change);
      return { total, basements: Math.min(current.basements, total - 1) };
    });
  }

  function setBasementCount(count: number) {
    setFloorSelection((current) => ({
      ...current,
      basements: Math.max(0, Math.min(count, current.total - 1)),
    }));
  }

  function cancel() {
    Keyboard.dismiss();
    onCancel();
  }

  function goBack() {
    Keyboard.dismiss();
    setSaveError(null);
    setStep(steps[stepIndex - 1]);
  }

  async function goForward() {
    if (forwardDisabled || saving) return;

    Keyboard.dismiss();
    if (isSummary) {
      if (!projectType || confirmed.current) return;

      confirmed.current = true;
      setSaving(true);
      setSaveError(null);
      try {
        await onSave({ name: projectName, type: projectType, budget: amount, floors });
        onConfirm();
      } catch (e) {
        confirmed.current = false; // allow another try
        setSaveError((e as { message?: string }).message ?? 'Kunde inte spara projektet. Försök igen.');
      } finally {
        setSaving(false);
      }
      return;
    }

    setStep(steps[stepIndex + 1]);
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerActions}>
            {isFirstStep && (
              <Pressable accessibilityRole="button" onPress={cancel} style={styles.cancelButton}>
                <ThemedText type="linkPrimary">Avbryt</ThemedText>
              </Pressable>
            )}
          </View>
          <ThemedText type="heading" accessibilityRole="header" style={styles.title}>
            {stepTitles[step]}
          </ThemedText>
        </View>

        {step === 'floors' ? (
          <FloorsStep
            total={floorSelection.total}
            basementCount={floorSelection.basements}
            onChangeFloorCount={changeFloorCount}
            onBasementCountChange={setBasementCount}
          />
        ) : (
          <ScrollView
            key={step}
            style={styles.form}
            contentContainerStyle={[styles.stepContent, styles[step]]}
            keyboardShouldPersistTaps="handled"
          >
            {step === 'details' && (
              <DetailsStep
                name={name}
                budget={budget}
                onNameChange={setName}
                onBudgetChange={setBudget}
                nameError={nameError}
                budgetError={budgetError}
              />
            )}
            {step === 'type' && (
              <TypeStep
                selected={selectedType}
                customType={customType}
                onSelect={setSelectedType}
                onCustomTypeChange={setCustomType}
                error={typeError}
              />
            )}
            {isSummary && (
              <SummaryStep
                name={projectName}
                type={projectType ?? ''}
                floors={floors}
                budget={amount}
                style={styles.summaryPanel}
              />
            )}
          </ScrollView>
        )}

        <View style={styles.footer}>
          {saveError && (
            <ThemedText accessibilityRole="alert" style={styles.saveError}>
              {saveError}
            </ThemedText>
          )}
          <View style={[styles.actions, isFirstStep && styles.singleAction]}>
            {!isFirstStep && <PreviousStepButton onPress={goBack} disabled={saving} />}
            <NextStepButton
              label={isSummary ? (saving ? 'Sparar...' : 'Bekräfta') : 'Nästa'}
              disabled={forwardDisabled || saving}
              onPress={goForward}
            />
          </View>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Steg i formuläret"
            accessibilityValue={{
              min: 0,
              max: steps.length,
              now: stepIndex + 1,
              text: `Steg ${stepIndex + 1} av ${steps.length}`,
            }}
            aria-live="polite"
            style={styles.progress}
          >
            {steps.map((key, index) => (
              <View
                key={key}
                style={[
                  styles.dot,
                  index < stepIndex && styles.completedDot,
                  index === stepIndex && styles.currentDot,
                ]}
              />
            ))}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', maxWidth: 402, alignSelf: 'center' },
  form: { flex: 1 },
  header: { gap: Spacing.two },
  headerActions: { minHeight: 44 },
  cancelButton: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 44, paddingHorizontal: Spacing.two },
  title: { textAlign: 'center', fontSize: 24, lineHeight: 30 },
  stepContent: { flexGrow: 1, alignItems: 'center', paddingVertical: Spacing.three },
  details: { justifyContent: 'center' },
  type: { paddingTop: 40 },
  summary: { justifyContent: 'center' },
  summaryPanel: { width: '100%', maxWidth: 344 },
  footer: { gap: Spacing.five, paddingTop: Spacing.two, paddingBottom: Spacing.three },
  saveError: { color: '#b42318', textAlign: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two, paddingHorizontal: Spacing.two },
  singleAction: { justifyContent: 'flex-end' },
  progress: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.four },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#c4c4c4' },
  completedDot: { backgroundColor: Colors.light.blue },
  currentDot: { backgroundColor: 'transparent', borderWidth: 4, borderColor: Colors.light.blue },
});