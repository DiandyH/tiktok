import { ObjectId, type Collection, type Db } from "mongodb";

type LikeDoc = { userId: string; videoId: string; createdAt: Date };
type FavoriteDoc = { userId: string; videoId: string; createdAt: Date };
type CommentDoc = { videoId: string; userId: string; username: string; content: string; createdAt: Date };
type VideoDoc = { likesCount: number; favoritesCount: number; commentsCount: number };

export class InteractionRepository {
  private readonly likes: Collection<LikeDoc>;
  private readonly favorites: Collection<FavoriteDoc>;
  private readonly comments: Collection<CommentDoc>;
  private readonly videos: Collection<VideoDoc>;

  constructor(db: Db) {
    this.likes = db.collection<LikeDoc>("likes");
    this.favorites = db.collection<FavoriteDoc>("favorites");
    this.comments = db.collection<CommentDoc>("comments");
    this.videos = db.collection<VideoDoc>("videos");
  }

  async toggleLike(userId: string, videoId: string): Promise<boolean> {
    const existing = await this.likes.findOne({ userId, videoId });
    if (existing) {
      await this.likes.deleteOne({ _id: existing._id });
      await this.videos.updateOne({ _id: new ObjectId(videoId) }, { $inc: { likesCount: -1 } });
      return false;
    }

    await this.likes.insertOne({ userId, videoId, createdAt: new Date() });
    await this.videos.updateOne({ _id: new ObjectId(videoId) }, { $inc: { likesCount: 1 } });
    return true;
  }

  async toggleFavorite(userId: string, videoId: string): Promise<boolean> {
    const existing = await this.favorites.findOne({ userId, videoId });
    if (existing) {
      await this.favorites.deleteOne({ _id: existing._id });
      await this.videos.updateOne({ _id: new ObjectId(videoId) }, { $inc: { favoritesCount: -1 } });
      return false;
    }

    await this.favorites.insertOne({ userId, videoId, createdAt: new Date() });
    await this.videos.updateOne({ _id: new ObjectId(videoId) }, { $inc: { favoritesCount: 1 } });
    return true;
  }

  async createComment(input: { userId: string; username: string; videoId: string; content: string }) {
    const payload = { ...input, createdAt: new Date() };
    const result = await this.comments.insertOne(payload);
    await this.videos.updateOne({ _id: new ObjectId(input.videoId) }, { $inc: { commentsCount: 1 } });

    return {
      id: result.insertedId.toHexString(),
      ...payload
    };
  }

  async listComments(videoId: string, page: number, pageSize: number) {
    const skip = (page - 1) * pageSize;
    const rows = await this.comments.find({ videoId }).sort({ createdAt: -1 }).skip(skip).limit(pageSize).toArray();
    return rows.map((row) => ({
      id: row._id.toHexString(),
      videoId: row.videoId,
      userId: row.userId,
      username: row.username,
      content: row.content,
      createdAt: row.createdAt.toISOString()
    }));
  }

  async listFavoriteVideoIds(userId: string, page: number, pageSize: number): Promise<string[]> {
    const skip = (page - 1) * pageSize;
    const rows = await this.favorites.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(pageSize).toArray();
    return rows.map((row) => row.videoId);
  }
}
