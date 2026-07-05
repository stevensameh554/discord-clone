import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { reducedMotion } from '@/components/ui/motion';
import { radius } from '@/theme';

type Props = {
  color: string;
  size?: number;
  active?: boolean;
};

// A status dot. When active it emits a slow, breathing halo — used for online
// presence and the channel "live" indicator.
export function Pulse({ color, size = 9, active = true }: Props) {
  const value = useRef(new Animated.Value(0)).current;
  const reduce = reducedMotion();
  const animate = active && !reduce;

  useEffect(() => {
    if (!animate) {
      value.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(value, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, value]);

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      {animate ? (
        <Animated.View
          style={[
            styles.halo,
            {
              backgroundColor: color,
              opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
              transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }],
            },
          ]}
        />
      ) : null}
      <View style={[styles.dot, { backgroundColor: color, width: size, height: size }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: radius.pill,
  },
  dot: {
    borderRadius: radius.pill,
  },
});
