import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../common/auth.js";
import { LocalFileStorageProvider } from "../../infrastructure/storage/local-file-storage.js";
import { InteractionRepository } from "../interaction/interaction.repository.js";
import { InteractionService } from "../interaction/interaction.service.js";
import { VideoRepository } from "../video/video.repository.js";
import { VideoService } from "../video/video.service.js";
import { ProfileService } from "./profile.service.js";

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(50).default(10)
});

export async function profileRoutes(app: FastifyInstance): Promise<void> {
  const videoRepo = new VideoRepository(app.mongo);
  const videoService = new VideoService(videoRepo, new LocalFileStorageProvider());
  const interactionService = new InteractionService(new InteractionRepository(app.mongo), videoRepo);
  const service = new ProfileService(videoService, interactionService);

  app.get("/me/videos", { preHandler: [requireAuth] }, async (request, reply) => {
    const query = querySchema.parse(request.query);
    const items = await service.myVideos(request.authUser!.id, query.page, query.pageSize);
    return reply.send({ success: true, data: { items, page: query.page, pageSize: query.pageSize } });
  });

  app.get("/me/favorites", { preHandler: [requireAuth] }, async (request, reply) => {
    const query = querySchema.parse(request.query);
    const items = await service.myFavorites(request.authUser!.id, query.page, query.pageSize);
    return reply.send({ success: true, data: { items, page: query.page, pageSize: query.pageSize } });
  });
}
