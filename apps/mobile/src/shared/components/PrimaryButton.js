import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { theme } from "../styles/theme";

export function PrimaryButton({ title, onPress, variant = "solid", style }) {
  const isOutline = variant === "outline";

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.base, isOutline ? styles.outline : styles.solid, style]}
      activeOpacity={0.85}
    >
      <Text style={isOutline ? styles.outlineText : styles.solidText}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: theme.spacing.md
  },
  solid: {
    backgroundColor: theme.colors.primary
  },
  outline: {
    borderWidth: 1,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface
  },
  solidText: {
    color: theme.colors.onPrimary,
    fontWeight: "600"
  },
  outlineText: {
    color: theme.colors.primary,
    fontWeight: "600"
  }
});
