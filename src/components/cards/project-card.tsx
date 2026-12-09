import { Colors, Spacing } from '@/constants/theme';
import {
    Image,
    ImageSourcePropType,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import ProfilePics from '@/components/buttons/profile-pics';

const colors = Colors.light;

export type ProjectCardProps = {
  name: string;
  image: ImageSourcePropType;
  roomCount: number;
  bathroomCount: number;
  spent: number;
  budget: number;
  profileImages?: ImageSourcePropType[];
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
      <Image source={image} style={styles.image} />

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
              {spent.toLocaleString('sv-SE')} /{' '}
              {budget.toLocaleString('sv-SE')} kr
            </Text>
          </View>

          <ProfilePics
            images={profileImages}
            size={26}
            spacing={4}
            borderWidth={1}
          />
        </View>
      </View>
    </Pressable>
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