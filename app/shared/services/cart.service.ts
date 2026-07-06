import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  getDocs,
  serverTimestamp
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';
import { CartItem, Order } from '../models/cart.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private firestore = inject(Firestore);

  getCartItems(userId: string): Observable<CartItem[]> {
    const refItems = collection(this.firestore, `cart/${userId}/items`);
    return collectionData(refItems, { idField: 'docId' }) as Observable<CartItem[]>;
  }

  async addToCart(userId: string, product: Product, category: string): Promise<void> {
    const productId = product.id;
    const refItem = doc(this.firestore, `cart/${userId}/items/${productId}`);
    const snap = await getDoc(refItem);

    if (snap.exists()) {
      const current = snap.data() as CartItem;

      await updateDoc(refItem, {
        quantity: (current.quantity || 1) + 1,
        updatedAt: serverTimestamp()
      });

      return;
    }

    const item: CartItem = {
      productId,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      category,
      quantity: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    await setDoc(refItem, item);
  }

  async updateQuantity(userId: string, productId: number, quantity: number): Promise<void> {
    const refItem = doc(this.firestore, `cart/${userId}/items/${productId}`);

    if (quantity <= 0) {
      await deleteDoc(refItem);
      return;
    }

    await updateDoc(refItem, {
      quantity,
      updatedAt: serverTimestamp()
    });
  }

  async removeItem(userId: string, productId: number): Promise<void> {
    const refItem = doc(this.firestore, `cart/${userId}/items/${productId}`);
    await deleteDoc(refItem);
  }

  async clearCart(userId: string): Promise<void> {
    const refItems = collection(this.firestore, `cart/${userId}/items`);
    const snapshot = await getDocs(refItems);

    const deletions = snapshot.docs.map(itemDoc => deleteDoc(itemDoc.ref));
    await Promise.all(deletions);
  }

  async createOrder(userId: string, data: Omit<Order, 'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const refOrders = collection(this.firestore, 'orders');

    const order: Omit<Order, 'id'> = {
      userId,
      userEmail: data.userEmail,
      userName: data.userName,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerAddress: data.customerAddress,
      notes: data.notes || '',
      items: data.items,
      total: Number(data.total),
      status: 'Pendiente',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const created = await addDoc(refOrders, order);
    return created.id;
  }
}
