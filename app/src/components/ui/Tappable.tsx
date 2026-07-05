import { ReactNode, useRef } from 'react';
import { Animated, Pressable, PressableStateCallbackType, StyleProp, ViewStyle } from 'react-native';

type Props = {
  onPress?: () => void;
  disabled?: boolean;
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  children: ReactNode;
};

// A pressable that scales on press and (on web) reveals a hover style.
export function Tappable({ onPress, disabled, scaleTo = 0.96, style, hoverStyle, accessibilityLabel, children }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const spring = (to: number) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: false, speed: 40, bounciness: 6 }).start();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      onPressIn={() => spring(scaleTo)}
      onPressOut={() => spring(1)}
    >
      {(state: PressableStateCallbackType) => {
        const hovered = (state as { hovered?: boolean }).hovered;
        return (
          <Animated.View style={[style, hovered && !disabled ? hoverStyle : null, { transform: [{ scale }] }]}>
            {children}
          </Animated.View>
        );
      }}
    </Pressable>
  );
}
