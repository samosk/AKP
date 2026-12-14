import { Alert, Button, Text } from 'react-native';

import { DynamicButton } from '@/components/buttons/dynamic-button';
import ProfilePics from '@/components/buttons/profile-pics';
import { BudgetCard } from '@/components/cards/budget-card';
import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase';
import { useLocalSearchParams, useRouter } from 'expo-router';

const testImages = [
	{ uri: 'https://i.pravatar.cc/150?img=47' },
	{ uri: 'https://i.pravatar.cc/150?img=12' },
	{ uri: 'https://i.pravatar.cc/150?img=33' },
];

export default function HomeScreen() {
	const router = useRouter();
	const { projectId } = useLocalSearchParams<{ projectId?: string }>();

	async function handleLogout() {
		const { error } = await supabase.auth.signOut();
		if (error) Alert.alert('Kunde inte logga ut', error.message);
	}
	return (
		<Screen scroll={true}>
			<ThemedText type="title">
				Helloing, här startar appen (Projektsidan)
			</ThemedText>


			{/* Låtsasdata tills Supabase är inkopplat */}
			<BudgetCard
				scope="project"
				budget={150000}
				spent={65000}
				planned={22000}
				sold={5000}
				onPress={() => router.push('/projectBudget')}
			/>


			<NavButton href="/viewRoomPage" label="Rumsöversikt" />
			<NavButton href="/projectList" label="Mina projekt" />

			<DynamicButton
				label="Lägg till rum +"
				onPress={() => router.push({ pathname: '/addRoom', params: { projectId } })}
			/>

			{/* Tillfälligt test av ProfilePics */}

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

			<Button title="Log out" onPress={handleLogout} />

		</Screen>
	);
}

