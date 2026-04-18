import React, { useMemo, useState } from "react";
import { apiRequest, setToken } from "./services/api-client";
import { AuthScreen } from "./features/auth/AuthScreen";
import { MainScreen } from "./features/app-shell/MainScreen";

export default function App() {
  const [activeTab, setActiveTab] = useState("Feed");
  const [auth, setAuth] = useState({ username: "", password: "", token: "" });
  const [feed, setFeed] = useState([]);
  const [myVideos, setMyVideos] = useState([]);
  const [myFavorites, setMyFavorites] = useState([]);
  const [uploadTitle, setUploadTitle] = useState("");

  const isLogin = useMemo(() => Boolean(auth.token), [auth.token]);

  const login = async () => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: auth.username, password: auth.password })
    });
    setToken(data.token);
    setAuth((s) => ({ ...s, token: data.token }));
  };

  const register = async () => {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username: auth.username, password: auth.password })
    });
    setToken(data.token);
    setAuth((s) => ({ ...s, token: data.token }));
  };

  const loadFeed = async () => {
    const data = await apiRequest("/videos/feed?page=1&pageSize=20");
    setFeed(data.items);
  };

  const loadProfile = async () => {
    const [videos, favorites] = await Promise.all([
      apiRequest("/profile/me/videos?page=1&pageSize=20"),
      apiRequest("/profile/me/favorites?page=1&pageSize=20")
    ]);
    setMyVideos(videos.items);
    setMyFavorites(favorites.items);
  };

  const like = async (id) => {
    await apiRequest(`/interactions/videos/${id}/like`, { method: "POST" });
    await loadFeed();
  };

  const favorite = async (id) => {
    await apiRequest(`/interactions/videos/${id}/favorite`, { method: "POST" });
    await loadFeed();
  };

  if (!isLogin) {
    return (
      <AuthScreen auth={auth} setAuth={setAuth} onLogin={login} onRegister={register} />
    );
  }

  return (
    <MainScreen
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      feed={feed}
      loadFeed={loadFeed}
      like={like}
      favorite={favorite}
      uploadTitle={uploadTitle}
      setUploadTitle={setUploadTitle}
      token={auth.token}
      myVideos={myVideos}
      myFavorites={myFavorites}
      loadProfile={loadProfile}
    />
  );
}
