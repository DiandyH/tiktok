import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { requireAuth } from "../../common/auth.js";
import { VideoRepository } from "../video/video.repository.js";
import { InteractionRepository } from "./interaction.repository.js";
import { InteractionService } from "./interaction.service.js";

const idParams = z.object({
  videoId: z.string().length(24)
});

const commentBody = z.object({
  content: z.string().min(1).max(400)
});

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(50).default(20)
});

export async function interactionRoutes(app: FastifyInstance): Promise<void> {
  const service = new InteractionService(new InteractionRepository(app.mongo), new VideoRepository(app.mongo));

  app.post("/videos/:videoId/like", { preHandler: [requireAuth] }, async (request, reply) => {
    const params = idParams.parse(request.params);
    const data = await service.toggleLike(request.authUser!.id, params.videoId);
    return reply.send({ success: true, data });
  });

  app.post("/videos/:videoId/favorite", { preHandler: [requireAuth] }, async (request, reply) => {
    const params = idParams.parse(request.params);
    const data = await service.toggleFavorite(request.authUser!.id, params.videoId);
    return reply.send({ success: true, data });
  });

  app.post("/videos/:videoId/comments", { preHandler: [requireAuth] }, async (request, reply) => {
    const params = idParams.parse(request.params);
    const body = commentBody.parse(request.body);
    const data = await service.createComment({
      userId: request.authUser!.id,
      username: request.authUser!.username,
      videoId: params.videoId,
      content: body.content
    });
    return reply.code(201).send({ success: true, data });
  });

  app.get("/videos/:videoId/comments", async (request, reply) => {
    const params = idParams.parse(request.params);
    const query = querySchema.parse(request.query);
    const data = await service.listComments(params.videoId, query.page, query.pageSize);
    return reply.send({ success: true, data: { items: data, page: query.page, pageSize: query.pageSize } });
  });
}
