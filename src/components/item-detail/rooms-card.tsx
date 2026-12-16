import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Colors, Spacing } from '@/constants/theme';
import type { RoomLine } from '@/lib/items';
import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

type RoomsCardProps = {
  rooms: RoomLine[];
  unit?: string; // visas efter antalet, bara för produkter
  children?: ReactNode; // knappar under listan
};

export function RoomsCard({ rooms, unit, children }: RoomsCardProps) {
  const [open, setOpen] = useState(true);

  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((current) => !current)}
        style={styles.header}
      >
        <ThemedText type="label">Aktuella rum</ThemedText>
        <Ionicons name={open ? 'chevron-down' : 'chevron-forward'} size={22} color={Colors.light.titleText} />
      </Pressable>

      {open && (
        <>
          {rooms.length === 0 && (
            <ThemedText type="caption">Ligger inte i något rum än.</ThemedText>
          )}
          {rooms.map((line) => (
            <View key={line.id} style={styles.row}>
              <View style={styles.rowText}>
                <ThemedText type="body" themeColor="text">
                  {line.room}
                </ThemedText>
                {line.category && <ThemedText type="caption">{line.category}</ThemedText>}
              </View>
              {line.amount !== undefined && (
                <ThemedText type="caption" themeColor="text">
                  {Number(line.amount.toFixed(3))} {unit}
                </ThemedText>
              )}
            </View>
          ))}
          {children}
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: 8,
    backgroundColor: Colors.light.backgroundElement,
  },
  rowText: { flex: 1 },
});