import { Platform, Text, type TextProps } from 'react-native';

import { Fonts, Typography, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Äldre typer från Expos mall som vi behåller
const extraVariants = {
  small: { fontSize: 14, lineHeight: 20, fontWeight: 500 },
  smallBold: { fontSize: 14, lineHeight: 20, fontWeight: 700 },
  link: { lineHeight: 30, fontSize: 14 },
  linkPrimary: { lineHeight: 30, fontSize: 14, color: '#3c87f7' },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: '700' as const }) ?? ('500' as const),
    fontSize: 12,
  },
} as const;

// "default" är samma sak som "body"
const variants = { ...Typography, ...extraVariants, default: Typography.body } as const;

export type ThemedTextProps = TextProps & {
  /** Rubriker och texter finns i Typography i constants/theme.ts. Standard är "default" (body). */
  type?: keyof typeof variants;
  /** Standard är "text". Rubriker använder "titleText" och caption "textSecondary". */
  themeColor?: ThemeColor;
};

const defaultColors: Partial<Record<keyof typeof variants, ThemeColor>> = {
  title: 'titleText',
  heading: 'titleText',
  subheading: 'titleText',
  caption: 'textSecondary',
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const color = theme[themeColor ?? defaultColors[type] ?? 'text'];

  return <Text style={[{ color }, variants[type], style]} {...rest} />;
}