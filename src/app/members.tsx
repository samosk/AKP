import { CloseButton } from '@/components/buttons/close-button';
import { DynamicButton } from '@/components/buttons/dynamic-button';
import ProfilePics from '@/components/buttons/profile-pics';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Colors, Spacing } from '@/constants/theme';
import { useMembers } from '@/hooks/use-members';
import { addMember, removeMember, type Member } from '@/lib/members';
import { useProject } from '@/lib/project-context';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

const RED = '#FF3B30'; // finns inte i theme.ts än

export default function MembersScreen() {
  const { projectId } = useProject();
  const { info, loading, error, reload } = useMembers(projectId);

  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(action: () => Promise<void>, success: string) {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      await action();
      await reload();
      setNotice({ ok: true, text: success });
    } catch (e) {
      setNotice({ ok: false, text: (e as { message?: string }).message ?? 'Något gick fel' });
    } finally {
      setBusy(false);
    }
  }

  function confirmRemove(member: Member) {
    Alert.alert(`Ta bort ${member.name}?`, `${member.name} förlorar åtkomsten till projektet.`, [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: () => run(() => removeMember(projectId!, member.id), `${member.name} är borttagen.`),
      },
    ]);
  }

  // Stäng-knappen ligger utanför ScrollView, så den följer med när man scrollar
  if (loading && !info) {
    return (
      <Screen>
        <CloseButton />
        <ActivityIndicator />
      </Screen>
    );
  }

  if (error || !info || !projectId) {
    return (
      <Screen>
        <CloseButton />
        <ThemedText themeColor="textSecondary">
          {error ? `Kunde inte hämta medlemmarna: ${error}` : 'Inget projekt är valt.'}
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen>
      <CloseButton />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedText type="title" style={styles.title}>
          Medlemmar
        </ThemedText>

        <Card>
          {info.members.map((member) => (
            <View key={member.id} style={styles.member}>
              <ProfilePics images={[member.imageUrl ? { uri: member.imageUrl } : null]} names={[member.name]} size={44} />

              <View style={styles.memberText}>
                <ThemedText type="label" numberOfLines={1}>
                  {member.name}
                </ThemedText>
                {member.isOwner && <ThemedText type="caption">Skapare</ThemedText>}
              </View>

              {info.canManage && !member.isOwner && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ta bort ${member.name}`}
                  disabled={busy}
                  hitSlop={8}
                  onPress={() => confirmRemove(member)}
                >
                  <ThemedText type="label" style={{ color: RED }}>
                    Ta bort
                  </ThemedText>
                </Pressable>
              )}
            </View>
          ))}
        </Card>

        {info.canManage ? (
          <Card>
            <FormField
              label="Lägg till person"
              placeholder="Användarnamn"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <ThemedText type="caption">
              Personen måste ha ett konto. Ange hens användarnamn exakt som det står i profilen.
            </ThemedText>
            <DynamicButton
              label={busy ? 'Lägger till...' : 'Lägg till'}
              disabled={busy || username.trim() === ''}
              onPress={() =>
                run(async () => {
                  await addMember(projectId, username);
                  setUsername('');
                }, 'Personen är tillagd.')
              }
            />
          </Card>
        ) : (
          <ThemedText type="caption">Bara projektets skapare kan lägga till eller ta bort personer.</ThemedText>
        )}

        {notice && (
          <ThemedText
            type="caption"
            accessibilityRole={notice.ok ? 'text' : 'alert'}
            accessibilityLiveRegion="polite"
            style={{ color: notice.ok ? Colors.light.green : Colors.light.orange }}
          >
            {notice.text}
          </ThemedText>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { gap: Spacing.three, paddingHorizontal: Spacing.half, paddingBottom: Spacing.five },
  title: { textAlign: 'center', marginTop: Spacing.three },
  member: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  memberText: { flex: 1 },
});