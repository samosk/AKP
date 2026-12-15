import { ProjectCard } from '@/components/cards/project-card';
import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';
import { useProject } from '@/lib/project-context';
import { useRouter } from 'expo-router';
import { Text } from 'react-native';

const testImages = [
  { uri: 'https://i.pravatar.cc/150?img=47' },
  { uri: 'https://i.pravatar.cc/150?img=12' },
];

export default function ProjectListScreen() {
  const router = useRouter();
  const { setProjectId } = useProject();

  return (
    <Screen>
      <Text style={{ fontSize: 25 }}>
        Här kan man se en lista av alla sina projekt
      </Text>
      <NavButton href="/(tabs)/(home)" label="Startsida" />

      <ProjectCard
        name="Hemma"
        image={{
          uri: 'https://i.pravatar.cc/150?img=47',
        }}
        roomCount={12}
        bathroomCount={3}
        spent={42000}
        budget={150000}
        profileImages={testImages.slice(0, 2)}
        onPress={() => {
          // Byt ut mot projektets riktiga id (project.id) när listan hämtas från Supabase
          setProjectId('3cde841e-bca0-462b-bf8c-7b6b823f6336');
          router.navigate('/(tabs)/(home)');
        }}
        onMenuPress={() => console.log('Öppna projektmeny')}
      />
    </Screen>
  );
}