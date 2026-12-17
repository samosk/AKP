import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, type ImageSourcePropType, Pressable, Text, View } from 'react-native';

export type ProfileImage = ImageSourcePropType | null | undefined;

type ProfilePicsProps = {
  images: ProfileImage[];
  names?: (string | null | undefined)[];
  size?: number;
  stacked?: boolean;
  overlap?: number;
  spacing?: number;
  borderWidth?: number;
  maxVisible?: number;
  /** Om den anges fungerar bilderna som en knapp. Utan den är de bara bilder. */
  onPress?: () => void;
  accessibilityLabel?: string; // beskrivning av knappen, t.ex. "Öppna profil"
};

function Avatar({ image, name, size }: {
  image: ProfileImage;
  name?: string | null;
  size: number;
}) {
  const [failed, setFailed] = useState(false);

  const initials = name?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => [...part][0])
    .join('')
    .toLocaleUpperCase('sv-SE');

  const hasImage =
    typeof image === 'number' ||
    (Array.isArray(image)
      ? image.some(source => !!source.uri?.trim())
      : !!(
          image &&
          typeof image === 'object' &&
          'uri' in image &&
          image.uri?.trim()
        ));

  if (hasImage && !failed) {
    return (
      <Image
        source={image ?? undefined}
        onError={() => setFailed(true)}
        style={{ width: '100%', height: '100%' }}
      />
    );
  }

  return initials ? (
    <Text style={{
      color: Colors.light.titleText,
      fontSize: size * 0.36,
      fontWeight: '600',
    }}>
      {initials}
    </Text>
  ) : (
    <Ionicons
      name="person"
      size={size * 0.5}
      color={Colors.light.textSecondary}
    />
  );
}

export default function ProfilePics({
  images,
  names = [],
  size = 32,
  stacked = false,
  overlap = 0.25,
  spacing = 6,
  borderWidth = 2,
  maxVisible = 3,
  onPress,
  accessibilityLabel,
}: ProfilePicsProps) {
  const count = Math.max(images.length, names.length);
  const visible = Math.min(count, Math.max(0, Math.floor(maxVisible)));
  const extra = count - visible;

  const content = (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {Array.from(
        { length: visible + Number(extra > 0) },
        (_, index) => {
          const image = images[index];
          const name = names[index];
          const overflow = index === visible;

          return (
            <View
              key={index}
              // Som knapp är det hela gruppen som läses upp, inte varje bild för sig
              accessible={!onPress}
              accessibilityLabel={
                overflow
                  ? `${extra} ytterligare personer`
                  : name || 'Profilbild'
              }
              style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth,
                borderColor: Colors.light.cardBackground,
                backgroundColor: Colors.light.backgroundSelected,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: index === 0
                  ? 0
                  : stacked
                    ? -size * Math.min(0.9, Math.max(0, overlap))
                    : spacing,
                zIndex: visible + 1 - index,
              }}
            >
              {overflow ? (
                <Text style={{
                  color: Colors.light.titleText,
                  fontSize: size * 0.36,
                  fontWeight: '600',
                }}>
                  +{extra}
                </Text>
              ) : (
                <Avatar
                  key={JSON.stringify(image)}
                  image={image}
                  name={name}
                  size={size}
                />
              )}
            </View>
          );
        }
      )}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? 'Öppna'}
      hitSlop={8}
      style={({ pressed }) => pressed && { opacity: 0.7 }}
    >
      {content}
    </Pressable>
  );
}