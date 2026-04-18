import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../common/auth.js";
import { LocalFileStorageProvider } from "../../infrastructure/storage/local-file-storage.js";
import { VideoRepository } from "./video.repository.js";
import { VideoService } from "./video.service.js";

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(50).default(10)
});

const uploadBodySchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional()
});

export async function videoRoutes(app: FastifyInstance): Promise<void> {
  const repo = new VideoRepository(app.mongo);
  const service = new VideoService(repo, new LocalFileStorageProvider());

  app.get("/feed", async (request, reply) => {
    const query = querySchema.parse(request.query);
    const list = await service.feed(query.page, query.pageSize);
    return reply.send({ success: true, data: { page: query.page, pageSize: query.pageSize, items: list } });
  });

  app.post("/upload", { preHandler: [requireAuth] }, async (request, reply) => {
    const file = await request.file();
    if (!file) {
      return reply.code(400).send({ success: false, error: { code: "VALIDATION_ERROR", message: "File is required" } });
    }

    const fields = uploadBodySchema.parse({
      title: readFieldValue(file.fields.title),
      description: readFieldValue(file.fields.description)
    });
    const buffer = await file.toBuffer();

    const created = await service.upload({
      authorId: request.authUser!.id,
      authorName: request.authUser!.username,
      title: fields.title,
      description: fields.description,
      originalName: file.filename,
      mimeType: file.mimetype,
      buffer
    });

    return reply.code(201).send({ success: true, data: created });
  });
}

function readFieldValue(field: unknown): string | undefined {
  if (typeof field === "string") {
    return field;
  }

  if (field && typeof field === "object" && "value" in field) {
    const value = (field as { value?: unknown }).value;
    if (typeof value === "string") {
      return value;
    }
  }

  return undefined;
}
