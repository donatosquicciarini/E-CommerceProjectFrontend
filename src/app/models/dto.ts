// stessi valori dell'enum Roles del backend
export type Role = 'USER' | 'ADMIN';

export interface LoginReq {
  username: string;
  password: string;
}

export interface LoginDTO {
  id: number;
  username: string;
  role: Role;
  accessToken: string;
}

export interface MeDTO {
  id: number;
  username: string;
  role: Role;
  cartSize: number;
}