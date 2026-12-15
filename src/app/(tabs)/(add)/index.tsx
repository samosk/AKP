import { Options } from '@/components/forms/form-shared';
import { ProductForm } from '@/components/forms/product-form';
import { ServiceForm } from '@/components/forms/service-form';
import { Screen } from '@/components/screen';
import { Colors, Spacing } from '@/constants/theme';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

type Mode = 'product' | 'service';

export default function AddScreen() {
  const [mode, setMode] = useState<Mode>('product');

  return (
    <Screen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Lägg till</Text>

        <Options
          options={[
            { id: 'product', label: 'Produkt' },
            { id: 'service', label: 'Tjänst' },
          ]}
          value={mode}
          onChange={(m) => setMode(m as Mode)}
        />

        {mode === 'product' ? <ProductForm /> : <ServiceForm />}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, alignSelf: 'stretch' },
  content: { gap: Spacing.two, paddingBottom: Spacing.four },
  title: { fontSize: 24, fontWeight: '700', color: Colors.light.text },
});