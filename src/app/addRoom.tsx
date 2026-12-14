import { CloseButton } from '@/components/buttons/close-button';
import { DynamicButton } from '@/components/buttons/dynamic-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { FormField } from '@/components/ui/form-field';
import { SelectField } from '@/components/ui/select-field';
import { ROOM_TYPES } from '@/constants/room-types';
import { Colors, Spacing } from '@/constants/theme';
import { createFloor, createRoom, getFloors, parseOptionalNumber, type Floor } from '@/lib/rooms';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

const NEW_FLOOR = 'new'; // projektet har inga våningar än, "Våning 1" skapas när rummet sparas

const floorLabel = (floor: Floor) => (floor.is_basement ? 'Källare' : `Våning ${floor.floor_number}`);

export default function AddRoomScreen() {
  const router = useRouter();
  // Skicka med projektet när sidan öppnas: router.push({ pathname: '/addRoom', params: { projectId } })
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();

  const [roomType, setRoomType] = useState<string>(ROOM_TYPES[0].value);
  const [name, setName] = useState<string>(ROOM_TYPES[0].label);
  const [nameEdited, setNameEdited] = useState(false);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [floorId, setFloorId] = useState<string>(NEW_FLOOR);
  const [area, setArea] = useState('');
  const [height, setHeight] = useState('');
  const [budget, setBudget] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    getFloors(projectId)
      .then((result) => {
        setFloors(result);
        if (result.length > 0) setFloorId(result[0].id);
      })
      .catch((error) => Alert.alert('Kunde inte hämta våningar', error.message));
  }, [projectId]);

  function changeRoomType(value: string) {
    setRoomType(value);
    // Namnet följer rumstypen tills användaren har skrivit något eget
    if (!nameEdited) setName(ROOM_TYPES.find((type) => type.value === value)?.label ?? '');
  }

  async function submit() {
    if (!projectId) return;

    const sizeM2 = parseOptionalNumber(area);
    const heightCm = parseOptionalNumber(height);
    const roomBudget = parseOptionalNumber(budget);

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Ange ett namn';
    if (sizeM2 === undefined) nextErrors.area = 'Ange ett tal';
    if (heightCm === undefined) nextErrors.height = 'Ange ett tal';
    if (roomBudget === undefined) nextErrors.budget = 'Ange ett tal';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const targetFloorId = floorId === NEW_FLOOR ? (await createFloor(projectId, 1)).id : floorId;

      await createRoom({
        floorId: targetFloorId,
        roomType,
        roomName: name.trim(),
        wetRoom: ROOM_TYPES.find((type) => type.value === roomType)?.wet ?? false,
        sizeM2: sizeM2 ?? null,
        heightCm: heightCm ?? null,
        budget: roomBudget ?? null,
      });

      router.back(); // tillbaka till sidan man kom från, som laddar om sitt innehåll
    } catch (error) {
      Alert.alert('Kunde inte skapa rummet', error instanceof Error ? error.message : 'Något gick fel');
    } finally {
      setSaving(false);
    }
  }

  const floorOptions =
    floors.length > 0
      ? floors.map((floor) => ({ value: floor.id, label: floorLabel(floor) }))
      : [{ value: NEW_FLOOR, label: 'Våning 1' }];

  return (
    <Screen scroll>
      <CloseButton />

      <ThemedText type="title" style={styles.title}>
        Lägg till rum
      </ThemedText>

      {!projectId && (
        <ThemedText type="caption" style={styles.warning}>
          Inget projekt är valt, så rummet kan inte sparas.
        </ThemedText>
      )}

      <ThemedText type="caption">Grundläggande information</ThemedText>
      <SelectField
        label="Typ av rum"
        value={roomType}
        options={ROOM_TYPES}
        onChange={changeRoomType}
      />
      <FormField
        label="Namn på rummet"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setNameEdited(true);
        }}
        error={errors.name}
      />
      <SelectField label="Våning" value={floorId} options={floorOptions} onChange={setFloorId} />

      <View style={styles.divider} />

      <ThemedText type="caption">Valfri information</ThemedText>
      <View style={styles.row}>
        <FormField
          label="Golvyta (m2)"
          placeholder="Ange golvyta"
          value={area}
          onChangeText={setArea}
          keyboardType="decimal-pad"
          error={errors.area}
          containerStyle={styles.half}
        />
        <FormField
          label="Takhöjd (cm)"
          placeholder="Ange takhöjd"
          value={height}
          onChangeText={setHeight}
          keyboardType="decimal-pad"
          error={errors.height}
          containerStyle={styles.half}
        />
      </View>
      <FormField
        label="Rumsbudget (kr)"
        placeholder="Ange budget"
        value={budget}
        onChangeText={setBudget}
        keyboardType="decimal-pad"
        error={errors.budget}
      />

      <DynamicButton label={saving ? 'Sparar...' : 'Skapa rum'} onPress={submit} disabled={saving || !projectId} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center', marginTop: Spacing.four },
  warning: { color: Colors.light.orange, textAlign: 'center' },
  divider: { height: 1, backgroundColor: Colors.light.backgroundSelected },
  row: { flexDirection: 'row', gap: Spacing.three },
  half: { flex: 1 },
});