import { Injectable, inject, signal } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  addDoc,
  query,
  orderBy,
  updateDoc
} from '@angular/fire/firestore';
import { CartItem, Order, AddToCartProduct } from '../models/cart.model';
import { Session } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private firestore = inject(Firestore);

  private _items = signal<CartItem[]>([]);
  private _orders = signal<Order[]>([]);

  get items() {
    return this._items;
  }

  get orders() {
    return this._orders;
  }

  get totalItems(): number {
    return this._items().reduce((sum, item) => sum + item.quantity, 0);
  }

  get totalPrice(): number {
    return this._items().reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  loadCart(userId: string): void {
    const refCart = collection(this.firestore, `cart/${userId}/items`);

    collectionData(refCart).subscribe((items: any[]) => {
      this._items.set(items as CartItem[]);
    });
  }

  loadOrders(): void {
    const refOrders = collection(this.firestore, 'orders');
    const q = query(refOrders, orderBy('createdAt', 'desc'));

    collectionData(q, { idField: 'id' }).subscribe((orders: any[]) => {
      this._orders.set(orders as Order[]);
    });
  }

  async addToCart(userId: string, product: AddToCartProduct): Promise<void> {
    const itemId = product.id;
    const refItem = doc(this.firestore, `cart/${userId}/items/${itemId}`);

    const existing = this._items().find(item => item.productId === product.id);

    const cartItem: CartItem = {
      id: itemId,
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: existing ? existing.quantity + 1 : 1
    };

    await setDoc(refItem, cartItem);
  }

  async removeFromCart(userId: string, itemId: number): Promise<void> {
    const refItem = doc(this.firestore, `cart/${userId}/items/${itemId}`);
    await deleteDoc(refItem);
  }

  async clearCart(userId: string): Promise<void> {
    const refItems = collection(this.firestore, `cart/${userId}/items`);
    const snap = await getDocs(refItems);

    const deletes = snap.docs.map(itemDoc => deleteDoc(itemDoc.ref));
    await Promise.all(deletes);

    this._items.set([]);
  }

  generateOrderNumber(): string {
    const now = new Date();
    const date = now.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(100 + Math.random() * 900);
    return `MM-${date}-${random}`;
  }

  async createOrder(user: Session, orderNumber = this.generateOrderNumber()): Promise<Order | null> {
    const items = this._items();

    if (!user.uid || items.length === 0) {
      return null;
    }

    const order: Order = {
      userId: user.uid,
      username: user.username,
      email: user.email,
      orderNumber,
      items,
      total: this.totalPrice,
      status: 'Pendiente',
      createdAt: new Date().toISOString()
    };

    const orderRef = await addDoc(collection(this.firestore, 'orders'), order);
    await this.clearCart(user.uid);
    return { ...order, id: orderRef.id };
  }

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<void> {
    const refOrder = doc(this.firestore, `orders/${orderId}`);
    await updateDoc(refOrder, {
      status,
      updatedAt: new Date().toISOString()
    });
  }
}