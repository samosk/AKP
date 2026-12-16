import { Colors, Spacing } from '@/constants/theme';
import { useProject } from '@/lib/project-context';

import {
  fetchPlacements,
  savePlacements,
  type ItemKind,
  type Placement,
} from '@/lib/placements';

import { useRef, useState } from 'react';

import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DeleteButton } from '../buttons/delete-button';
import { EditButton } from '../buttons/edit-button';

const colors = Colors.light;

// Behåller möjligheten att importera Placement från modalen.
export type { Placement } from '@/lib/placements';

export type EditPlacementModalProps = {
  visible: boolean;
  title: string;
  placements: Placement[];
  unitPrice?: number;
  unit?: string;
  kind?: ItemKind;
  onClose: () => void;
  onSave: (
    placements: Placement[],
    deleteItem: boolean
  ) => void | Promise<void>;
};

export function EditPlacementModal(
  props: EditPlacementModalProps
) {
  return props.visible
    ? <EditPlacementContent {...props} />
    : null;
}

function EditPlacementContent({
  visible,
  title,
  placements,
  unitPrice,
  unit = 'st',
  kind = 'product',
  onClose,
  onSave,
}: EditPlacementModalProps) {
  const [draft, setDraft] = useState<Placement[]>(
    () => placements.map(placement => ({ ...placement }))
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const savingRef = useRef(false);

  const noun =
    kind === 'product' ? 'produkten' : 'tjänsten';

  // Heltal för styck och paket, decimaler för andra enheter.
  const step = unit === 'st' || unit === 'pkt' ? 1 : 0.1;

  function changeAmount(id: string, change: number) {
    if (savingRef.current) return;

    setDraft(current =>
      current.map(placement => {
        if (placement.id !== id) return placement;

        const amount =
          Math.round((placement.amount + change) * 1000) /
          1000;

        return amount > 0
          ? { ...placement, amount }
          : placement;
      })
    );
  }

  function removePlacement(id: string) {
    if (savingRef.current) return;

    setDraft(current =>
      current.filter(placement => placement.id !== id)
    );
  }

  const totalAmount = draft.reduce(
    (sum, placement) => sum + placement.amount,
    0
  );

  async function handleSave() {
    if (savingRef.current) return;

    // Om alla placeringar tagits bort krävs bekräftelse.
    if (draft.length === 0 && !confirmDelete) {
      setConfirmDelete(true);
      setError('');
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setError('');

    try {
      await onSave(draft, confirmDelete);
    } catch (e) {
      setError(
        (e as { message?: string }).message ??
        'Kunde inte spara ändringarna.'
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function cancel() {
    if (savingRef.current) return;

    if (confirmDelete) {
      setConfirmDelete(false);
      setError('');
    } else {
      onClose();
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={cancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>
            {confirmDelete
              ? `Ta bort hela ${noun}?`
              : title}
          </Text>

          {confirmDelete ? (
            <Text style={styles.warning}>
              Alla placeringar för {noun} tas bort och
              posten försvinner från projektet.
              Det går inte att ångra.
            </Text>
          ) : (
            <>
              <Text style={styles.subtitle}>
                {kind === 'product'
                  ? 'Antal per rum och kategori'
                  : 'Tjänstens rum och kategorier'}
              </Text>

              <ScrollView style={styles.roomList}>
                {draft.map(placement => (
                  <View
                    key={placement.id}
                    style={styles.room}
                  >
                    <DeleteButton
                      onDelete={() =>
                        removePlacement(placement.id)
                      }
                    />

                    <Text style={styles.roomName}>
                      {placement.roomName}
                    </Text>

                    {/* Antal gäller endast produkter. */}
                    {kind === 'product' && (
                      <>
                        <Pressable
                          disabled={saving}
                          style={styles.quantityButton}
                          onPress={() =>
                            changeAmount(
                              placement.id,
                              -step
                            )
                          }
                          accessibilityLabel="Minska antal"
                        >
                          <Text style={styles.quantitySymbol}>
                            −
                          </Text>
                        </Pressable>

                        <Text style={styles.amount}>
                          {placement.amount}
                        </Text>

                        <Pressable
                          disabled={saving}
                          style={styles.quantityButton}
                          onPress={() =>
                            changeAmount(
                              placement.id,
                              step
                            )
                          }
                          accessibilityLabel="Öka antal"
                        >
                          <Text style={styles.quantitySymbol}>
                            +
                          </Text>
                        </Pressable>
                      </>
                    )}
                  </View>
                ))}

                {draft.length === 0 && (
                  <Text style={styles.subtitle}>
                    Inga placeringar kvar
                  </Text>
                )}
              </ScrollView>

              {kind === 'product' && (
                <View style={styles.summary}>
                  <Text style={styles.subtitle}>
                    Totalt antal
                  </Text>

                  <Text>
                    {Number(totalAmount.toFixed(3))} {unit}
                  </Text>
                </View>
              )}

              {kind === 'product' &&
                unitPrice !== undefined && (
                  <View style={styles.summary}>
                    <Text style={styles.subtitle}>
                      Total kostnad
                    </Text>

                    <Text style={styles.totalPrice}>
                      {(totalAmount * unitPrice)
                        .toLocaleString('sv-SE')} kr
                    </Text>
                  </View>
                )}
            </>
          )}

          {!!error && (
            <Text
              accessibilityRole="alert"
              style={styles.error}
            >
              {error}
            </Text>
          )}

          <View style={styles.actions}>
            <Pressable
              style={styles.cancelButton}
              disabled={saving}
              onPress={cancel}
            >
              <Text style={styles.cancelText}>
                Avbryt
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.saveButton,
                confirmDelete && styles.deleteConfirm,
                saving && styles.disabled,
              ]}
              disabled={saving}
              onPress={handleSave}
            >
              <Text style={styles.saveText}>
                {saving
                  ? 'Sparar...'
                  : confirmDelete
                    ? 'Ta bort'
                    : 'Spara'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Databasansluten redigeringsknapp för detaljvyerna.

type ConnectedPlacementEditorProps = {
  itemId: string;
  kind: ItemKind;
  unit?: string;
  unitPrice?: number;
  onSaved: (result: { deleted: boolean }) => void;
};

export function ConnectedPlacementEditor({
  itemId,
  kind,
  unit,
  unitPrice,
  onSaved,
}: ConnectedPlacementEditorProps) {
  const { projectId, loading } = useProject();

  const [editor, setEditor] = useState<{
    projectId: string;
    itemId: string;
    kind: ItemKind;
    placements: Placement[];
  } | null>(null);

  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');

  // Hämtar färska placeringar när knappen trycks på.
  async function open() {
    if (!projectId || loading || opening) return;

    setOpening(true);
    setError('');

    try {
      const placements = await fetchPlacements(
        projectId,
        itemId,
        kind
      );

      setEditor({
        projectId,
        itemId,
        kind,
        placements,
      });
    } catch (e) {
      setError(
        (e as { message?: string }).message ??
        'Kunde inte hämta placeringarna.'
      );
    } finally {
      setOpening(false);
    }
  }

  if (!projectId || loading) return null;

  const active =
    editor &&
    editor.projectId === projectId &&
    editor.itemId === itemId &&
    editor.kind === kind
      ? editor
      : null;

  return (
    <View style={{ gap: Spacing.two }}>
      <EditButton
        label={opening ? 'Hämtar...' : 'Redigera'}
        onPress={open}
      />

      {!!error && (
        <Text
          accessibilityRole="alert"
          style={styles.error}
        >
          {error}
        </Text>
      )}

      {active && (
        <EditPlacementModal
          visible
          title={
            kind === 'product'
              ? 'Redigera produkt'
              : 'Redigera tjänst'
          }
          kind={kind}
          placements={active.placements}
          unit={unit}
          unitPrice={unitPrice}
          onClose={() => setEditor(null)}
          onSave={async (updated, deleteItem) => {
            const result = await savePlacements(
              active.projectId,
              active.itemId,
              active.kind,
              active.placements,
              updated,
              deleteItem
            );

            setEditor(null);
            onSaved(result);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    padding: Spacing.four,
  },

  modal: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.three,
    maxHeight: '80%',
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.titleText,
  },

  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  roomList: {
    flexGrow: 0,
  },

  room: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundElement,
    borderRadius: 8,
    padding: Spacing.two,
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },

  roomName: {
    flex: 1,
    fontSize: 14,
    color: colors.titleText,
  },

  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  quantitySymbol: {
    fontSize: 20,
    color: colors.white,
  },

  amount: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 16,
    color: colors.text,
  },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  totalPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.titleText,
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

  deleteConfirm: {
    backgroundColor: '#FF3B30',
  },

  warning: {
    color: colors.text,
    fontSize: 14,
  },

  error: {
    color: '#b42318',
  },

  disabled: {
    opacity: 0.6,
  },
});