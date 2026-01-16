import React from "react";
import { StyleSheet, Pressable, ViewStyle, StyleProp } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";

type ButtonVariant = "primary" | "success" | "danger" | "secondary" | "outline";

interface ActionButtonProps {
  onPress?: () => void;
  title: string;
  icon?: keyof typeof Feather.glyphMap;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  compact?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ActionButton({
  onPress,
  title,
  icon,
  variant = "primary",
  style,
  disabled = false,
  compact = false,
}: ActionButtonProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const getBackgroundColor = () => {
    if (disabled) return theme.backgroundTertiary;
    switch (variant) {
      case "primary":
        return theme.primary;
      case "success":
        return theme.success;
      case "danger":
        return theme.danger;
      case "secondary":
        return theme.backgroundSecondary;
      case "outline":
        return "transparent";
      default:
        return theme.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.textSecondary;
    switch (variant) {
      case "secondary":
        return theme.text;
      case "outline":
        return theme.primary;
      default:
        return "#FFFFFF";
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = withSpring(0.96);
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      scale.value = withSpring(1);
    }
  };

  const handlePress = () => {
    if (!disabled && onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[
        styles.button,
        compact ? styles.buttonCompact : null,
        {
          backgroundColor: getBackgroundColor(),
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderColor: variant === "outline" ? theme.primary : undefined,
        },
        style,
        animatedStyle,
      ]}
    >
      {icon ? (
        <Feather
          name={icon}
          size={compact ? 16 : 18}
          color={getTextColor()}
          style={styles.icon}
        />
      ) : null}
      <ThemedText
        type={compact ? "small" : "body"}
        style={[styles.text, { color: getTextColor() }]}
      >
        {title}
      </ThemedText>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.md,
    minWidth: 100,
  },
  buttonCompact: {
    height: 40,
    paddingHorizontal: Spacing.lg,
    minWidth: 80,
  },
  text: {
    fontWeight: "600",
  },
  icon: {
    marginLeft: Spacing.sm,
  },
});
