import { ApiError } from "../../common/api-error.js";
import { env } from "../../config/env.js";
import type { VideoStorageProvider } from "../../infrastructure/storage/video-storage-provider.js";
import { VideoRepository } from "./video.repository.js";

export class VideoService {
  constructor(
    private readonly repo: VideoRepository,
    private readonly storage: VideoStorageProvider
  ) {}

  async upload(input: {
    authorId: string;
    authorName: string;
    title: string;
    description?: string;
    originalName: string;
    mimeType: string;
    buffer: Buffer;
  }) {
    if (!input.mimeType.startsWith("video/")) {
      throw new ApiError(400, "VALIDATION_ERROR", "Only video files are accepted");
    }

    const stored = await this.storage.saveVideo({
      originalName: input.originalName,
      mimeType: input.mimeType,
      buffer: input.buffer
    });

    const video = await this.repo.create({
      authorId: input.authorId,
      authorName: input.authorName,
      title: input.title,
      description: input.description,
      relativePath: stored.relativePath,
      publicUrlPath: stored.publicUrlPath
    });

    return this.toView(video);
  }

  async feed(page: number, pageSize: number) {
    const skip = (page - 1) * pageSize;
    const rows = await this.repo.listFeed(pageSize, skip);
    return rows.map((row) => this.toView(row));
  }

  async byAuthor(authorId: string, page: number, pageSize: number) {
    const skip = (page - 1) * pageSize;
    const rows = await this.repo.listByAuthor(authorId, pageSize, skip);
    return rows.map((row) => this.toView(row));
  }

  async byIds(ids: string[]) {
    if (ids.length === 0) {
      return [];
    }

    const rows = await this.repo.listByIds(ids);
    const mapped = new Map(rows.map((row) => [row._id.toHexString(), this.toView(row)]));
    return ids.map((id) => mapped.get(id)).filter(Boolean);
  }

  toView(row: {
    _id: { toHexString(): string };
    authorId: string;
    authorName: string;
    title: string;
    description?: string;
    publicUrlPath: string;
    likesCount: number;
    favoritesCount: number;
    commentsCount: number;
    createdAt: Date;
  }) {
    return {
      id: row._id.toHexString(),
      authorId: row.authorId,
      authorName: row.authorName,
      title: row.title,
      description: row.description,
      videoUrl: `${env.PUBLIC_BASE_URL}${row.publicUrlPath}`,
      likesCount: row.likesCount,
      favoritesCount: row.favoritesCount,
      commentsCount: row.commentsCount,
      createdAt: row.createdAt.toISOString()
    };
  }
}
