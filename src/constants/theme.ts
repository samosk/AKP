/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import "@/global.css";

import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#000000",
    titleText: "#0A0f2f",
    background: "#fafafa",
    cardBackground: "#ffffff",
    textSecondary: "#777777",
    orange: "#Fe6f20",
    pink: "#Fecccc",
    blue: "#1cadee",
    yellow: "#fce42c",
    green: "#148119",
    white: "#ffffff",

    backgroundElement: "#F0F0F3",
    backgroundSelected: "#E0E1E6",
  },
  dark: {
    text: "#ffffff",
    titleText: "#ffffff",
    background: "#000000",
    backgroundElement: "#212225",
    backgroundSelected: "#2E3135",
    textSecondary: "#B0B4BA",
  },
} as const;

// Hör till circle-chart
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const ChartColors = [
  Colors.light.yellow, // #fce42c
  Colors.light.titleText, // #0A0f2f
  Colors.light.pink, // #Fecccc
  Colors.light.blue, // #1cadee
  "#6A4C93", // lila
  "#2A9D8F", // blågrön
  "#8C5A2B", // brun
  "#9AA0A6", // grå
] as const;

/** Färg för del nummer `index`. Börjar om från början om det finns fler delar än färger. */
export const chartColor = (index: number) => ChartColors[index % ChartColors.length];

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "var(--font-display)",
    serif: "var(--font-serif)",
    rounded: "var(--font-rounded)",
    mono: "var(--font-mono)",
  },
});

/** Textstilar. Används via <ThemedText type="..."> så att storlekar bara finns på ett ställe. */
export const Typography = {
  /** Sidrubrik, t.ex. "Kök" */
  title: { fontSize: 32, lineHeight: 40, fontWeight: "700" },
  /** Rubrik, t.ex. "Kategorier" */
  heading: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  /** Underrubrik, t.ex. "Våning 1" */
  subheading: { fontSize: 16, lineHeight: 22, fontWeight: "600" },
  /** Vanlig text */
  body: { fontSize: 14, lineHeight: 20, fontWeight: "400" },
  /** Fetstilt liten text, t.ex. kortens titlar och knappar */
  label: { fontSize: 14, lineHeight: 20, fontWeight: "700" },
  /** Liten text, t.ex. "av 150 000 kr" */
  caption: { fontSize: 12, lineHeight: 16, fontWeight: "400" },
} as const;

export type TypographyVariant = keyof typeof Typography;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;