import { Colors, Spacing } from '@/constants/theme';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
  fullWidth?: boolean;
  variant?: 'standard' | 'card' | 'dropdown';
};

export function DynamicButton({
  label,
  onPress,
  fullWidth = true,
  variant = 'standard',
}: Props) {
    return(
        <TouchableOpacity
        accessibilityRole='button'
        activeOpacity={0.7}
        onPress={onPress}
        style={[
            styles.button,
            fullWidth ? styles.fullWidth : styles.autoWidth,
            variant !== 'standard' && styles.cardRadius,
            variant === 'dropdown' && styles.compactButton,
            ]}
        >
            <Text style={[
                styles.label,
                variant === 'dropdown' && styles.compactLabel,
            ]}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button : {
        backgroundColor: Colors.light.blue,
        borderRadius: 10,
        minHeight: 44, 
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.two,
        alignItems: 'center',
        justifyContent: 'center',
    },

    fullWidth: {
        width: '100%',
    },

    autoWidth: {
        alignSelf: 'flex-start',
    },

    cardRadius: {
        borderRadius: 8,
    },

    compactButton: {
        minHeight: 32,
        paddingVertical: Spacing.one,
    },

    label: {
        color: Colors.light.white,
        fontSize: 14,
        fontWeight: '600',
    },

    compactLabel: {
        fontSize: 12,
    },
});