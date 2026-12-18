import ProfilePics, { type ProfileImage } from '@/components/buttons/profile-pics';
import { ThemedText } from '@/components/themed-text';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HERO_HEIGHT = 230; // utöver statusfältet

type ProjectHeroProps = {
  name: string;
  imageUri?: string | null;
  members: { name?: string | null; imageUrl?: string | null }[];
  /** Knappen uppe till vänster, t.ex. <MyProjectsButton /> */
  topLeft?: ReactNode;
  /** Om den anges fungerar profilbilderna som en knapp (hantera medlemmar). */
  onMembersPress?: () => void;
};

/**
 * Med bild: projektets bild från kant till kant, med vit skugga upptill (så att statusfältet syns)
 * och svart skugga nertill (så att namnet syns).
 * Utan bild: ingen bild och inga skuggor, bara knappen, profilbilderna och namnet i mörk text på bakgrunden.
 */
export function ProjectHero({ name, imageUri, members, topLeft, onMembersPress }: ProjectHeroProps) {
  const insets = useSafeAreaInsets();
  const [failed, setFailed] = useState(false);
  const showImage = !!imageUri?.trim() && !failed;

  const images: ProfileImage[] = members.map((member) => (member.imageUrl ? { uri: member.imageUrl } : null));
  const names = members.map((member) => member.name);

  const avatars =
    members.length > 0 ? (
      <ProfilePics
        images={images}
        names={names}
        size={40}
        stacked
        overlap={0.3}
        borderWidth={2}
        onPress={onMembersPress}
        accessibilityLabel="Visa projektets medlemmar"
      />
    ) : null;

  if (!showImage) {
    return (
      <View style={[styles.plain, { paddingTop: insets.top + Spacing.two }]}>
        <View style={styles.plainRow}>
          <View>{topLeft}</View>
          {avatars}
        </View>
        <ThemedText type="title" accessibilityRole="header" numberOfLines={2}>
          {name}
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={[styles.hero, { height: HERO_HEIGHT + insets.top }]}>
      <Image
        key={imageUri}
        source={{ uri: imageUri! }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        onError={() => setFailed(true)}
        accessible={false}
      />

      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0)']}
        style={[styles.topShade, { height: insets.top + 90 }]}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']}
        style={styles.bottomShade}
      />

      <View style={[styles.topRow, { paddingTop: insets.top + Spacing.two }]}>
        <View>{topLeft}</View>
        {avatars}
      </View>

      <ThemedText type="title" accessibilityRole="header" numberOfLines={2} style={styles.title}>
        {name}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  // Utan bild: samma marginaler och max-bredd som resten av sidan
  plain: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  plainRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },

  hero: { width: '100%', justifyContent: 'flex-end' },
  topShade: { position: 'absolute', top: 0, left: 0, right: 0 },
  bottomShade: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' },
  topRow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
  },
  title: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
    color: Colors.light.white,
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});