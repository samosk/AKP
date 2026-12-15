import { DynamicButton } from '@/components/buttons/dynamic-button';
import { Colors } from '@/constants/theme';
import { fetchProductInfo } from '@/lib/fetchProductInfo';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { Options, PlacementFields, formStyles as s, usePlacement } from './form-shared';

const UNITS = ['st', 'm', 'm2', 'm3', 'kg', 'l', 'pkt'] as const;
type Unit = (typeof UNITS)[number];
const UNIT_LABEL: Record<Unit, string> = { st: 'st', m: 'm', m2: 'm²', m3: 'm³', kg: 'kg', l: 'l', pkt: 'pkt' };

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function ProductForm() {
  const placement = usePlacement();

  const [link, setLink] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState('1');
  const [unit, setUnit] = useState<Unit>('st');
  // filled by the scraper, saved but not shown
  const [extra, setExtra] = useState({ store: '', articleNumber: '', image: '', desc: '' });

  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);

  async function prefill() {
    const url = link.trim();
    if (!url) return;
    setFetching(true);
    try {
      const p = await fetchProductInfo(url);
      if (p.link) setLink(p.link);
      if (p.name) setName(p.name);
      if (p.price != null) setPrice(String(p.price));
      setExtra({
        store: p.store ?? '',
        articleNumber: p.article_number ?? '',
        image: p.product_image ?? '',
        desc: p.product_desc ?? '',
      });
    } catch {
      Alert.alert('Kunde inte hämta info', 'Fyll i fälten manuellt.');
    } finally {
      setFetching(false);
    }
  }

  async function save() {
    if (saving) return;
    const priceNum = price.trim() === '' ? null : Number(price.replace(',', '.'));
    const amountNum = Number(amount.replace(',', '.'));

    if (!name.trim()) return Alert.alert('Ange ett namn');
    if (priceNum !== null && Number.isNaN(priceNum)) return Alert.alert('Priset är inte ett tal');
    if (!(amountNum > 0)) return Alert.alert('Mängden måste vara större än 0');
    const placementError = placement.validate();
    if (placementError) return Alert.alert(placementError);

    setSaving(true);
    try {
      const catId = await placement.resolveCategory();

      // product: reuse one with the same link in this project
      const cleanLink = link.trim();
      let productId: string | null = null;
      let created = false;
      if (cleanLink) {
        const { data } = await supabase
          .from('products')
          .select('id')
          .eq('project_id', placement.projectId)
          .eq('link', cleanLink)
          .maybeSingle();
        productId = (data?.id as string | undefined) ?? null;
      }
      if (!productId) {
        const { data, error } = await supabase
          .from('products')
          .insert({
            project_id: placement.projectId,
            name: name.trim(),
            price: priceNum,
            unit,
            store: extra.store || (cleanLink ? hostOf(cleanLink) : null),
            article_number: extra.articleNumber || null,
            link: cleanLink || null,
            product_image: extra.image || null,
            product_desc: extra.desc || null,
          })
          .select('id')
          .single();
        if (error) throw error;
        productId = data.id as string;
        created = true;
      }

      // placement (status = database default)
      const { error } = await supabase
        .from('product_placements')
        .insert({ product_id: productId, category_id: catId, amount: amountNum });
      if (error) {
        if (created) await supabase.from('products').delete().eq('id', productId);
        if (error.code === '23505') {
          Alert.alert('Produkten finns redan i den kategorin');
          return;
        }
        throw error;
      }

      Alert.alert('Sparat', `${name.trim()} lades till.`);
      setLink(''); setName(''); setPrice(''); setAmount('1'); setUnit('st');
      setExtra({ store: '', articleNumber: '', image: '', desc: '' });
      await placement.afterSave(catId);
    } catch (e) {
      Alert.alert('Kunde inte spara', (e as { message?: string }).message ?? String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={s.form}>
      <Text style={s.label}>Länk (valfritt)</Text>
      <TextInput
        style={s.input}
        value={link}
        onChangeText={setLink}
        onSubmitEditing={prefill}
        placeholder="Klistra in länk"
        placeholderTextColor={Colors.light.textSecondary}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />
      <DynamicButton
        label={fetching ? 'Hämtar...' : 'Hämta info'}
        onPress={prefill}
        disabled={fetching || !link.trim()}
      />

      <Text style={s.label}>Namn</Text>
      <TextInput style={s.input} value={name} onChangeText={setName} />

      <Text style={s.label}>Pris per enhet (kr)</Text>
      <TextInput style={s.input} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />

      <Text style={s.label}>Mängd</Text>
      <TextInput style={s.input} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />

      <Text style={s.label}>Enhet</Text>
      <Options
        options={UNITS.map((u) => ({ id: u, label: UNIT_LABEL[u] }))}
        value={unit}
        onChange={(u) => setUnit(u as Unit)}
      />

      <PlacementFields p={placement} />

      <DynamicButton label={saving ? 'Sparar...' : 'Spara'} onPress={save} disabled={saving} />
    </View>
  );
}