import {Brand, Role } from './dto';

// dati inviati al backend (dto/input)

export interface LoginReq {
  username: string;
  password: string;
}

// registrazione, profilo, gestione utenti
export interface UsersReq {
  id?: number;        // solo in modifica
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;  // in modifica: assente = invariata
  role?: Role;        // il backend lo applica solo se la richiesta arriva da un ADMIN
}

export interface CategoriesReq {
  id?: number;
  name: string;
}

export interface ProductsReq{
  id?: number;
  categoryId: number;
  name: string;
  brand: Brand;
  description?: string;
  price: number;
  active: boolean;
}

export interface CartItemReq {
  id?: number;
  variantId?: number;
  quantity: number;
}