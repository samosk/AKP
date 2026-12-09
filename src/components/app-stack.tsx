import { Stack } from "expo-router";
import type { ComponentProps } from "react";

import { BackButton } from "@/components/buttons/back-button";

type StackProps = ComponentProps<typeof Stack>;

const defaultScreenOptions = {
  headerShadowVisible: false,
  headerLeft: ({ canGoBack }: { canGoBack?: boolean }) =>
    canGoBack ? <BackButton /> : null,
};

export function AppStack({ screenOptions, ...rest }: StackProps) {
  // Merge the defaults with whatever the caller passes, instead of letting
  // the caller's screenOptions replace them completely.
  const merged: StackProps["screenOptions"] =
    typeof screenOptions === "function"
      ? (args) => ({ ...defaultScreenOptions, ...screenOptions(args) })
      : { ...defaultScreenOptions, ...screenOptions };

  return <Stack screenOptions={merged} {...rest} />;
}