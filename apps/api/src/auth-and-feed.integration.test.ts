import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient } from "mongodb";

let mongod: MongoMemoryServer;
let client: MongoClient;
let app: Awaited<ReturnType<typeof import("./app.js")["buildApp"]>>;

beforeAll(async () => {
  const tmpStorage = await mkdtemp(path.join(os.tmpdir(), "tiktok-storage-"));
  process.env.JWT_SECRET = "test-secret-12345";
  process.env.STORAGE_ROOT = tmpStorage;
  process.env.PUBLIC_BASE_URL = "http://localhost:3000";

  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri("tiktok_test");
  process.env.DB_NAME = "tiktok_test";

  client = new MongoClient(process.env.MONGO_URI);
  await client.connect();

  const { buildApp } = await import("./app.js");
  app = await buildApp({ mongoDb: client.db(process.env.DB_NAME) });
});

afterAll(async () => {
  await app.close();
  await client.close();
  await mongod.stop();
  await rm(process.env.STORAGE_ROOT!, { recursive: true, force: true });
});

describe("auth and feed integration", () => {
  it("register then login should return token", async () => {
    const registerRes = await app.inject({
      method: "POST",
      url: "/api/v1/auth/register",
      payload: {
        username: "tester_a",
        password: "pass1234"
      }
    });

    expect(registerRes.statusCode).toBe(200);
    const registerJson = registerRes.json();
    expect(registerJson.success).toBe(true);
    expect(registerJson.data.token).toBeTypeOf("string");

    const loginRes = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: {
        username: "tester_a",
        password: "pass1234"
      }
    });

    expect(loginRes.statusCode).toBe(200);
    const loginJson = loginRes.json();
    expect(loginJson.success).toBe(true);
    expect(loginJson.data.token).toBeTypeOf("string");
  });

  it("feed should return paged list", async () => {
    const feedRes = await app.inject({
      method: "GET",
      url: "/api/v1/videos/feed?page=1&pageSize=10"
    });

    expect(feedRes.statusCode).toBe(200);
    const feedJson = feedRes.json();
    expect(feedJson.success).toBe(true);
    expect(feedJson.data).toHaveProperty("items");
    expect(Array.isArray(feedJson.data.items)).toBe(true);
  });
});
