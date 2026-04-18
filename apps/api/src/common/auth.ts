import type { FastifyReply, FastifyRequest } from "fastify";
import { ApiError } from "./api-error.js";

export type AuthUser = {
  id: string;
  username: string;
};

declare module "fastify" {
  interface FastifyRequest {
    authUser?: AuthUser;
  }
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    await request.jwtVerify<{ id: string; username: string }>();
    const jwtUser = request.user as { id?: string; username?: string };
    if (!jwtUser.id || !jwtUser.username) {
      throw new Error("Invalid token payload");
    }

    request.authUser = {
      id: jwtUser.id,
      username: jwtUser.username
    };
  } catch {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required");
  }

  if (!request.authUser) {
    reply.code(401);
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required");
  }
}
