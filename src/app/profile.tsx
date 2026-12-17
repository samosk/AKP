import { CloseButton } from '@/components/buttons/close-button';
import { DynamicButton } from '@/components/buttons/dynamic-button';
import { EditButton } from '@/components/buttons/edit-button';
import ProfilePics from '@/components/buttons/profile-pics';
import { RemoveButton } from '@/components/item-detail/remove-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Colors, Spacing } from '@/constants/theme';
import { useProfile } from '@/hooks/use-profile';
import {
	deleteAccount,
	errorMessage,
	pickAndUploadAvatar,
	removeAvatar,
	updateEmail,
	updatePassword,
	updateUsername,
} from '@/lib/profile';
import { useProject } from '@/lib/project-context';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet } from 'react-native';

type Section = 'avatar' | 'name' | 'email' | 'password' | 'delete';
type Message = { ok: boolean; text: string };

export default function ProfileScreen() {
  const { setProjectId } = useProject();
  const { profile, loading, error, reload } = useProfile();

  const [busy, setBusy] = useState<Section | null>(null);
  const [messages, setMessages] = useState<Partial<Record<Section, Message>>>({});

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');

	async function handleLogout() {
		const { error } = await supabase.auth.signOut();
		if (error) Alert.alert('Kunde inte logga ut', error.message);
	}

  // Fyll i fälten när profilen har hämtats
  useEffect(() => {
    if (!profile) return;
    setName(profile.username);
    setEmail(profile.email ?? '');
  }, [profile]);

  function setMessage(section: Section, message: Message | null) {
    setMessages((current) => ({ ...current, [section]: message ?? undefined }));
  }

  // Gemensam hantering: en sak i taget, med laddning och meddelande.
  // Returnerar `action` en text används den i stället för standardtexten.
  async function run(section: Section, action: () => Promise<string | void>, success: string) {
    if (busy) return;
    setBusy(section);
    setMessage(section, null);
    try {
      const result = await action();
      setMessage(section, { ok: true, text: typeof result === 'string' ? result : success });
    } catch (e) {
      setMessage(section, { ok: false, text: errorMessage(e) });
    } finally {
      setBusy(null);
    }
  }

  // Stäng-knappen ligger utanför ScrollView, så den följer med när man scrollar
  if (loading && !profile) {
    return (
      <Screen>
        <CloseButton />
        <ActivityIndicator />
      </Screen>
    );
  }

  if (error || !profile) {
    return (
      <Screen>
        <CloseButton />
        <ThemedText themeColor="textSecondary">
          {error ? `Kunde inte hämta profilen: ${error}` : 'Profilen hittades inte.'}
        </ThemedText>
      </Screen>
    );
  }

  const me = profile;
  const passwordFilled = currentPassword !== '' && newPassword !== '' && repeatPassword !== '';

  function changePassword() {
    if (newPassword !== repeatPassword) {
      setMessage('password', { ok: false, text: 'De nya lösenorden är inte lika.' });
      return;
    }
    return run(
      'password',
      async () => {
        await updatePassword(me.email ?? '', currentPassword, newPassword);
        setCurrentPassword('');
        setNewPassword('');
        setRepeatPassword('');
      },
      'Lösenordet är ändrat.',
    );
  }

  function confirmDelete() {
    Alert.alert('Ta bort kontot?', 'Ditt konto och dina uppgifter raderas permanent. Det går inte att ångra.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: () =>
          run(
            'delete',
            async () => {
              await deleteAccount(me.id);
              setProjectId(null); // inloggningssidan visas av rotens layout
            },
            'Kontot är borttaget.',
          ),
      },
    ]);
  }

  function feedback(section: Section) {
    const message = messages[section];
    if (!message) return null;
    return (
      <ThemedText
        type="caption"
        accessibilityRole={message.ok ? 'text' : 'alert'}
        accessibilityLiveRegion="polite"
        style={{ color: message.ok ? Colors.light.green : Colors.light.orange }}
      >
        {message.text}
      </ThemedText>
    );
  }

  return (
    <Screen>
      <CloseButton />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <ThemedText type="title" style={styles.title}>
          Profil
        </ThemedText>

        <Card style={styles.centered}>
          <ProfilePics
            images={[me.pfpUrl ? { uri: me.pfpUrl } : null]}
            names={[me.username]}
            size={96}
          />
          <DynamicButton
            label={busy === 'avatar' ? 'Sparar...' : me.pfpUrl ? 'Byt profilbild' : 'Lägg till profilbild'}
            disabled={busy !== null}
            onPress={() =>
              run(
                'avatar',
                async () => {
                  if (await pickAndUploadAvatar(me.id)) await reload();
                },
                'Profilbilden är sparad.',
              )
            }
          />
          {me.pfpUrl && (
            <EditButton
              label="Ta bort profilbild"
              onPress={() =>
                run(
                  'avatar',
                  async () => {
                    await removeAvatar(me.id);
                    await reload();
                  },
                  'Profilbilden är borttagen.',
                )
              }
            />
          )}
          {feedback('avatar')}
        </Card>

        <Card>
          <FormField label="Visningsnamn" value={name} onChangeText={setName} autoCapitalize="words" maxLength={30} />
          {feedback('name')}
          <DynamicButton
            label={busy === 'name' ? 'Sparar...' : 'Spara namn'}
            disabled={busy !== null || name.trim() === me.username || name.trim() === ''}
            onPress={() =>
              run(
                'name',
                async () => {
                  await updateUsername(me.id, name);
                  await reload();
                },
                'Namnet är sparat.',
              )
            }
          />
        </Card>

        <Card>
          <FormField
            label="E-post"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
          />
          {feedback('email')}
          <DynamicButton
            label={busy === 'email' ? 'Sparar...' : 'Uppdatera e-post'}
            disabled={busy !== null || email.trim() === (me.email ?? '') || email.trim() === ''}
            onPress={() =>
              run(
                'email',
                async () => {
                  const result = await updateEmail(email);
                  await reload();
                  return result === 'pending'
                    ? 'Vi har skickat en bekräftelselänk till den nya adressen.'
                    : 'E-postadressen är ändrad.';
                },
                'E-postadressen är ändrad.',
              )
            }
          />
        </Card>

        <Card>
          <ThemedText type="subheading">Byt lösenord</ThemedText>
          <FormField
            label="Nuvarande lösenord"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
          />
          <FormField
            label="Nytt lösenord"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
          />
          <FormField
            label="Upprepa nytt lösenord"
            value={repeatPassword}
            onChangeText={setRepeatPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
          />
          {feedback('password')}
          <DynamicButton
            label={busy === 'password' ? 'Sparar...' : 'Byt lösenord'}
            disabled={busy !== null || !passwordFilled}
            onPress={changePassword}
          />
        </Card>

        <Card>
          <ThemedText type="subheading">Ta bort konto</ThemedText>
          <ThemedText type="caption">
            Ditt konto och dina uppgifter raderas permanent. Det går inte att ångra.
          </ThemedText>
          {feedback('delete')}
          <RemoveButton label={busy === 'delete' ? 'Tar bort...' : 'Ta bort konto'} onPress={confirmDelete} />
        </Card>

				<Button title="Log out" onPress={handleLogout} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.half, // plats för kortens skugga
    paddingBottom: Spacing.five,
  },
  title: { textAlign: 'center', marginTop: Spacing.three },
  centered: { alignItems: 'center' },
});