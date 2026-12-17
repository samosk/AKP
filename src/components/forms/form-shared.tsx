import { Colors, Spacing } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export type Option = { id: string; label: string };

// A row of tappable options. The selected one is filled.
export function Options({
  options,
  value,
  onChange,
}: {
  options: Option[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  return (
    <View style={formStyles.options}>
      {options.map((o) => (
        <TouchableOpacity
          key={o.id}
          onPress={() => onChange(o.id)}
          style={[formStyles.option, o.id === value && formStyles.optionActive]}
        >
          <Text style={o.id === value ? formStyles.optionTextActive : formStyles.optionText}>
            {o.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

type ProjectRow = {
  id: string;
  floors: { floor_number: number; rooms: { id: string; room_name: string }[] }[];
};

/**
 * Shared "where does it go" logic for both forms:
 * latest project -> room -> category (existing or new).
 */
export function usePlacement() {
  const [projectId, setProjectId] = useState<string | null>(null);
  const [rooms, setRooms] = useState<Option[]>([]);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Option[]>([]);
  const [categoryId, setCategoryId] = useState<string | null>(null); // id, or 'new'
  const [newCategory, setNewCategory] = useState('');

  useFocusEffect(
    useCallback(() => {
      supabase
        .from('projects')
        .select('id, floors(floor_number, rooms(id, room_name))')
        .order('updated_at', { ascending: false })
        .limit(1)
        .then(({ data }) => {
          const project = ((data ?? []) as unknown as ProjectRow[])[0];
          if (!project) return;
          setProjectId(project.id);
          setRooms(
            [...project.floors]
              .sort((a, b) => a.floor_number - b.floor_number)
              .flatMap((f) =>
                f.rooms.map((r) => ({ id: r.id, label: `${r.room_name} (vån ${f.floor_number})` })),
              ),
          );
        });
    }, []),
  );

  const loadCategories = useCallback(async (forRoom: string | null) => {
    if (!forRoom) {
      setCategories([]);
      return [];
    }
    const { data } = await supabase
      .from('categories')
      .select('id, category_name')
      .eq('room_id', forRoom)
      .order('category_name');
    const options = (data ?? []).map((c) => ({
      id: c.id as string,
      label: c.category_name as string,
    }));
    setCategories(options);
    return options;
  }, []);

  useEffect(() => {
    setCategoryId(null);
    setNewCategory('');
    loadCategories(roomId);
  }, [roomId, loadCategories]);

  /** Returns an error message, or null if the placement is valid. */
  function validate(): string | null {
    if (!projectId || !roomId) return 'Välj ett rum';
    if (!categoryId || (categoryId === 'new' && !newCategory.trim()))
      return 'Välj en kategori eller skriv en ny';
    return null;
  }

  /** Reuse a matching category in this room before creating a new one. */
  async function resolveCategory(): Promise<string> {
    if (categoryId !== 'new') return categoryId as string;
    const name = newCategory.trim();
    const key = name.toLowerCase();
    const { data: rows, error: lookupError } = await supabase
      .from('categories')
      .select('id, category_name')
      .eq('room_id', roomId);
    if (lookupError) throw lookupError;

    const existing = rows.find((row) => row.category_name.trim().toLowerCase() === key);
    if (existing) return existing.id;

    const { data, error } = await supabase
      .from('categories')
      .insert({ room_id: roomId, category_name: name })
      .select('id')
      .single();
    if (error) throw error;
    return data.id as string;
  }

  /** Call after a successful save: refresh categories and keep the chosen one selected. */
  async function afterSave(catId: string) {
    const options = await loadCategories(roomId);
    setCategoryId(options.some((o) => o.id === catId) ? catId : null);
    setNewCategory('');
  }

  return {
    projectId, rooms, roomId, setRoomId, categories, categoryId, setCategoryId,
    newCategory, setNewCategory, validate, resolveCategory, afterSave,
  };
}

export type Placement = ReturnType<typeof usePlacement>;

export function PlacementFields({ p }: { p: Placement }) {
  return (
    <>
      <Text style={formStyles.label}>Rum</Text>
      <Options options={p.rooms} value={p.roomId} onChange={p.setRoomId} />

      {p.roomId && (
        <>
          <Text style={formStyles.label}>Kategori</Text>
          <Options
            options={[...p.categories, { id: 'new', label: '+ Ny' }]}
            value={p.categoryId}
            onChange={p.setCategoryId}
          />
          {p.categoryId === 'new' && (
            <TextInput
              style={formStyles.input}
              value={p.newCategory}
              onChangeText={p.setNewCategory}
              placeholder="Namn på kategori"
              placeholderTextColor={Colors.light.textSecondary}
            />
          )}
        </>
      )}
    </>
  );
}

export const formStyles = StyleSheet.create({
  form: { gap: Spacing.two },
  label: { marginTop: Spacing.two, color: Colors.light.textSecondary },
  input: {
    padding: Spacing.two,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    color: Colors.light.text,
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  option: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
  },
  optionActive: { backgroundColor: Colors.light.text, borderColor: Colors.light.text },
  optionText: { color: Colors.light.text },
  optionTextActive: { color: Colors.light.white },
});
