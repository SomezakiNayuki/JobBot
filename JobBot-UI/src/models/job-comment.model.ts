import User from './user.model';

export interface JobComment {
  id: number;
  author: User;
  replyToUser?: User | null;
  content: string;
}
