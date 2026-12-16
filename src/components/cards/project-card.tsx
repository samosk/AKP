import ProfilePics, { type ProfileImage } from '@/components/buttons/profile-pics';
import { Colors, Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';



const colors = Colors.light;

export type ProjectCardProps = {
  name: string;
  image?: ImageSourcePropType | null;
  roomCount: number;
  bathroomCount: number;
  spent: number | null;
  budget: number | null;
  profileImages?: ProfileImage[];
  profileNames?: (string | null | undefined)[];
  onPress?: () => void;
  onMenuPress?: () => void;
};

export function ProjectCard({
  name,
  image,
  roomCount,
  bathroomCount,
  spent,
  budget,
  profileImages = [],
  profileNames = [],
  onPress,
  onMenuPress,
}: ProjectCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <ProjectImage
        key={JSON.stringify(image)}
        image={image}
      />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>
            {name}
          </Text>

          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              onMenuPress?.();
            }}
            accessibilityRole="button"
            accessibilityLabel="Projektalternativ"
            hitSlop={8}
          >
            <Text style={styles.menu}>⋮</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <View style={styles.details}>
            <Text style={styles.muted}>
              {roomCount} rum, {bathroomCount} badrum
            </Text>

            <Text style={styles.muted}>
              {spent === null ? '—' : spent.toLocaleString('sv-SE')}
              {' / '}
              {budget === null
                ? 'Ingen budget'
                : `${budget.toLocaleString('sv-SE')} kr`}
            </Text>
          </View>

          <ProfilePics
            images={profileImages}
            names={profileNames}
            size={26}
            spacing={4}
            borderWidth={1}
          />
        </View>
      </View>
    </Pressable>
  );
}

function ProjectImage({
  image,
}: {
  image?: ImageSourcePropType | null;
}) {
  const [failed, setFailed] = useState(false);

  return image && !failed ? (
    <Image
      source={image}
      onError={() => setFailed(true)}
      style={styles.image}
    />
  ) : (
    <View style={[
      styles.image,
      {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.backgroundElement,
      },
    ]}>
      <Ionicons
        name="home-outline"
        size={32}
        color={colors.textSecondary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.two,
    padding: Spacing.one,
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },

  pressed: {
    opacity: 0.7,
  },

  image: {
    width: 116,
    height: 116,
    borderRadius: 8,
  },

  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: Spacing.one,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  title: {
    flex: 1,
    fontSize: 26,
    fontWeight: '700',
    color: colors.titleText,
  },

  menu: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },

  details: {
    flexShrink: 1,
  },

  muted: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});