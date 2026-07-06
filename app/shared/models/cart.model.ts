import { Product } from './product.model';

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface Order {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  notes?: string;
  items: CartItem[];
  total: number;
  status: 'Pendiente' | 'En preparación' | 'Enviado' | 'Entregado' | 'Cancelado';
  createdAt?: any;
  updatedAt?: any;
}
