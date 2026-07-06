export interface User {
  uid?: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  createdAt?: any;
  updatedAt?: any;
}

export interface Session {
  uid?: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
}