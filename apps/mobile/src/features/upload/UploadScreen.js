import React from "react";
import { View, TextInput, Alert, StyleSheet } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { PrimaryButton } from "../../shared/components/PrimaryButton";
import { API_BASE_URL } from "../../config/api";
import { theme } from "../../shared/styles/theme";

export function UploadScreen({ uploadTitle, setUploadTitle, token }) {
  const upload = async () => {
    const picked = await DocumentPicker.getDocumentAsync({ type: "video/*" });
    if (picked.canceled) {
      return;
    }

    const form = new FormData();
    form.append("title", uploadTitle || "Untitled");
    form.append("file", {
      uri: picked.assets[0].uri,
      name: picked.assets[0].name,
      type: picked.assets[0].mimeType || "video/mp4"
    });

    const res = await fetch(`${API_BASE_URL}/videos/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: form
    });

    if (!res.ok) {
      const json = await res.json();
      throw new Error(json?.error?.message || "Upload failed");
    }

    Alert.alert("Upload", "Video uploaded successfully");
  };

  return (
    <View style={styles.section}>
      <TextInput
        placeholder="Video title"
        value={uploadTitle}
        onChangeText={setUploadTitle}
        style={styles.input}
      />
      <PrimaryButton title="Pick and Upload Video" onPress={upload} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    flex: 1
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface
  }
});
