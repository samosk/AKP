import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

import {
    deleteProject,
    updateProject,
    type Project,
    type ProjectSaveResult,
    type ProjectUpdate,
} from '@/lib/projects';

import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';

import {
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';

const colors = Colors.light;

type EditProjectModalProps = {
  project: Project;
  onClose: () => void;
  onSaved: (changes: ProjectSaveResult) => void;
  onDeleted: () => void;
};

export function EditProjectModal({
  project,
  onClose,
  onSaved,
  onDeleted,
}: EditProjectModalProps) {
  const [name, setName] = useState(project.name);

  const [projectType, setProjectType] = useState(
    project.projectType ?? ''
  );

  const [budget, setBudget] = useState(
    project.budget?.toString() ?? ''
  );

  const [selectedImage, setSelectedImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  // Visar den nya bilden om användaren har valt en.
  const previewUri = selectedImage?.uri ?? project.imageUrl;

  // Våningarna visas endast som information.
  const basementCount = project.floors.filter(
    floor => floor.is_basement
  ).length;

  const aboveGround = project.floors.length - basementCount;

  const floors = [
    aboveGround > 0
      ? `${aboveGround} ${aboveGround === 1 ? 'våning' : 'våningar'}`
      : '',
    basementCount > 0
      ? `${basementCount} ${basementCount === 1 ? 'källare' : 'källarplan'}`
      : '',
  ].filter(Boolean).join(' och ') || 'Inga våningar';

  // Öppnar telefonens bildbibliotek.
  async function pickImage() {
    if (busy) return;

    try {
      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.7,
          base64: true,
        });

      if (result.canceled) return;

      const asset = result.assets[0];

      if (!asset.base64) {
        setError('Kunde inte läsa bilden.');
        return;
      }

      setSelectedImage(asset);
      setError('');
    } catch (e) {
      setError(
        (e as { message?: string }).message ??
        'Kunde inte välja bild.'
      );
    }
  }

  // Sparar projektet och eventuell ny bild.
  async function handleSave() {
    if (busy) return;

    const value = budget.trim();

    const format =
      /^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.]\d{1,2})?$/;

    const amount = value
      ? Number(value.replace(/\s/g, '').replace(',', '.'))
      : null;

    if (!name.trim()) {
      setError('Ange ett projektnamn.');
      return;
    }

    if (
      value &&
      (!format.test(value) || !Number.isFinite(amount))
    ) {
      setError('Ange en giltig budget i kronor.');
      return;
    }

    Keyboard.dismiss();
    setBusy(true);
    setError('');

    const changes: ProjectUpdate = {
      name: name.trim(),
      projectType: projectType.trim() || null,
      budget: amount,
    };

    let saved: ProjectSaveResult;

    try {
      saved = await updateProject(
        project.id,
        changes,
        selectedImage?.base64 ?? undefined
      );
    } catch (e) {
      setError(
        (e as { message?: string }).message ??
        'Kunde inte spara projektet.'
      );

      return;
    } finally {
      setBusy(false);
    }

    onSaved(saved);
  }

  async function handleDelete() {
    if (busy || !project.isOwner || !confirmDelete) return;

    setBusy(true);
    setError('');

    try {
      await deleteProject(project.id);
    } catch (e) {
      setError(
        (e as { message?: string }).message ??
        'Kunde inte ta bort projektet.'
      );

      return;
    } finally {
      setBusy(false);
    }

    onDeleted();
  }

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <KeyboardAvoidingView
        behavior={
          Platform.OS === 'ios' ? 'padding' : undefined
        }
        style={styles.overlay}
      >
        <View style={styles.modal}>
          <ThemedText type="heading" style={styles.title}>
            {confirmDelete
              ? 'Ta bort projekt?'
              : 'Redigera projekt'}
          </ThemedText>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0 }}
          >
            {confirmDelete ? (
              <ThemedText style={styles.text}>
                Vill du ta bort {project.name}? Projektet och
                tillhörande innehåll kan försvinna permanent.
              </ThemedText>
            ) : (
              <View style={styles.card}>
                <View style={styles.header}>

                  {/* Projektbild */}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      previewUri
                        ? 'Byt projektbild'
                        : 'Lägg till projektbild'
                    }
                    disabled={busy}
                    onPress={pickImage}
                    style={styles.imagePicker}
                  >
                    {previewUri ? (
                      <Image
                        source={{ uri: previewUri }}
                        style={styles.projectImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.imagePlaceholder}>
                        <ThemedText style={styles.label}>
                          Ingen projektbild
                        </ThemedText>
                      </View>
                    )}

                    <ThemedText style={styles.changeImageText}>
                      {previewUri
                        ? 'Byt bild'
                        : '+ Lägg till bild'}
                    </ThemedText>
                  </Pressable>

                  {/* Projektnamn */}
                  <ThemedText
                    type="caption"
                    style={styles.label}
                  >
                    Projektnamn
                  </ThemedText>

                  <TextInput
                    accessibilityLabel="Projektnamn"
                    value={name}
                    onChangeText={setName}
                    editable={!busy}
                    style={styles.nameInput}
                  />
                </View>

                <View style={styles.details}>

                  {/* Projekttyp */}
                  <View style={styles.row}>
                    <ThemedText style={styles.label}>
                      Projekttyp
                    </ThemedText>

                    <TextInput
                      accessibilityLabel="Projekttyp"
                      value={projectType}
                      onChangeText={setProjectType}
                      editable={!busy}
                      placeholder="Ej angiven"
                      placeholderTextColor={colors.textSecondary}
                      style={styles.input}
                    />
                  </View>

                  {/* Våningar går inte att redigera */}
                  <View style={[styles.row, styles.divider]}>
                    <ThemedText style={styles.label}>
                      Våningar
                    </ThemedText>

                    <ThemedText
                      type="subheading"
                      style={styles.value}
                    >
                      {floors}
                    </ThemedText>
                  </View>

                  {/* Budget */}
                  <View style={[styles.row, styles.divider]}>
                    <ThemedText style={styles.label}>
                      Budget (kr)
                    </ThemedText>

                    <TextInput
                      accessibilityLabel="Budget i kronor"
                      inputMode="decimal"
                      value={budget}
                      onChangeText={setBudget}
                      editable={!busy}
                      placeholder="Ingen budget"
                      placeholderTextColor={colors.textSecondary}
                      style={styles.input}
                    />
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          {!!error && (
            <ThemedText
              accessibilityRole="alert"
              style={styles.error}
            >
              {error}
            </ThemedText>
          )}

          {/* Avbryt och spara */}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              style={styles.cancelButton}
              onPress={() => {
                if (confirmDelete) {
                  setConfirmDelete(false);
                  setError('');
                } else {
                  onClose();
                }
              }}
            >
              <ThemedText style={styles.cancelText}>
                Avbryt
              </ThemedText>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={busy}
              style={[
                styles.saveButton,
                confirmDelete && styles.deleteConfirm,
                busy && styles.disabled,
              ]}
              onPress={
                confirmDelete ? handleDelete : handleSave
              }
            >
              <ThemedText style={styles.saveText}>
                {busy
                  ? 'Vänta...'
                  : confirmDelete
                    ? 'Ta bort'
                    : 'Spara'}
              </ThemedText>
            </Pressable>
          </View>

          {/* Endast ägaren ser borttagningsknappen */}
          {!confirmDelete && project.isOwner && (
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              style={styles.deleteButton}
              onPress={() => {
                Keyboard.dismiss();
                setError('');
                setConfirmDelete(true);
              }}
            >
              <ThemedText style={styles.error}>
                Ta bort projekt
              </ThemedText>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: Spacing.four,
  },

  modal: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    alignSelf: 'center',
    backgroundColor: colors.cardBackground,
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.three,
  },

  title: {
    color: colors.titleText,
  },

  text: {
    color: colors.text,
  },

  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.backgroundSelected,
    backgroundColor: colors.cardBackground,
    overflow: 'hidden',
  },

  header: {
    gap: Spacing.half,
    padding: Spacing.three,
    backgroundColor: '#f0f8fc',
    borderBottomWidth: 1,
    borderBottomColor: '#e4eff5',
  },

  imagePicker: {
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.three,
  },

  projectImage: {
    width: '100%',
    height: 130,
    borderRadius: 12,
  },

  imagePlaceholder: {
    width: '100%',
    height: 100,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.backgroundElement,
  },

  changeImageText: {
    color: colors.blue,
    fontWeight: '600',
  },

  label: {
    color: '#555b6b',
  },

  nameInput: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.titleText,
    borderBottomWidth: 1,
    borderBottomColor: colors.backgroundSelected,
    minHeight: 40,
  },

  details: {
    paddingHorizontal: Spacing.three,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },

  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.backgroundElement,
  },

  value: {
    flex: 1,
    textAlign: 'right',
    color: colors.titleText,
  },

  input: {
    flex: 1,
    minHeight: 40,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'right',
    color: colors.titleText,
    borderBottomWidth: 1,
    borderBottomColor: colors.backgroundSelected,
  },

  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },

  cancelButton: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.blue,
    alignItems: 'center',
  },

  saveButton: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: 8,
    backgroundColor: colors.blue,
    alignItems: 'center',
  },

  cancelText: {
    color: colors.blue,
    fontWeight: '600',
  },

  saveText: {
    color: colors.white,
    fontWeight: '600',
  },

  deleteButton: {
    alignItems: 'center',
    padding: Spacing.two,
  },

  deleteConfirm: {
    backgroundColor: '#FF3B30',
  },

  error: {
    color: '#b42318',
  },

  disabled: {
    opacity: 0.6,
  },
});