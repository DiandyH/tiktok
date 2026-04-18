import { InteractionService } from "../interaction/interaction.service.js";
import { VideoService } from "../video/video.service.js";

export class ProfileService {
  constructor(
    private readonly videoService: VideoService,
    private readonly interactionService: InteractionService
  ) {}

  myVideos(userId: string, page: number, pageSize: number) {
    return this.videoService.byAuthor(userId, page, pageSize);
  }

  async myFavorites(userId: string, page: number, pageSize: number) {
    const ids = await this.interactionService.listFavoriteVideoIds(userId, page, pageSize);
    return this.videoService.byIds(ids as string[]);
  }
}
