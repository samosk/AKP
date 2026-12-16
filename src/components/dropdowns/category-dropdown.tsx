import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { Colors, Spacing } from "@/constants/theme";

import { ProductCard, type ProductCardProps } from "@/components/cards/product-card";
import { ServiceCard, type ServiceCardProps } from "@/components/cards/service-card";

type CategoryProduct = ProductCardProps & { id: string };

export type CategoryDropdownData = {
  id: string;
  name: string;
} & (
  | { products: readonly CategoryProduct[]; services?: never }
  | { services: readonly (ServiceCardProps & { id: string })[]; products?: never }
);

const collapsedHeaderHeight = 58;
const expandedHeaderHeight = 68;

export function CategoryDropdown({ category }: { category: CategoryDropdownData }) {
  const [expanded, setExpanded] = useState(false);
  const productsHeight = useSharedValue(0);
  const expansion = useDerivedValue(() =>
    withTiming(expanded ? 1 : 0, {
      duration: 260,
      easing: Easing.inOut(Easing.cubic),
    }),
  );
  const headerStyle = useAnimatedStyle(() => ({
    minHeight:
      collapsedHeaderHeight +
      (expandedHeaderHeight - collapsedHeaderHeight) * expansion.get(),
  }));
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${90 * expansion.get()}deg` }],
  }));
  const productsStyle = useAnimatedStyle(() => ({
    height: productsHeight.get() * expansion.get(),
  }));
  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: expanded
          ? withSequence(
              withTiming(0.99, { duration: 60 }),
              withTiming(1.015, { duration: 125 }),
              withTiming(1, { duration: 100 }),
            )
          : withTiming(1, { duration: 100 }),
      },
    ],
  }));

  function measureProducts({ nativeEvent: { layout } }: LayoutChangeEvent) {
    productsHeight.set(layout.height);
  }

  if ((category.products?.length ?? category.services?.length ?? 0) === 0) {
    return null;
  }

  return (
    <Animated.View style={[styles.card, cardStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((current) => !current)}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Animated.View style={[styles.row, styles.header, headerStyle]}>
          <Text style={styles.title}>{category.name}</Text>
          <Animated.View style={chevronStyle} aria-hidden>
            <Ionicons
              name="chevron-forward"
              color={Colors.light.titleText}
              size={24}
              accessible={false}
            />
          </Animated.View>
        </Animated.View>
      </Pressable>

      <Animated.View
        style={[styles.productsViewport, productsStyle]}
        pointerEvents={expanded ? "auto" : "none"}
        aria-hidden={!expanded}
        importantForAccessibility={expanded ? "auto" : "no-hide-descendants"}
      >
        <View style={styles.products} onLayout={measureProducts}>
          {category.products?.map(({ id, onPress, ...product }) => (
            <ProductCard key={id} {...product} outlined onPress={expanded ? onPress : undefined} />
          ))}
          {category.services?.map(({ id, onPress, ...service }) => (
            <ServiceCard key={id} {...service} outlined onPress={expanded ? onPress : undefined} />
          ))}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 10,
    boxShadow: `0px 2px 5px ${Colors.light.text}1F`,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  header: {
    minHeight: collapsedHeaderHeight,
    paddingLeft: 20,
    paddingRight: Spacing.three,
    paddingVertical: Spacing.two,
  },
  title: {
    flex: 1,
    color: Colors.light.titleText,
    fontSize: 20,
    fontWeight: "700",
  },
  productsViewport: {
    height: 0,
    overflow: "hidden",
  },
  products: {
    position: "absolute",
    top: 0,
    left: 20,
    right: Spacing.three,
    paddingBottom: 10,
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.65,
  },
});
