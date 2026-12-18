import {Brand, Color, Role, Size } from './dto';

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

export interface ProductsVariantReq {
  id?: number;        // solo in modifica
  productId: number;  // in modifica il backend lo ignora
  size: Size;         // si sceglie solo in creazione
  color: Color;
  stockQuantity: number;
  active?: boolean;
}

export interface ReviewsReq {
  id?: number;        // solo in modifica
  productId: number;  // serve solo in creazione
  rating: number;     // da 1 a 5
  comment?: string;   // massimo 1000 caratteri
}

export interface CartItemReq {
  id?: number;
  variantId?: number;
  quantity: number;
}

// checkout (createFromCart) e modifica indirizzo (update)
export interface OrdersReq {
  id?: number;               // solo in modifica
  shippingAddress?: string;
}