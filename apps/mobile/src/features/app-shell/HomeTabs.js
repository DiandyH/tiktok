import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { theme } from "../../shared/styles/theme";

const tabs = ["Feed", "Upload", "Profile"];

export function HomeTabs({ activeTab, setActiveTab }) {
  return (
    <View style={styles.tabRow}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab}
          onPress={() => setActiveTab(tab)}
          style={[styles.tab, activeTab === tab ? styles.tabActive : null]}
        >
          <Text style={activeTab === tab ? styles.tabTextActive : styles.tabText}>{tab}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tabRow: {
    flexDirection: "row",
    backgroundColor: theme.colors.mutedSurface,
    borderRadius: theme.radius.md,
    padding: 4,
    marginBottom: theme.spacing.md
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.sm
  },
  tabActive: {
    backgroundColor: theme.colors.surface
  },
  tabText: {
    color: "#4f5d61",
    fontWeight: "500"
  },
  tabTextActive: {
    color: theme.colors.text,
    fontWeight: "700"
  }
});
