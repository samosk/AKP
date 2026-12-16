import { ActivityIndicator, Alert, Button, Text } from 'react-native';

import { DynamicButton } from '@/components/buttons/dynamic-button';
import ProfilePics from '@/components/buttons/profile-pics';
import { BudgetCard } from '@/components/cards/budget-card';
import { FloorDropdown } from '@/components/dropdowns/floor-dropdown';
import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useProjectBudget } from '@/hooks/use-budget';
import { useFloors } from '@/hooks/use-floors';
import { useProject } from '@/lib/project-context';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';

const testImages = [
	{ uri: 'https://i.pravatar.cc/150?img=47' },
	{ uri: 'https://i.pravatar.cc/150?img=12' },
	{ uri: 'https://i.pravatar.cc/150?img=33' },
];

export default function HomeScreen() {
	const router = useRouter();
	const { projectId } = useProject();
	const { data } = useProjectBudget(projectId);
	const { floors, loading: floorsLoading, error: floorsError } = useFloors(projectId);

	async function handleLogout() {
		const { error } = await supabase.auth.signOut();
		if (error) Alert.alert('Kunde inte logga ut', error.message);
	}
	return (
		<Screen scroll={true}>
			<ThemedText type="title">
				Helloing, här startar appen (Projektsidan)
			</ThemedText>


			<BudgetCard
				scope="project"
				budget={data?.budget ?? null}
				spent={data?.spent ?? 0}
				planned={data?.planned ?? 0}
				sold={data?.sold ?? 0}
				onPress={() => router.push('/projectBudget')}
			/>

			<ThemedText type="heading">Rumöversikt</ThemedText>

			{floorsLoading && floors.length === 0 && <ActivityIndicator />}
			{floorsError && (
				<ThemedText themeColor="textSecondary">
					Kunde inte hämta rummen: {floorsError}
				</ThemedText>
			)}
			{!floorsLoading && !floorsError && floors.length === 0 && (
				<ThemedText themeColor="textSecondary">
					Inga våningar eller rum ännu. Lägg till ditt första rum nedan.
				</ThemedText>
			)}
			{floors.map((floor) => (
				<FloorDropdown key={floor.id} floor={floor} />
			))}

			<DynamicButton
				label="Lägg till rum +"
				onPress={() => router.push({ pathname: '/addRoom', params: { projectId } })}
			/>

			<NavButton href="/projectList" label="Mina projekt" />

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