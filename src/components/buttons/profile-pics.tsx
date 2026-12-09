import { Image, ImageSourcePropType, View } from "react-native";
import { Colors } from "../../constants/theme";
// Att göra: lägga till funktionalitet för att visa initialer när ingen bild finns, och + antal extra bilder som inte visas.

type ProfilePicsProps = {
  images: ImageSourcePropType[];
  size?: number;
  stacked?: boolean;
  overlap?: number;
  spacing?: number;
  borderWidth?: number;
};

export default function ProfilePics({
  images,
  size = 32,
  stacked = false,
  overlap = 0.25,
  spacing = 6,
  borderWidth = 2,
}: ProfilePicsProps) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {images.map((image, index) => (
        <Image
          key={index}
          source={image}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth,
            borderColor: Colors.light.cardBackground,
            marginLeft: index === 0 ? 0 : stacked
              ? -size * overlap
              : spacing,
            zIndex: images.length - index,
          }}
        />
      ))}
    </View>
  );
}