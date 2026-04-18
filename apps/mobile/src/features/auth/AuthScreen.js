import React from "react";
import { SafeAreaView, Text, TextInput, View, StyleSheet } from "react-native";
import { PrimaryButton } from "../../shared/components/PrimaryButton";
import { theme } from "../../shared/styles/theme";

export function AuthScreen({ auth, setAuth, onLogin, onRegister }) {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>TikTok Local MVP</Text>
      <TextInput
        placeholder="Username"
        value={auth.username}
        onChangeText={(username) => setAuth((s) => ({ ...s, username }))}
        style={styles.input}
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Password"
        value={auth.password}
        onChangeText={(password) => setAuth((s) => ({ ...s, password }))}
        style={styles.input}
        secureTextEntry
      />
      <View style={styles.row}>
        <PrimaryButton title="Login" onPress={onLogin} style={styles.grow} />
        <PrimaryButton title="Register" variant="outline" onPress={onRegister} style={styles.grow} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: theme.spacing.lg,
    color: theme.colors.text
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  grow: {
    flex: 1
  }
});
