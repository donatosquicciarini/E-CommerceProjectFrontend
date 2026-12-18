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

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type Color = 'BIANCO' | 'NERO' | 'ROSSO' | 'BLU' | 'VERDE' | 'GIALLO'
  | 'ARANCIONE' | 'ROSSA' | 'GRIGIO' | 'CASTANO' | 'MARRONE' | 'AZZURRO';

export interface ResponseDTO {
  msg: string;
}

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

export interface ProductsVariantDTO {
  id: number;
  productId: number;
  size: Size;
  color: Color;
  stockQuantity: number;
  active: boolean;
}

export interface ReviewsDTO {
  id: number;
  rating: number;
  comment: string | null;
  reviewDate: string;
  userId: number;
  username: string;
  productId: number;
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

// stessi valori degli enum Size e Color del backend
export const SIZES: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const COLORS: Color[] = ['BIANCO', 'NERO', 'ROSSO', 'BLU', 'VERDE', 'GIALLO',
  'ARANCIONE', 'ROSSA', 'GRIGIO', 'CASTANO', 'MARRONE', 'AZZURRO'];

  // stessi valori dell'enum OrderStatus del backend
export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export const ORDER_STATUSES: OrderStatus[] = ['PENDING_PAYMENT', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export interface OrderItemsDTO {
  id: number;
  orderId: number;
  variant: ProductsVariantDTO;
  productName: string | null;
  imageUrl: string | null;      // solo il nome del file, come in ProductsDTO
  quantity: number;
  purchasePrice: number;        // prezzo al momento dell'acquisto
}

export interface OrdersDTO {
  id: number;
  user: UsersDTO;
  orderDate: string;            // LocalDateTime arriva come "2026-12-17T19:30:00"
  status: OrderStatus;
  total: number;
  shippingAddress: string;
  items: OrderItemsDTO[];
}
