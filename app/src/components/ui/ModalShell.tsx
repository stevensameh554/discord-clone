import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet } from 'react-native';
import { colors, radius, shadowCard, space } from '@/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: number;
};

export function ModalShell({ visible, onClose, children, maxWidth = 460 }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        {visible ? (
          <Card maxWidth={maxWidth} onClose={onClose}>
            {children}
          </Card>
        ) : null}
      </Pressable>
    </Modal>
  );
}

function Card({ maxWidth, children }: { maxWidth: number; onClose: () => void; children: ReactNode }) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(value, { toValue: 1, useNativeDriver: false, speed: 16, bounciness: 5 }).start();
  }, [value]);

  return (
    <Animated.View
      style={[
        styles.card,
        shadowCard,
        {
          maxWidth,
          opacity: value,
          transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }],
        },
      ]}
    >
      <Pressable onPress={() => undefined} style={styles.inner}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
  },
  card: {
    width: '100%',
    maxHeight: '88%',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  inner: {
    padding: space.lg,
  },
});
