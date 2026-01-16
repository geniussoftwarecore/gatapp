import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";

interface ListItemProps {
  title: string;
  subtitle?: string;
  rightText?: string;
  rightTextColor?: string;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ListItem({
  title,
  subtitle,
  rightText,
  rightTextColor,
  onPress,
  onEdit,
  onDelete,
}: ListItemProps) {
  const { theme } = useTheme();
  const backgroundColor = useSharedValue(theme.backgroundDefault);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: backgroundColor.value,
  }));

  const handlePressIn = () => {
    backgroundColor.value = withTiming(theme.backgroundSecondary, { duration: 100 });
  };

  const handlePressOut = () => {
    backgroundColor.value = withTiming(theme.backgroundDefault, { duration: 100 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.container,
        { borderBottomColor: theme.border },
        animatedStyle,
      ]}
    >
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <ThemedText type="body" style={styles.title}>
            {title}
          </ThemedText>
          {subtitle ? (
            <ThemedText
              type="small"
              style={[styles.subtitle, { color: theme.textSecondary }]}
            >
              {subtitle}
            </ThemedText>
          ) : null}
        </View>
        {rightText ? (
          <ThemedText
            type="body"
            style={[
              styles.rightText,
              { color: rightTextColor || theme.text },
            ]}
          >
            {rightText}
          </ThemedText>
        ) : null}
      </View>
      {(onEdit || onDelete) ? (
        <View style={styles.actions}>
          {onEdit ? (
            <Pressable
              onPress={onEdit}
              style={[styles.actionButton, { backgroundColor: theme.primary + "15" }]}
            >
              <Feather name="edit-2" size={16} color={theme.primary} />
            </Pressable>
          ) : null}
          {onDelete ? (
            <Pressable
              onPress={onDelete}
              style={[styles.actionButton, { backgroundColor: theme.danger + "15" }]}
            >
              <Feather name="trash-2" size={16} color={theme.danger} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
  },
  content: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  textContainer: {
    flex: 1,
    alignItems: "flex-end",
  },
  title: {
    textAlign: "right",
  },
  subtitle: {
    textAlign: "right",
    marginTop: 2,
  },
  rightText: {
    fontWeight: "600",
    marginRight: Spacing.md,
  },
  actions: {
    flexDirection: "row",
    marginRight: Spacing.md,
    gap: Spacing.sm,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
});
