import { ObjectId, type Collection, type Db, type WithId } from "mongodb";

type VideoDoc = {
  authorId: string;
  authorName: string;
  title: string;
  description?: string;
  relativePath: string;
  publicUrlPath: string;
  likesCount: number;
  favoritesCount: number;
  commentsCount: number;
  createdAt: Date;
};

export class VideoRepository {
  private readonly videos: Collection<VideoDoc>;

  constructor(db: Db) {
    this.videos = db.collection<VideoDoc>("videos");
  }

  async create(input: Omit<VideoDoc, "likesCount" | "favoritesCount" | "commentsCount" | "createdAt">): Promise<WithId<VideoDoc>> {
    const payload: VideoDoc = {
      ...input,
      likesCount: 0,
      favoritesCount: 0,
      commentsCount: 0,
      createdAt: new Date()
    };

    const result = await this.videos.insertOne(payload);
    return { _id: result.insertedId as ObjectId, ...payload };
  }

  listFeed(limit: number, skip: number): Promise<WithId<VideoDoc>[]> {
    return this.videos.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray();
  }

  listByAuthor(authorId: string, limit: number, skip: number): Promise<WithId<VideoDoc>[]> {
    return this.videos.find({ authorId }).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray();
  }

  findById(videoId: string): Promise<WithId<VideoDoc> | null> {
    return this.videos.findOne({ _id: new ObjectId(videoId) });
  }

  updateCounters(videoId: string, changes: Partial<Pick<VideoDoc, "likesCount" | "favoritesCount" | "commentsCount">>): Promise<void> {
    return this.videos
      .updateOne({ _id: new ObjectId(videoId) }, { $set: changes })
      .then(() => undefined);
  }

  listByIds(ids: string[]): Promise<WithId<VideoDoc>[]> {
    const objectIds = ids.map((id) => new ObjectId(id));
    return this.videos.find({ _id: { $in: objectIds } }).toArray();
  }
}
