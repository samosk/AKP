import { Alert, Button, Text, View } from 'react-native';

import ProfilePics from '@/components/buttons/profile-pics';
import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';
import { supabase } from '@/lib/supabase';

const testImages = [
  { uri: 'https://i.pravatar.cc/150?img=47' },
  { uri: 'https://i.pravatar.cc/150?img=12' },
  { uri: 'https://i.pravatar.cc/150?img=33' },
];

export default function HomeScreen() {
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert('Kunde inte logga ut', error.message);
  }
  return (
    <Screen>
      <Text style={{ fontSize: 25 }}>
        Helloing, här startar appen (Projektsidan)
      </Text>

      <NavButton href="/viewRoomPage" label="Rumsöversikt" />

      <NavButton href="/projectBudget" label="Projektbudget" />
      <NavButton href="/projectList" label="Mina projekt"></NavButton>

      {/* Tillfälligt test av ProfilePics */}
      <View style={{ gap: 16, marginTop: 24 }}>

        <Text>Projektkort</Text>
        <ProfilePics
          images={testImages.slice(0, 2)}
          size={26}
        />

        <Text>Projektvy</Text>
        <ProfilePics
          images={testImages.slice(0, 2)}
          size={56}
          stacked
          borderWidth={3}
        />

        <Text>Tre överlappande profilbilder</Text>
        <ProfilePics
          images={testImages}
          size={48}
          stacked
          overlap={0.3}
        />

        <Text>Enskild profilbild</Text>
        <ProfilePics
          images={[testImages[0]]}
          size={44}
        />

      </View>
      <Button title="Log out" onPress={handleLogout} />

    </Screen>
  );
}

