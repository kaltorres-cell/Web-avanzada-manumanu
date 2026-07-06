import { Injectable, inject, signal } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  writeBatch,
  orderBy
} from '@angular/fire/firestore';
import {
  Storage,
  ref,
  uploadBytes,
  getDownloadURL
} from '@angular/fire/storage';
import { Product, ProductsData, Slide, Combo, PromoBanner } from '../models/product.model';

const FIXED_CATEGORIES = [
  'Flores eternas',
  'Productos en fomix',
  'Productos en resina',
  'Piñatas',
  'Regalos personalizados'
];

const DEFAULT_ANNOUNCEMENT = 'DISFRUTA TUS REGALOS MANU MANU CON ENVÍO GRATIS';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private firestore = inject(Firestore);
  private storage = inject(Storage);

  readonly fixedCategories = FIXED_CATEGORIES;

  private _productsData = signal<ProductsData>({});
  private _dynamicCategories = signal<string[]>([]);
  private _slides = signal<Slide[]>([]);
  private _combos = signal<Combo[]>([]);
  private _logo = signal<string>('assets/tu-logo.png');
  private _announcement = signal<string>(DEFAULT_ANNOUNCEMENT);
  private _banners = signal<PromoBanner[]>([]);

  get productsData() { return this._productsData; }
  get dynamicCategories() { return this._dynamicCategories; }
  get slides() { return this._slides; }
  get combos() { return this._combos; }
  get logo() { return this._logo; }
  get announcement() { return this._announcement; }
  get banners() { return this._banners; }

  get allCategories(): string[] {
    return [...FIXED_CATEGORIES, ...this._dynamicCategories()];
  }

  get allProducts(): (Product & { category: string })[] {
    const result: (Product & { category: string })[] = [];
    const data = this._productsData();

    for (const cat in data) {
      if (data[cat]) {
        data[cat].forEach(p => result.push({ ...p, category: cat }));
      }
    }

    return result;
  }

  get totalProducts(): number {
    return this.allProducts.length;
  }

  loadAll(): void {
    this.seedDefaultDataIfEmpty();
    this.loadProductsFromFirestore();
    this.loadCategoriesFromFirestore();
    this.loadSlidesFromFirestore();
    this.loadCombosFromFirestore();
    this.loadBannersFromFirestore();
    this.loadSettingsFromLocal();
  }


  private async seedDefaultDataIfEmpty(): Promise<void> {
    try {
      const productsSnapshot = await getDocs(collection(this.firestore, 'products'));

      if (!productsSnapshot.empty) {
        return;
      }

      const now = new Date().toISOString();
      const batch = writeBatch(this.firestore);

      const defaultProducts: Array<Omit<Product, 'category'> & { category: string }> = [
        { id: 101, name: 'Ramo rosa eterno', price: 12, description: 'Detalle artesanal con flores eternas en tonos suaves.', image: 'assets/flores-rosado.jpg', category: 'Flores eternas' },
        { id: 102, name: 'Ramo rojo especial', price: 15, description: 'Ramo elegante para cumpleaños, aniversarios o fechas especiales.', image: 'assets/flores-rojo.jpg', category: 'Flores eternas' },
        { id: 103, name: 'Dúo de flores eternas', price: 18, description: 'Combinación delicada para regalar con amor.', image: 'assets/flores-duo.jpg', category: 'Flores eternas' },
        { id: 201, name: 'Topper en fomix', price: 4, description: 'Topper personalizado para tortas y decoraciones.', image: 'assets/fomix-topper.jpg', category: 'Productos en fomix' },
        { id: 202, name: 'Figura decorativa', price: 6, description: 'Figura hecha a mano en fomix para eventos.', image: 'assets/fomix-figura.jpg', category: 'Productos en fomix' },
        { id: 301, name: 'Llavero de resina', price: 5, description: 'Llavero personalizado con resina epóxica.', image: 'assets/resina-llavero.jpg', category: 'Productos en resina' },
        { id: 302, name: 'Posavasos de resina', price: 8, description: 'Diseño brillante y personalizado para tu hogar.', image: 'assets/resina-posavasos.jpg', category: 'Productos en resina' },
        { id: 401, name: 'Piñata personaje', price: 20, description: 'Piñata temática hecha bajo pedido.', image: 'assets/pinata-personaje.jpg', category: 'Piñatas' },
        { id: 402, name: 'Piñata número', price: 18, description: 'Piñata de número personalizada para cumpleaños.', image: 'assets/pinata-numero.jpg', category: 'Piñatas' },
        { id: 501, name: 'Caja regalo', price: 14, description: 'Caja personalizada con detalles artesanales.', image: 'assets/regalo-caja.jpg', category: 'Regalos personalizados' },
        { id: 502, name: 'Combo especial', price: 22, description: 'Combo con detalles combinados para sorprender.', image: 'assets/regalo-combo.jpg', category: 'Regalos personalizados' }
      ];

      defaultProducts.forEach(product => {
        batch.set(doc(this.firestore, `products/${product.id}`), {
          ...product,
          createdAt: now,
          updatedAt: now
        });
      });

      const defaultSlides: Array<Slide & { order: number }> = [
        { id: 1, image: 'assets/slides/slide1.jpg', text: 'Detalles hechos a mano para momentos únicos', linkProduct: 'Flores eternas', order: 1 },
        { id: 2, image: 'assets/slides/slide2.jpg', text: 'Personaliza tus regalos con Manu Manu', linkProduct: 'Regalos personalizados', order: 2 },
        { id: 3, image: 'assets/slides/slide3.jpg', text: 'Piñatas y decoración para celebrar bonito', linkProduct: 'Piñatas', order: 3 }
      ];

      defaultSlides.forEach(slide => {
        batch.set(doc(this.firestore, `slides/${slide.id}`), {
          ...slide,
          createdAt: now,
          updatedAt: now
        });
      });

      const defaultCombos: Array<Combo & { order: number }> = [
        { id: 1, name: 'Combo cumpleaños', description: 'Detalle completo para una celebración especial.', price: '$25', specialPrice: '$22', brand: 'Manu Manu', badge: 'Popular', image: 'assets/combo-cumpleanos.jpg', buttonLabel: 'Ver combo', order: 1 },
        { id: 2, name: 'Semana personalizada', description: 'Regalos personalizados para cualquier ocasión.', price: '$20', specialPrice: '$18', brand: 'Manu Manu', badge: 'Nuevo', image: 'assets/semana-personalizada.jpg', buttonLabel: 'Comprar', order: 2 }
      ];

      defaultCombos.forEach(combo => {
        batch.set(doc(this.firestore, `combos/${combo.id}`), {
          ...combo,
          createdAt: now,
          updatedAt: now
        });
      });

      const defaultBanners: Array<PromoBanner & { order: number }> = [
        { id: 1, title: 'Promoción Día de la Madre', image: 'assets/banner-dia-madre.jpg', buttonLabel: 'Ver promociones', order: 1 },
        { id: 2, title: 'Regalos personalizados Manu Manu', image: 'assets/regalo-tarjeta.jpg', buttonLabel: 'Cotizar', order: 2 }
      ];

      defaultBanners.forEach(banner => {
        batch.set(doc(this.firestore, `banners/${banner.id}`), {
          ...banner,
          createdAt: now,
          updatedAt: now
        });
      });

      await batch.commit();
    } catch (error) {
      console.error('No se pudo inicializar la base de datos de Manu Manu', error);
    }
  }

  private loadProductsFromFirestore(): void {
    const refProducts = collection(this.firestore, 'products');

    collectionData(refProducts).subscribe((products: any[]) => {
      const data: ProductsData = {};

      this.allCategories.forEach(category => {
        data[category] = [];
      });

      products.forEach(product => {
        const category = product.category || 'Regalos personalizados';

        if (!data[category]) {
          data[category] = [];
        }

        data[category].push({
          id: product.id,
          name: product.name,
          price: Number(product.price),
          description: product.description,
          image: product.image,
          category
        });
      });

      this._productsData.set(data);
    });
  }

  private loadCategoriesFromFirestore(): void {
    const refCategories = collection(this.firestore, 'categories');

    collectionData(refCategories).subscribe((categories: any[]) => {
      const names = categories
        .map(c => c.name)
        .filter(name => name && !FIXED_CATEGORIES.includes(name));

      this._dynamicCategories.set(names);
    });
  }

  private loadSlidesFromFirestore(): void {
    const refSlides = query(collection(this.firestore, 'slides'), orderBy('order'));

    collectionData(refSlides).subscribe((slides: any[]) => {
      this._slides.set(slides as Slide[]);
    });
  }

  private loadCombosFromFirestore(): void {
    const refCombos = query(collection(this.firestore, 'combos'), orderBy('order'));

    collectionData(refCombos).subscribe((combos: any[]) => {
      this._combos.set(combos as Combo[]);
    });
  }

  private loadBannersFromFirestore(): void {
    const refBanners = query(collection(this.firestore, 'banners'), orderBy('order'));

    collectionData(refBanners).subscribe((banners: any[]) => {
      this._banners.set(banners as PromoBanner[]);
    });
  }

  private loadSettingsFromLocal(): void {
    const savedLogo = localStorage.getItem('manu_logo') || localStorage.getItem('manu_emprendimiento_logo');
    const savedAnnouncement = localStorage.getItem('manu_announcement_v1');

    if (savedLogo) this._logo.set(savedLogo);
    if (savedAnnouncement) this._announcement.set(JSON.parse(savedAnnouncement));
  }

  saveAnnouncement(text: string): void {
    this._announcement.set(text);
    localStorage.setItem('manu_announcement_v1', JSON.stringify(text));
  }

  saveLogo(logoData: string): void {
    localStorage.setItem('manu_logo', logoData);
    localStorage.setItem('manu_emprendimiento_logo', logoData);
    this._logo.set(logoData);
  }

  async uploadImage(file: File, folder: string): Promise<string> {
    const safeName = file.name.replace(/\s+/g, '_').toLowerCase();
    const fileName = `${Date.now()}_${safeName}`;
    const filePath = `${folder}/${fileName}`;
    const fileRef = ref(this.storage, filePath);

    await uploadBytes(fileRef, file);

    return await getDownloadURL(fileRef);
  }

  async addProduct(category: string, product: Omit<Product, 'id'>): Promise<void> {
    const id = Date.now();
    const refProduct = doc(this.firestore, `products/${id}`);

    await setDoc(refProduct, {
      ...product,
      id,
      category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  async updateProduct(id: number, updates: Partial<Product>, newCategory: string): Promise<void> {
    const refProduct = doc(this.firestore, `products/${id}`);

    await updateDoc(refProduct, {
      ...updates,
      category: newCategory,
      updatedAt: new Date().toISOString()
    });
  }

  async deleteProduct(id: number, category: string): Promise<void> {
    const refProduct = doc(this.firestore, `products/${id}`);
    await deleteDoc(refProduct);
  }

  addDynamicCategory(name: string): { success: boolean; message: string } {
    name = name.trim();

    if (!name) {
      return { success: false, message: 'Ingrese un nombre para la categoría' };
    }

    if (FIXED_CATEGORIES.includes(name) || this._dynamicCategories().includes(name)) {
      return { success: false, message: 'Esta categoría ya existe' };
    }

    const id = Date.now();
    const refCategory = doc(this.firestore, `categories/${id}`);

    setDoc(refCategory, {
      id,
      name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    return { success: true, message: `Categoría "${name}" creada exitosamente` };
  }

  async deleteDynamicCategory(name: string): Promise<void> {
    const categoriesRef = collection(this.firestore, 'categories');
    const categoryQuery = query(categoriesRef, where('name', '==', name));
    const categorySnapshot = await getDocs(categoryQuery);

    categorySnapshot.forEach(async categoryDoc => {
      await deleteDoc(categoryDoc.ref);
    });

    const productsRef = collection(this.firestore, 'products');
    const productsQuery = query(productsRef, where('category', '==', name));
    const productsSnapshot = await getDocs(productsQuery);

    productsSnapshot.forEach(async productDoc => {
      await deleteDoc(productDoc.ref);
    });

    this._dynamicCategories.set(
      this._dynamicCategories().filter(c => c !== name)
    );

    const data = { ...this._productsData() };
    delete data[name];
    this._productsData.set(data);
  }

  addBanner(banner: Omit<PromoBanner, 'id'>): void {
    const id = Date.now();
    const refBanner = doc(this.firestore, `banners/${id}`);

    setDoc(refBanner, {
      ...banner,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  updateBanner(id: number, updates: Partial<PromoBanner>): void {
    const refBanner = doc(this.firestore, `banners/${id}`);

    updateDoc(refBanner, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  }

  deleteBanner(id: number): void {
    const refBanner = doc(this.firestore, `banners/${id}`);
    deleteDoc(refBanner);
  }

  addCombo(combo: Omit<Combo, 'id'>): void {
    const id = Date.now();
    const refCombo = doc(this.firestore, `combos/${id}`);

    setDoc(refCombo, {
      ...combo,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  updateCombo(id: number, updates: Partial<Combo>): void {
    const refCombo = doc(this.firestore, `combos/${id}`);

    updateDoc(refCombo, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  }

  deleteCombo(id: number): void {
    const refCombo = doc(this.firestore, `combos/${id}`);
    deleteDoc(refCombo);
  }

  addSlide(slide: Slide): void {
    const id = Date.now();
    const refSlide = doc(this.firestore, `slides/${id}`);

    setDoc(refSlide, {
      ...slide,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  updateSlide(index: number, slide: Slide): void {
    const currentSlide: any = this._slides()[index];

    if (!currentSlide?.id) return;

    const refSlide = doc(this.firestore, `slides/${currentSlide.id}`);

    updateDoc(refSlide, {
      image: slide.image,
      text: slide.text,
      linkProduct: slide.linkProduct,
      updatedAt: new Date().toISOString()
    });
  }

  deleteSlide(index: number): void {
    const currentSlide: any = this._slides()[index];

    if (!currentSlide?.id) return;

    const refSlide = doc(this.firestore, `slides/${currentSlide.id}`);
    deleteDoc(refSlide);
  }

  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }

  fileToCompressedBase64(file: File, maxSize = 420, quality = 0.55): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const img = new Image();

        img.onload = () => {
          let { width, height } = img;

          if (width > height && width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('No se pudo procesar la imagen'));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };

        img.onerror = () => reject(new Error('No se pudo leer la imagen'));
        img.src = reader.result as string;
      };

      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  }
}