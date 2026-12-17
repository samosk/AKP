import { Colors, Spacing } from '@/constants/theme';
import { useProject } from '@/lib/project-context';

import {
  fetchPlacementFloors,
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

import { CloseButton } from '../buttons/close-button';
import { DynamicButton } from '../buttons/dynamic-button';
import { FloorDropdown } from '../dropdowns/floor-dropdown';
import { SelectCategoryModal } from './select-category-modal';
import { DeleteButton } from '../buttons/delete-button';

const colors = Colors.light;

// Behåller möjligheten att importera Placement från modalen.
export type { Placement } from '@/lib/placements';

export type EditPlacementModalProps = {
  floors?: Awaited<ReturnType<typeof fetchPlacementFloors>>;
  visible: boolean;
  title: string;
  placements: Placement[];
  unitPrice?: number;
  unit?: string;
  kind?: ItemKind;
  onClose: () => void;
  onSave: (
    placements: Placement[],
    deleteItem: boolean,
    additions?: Parameters<typeof savePlacements>[6]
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
  floors,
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

  const rooms = floors?.flatMap(floor => floor.rooms) ?? [];
  const selectedRoomIds = new Set(draft.flatMap(row => row.roomId ? [row.roomId] : []));
  const originalIds = new Set(placements.map(row => row.id));
  const ungrouped = draft.filter(row => !rooms.some(room => room.id === row.roomId));

  function toggleRoom(roomId: string) {
    if (savingRef.current) return;
    setError('');
    setDraft(current => {
      if (current.some(row => row.roomId === roomId)) {
        return current.filter(row => row.roomId !== roomId);
      }
      const previous = placements.filter(row => row.roomId === roomId);
      if (previous.length) return [...current, ...previous];
      const room = rooms.find(item => item.id === roomId);
      if (!room) return current;
      return [...current, {
        id: 'new:' + roomId,
        roomId,
        roomName: room.room_name,
        categoryName: null,
        amount: 1,
      }];
    });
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

    const additions = [];
    for (const row of draft) {
      if (originalIds.has(row.id)) continue;
      if (!row.roomId || !row.categoryName?.trim()) {
        setError('Välj kategori för ' + row.roomName + '.');
        return;
      }
      additions.push({ roomId: row.roomId, categoryName: row.categoryName, amount: row.amount });
    }

    savingRef.current = true;
    setSaving(true);
    setError('');

    try {
      await onSave(draft.filter(row => originalIds.has(row.id)), confirmDelete, additions);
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

  function placementRow(room: typeof rooms[number], row?: Placement) {
    return (
      <View key={row?.id ?? room.id} style={styles.placement}>
        <View style={styles.roomHeader}>
          <Pressable
            style={styles.roomChoice}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: !!row }}
            onPress={() => toggleRoom(room.id)}
          >
            <View style={[styles.indicator, !!row && styles.selected]} />
            <Text style={styles.roomName}>{room.room_name}</Text>
          </Pressable>
          {row && (
            <View style={styles.controls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={'Minska antal i ' + room.room_name}
                disabled={saving || row.amount <= step}
                style={[styles.quantityButton, row.amount <= step && styles.disabled]}
                onPress={() => changeAmount(row.id, -step)}
              >
                <Text style={styles.quantitySymbol}>−</Text>
              </Pressable>
              <Text style={styles.amount}>{row.amount.toLocaleString('sv-SE')} {unit}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={'Öka antal i ' + room.room_name}
                disabled={saving}
                style={styles.quantityButton}
                onPress={() => changeAmount(row.id, step)}
              >
                <Text style={styles.quantitySymbol}>+</Text>
              </Pressable>
            </View>
          )}
        </View>
        {row && (
          <SelectCategoryModal
            roomType={room.room_type ?? undefined}
            existingCategories={room.categories.map(category => category.category_name)}
            selectedCategory={row.categoryName ?? ''}
            onSelect={categoryName => {
              setError('');
              setDraft(current => current.map(item =>
                item.id === row.id ? { ...item, categoryName } : item
              ));
            }}
          />
        )}
      </View>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cancel}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <CloseButton onPress={cancel} />
            <Text style={styles.title}>
              {confirmDelete ? 'Ta bort hela ' + noun + '?' : title}
            </Text>
          </View>

          {confirmDelete ? (
            <Text style={styles.warning}>
              Alla placeringar för {noun} tas bort och
              posten försvinner från projektet.
              Det går inte att ångra.
            </Text>
          ) : (
            <>
              <ScrollView
                style={styles.roomList}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                pointerEvents={saving ? 'none' : 'auto'}
              >
                <Text style={styles.heading}>
                  {floors ? 'Rumöversikt' : 'Rum och kategorier'}
                </Text>
                {floors?.map((floor, index) => (
                  <FloorDropdown
                    key={floor.id}
                    floor={floor}
                    selection={{
                      selectedRoomIds,
                      onToggleRoom: toggleRoom,
                      initiallyExpanded: index === 0,
                      renderRoom: ({ id }, checked) => {
                        const room = floor.rooms.find(item => item.id === id);
                        if (!room) return null;
                        if (!checked) return placementRow(room);
                        return draft.filter(row => row.roomId === id)
                          .map(row => placementRow(room, row));
                      },
                    }}
                  />
                ))}
                {ungrouped.map(row => (
                  <View key={row.id} style={styles.roomHeader}>
                    <Text style={styles.roomName}>{row.roomName}</Text>
                    {kind === 'service' ? (
                      <DeleteButton onDelete={() => removePlacement(row.id)} />
                    ) : (
                      <Text style={styles.subtitle}>{row.amount} {unit}</Text>
                    )}
                  </View>
                ))}
                {!draft.length && (
                  <Text style={styles.subtitle}>
                    Inga placeringar kvar. Om du sparar får du bekräfta att hela {noun} ska tas bort.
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

          <DynamicButton
            label={saving ? 'Sparar...' : confirmDelete ? 'Ta bort hela ' + noun : 'Spara'}
            disabled={saving}
            onPress={handleSave}
          />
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
    floors: EditPlacementModalProps['floors'];
  } | null>(null);

  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');

  // Hämtar färska placeringar när knappen trycks på.
  async function open() {
    if (!projectId || loading || opening) return;

    setOpening(true);
    setError('');

    try {
      const [placements, floors] = await Promise.all([
        fetchPlacements(projectId, itemId, kind),
        kind === 'product' ? fetchPlacementFloors(projectId) : undefined,
      ]);

      setEditor({
        projectId,
        itemId,
        kind,
        placements,
        floors,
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
      <DynamicButton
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
          floors={active.floors}
          unit={unit}
          unitPrice={unitPrice}
          onClose={() => setEditor(null)}
          onSave={async (updated, deleteItem, additions) => {
            const result = await savePlacements(
              active.projectId,
              active.itemId,
              active.kind,
              active.placements,
              updated,
              deleteItem,
              additions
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

  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  title: { flex: 1, fontSize: 22, fontWeight: '700', color: colors.titleText },
  heading: { fontSize: 20, fontWeight: '700', color: colors.titleText },
  subtitle: { fontSize: 14, color: colors.textSecondary },
  roomList: { flexShrink: 1 },
  listContent: { gap: Spacing.three, padding: Spacing.two },
  roomHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, minHeight: 48 },
  roomChoice: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  roomName: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.titleText },
  indicator: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 1, borderColor: colors.textSecondary,
  },
  selected: { backgroundColor: colors.blue, borderColor: colors.blue },
  placement: { gap: Spacing.one, paddingVertical: Spacing.one },
  controls: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  quantityButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.backgroundElement,
    alignItems: 'center', justifyContent: 'center',
  },
  quantitySymbol: { fontSize: 22, color: colors.titleText },
  amount: { minWidth: 42, flexShrink: 1, textAlign: 'center', fontSize: 16, color: colors.text },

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
