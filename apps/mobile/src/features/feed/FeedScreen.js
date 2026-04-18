import React from "react";
import { View, FlatList, Text, StyleSheet } from "react-native";
import { PrimaryButton } from "../../shared/components/PrimaryButton";
import { theme } from "../../shared/styles/theme";

export function FeedScreen({ feed, onRefresh, onLike, onFavorite }) {
  return (
    <View style={styles.section}>
      <PrimaryButton title="Refresh Feed" onPress={onRefresh} />
      <FlatList
        data={feed}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMeta}>{item.authorName}</Text>
            <Text style={styles.cardMeta}>Likes {item.likesCount} Favorites {item.favoritesCount}</Text>
            <View style={styles.row}>
              <PrimaryButton title="Like" variant="outline" onPress={() => onLike(item.id)} style={styles.actionButton} />
              <PrimaryButton title="Favorite" variant="outline" onPress={() => onFavorite(item.id)} style={styles.actionButton} />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    flex: 1
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: "#e3e7e5"
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
    marginBottom: 4
  },
  cardMeta: {
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  actionButton: {
    flex: 1
  }
});
