import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

// Respect the OS "reduce motion" setting on web; assume motion is fine elsewhere.
export function reducedMotion(): boolean {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

// A mount fade + gentle rise. useNativeDriver is false because the target is
// web (react-native-web does not support the native driver).
export function useEntrance(delay = 0, distance = 10) {
  const reduce = reducedMotion();
  const value = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) {
      value.setValue(1);
      return;
    }
    const animation = Animated.timing(value, {
      toValue: 1,
      duration: 340,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [value, delay, reduce]);

  return {
    opacity: value,
    transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
  };
}
