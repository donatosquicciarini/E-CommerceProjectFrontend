// dati ricevuti dal backend (dto/output); quelli inviati sono in dto-input.ts

// stessi valori dell'enum Roles del backend
export type Role = 'USER' | 'ADMIN';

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

// dati ricevuti: la password non arriva mai
export interface UsersDTO {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}
