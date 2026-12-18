import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { DynamicButton } from '@/components/buttons/dynamic-button';
import { MyProjectsButton } from '@/components/buttons/my-projects-button';
import { BudgetCard } from '@/components/cards/budget-card';
import { FloorDropdown } from '@/components/dropdowns/floor-dropdown';
import { ProjectHero } from '@/components/project-hero';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useProjectBudget } from '@/hooks/use-budget';
import { useFloors } from '@/hooks/use-floors';
import { useProjectInfo } from '@/hooks/use-project-info';
import { useProject } from '@/lib/project-context';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
	const router = useRouter();
	const { projectId } = useProject();
	const { data } = useProjectBudget(projectId);
	const { project, members } = useProjectInfo(projectId);
	const { floors, loading: floorsLoading, error: floorsError } = useFloors(projectId);

	const name =
		project?.name?.trim() ||
		(data?.projectId === projectId ? data.projectName?.trim() : '') ||
		'Projekt';

	// Sidan använder inte Screen, eftersom bilden ska ligga från kant till kant under statusfältet.
	// Innehållet under har samma marginaler och max-bredd som Screen.
	return (
		<ThemedView style={styles.root}>
			<ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}>
				<ProjectHero
					name={name}
					imageUri={project?.imageUrl}
					members={members}
					topLeft={<MyProjectsButton />}
					onMembersPress={() => router.push('/members')}
				/>

				<View style={styles.content}>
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
				</View>
			</ScrollView>
		</ThemedView>
	);
}

const styles = StyleSheet.create({
	root: { flex: 1 },
	content: {
		width: '100%',
		maxWidth: MaxContentWidth,
		alignSelf: 'center',
		paddingHorizontal: Spacing.three,
		paddingTop: Spacing.three,
		paddingBottom: Spacing.five,
		gap: Spacing.three,
	},
});