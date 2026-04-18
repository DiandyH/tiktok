import type { Collection, Db, ObjectId, WithId } from "mongodb";

type UserDoc = {
  username: string;
  passwordHash: string;
  createdAt: Date;
};

export class AuthRepository {
  private readonly users: Collection<UserDoc>;

  constructor(db: Db) {
    this.users = db.collection<UserDoc>("users");
  }

  findByUsername(username: string): Promise<WithId<UserDoc> | null> {
    return this.users.findOne({ username });
  }

  async createUser(input: { username: string; passwordHash: string }): Promise<WithId<UserDoc>> {
    const payload: UserDoc = {
      username: input.username,
      passwordHash: input.passwordHash,
      createdAt: new Date()
    };

    const result = await this.users.insertOne(payload);
    return {
      _id: result.insertedId as ObjectId,
      ...payload
    };
  }
}
