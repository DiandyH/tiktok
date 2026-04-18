import bcrypt from "bcryptjs";
import { ApiError } from "../../common/api-error.js";
import { AuthRepository } from "./auth.repository.js";

export class AuthService {
  constructor(private readonly repo: AuthRepository) {}

  async register(username: string, password: string): Promise<{ id: string; username: string; createdAt: string }> {
    const existing = await this.repo.findByUsername(username);
    if (existing) {
      throw new ApiError(409, "CONFLICT", "Username already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.repo.createUser({ username, passwordHash });

    return {
      id: user._id.toHexString(),
      username: user.username,
      createdAt: user.createdAt.toISOString()
    };
  }

  async login(username: string, password: string): Promise<{ id: string; username: string; createdAt: string }> {
    const user = await this.repo.findByUsername(username);
    if (!user) {
      throw new ApiError(401, "UNAUTHORIZED", "Invalid credentials");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new ApiError(401, "UNAUTHORIZED", "Invalid credentials");
    }

    return {
      id: user._id.toHexString(),
      username: user.username,
      createdAt: user.createdAt.toISOString()
    };
  }
}
