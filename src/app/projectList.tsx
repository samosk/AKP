import { ProjectCard } from '@/components/cards/project-card';
import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';
import { Text } from 'react-native';

const testImages = [
  { uri: 'https://i.pravatar.cc/150?img=47' },
  { uri: 'https://i.pravatar.cc/150?img=12' },
];

export default function ProjectListScreen() {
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
        onPress={() => console.log('Öppna projekt')}
        onMenuPress={() => console.log('Öppna projektmeny')}
      />
    </Screen>
  );
}