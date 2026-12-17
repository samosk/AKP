import { ActivityIndicator, View } from 'react-native';

import { DynamicButton } from '@/components/buttons/dynamic-button';
import { MyProjectsButton } from '@/components/buttons/my-projects-button';
import { BudgetCard } from '@/components/cards/budget-card';
import { FloorDropdown } from '@/components/dropdowns/floor-dropdown';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useProjectBudget } from '@/hooks/use-budget';
import { useFloors } from '@/hooks/use-floors';
import { useProject } from '@/lib/project-context';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
	const router = useRouter();
	const { projectId } = useProject();
	const { data } = useProjectBudget(projectId);
	const { floors, loading: floorsLoading, error: floorsError } = useFloors(projectId);

	return (
		<Screen scroll={true}>
			<MyProjectsButton />
			<ThemedText type="title" accessibilityRole="header">
				{data?.projectId === projectId ? data.projectName?.trim() || 'Projekt' : 'Projekt'}
			</ThemedText>

			<BudgetCard
				scope="project"
				budget={data?.budget ?? null}
				spent={data?.spent ?? 0}
				planned={data?.planned ?? 0}
				sold={data?.sold ?? 0}
				onPress={() => router.push('/projectBudget')}
			/>

			<View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
				<ThemedText type="heading">Rumsöversikt</ThemedText>
				<View style={{ marginLeft: 'auto', maxWidth: '100%' }}>
					<DynamicButton
						label="Lägg till rum +"
						onPress={() => router.push({ pathname: '/addRoom', params: { projectId } })}
					/>
				</View>
			</View>

			{floorsLoading && floors.length === 0 && <ActivityIndicator />}
			{floorsError && (
				<ThemedText themeColor="textSecondary">
					Kunde inte hämta rummen: {floorsError}
				</ThemedText>
			)}
			{!floorsLoading && !floorsError && floors.length === 0 && (
				<ThemedText themeColor="textSecondary">
					Inga våningar eller rum ännu. Lägg till ditt första rum.
				</ThemedText>
			)}
			{floors.map((floor) => (
				<FloorDropdown key={floor.id} floor={floor} />
			))}

		</Screen>
	);
}
