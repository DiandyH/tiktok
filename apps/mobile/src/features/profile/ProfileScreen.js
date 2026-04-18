import React from "react";
import { View, FlatList, Text, StyleSheet } from "react-native";
import { PrimaryButton } from "../../shared/components/PrimaryButton";
import { theme } from "../../shared/styles/theme";

export function ProfileScreen({ myVideos, myFavorites, onLoad }) {
  return (
    <View style={styles.section}>
      <PrimaryButton title="Load Profile Data" onPress={onLoad} />
      <Text style={styles.subtitle}>My Videos</Text>
      <FlatList
        data={myVideos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Text style={styles.line}>{item.title}</Text>}
      />
      <Text style={styles.subtitle}>My Favorites</Text>
      <FlatList
        data={myFavorites}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Text style={styles.line}>{item.title}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    flex: 1
  },
  subtitle: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    fontSize: 18,
    fontWeight: "600",
    color: theme.colors.text
  },
  line: {
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: "#e3e7e5",
    color: theme.colors.text
  }
});
