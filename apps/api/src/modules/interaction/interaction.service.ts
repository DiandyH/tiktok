import { ApiError } from "../../common/api-error.js";
import { VideoRepository } from "../video/video.repository.js";
import { InteractionRepository } from "./interaction.repository.js";

export class InteractionService {
  constructor(
    private readonly repo: InteractionRepository,
    private readonly videoRepo: VideoRepository
  ) {}

  async toggleLike(userId: string, videoId: string): Promise<{ liked: boolean }> {
    await this.ensureVideo(videoId);
    const liked = await this.repo.toggleLike(userId, videoId);
    return { liked };
  }

  async toggleFavorite(userId: string, videoId: string): Promise<{ favorited: boolean }> {
    await this.ensureVideo(videoId);
    const favorited = await this.repo.toggleFavorite(userId, videoId);
    return { favorited };
  }

  async createComment(input: { userId: string; username: string; videoId: string; content: string }) {
    await this.ensureVideo(input.videoId);
    return this.repo.createComment(input);
  }

  listComments(videoId: string, page: number, pageSize: number) {
    return this.repo.listComments(videoId, page, pageSize);
  }

  listFavoriteVideoIds(userId: string, page: number, pageSize: number) {
    return this.repo.listFavoriteVideoIds(userId, page, pageSize);
  }

  private async ensureVideo(videoId: string): Promise<void> {
    const video = await this.videoRepo.findById(videoId);
    if (!video) {
      throw new ApiError(404, "NOT_FOUND", "Video not found");
    }
  }
}
