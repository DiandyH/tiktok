import React from "react";
import { SafeAreaView, StyleSheet } from "react-native";
import { HomeTabs } from "./HomeTabs";
import { FeedScreen } from "../feed/FeedScreen";
import { UploadScreen } from "../upload/UploadScreen";
import { ProfileScreen } from "../profile/ProfileScreen";
import { theme } from "../../shared/styles/theme";

export function MainScreen(props) {
  const {
    activeTab,
    setActiveTab,
    feed,
    loadFeed,
    like,
    favorite,
    uploadTitle,
    setUploadTitle,
    token,
    myVideos,
    myFavorites,
    loadProfile
  } = props;

  return (
    <SafeAreaView style={styles.container}>
      <HomeTabs activeTab={activeTab} setActiveTab={setActiveTab} />
      {activeTab === "Feed" ? <FeedScreen feed={feed} onRefresh={loadFeed} onLike={like} onFavorite={favorite} /> : null}
      {activeTab === "Upload" ? <UploadScreen uploadTitle={uploadTitle} setUploadTitle={setUploadTitle} token={token} /> : null}
      {activeTab === "Profile" ? <ProfileScreen myVideos={myVideos} myFavorites={myFavorites} onLoad={loadProfile} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md
  }
});
