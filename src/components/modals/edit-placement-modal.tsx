import { Colors, Spacing } from '@/constants/theme';
import { useEffect, useState } from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { DeleteButton } from '../buttons/delete-button';

const colors = Colors.light;

export type Placement = {
  id: string;
  roomName: string;
  amount: number;
};

export type EditPlacementModalProps = {
  visible: boolean;
  title: string;
  placements: Placement[];
  unitPrice?: number;
  unit?: string;
  onClose: () => void;
  onSave: (placements: Placement[]) => void;
};

export function EditPlacementModal({
  visible,
  title,
  placements,
  unitPrice,
  unit = 'st',
  onClose,
  onSave,
}: EditPlacementModalProps) {
  const [draft, setDraft] = useState<Placement[]>([]);

  useEffect(() => {
    if (visible) {
      setDraft(placements.map(placement => ({ ...placement })));
    }
  }, [visible, placements]);

  function changeAmount(id: string, change: number) {
    setDraft(current =>
      current.map(placement =>
        placement.id === id
          ? {
              ...placement,
              amount: Math.max(1, placement.amount + change),
            }
          : placement
      )
    );
  }

  function removePlacement(id: string) {
    setDraft(current =>
      current.filter(placement => placement.id !== id)
    );
  }

  const totalAmount = draft.reduce(
    (sum, placement) => sum + placement.amount,
    0
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>Antal per rum</Text>

          <ScrollView style={styles.roomList}>
            {draft.map(placement => (
              <View key={placement.id} style={styles.room}>

                <DeleteButton
                  onDelete={() => removePlacement(placement.id)}
                />

                <Text style={styles.roomName}>
                  {placement.roomName}
                </Text>

                <Pressable
                  style={styles.quantityButton}
                  onPress={() => changeAmount(placement.id, -1)}
                  accessibilityLabel="Minska antal"
                >
                  <Text style={styles.quantitySymbol}>−</Text>
                </Pressable>

                <Text style={styles.amount}>
                  {placement.amount}
                </Text>

                <Pressable
                  style={styles.quantityButton}
                  onPress={() => changeAmount(placement.id, 1)}
                  accessibilityLabel="Öka antal"
                >
                  <Text style={styles.quantitySymbol}>+</Text>
                </Pressable>

              </View>
            ))}

            {draft.length === 0 && (
              <Text style={styles.subtitle}>
                Inga rum kvar
              </Text>
            )}
          </ScrollView>

          <View style={styles.summary}>
            <Text style={styles.subtitle}>Totalt antal</Text>
            <Text>{totalAmount} {unit}</Text>
          </View>

          {unitPrice !== undefined && (
            <View style={styles.summary}>
              <Text style={styles.subtitle}>Total kostnad</Text>
              <Text style={styles.totalPrice}>
                {(totalAmount * unitPrice).toLocaleString('sv-SE')} kr
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <Pressable
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelText}>Avbryt</Text>
            </Pressable>

            <Pressable
              style={styles.saveButton}
              onPress={() => onSave(draft)}
            >
              <Text style={styles.saveText}>Spara</Text>
            </Pressable>
          </View>

        </View>
      </View>
    </Modal>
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
});