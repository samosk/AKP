import { DynamicButton } from '@/components/buttons/dynamic-button';
import { Colors } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { PlacementFields, formStyles as s, usePlacement } from './form-shared';

const toNull = (v: string) => v.trim() || null;
const toNumber = (v: string) => Number(v.replace(',', '.'));

// Dates are typed as YYYY-MM-DD
function isValidDate(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function ServiceForm() {
  const placement = usePlacement();

  const [name, setName] = useState('');
  const [quotePrice, setQuotePrice] = useState('');
  const [finalPrice, setFinalPrice] = useState('');
  const [contractor, setContractor] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [desc, setDesc] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    if (saving) return;

    const quote = toNumber(quotePrice);
    const final = finalPrice.trim() === '' ? null : toNumber(finalPrice);
    const start = startDate.trim();
    const end = endDate.trim();

    if (!name.trim()) return Alert.alert('Ange ett namn');
    if (quotePrice.trim() === '' || Number.isNaN(quote) || quote < 0)
      return Alert.alert('Ange offertpris som ett tal');
    if (final !== null && (Number.isNaN(final) || final < 0))
      return Alert.alert('Slutpriset är inte ett tal');
    if (start && !isValidDate(start)) return Alert.alert('Startdatum ska vara ÅÅÅÅ-MM-DD');
    if (end && !isValidDate(end)) return Alert.alert('Slutdatum ska vara ÅÅÅÅ-MM-DD');
    if (start && end && end < start) return Alert.alert('Slutdatum kan inte vara före startdatum');
    const placementError = placement.validate();
    if (placementError) return Alert.alert(placementError);

    setSaving(true);
    try {
      const catId = await placement.resolveCategory();

      // service (status = database default)
      const { data, error } = await supabase
        .from('services')
        .insert({
          project_id: placement.projectId,
          name: name.trim(),
          quote_price: quote,
          final_price: final,
          contractor: toNull(contractor),
          phone_nr: toNull(phone),
          email: toNull(email),
          service_desc: toNull(desc),
          start_date: start || null,
          end_date: end || null,
        })
        .select('id')
        .single();
      if (error) throw error;
      const serviceId = data.id as string;

      // placement in the chosen room/category (weight 1 = whole price to that room)
      const { error: placementInsertError } = await supabase
        .from('service_placements')
        .insert({ service_id: serviceId, category_id: catId });
      if (placementInsertError) {
        await supabase.from('services').delete().eq('id', serviceId);
        throw placementInsertError;
      }

      Alert.alert('Sparat', `${name.trim()} lades till.`);
      setName(''); setQuotePrice(''); setFinalPrice(''); setContractor('');
      setPhone(''); setEmail(''); setDesc(''); setStartDate(''); setEndDate('');
      await placement.afterSave(catId);
    } catch (e) {
      Alert.alert('Kunde inte spara', (e as { message?: string }).message ?? String(e));
    } finally {
      setSaving(false);
    }
  }

  const hint = Colors.light.textSecondary;

  return (
    <View style={s.form}>
      <Text style={s.label}>Namn</Text>
      <TextInput style={s.input} value={name} onChangeText={setName} placeholder="t.ex. Målning kök" placeholderTextColor={hint} />

      <Text style={s.label}>Offertpris (kr)</Text>
      <TextInput style={s.input} value={quotePrice} onChangeText={setQuotePrice} keyboardType="decimal-pad" />

      <Text style={s.label}>Slutpris (valfritt)</Text>
      <TextInput style={s.input} value={finalPrice} onChangeText={setFinalPrice} keyboardType="decimal-pad" />

      <Text style={s.label}>Företag / hantverkare</Text>
      <TextInput style={s.input} value={contractor} onChangeText={setContractor} />

      <Text style={s.label}>Telefon</Text>
      <TextInput style={s.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Text style={s.label}>E-post</Text>
      <TextInput
        style={s.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={s.label}>Beskrivning</Text>
      <TextInput style={s.input} value={desc} onChangeText={setDesc} multiline />

      <Text style={s.label}>Startdatum (ÅÅÅÅ-MM-DD)</Text>
      <TextInput style={s.input} value={startDate} onChangeText={setStartDate} placeholder="2027-01-14" placeholderTextColor={hint} autoCapitalize="none" />

      <Text style={s.label}>Slutdatum (ÅÅÅÅ-MM-DD)</Text>
      <TextInput style={s.input} value={endDate} onChangeText={setEndDate} placeholder="2027-01-18" placeholderTextColor={hint} autoCapitalize="none" />

      <PlacementFields p={placement} />

      <DynamicButton label={saving ? 'Sparar...' : 'Spara'} onPress={save} disabled={saving} />
    </View>
  );
}