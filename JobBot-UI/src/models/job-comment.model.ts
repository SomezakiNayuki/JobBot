import User from './user.model';

export interface JobComment {
  id: number;
  author: Pick<User, 'id' | 'username'>;
  replyToUser: Pick<User, 'id' | 'username'> | null;
  content: string;
}
