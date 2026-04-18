import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";

const schema = z.object({
  username: z.string().min(3).max(32),
  password: z.string().min(6).max(64)
});

export async function authRoutes(app: FastifyInstance): Promise<void> {
  const repo = new AuthRepository(app.mongo);
  const service = new AuthService(repo);

  app.post("/register", async (request, reply) => {
    const body = schema.parse(request.body);
    const user = await service.register(body.username, body.password);
    const token = app.jwt.sign({ id: user.id, username: user.username });
    return reply.send({ success: true, data: { token, user } });
  });

  app.post("/login", async (request, reply) => {
    const body = schema.parse(request.body);
    const user = await service.login(body.username, body.password);
    const token = app.jwt.sign({ id: user.id, username: user.username });
    return reply.send({ success: true, data: { token, user } });
  });
}
