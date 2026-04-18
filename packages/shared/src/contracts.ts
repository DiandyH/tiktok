export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiFailure = {
  success: false;
  error: {
    code: string;
    message: string;
  };
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type LoginRequest = {
  username: string;
  password: string;
};

export type AuthResponse = {
  token: string;
  user: {
    id: string;
    username: string;
    createdAt: string;
  };
};

export type VideoItem = {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  description?: string;
  videoUrl: string;
  likesCount: number;
  favoritesCount: number;
  commentsCount: number;
  createdAt: string;
};

export type CommentItem = {
  id: string;
  videoId: string;
  userId: string;
  username: string;
  content: string;
  createdAt: string;
};
