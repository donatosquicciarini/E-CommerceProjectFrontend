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

export type Brand = 'WINNING' | 'CLETO_REYES' | 'GRANT' | 'RIVAL' | 'HAYABUSA'
  | 'VENUM' | 'LEONE' | 'EVERLAST' | 'RDX';

export interface CategoriesDTO{
  id: number;
  name: string;
}

export interface ProductsDTO{
  id: number;
  categoryId: number;
  name: string;
  brand: Brand;
  description: string | null;
  price: number;
  imageUrl: string | null; //solo il nome del file
  active: boolean;
}

export interface CartItemsDTO {
  id: number;
  variantId: number;
  name: string;
  imageUrl: string | null;
  size: string;
  color: string;
  price: number;
  quantity: number;
  subtotal: number;
  available: boolean;
}

export interface CartsDTO {
  id: number;
  userId: number;
  updatedAt: string;
  items: CartItemsDTO[];
  total: number;
}

export const BRANDS: Brand[] = ['WINNING', 'CLETO_REYES', 'GRANT', 'RIVAL', 'HAYABUSA',
  'VENUM', 'LEONE', 'EVERLAST', 'RDX'];
