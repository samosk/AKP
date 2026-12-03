import { Stack } from 'expo-router';
import type { ComponentProps } from 'react';

import { BackButton } from '@/components/back-button';

export function AppStack(props: ComponentProps<typeof Stack>) {
    return (
        <Stack
            screenOptions={{
                headerShadowVisible: false,
                headerLeft: ({ canGoBack }) => (canGoBack ? <BackButton /> : null),
            }}
            {...props}
        />
    );
}