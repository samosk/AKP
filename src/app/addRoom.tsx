import { CloseButton } from '@/components/buttons/close-button';
import { DynamicButton } from '@/components/buttons/dynamic-button';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { FormField } from '@/components/ui/form-field';
import { SelectField } from '@/components/ui/select-field';
import { ROOM_TYPES } from '@/constants/room-types';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { useProject } from '@/lib/project-context';
import { createFloor, createRoom, getFloors, parseOptionalNumber, type Floor } from '@/lib/rooms';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, Dimensions, Keyboard, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const NEW_FLOOR = 'new'; // projektet har inga våningar än, "Våning 1" skapas när rummet sparas

const floorLabel = (floor: Floor) => (floor.is_basement ? 'Källare' : `Våning ${floor.floor_number}`);

export default function AddRoomScreen() {
  const router = useRouter();
  const { projectId } = useProject();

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
  const sheet = useRef<ComponentRef<typeof View>>(null);
  const sheetBottom = useRef<number | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const [keyboardInset, setKeyboardInset] = useState(0);

  function measureSheet() {
    if (Platform.OS !== 'ios') return;
    sheet.current?.measureInWindow((_, y, __, height) => {
      sheetBottom.current = Math.min(y + height, Dimensions.get('window').height);
    });
  }

  useEffect(() => {
    // Android already resizes the window. On iOS only inset the covered part of the sheet.
    if (Platform.OS !== 'ios') return;
    const show = Keyboard.addListener('keyboardWillShow', (event) => {
      const bottom = sheetBottom.current ?? Dimensions.get('window').height;
      Keyboard.scheduleLayoutAnimation(event);
      setKeyboardInset(Math.max(0, bottom - event.endCoordinates.screenY));
    });
    const hide = Keyboard.addListener('keyboardWillHide', (event) => {
      Keyboard.scheduleLayoutAnimation(event);
      setKeyboardInset(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  function revealFocusedField(animated = true, layoutHeight?: number) {
    if (Platform.OS === 'web') return;
    const input = TextInput.State.currentlyFocusedInput();
    const viewport = scroll.current;
    if (!input || !viewport) return;

    viewport.measureInWindow((_, top, __, height) => {
      input.measureInWindow((_, y, __, inputHeight) => {
        if (input !== TextInput.State.currentlyFocusedInput()) return;
        const bottomOverlap = y + inputHeight + Spacing.three - (top + (layoutHeight ?? height));
        const topOffset = y - top - Spacing.three;
        const delta = bottomOverlap > 0 ? bottomOverlap : Math.min(0, topOffset);
        if (delta) viewport.scrollTo({ y: Math.max(0, scrollY.current + delta), animated });
      });
    });
  }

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
    <ThemedView style={styles.container}>
      <SafeAreaView
        ref={sheet}
        onLayout={measureSheet}
        edges={keyboardInset > 0 ? ['top', 'left', 'right'] : undefined}
        style={[styles.content, { paddingBottom: keyboardInset }]}
      >
        <View style={styles.closeButtonContainer}>
          <CloseButton />
        </View>
        <ScrollView
          ref={scroll}
          onLayout={({ nativeEvent }) => revealFocusedField(Platform.OS !== 'ios', nativeEvent.layout.height)}
          onScroll={(event) => { scrollY.current = event.nativeEvent.contentOffset.y; }}
          scrollEventThrottle={16}
          keyboardDismissMode="on-drag"
          style={styles.scroll}
          contentContainerStyle={styles.form}
          keyboardShouldPersistTaps="handled"
        >
          <ThemedText type="title" accessibilityRole="header" style={styles.title}>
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
            onFocus={() => revealFocusedField()}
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
              onFocus={() => revealFocusedField()}
              placeholder="Ange golvyta"
              value={area}
              onChangeText={setArea}
              keyboardType="decimal-pad"
              error={errors.area}
              containerStyle={styles.half}
            />
            <FormField
              label="Takhöjd (cm)"
              onFocus={() => revealFocusedField()}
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
            onFocus={() => revealFocusedField()}
            placeholder="Ange budget"
            value={budget}
            onChangeText={setBudget}
            keyboardType="decimal-pad"
            error={errors.budget}
          />
        </ScrollView>
        <View style={styles.actions}>
          <DynamicButton
            label={saving ? 'Sparar...' : 'Skapa rum'}
            onPress={submit}
            disabled={saving || !projectId}
          />
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center' },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
  },
  closeButtonContainer: { paddingTop: Spacing.two },
  scroll: { flex: 1 },
  form: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.one,
    paddingBottom: Spacing.four,
  },
  title: { textAlign: 'center', marginVertical: Spacing.five },
  actions: { paddingHorizontal: Spacing.one, paddingVertical: Spacing.three },
  warning: { color: Colors.light.orange, textAlign: 'center' },
  divider: { height: 1, backgroundColor: Colors.light.backgroundSelected },
  row: { flexDirection: 'row', gap: Spacing.three },
  half: { flex: 1 },
});
