import { Product } from './product.model';

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
}

export interface Order {
  id?: string;
  userId: string;
  username: string;
  email: string;
  items: CartItem[];
  total: number;
  orderNumber: string;
  status: 'Pendiente' | 'Confirmado' | 'En elaboración' | 'Enviado' | 'Entregado' | 'Cancelado';
  createdAt: string;
}

export interface AddToCartProduct extends Product {
  category: string;
}