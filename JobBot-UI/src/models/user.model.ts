export default class User {
  id: number;
  username: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  username: string;
  workEligible?: boolean;
  citizen?: boolean;
  visaType?: string;
  idCardNumber?: string;
}

export interface SessionResponse {
  status: string;
  message: string;
  payload: { userId: number };
}
