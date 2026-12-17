import { getPredefinedCategories } from '@/constants/predefined-categories';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';

import { DynamicButton } from '../buttons/dynamic-button';
import { CategoryPicker } from './category-picker';

export type AddCategoryModalProps = {
  roomId: string;
  roomType: string;
  existingCategories: string[];
  predefinedCategories?: string[];
  onSave?: (category: { id: string; name: string }) => void;
};

export function AddCategoryModal({
  roomId,
  roomType,
  existingCategories,
  predefinedCategories,
  onSave,
}: AddCategoryModalProps) {
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const categories =
    predefinedCategories ??
    getPredefinedCategories(roomType);

  function handleOpen() {
    setErrorMessage('');
    setVisible(true);
  }

  async function handleSave(categoryName: string) {
    if (saving) return;

    setSaving(true);
    setErrorMessage('');

    try {
      const { data, error } = await supabase
        .from('categories')
        .insert({
          room_id: roomId,
          category_name: categoryName,
        })
        .select('id, category_name')
        .single();

      if (error) throw error;

      setVisible(false);
      onSave?.({ id: data.id, name: data.category_name });
    } catch (error) {
      console.error(error);
      setErrorMessage('Kunde inte spara kategorin.');
      return;
    } finally {
      setSaving(false);
    }

  }

  return (
    <>
      <DynamicButton
        label="Lägg till kategori +"
        onPress={handleOpen}
      />

      <CategoryPicker
        visible={visible}
        title="Lägg till kategori"
        categories={categories}
        excludedCategories={existingCategories}
        confirmLabel="Lägg till"
        saving={saving}
        errorMessage={errorMessage}
        onClose={() => setVisible(false)}
        onSelect={handleSave}
      />
    </>
  );
}
