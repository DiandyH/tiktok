import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, ObjectId } from "mongodb";

let mongod: MongoMemoryServer;
let client: MongoClient;
let app: Awaited<ReturnType<typeof import("./app.js")["buildApp"]>>;
let token = "";
let videoId = "";

beforeAll(async () => {
  const tmpStorage = await mkdtemp(path.join(os.tmpdir(), "tiktok-storage-"));
  process.env.JWT_SECRET = "test-secret-12345";
  process.env.STORAGE_ROOT = tmpStorage;
  process.env.PUBLIC_BASE_URL = "http://localhost:3000";

  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri("tiktok_test_interactions");
  process.env.DB_NAME = "tiktok_test_interactions";

  client = new MongoClient(process.env.MONGO_URI);
  await client.connect();

  const db = client.db(process.env.DB_NAME);
  const userId = new ObjectId();
  await db.collection("users").insertOne({
    _id: userId,
    username: "tester_b",
    passwordHash: "hash",
    createdAt: new Date()
  });

  const insertedVideo = await db.collection("videos").insertOne({
    authorId: userId.toHexString(),
    authorName: "tester_b",
    title: "Video A",
    description: "A",
    relativePath: "videos/a.mp4",
    publicUrlPath: "/static/videos/a.mp4",
    likesCount: 0,
    favoritesCount: 0,
    commentsCount: 0,
    createdAt: new Date()
  });
  videoId = insertedVideo.insertedId.toHexString();

  const { buildApp } = await import("./app.js");
  app = await buildApp({ mongoDb: db });

  const loginRes = await app.inject({
    method: "POST",
    url: "/api/v1/auth/register",
    payload: { username: "tester_flow", password: "pass1234" }
  });
  token = loginRes.json().data.token as string;
});

afterAll(async () => {
  await app.close();
  await client.close();
  await mongod.stop();
  await rm(process.env.STORAGE_ROOT!, { recursive: true, force: true });
});

describe("interaction and profile integration", () => {
  it("like, favorite and comment should work with auth", async () => {
    const likeRes = await app.inject({
      method: "POST",
      url: `/api/v1/interactions/videos/${videoId}/like`,
      headers: { authorization: `Bearer ${token}` }
    });
    expect(likeRes.statusCode).toBe(200);
    expect(likeRes.json().data.liked).toBe(true);

    const favoriteRes = await app.inject({
      method: "POST",
      url: `/api/v1/interactions/videos/${videoId}/favorite`,
      headers: { authorization: `Bearer ${token}` }
    });
    expect(favoriteRes.statusCode).toBe(200);
    expect(favoriteRes.json().data.favorited).toBe(true);

    const commentRes = await app.inject({
      method: "POST",
      url: `/api/v1/interactions/videos/${videoId}/comments`,
      headers: { authorization: `Bearer ${token}` },
      payload: { content: "great" }
    });
    expect(commentRes.statusCode).toBe(201);
    expect(commentRes.json().data.content).toBe("great");
  });

  it("profile favorites should include favorited video", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/profile/me/favorites?page=1&pageSize=10",
      headers: { authorization: `Bearer ${token}` }
    });

    expect(res.statusCode).toBe(200);
    const items = res.json().data.items as Array<{ id: string }>;
    expect(items.some((item) => item.id === videoId)).toBe(true);
  });
});
