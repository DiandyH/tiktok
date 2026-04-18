import path from "node:path";
import { mkdir } from "node:fs/promises";
import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import type { Db } from "mongodb";
import { ApiError } from "./common/api-error.js";
import { env } from "./config/env.js";
import { connectMongo, closeMongo } from "./infrastructure/db/mongo.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { interactionRoutes } from "./modules/interaction/interaction.routes.js";
import { profileRoutes } from "./modules/profile/profile.routes.js";
import { videoRoutes } from "./modules/video/video.routes.js";

export type BuildAppOptions = {
  mongoDb?: Db;
};

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: true,
    credentials: true
  });

  await app.register(jwt, {
    secret: env.JWT_SECRET
  });

  await app.register(multipart, {
    limits: {
      fileSize: 1024 * 1024 * 200
    }
  });

  const storageRoot = path.resolve(process.cwd(), env.STORAGE_ROOT);
  await mkdir(storageRoot, { recursive: true });
  await app.register(fastifyStatic, {
    root: storageRoot,
    prefix: "/static/"
  });

  const internalMongoConnection = !options.mongoDb;
  app.mongo = options.mongoDb ?? (await connectMongo());

  app.get("/health", async () => ({ success: true, data: { status: "ok" } }));

  await app.register(authRoutes, { prefix: "/api/v1/auth" });
  await app.register(videoRoutes, { prefix: "/api/v1/videos" });
  await app.register(interactionRoutes, { prefix: "/api/v1/interactions" });
  await app.register(profileRoutes, { prefix: "/api/v1/profile" });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ApiError) {
      return reply.code(error.statusCode).send({
        success: false,
        error: {
          code: error.code,
          message: error.message
        }
      });
    }

    if (typeof error === "object" && error !== null && "name" in error && error.name === "ZodError") {
      return reply.code(400).send({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid input"
        }
      });
    }

    app.log.error(error);
    return reply.code(500).send({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Unexpected server error"
      }
    });
  });

  if (internalMongoConnection) {
    app.addHook("onClose", async () => {
      await closeMongo();
    });
  }

  return app;
}
