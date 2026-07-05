import { StyleSheet, Text, View } from 'react-native';
import { colors, initials as toInitials, serverTint } from '@/theme';

type Props = {
  seed: string;
  label: string;
  size?: number;
  cornerRadius?: number;
};

// A two-tone rounded-square avatar. A second tint bleeds in from the corner to
// fake a soft gradient without pulling in a gradient dependency.
export function Avatar({ seed, label, size = 46, cornerRadius = 15 }: Props) {
  const [base, accent] = serverTint(seed);
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: cornerRadius, backgroundColor: base }]}>
      <View
        style={{
          position: 'absolute',
          right: -size * 0.28,
          bottom: -size * 0.28,
          width: size * 0.9,
          height: size * 0.9,
          borderRadius: size,
          backgroundColor: accent,
          opacity: 0.85,
        }}
      />
      <Text style={[styles.text, { fontSize: size * 0.32 }]}>{toInitials(label)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: colors.textPrimary,
    fontWeight: '900',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
