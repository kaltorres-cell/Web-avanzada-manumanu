import {
  Component, OnInit, AfterViewInit, OnDestroy,
  signal, ChangeDetectorRef, ViewChild, ElementRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { ProductService } from '../shared/services/product.service';
import { ToastService } from '../shared/services/toast.service';
import { CartService } from '../shared/services/cart.service';
import { Product, Slide, Combo, PromoBanner } from '../shared/models/product.model';
import { Session } from '../shared/models/user.model';
import { CartItem, Order } from '../shared/models/cart.model';

declare const Swiper: any;

type AdminTab = 'dashboard' | 'productos' | 'combos' | 'pedidos';
type ActivePage = 'home' | 'category' | 'admin';

@Component({
  selector: 'app-tienda',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tienda.component.html',
  styleUrls: ['./tienda.component.css']
})
export class TiendaComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('cardsScroll') cardsScrollRef?: ElementRef<HTMLDivElement>;

  // ===== ESTADO GENERAL =====
  activePage = signal<ActivePage>('home');
  currentCategory = signal<string | null>(null);
  adminTab = signal<AdminTab>('dashboard');
  sidebarCollapsed = signal(false);
  mobileMenuOpen = signal(false);
  showCart = signal(false);
  searchTerm = signal('');

  // ===== USUARIO =====
  currentUser = signal<Session | null>(null);

  // ===== MODALES =====
  showAddModal = signal(false);
  showEditModal = signal(false);
  showSlideModal = signal(false);
  showAddSlideModal = signal(false);
  showAddComboModal = signal(false);
  showEditComboModal = signal(false);
  showBannerModal = signal(false);
  showAddBannerModal = signal(false);
  showAnnouncementModal = signal(false);

  // ===== FORMULARIO AGREGAR COMBO =====
  newComboName = '';
  newComboDescription = '';
  newComboPrice = '';
  newComboSpecialPrice = '';
  newComboBrand = '';
  newComboBadge = '';
  newComboButtonLabel = 'Pedir Ahora';
  newComboImagePreview: string | null = null;
  private newComboImageFile: File | null = null;

  // ===== FORMULARIO EDITAR COMBO =====
  editComboId = 0;
  editComboName = '';
  editComboDescription = '';
  editComboPrice = '';
  editComboSpecialPrice = '';
  editComboBrand = '';
  editComboBadge = '';
  editComboButtonLabel = '';
  editComboImageUrl = '';
  editComboImagePreview: string | null = null;
  private editComboImageFile: File | null = null;

  // ===== FORMULARIO EDITAR BANNER DESTACADO =====
  editBannerId = 0;
  editBannerTitle = '';
  editBannerButtonLabel = '';
  editBannerImageUrl = '';
  editBannerImagePreview: string | null = null;
  private editBannerImageFile: File | null = null;

  // ===== FORMULARIO AGREGAR BANNER =====
  newBannerTitle = '';
  newBannerButtonLabel = 'VER TODO';
  newBannerImagePreview: string | null = null;
  private newBannerImageFile: File | null = null;

  // ===== FORMULARIO ANUNCIO SUPERIOR =====
  editAnnouncementText = '';

  // ===== FORMULARIO AGREGAR PRODUCTO =====
  newProductName = '';
  newProductPrice: number | null = null;
  newProductCategory = '';
  newProductDescription = '';
  newProductImagePreview: string | null = null;
  private newProductImageFile: File | null = null;

  // ===== FORMULARIO EDITAR PRODUCTO =====
  editId = 0;
  editName = '';
  editPrice: number | null = null;
  editCategory = '';
  editDescription = '';
  editImageUrl = '';
  editImagePreview: string | null = null;
  private editImageFile: File | null = null;

  // ===== FORMULARIO EDITAR SLIDE =====
  editSlideIndex = 0;
  editSlideImage = '';
  editSlideImagePreview: string | null = null;
  private editSlideImageFile: File | null = null;
  editSlideText = '';
  editSlideLink = '';

  // ===== FORMULARIO AGREGAR SLIDE =====
  newSlideText = '';
  newSlideLink = '';
  newSlideImagePreview: string | null = null;
  private newSlideImageFile: File | null = null;

  // ===== NUEVA CATEGORÍA =====
  newCategoryName = '';

  // ===== SWIPER INSTANCE =====
  private sliderInstance: any = null;

  readonly PHONE = '593986716189';

  readonly fixedCategoryIcons: { [key: string]: string } = {
    'Flores eternas': '🌸',
    'Productos en fomix': '🎨',
    'Productos en resina': '💎',
    'Piñatas': '🎊',
    'Regalos personalizados': '🎁'
  };

 constructor(
  public productService: ProductService,
  private cartService: CartService,
  private auth: AuthService,
  private router: Router,
  private toast: ToastService,
  private cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {
    this.productService.loadAll();
    const session = this.auth.getSession();
    if (!session) { this.router.navigate(['/login']); return; }
    this.currentUser.set(session);
    this.cartService.loadCart(session.uid!);
    this.cartService.loadOrders();
    this.startBannerAutoRotate();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initSlider(), 300);
    setTimeout(() => this.startCardsAutoScroll(), 400);
  }

  ngOnDestroy(): void {
    if (this.sliderInstance) {
      try { this.sliderInstance.destroy(true, true); } catch(e) {}
    }
    if (this.bannerAutoTimer) clearInterval(this.bannerAutoTimer);
    this.stopCardsAutoScroll();
  }

  // ===== COMPUTED =====
  get isAdmin(): boolean { return this.currentUser()?.role === 'admin'; }
  get allCategories(): string[] { return this.productService.allCategories; }
  get dynamicCategories(): string[] { return this.productService.dynamicCategories(); }
  get slides(): Slide[] { return this.productService.slides(); }
  get combos(): Combo[] { return this.productService.combos(); }
  get logoUrl(): string { return this.productService.logo(); }
  get announcementText(): string { return this.productService.announcement(); }
  get banners(): PromoBanner[] { return this.productService.banners(); }
  currentBannerIndex = signal(0);

  get currentBanner(): PromoBanner | null {
    const list = this.banners;
    if (list.length === 0) return null;
    return list[this.currentBannerIndex() % list.length];
  }

  nextBanner(): void {
    const len = this.banners.length;
    if (len === 0) return;
    this.currentBannerIndex.set((this.currentBannerIndex() + 1) % len);
  }

  prevBanner(): void {
    const len = this.banners.length;
    if (len === 0) return;
    this.currentBannerIndex.set((this.currentBannerIndex() - 1 + len) % len);
  }

  goToBannerIndex(i: number): void { this.currentBannerIndex.set(i); }

  private bannerAutoTimer?: ReturnType<typeof setInterval>;

  private startBannerAutoRotate(): void {
    if (this.bannerAutoTimer) clearInterval(this.bannerAutoTimer);
    this.bannerAutoTimer = setInterval(() => {
      if (this.banners.length > 1) this.nextBanner();
    }, 4500);
  }

  // ===== AUTO-SCROLL DE TARJETAS DE PROMOCIONES =====
  private cardsScrollFrame?: number;
  cardsScrollPaused = false;
  private readonly CARDS_SCROLL_SPEED = 0.6; // px por frame

  private startCardsAutoScroll(): void {
    this.stopCardsAutoScroll();
    const step = () => {
      const el = this.cardsScrollRef?.nativeElement;
      if (el && !this.cardsScrollPaused) {
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll > 0) {
          if (el.scrollLeft >= maxScroll - 1) {
            el.scrollLeft = 0;
          } else {
            el.scrollLeft += this.CARDS_SCROLL_SPEED;
          }
        }
      }
      this.cardsScrollFrame = requestAnimationFrame(step);
    };
    this.cardsScrollFrame = requestAnimationFrame(step);
  }

  pauseCardsScroll(): void { this.cardsScrollPaused = true; }
  resumeCardsScroll(): void { this.cardsScrollPaused = false; }

  private stopCardsAutoScroll(): void {
    if (this.cardsScrollFrame) cancelAnimationFrame(this.cardsScrollFrame);
  }
  get totalProducts(): number { return this.productService.totalProducts; }

  getProductsForCategory(category: string): Product[] {
    return this.productService.productsData()[category] || [];
  }

  // ===== BÚSQUEDA INTELIGENTE GLOBAL (único buscador) =====
  // Detecta coincidencias en categorías, promociones y productos.
  getMatchingCategories(): string[] {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return [];
    return this.allCategories.filter(cat => cat.toLowerCase().includes(term));
  }

  getMatchingCombos(): Combo[] {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return [];
    return this.combos.filter(c =>
      c.name.toLowerCase().includes(term) ||
      c.description.toLowerCase().includes(term) ||
      c.badge.toLowerCase().includes(term)
    );
  }

  getGlobalSearchResults(): (Product & { category: string })[] {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return [];
    return this.productService.allProducts.filter(p => p.name.toLowerCase().includes(term));
  }

  hasAnySearchResults(): boolean {
    return this.getMatchingCategories().length > 0
      || this.getMatchingCombos().length > 0
      || this.getGlobalSearchResults().length > 0;
  }

  goToComboFromSearch(combo: Combo): void {
    this.searchTerm.set('');
    this.goToHome();
    setTimeout(() => {
      const el = document.getElementById('promociones');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }

  // ===== SLIDER =====
  initSlider(): void {
    if (typeof Swiper === 'undefined') return;
    if (this.sliderInstance) {
      try { this.sliderInstance.destroy(true, true); } catch(e) {}
    }
    this.sliderInstance = new Swiper('.promo-swiper', {
      loop: true,
      autoplay: { delay: 4000 },
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' }
    });
  }

  reinitSlider(): void {
    setTimeout(() => this.initSlider(), 200);
  }

  // ===== NAVEGACIÓN =====
  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  goToAdmin(): void {
    if (!this.isAdmin) { this.toast.show('Acceso solo admin'); return; }
    this.activePage.set('admin');
    this.mobileMenuOpen.set(false);
  }

  goToStore(): void {
    this.activePage.set('home');
    this.currentCategory.set(null);
    setTimeout(() => { this.reinitSlider(); this.startCardsAutoScroll(); }, 300);
  }

  goToHome(): void {
    this.activePage.set('home');
    this.currentCategory.set(null);
    this.searchTerm.set('');
    this.mobileMenuOpen.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => { this.reinitSlider(); this.startCardsAutoScroll(); }, 300);
  }

  openCategory(category: string): void {
    this.currentCategory.set(category);
    this.activePage.set('category');
    this.mobileMenuOpen.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  scrollToSection(id: string): void {
    if (this.activePage() !== 'home') { this.goToHome(); }
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
    this.mobileMenuOpen.set(false);
  }

  goToProductFromSearch(category: string): void {
    this.searchTerm.set('');
    this.openCategory(category);
  }

  switchAdminTab(tab: AdminTab): void {
    this.adminTab.set(tab);
  }

  // ===== WHATSAPP =====
  openWhatsApp(productName?: string): void {
    const text = productName
      ? `Hola, quiero información sobre: ${productName}`
      : 'Hola, quisiera información sobre sus productos';
    window.open(`https://wa.me/${this.PHONE}?text=${encodeURIComponent(text)}`, '_blank');
    this.toast.show('Abriendo WhatsApp...');
  }

  // ===== BÚSQUEDA =====
  onSearch(term: string): void {
    this.searchTerm.set(term);
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  // ===== LOGO =====
  async onLogoUpload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const logoUrl = await this.productService.uploadImage(input.files[0], 'logos');
      this.productService.saveLogo(logoUrl);
      this.toast.show('✅ Logo actualizado correctamente');
      this.cdr.detectChanges();
    }
  }

  // ===== AGREGAR PRODUCTO =====
  openAddModal(): void {
    this.newProductName = '';
    this.newProductPrice = null;
    // Si se abre el modal desde una categoría, guardar ahí mismo para que se visualice al instante.
    this.newProductCategory = this.currentCategory() || this.allCategories[0] || '';
    this.newProductDescription = '';
    this.newProductImagePreview = null;
    this.newProductImageFile = null;
    this.showAddModal.set(true);
  }

  closeAddModal(): void { this.showAddModal.set(false); }

  async onNewProductImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.newProductImageFile = input.files[0];
      this.newProductImagePreview = await this.productService.fileToCompressedBase64(input.files[0]);
    }
  }

  async saveNewProduct(): Promise<void> {
    if (!this.newProductName.trim() || this.newProductPrice === null || this.newProductPrice === undefined) {
      this.toast.show('Complete nombre y precio');
      return;
    }

    if (!this.newProductCategory) {
      this.toast.show('Seleccione una categoría');
      return;
    }

    try {
      let image = 'https://placehold.co/400x300/fdf2f8/d946ef?text=Nuevo';

      if (this.newProductImageFile) {
        // Para evitar errores de Firebase Storage y documentos demasiado grandes,
        // guardamos la imagen del producto comprimida directamente en Firestore.
        // Esto es suficiente para el proyecto/demo y funciona aunque Storage no esté habilitado.
        image = this.newProductImagePreview || await this.productService.fileToCompressedBase64(this.newProductImageFile, 420, 0.55);

        // Seguridad extra: si por alguna razón aún queda muy pesada, la recomprimimos más.
        if (image.length > 850000) {
          image = await this.productService.fileToCompressedBase64(this.newProductImageFile, 300, 0.45);
        }
      }

      await this.productService.addProduct(this.newProductCategory, {
        name: this.newProductName.trim(),
        price: Number(this.newProductPrice),
        description: this.newProductDescription.trim() || 'Producto artesanal',
        image
      });

      this.toast.show(`✅ "${this.newProductName}" agregado correctamente`);
      this.closeAddModal();
      // Mostrar automáticamente la categoría donde se guardó.
      this.openCategory(this.newProductCategory);
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error al guardar producto en Firebase:', error);
      const code = error?.code ? ` (${error.code})` : '';
      this.toast.show(`No se pudo guardar el producto${code}`);
    }
  }

  // ===== EDITAR PRODUCTO =====
  openEditModal(id: number, category: string): void {
    const all = this.productService.allProducts;
    const product = all.find(p => p.id === id);
    if (!product) return;
    this.editId = id;
    this.editName = product.name;
    this.editPrice = product.price;
    this.editCategory = category;
    this.editDescription = product.description;
    this.editImageUrl = product.image;
    this.editImagePreview = product.image.startsWith('data:') ? product.image : null;
    this.editImageFile = null;
    this.showEditModal.set(true);
  }

  closeEditModal(): void { this.showEditModal.set(false); }

  async onEditProductImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.editImageFile = input.files[0];
      this.editImagePreview = await this.productService.fileToCompressedBase64(input.files[0]);
    }
  }

  async saveEditedProduct(): Promise<void> {
    if (!this.editName || !this.editPrice) {
      this.toast.show('Complete los campos'); return;
    }
    try {
      let image = this.editImageUrl;
      if (this.editImageFile) {
        image = this.editImagePreview || await this.productService.fileToCompressedBase64(this.editImageFile, 420, 0.55);

        if (image.length > 850000) {
          image = await this.productService.fileToCompressedBase64(this.editImageFile, 300, 0.45);
        }
      }
      await this.productService.updateProduct(this.editId, {
        name: this.editName,
        price: this.editPrice,
        description: this.editDescription,
        image
      }, this.editCategory);
      this.toast.show('Producto actualizado');
      this.closeEditModal();
      this.openCategory(this.editCategory);
      this.cdr.detectChanges();
    } catch (error: any) {
      console.error('Error al actualizar producto en Firebase:', error);
      const code = error?.code ? ` (${error.code})` : '';
      this.toast.show(`No se pudo actualizar el producto${code}`);
    }
  }

  // ===== ELIMINAR PRODUCTO =====
  deleteProduct(id: number, category: string): void {
    if (!confirm('¿Eliminar este producto permanentemente?')) return;
    this.productService.deleteProduct(id, category);
    this.toast.show('Producto eliminado');
    this.cdr.detectChanges();
  }

  // ===== CATEGORÍAS DINÁMICAS =====
  addCategory(): void {
    const result = this.productService.addDynamicCategory(this.newCategoryName);
    this.toast.show(result.message);
    if (result.success) {
      this.newCategoryName = '';
    }
    this.cdr.detectChanges();
  }

  deleteCategory(name: string): void {
    if (!confirm(`¿Eliminar la categoría "${name}"? Los productos dentro también se eliminarán.`)) return;
    this.productService.deleteDynamicCategory(name);
    this.toast.show(`Categoría "${name}" eliminada`);
    if (this.currentCategory() === name) this.goToHome();
    this.cdr.detectChanges();
  }

  // ===== SLIDES =====
  openEditSlideModal(index: number): void {
    const slide = this.slides[index];
    this.editSlideIndex = index;
    this.editSlideImage = slide.image;
    this.editSlideImagePreview = slide.image.startsWith('data:') ? slide.image : null;
    this.editSlideImageFile = null;
    this.editSlideText = slide.text;
    this.editSlideLink = slide.linkProduct;
    this.showSlideModal.set(true);
  }

  closeSlideModal(): void { this.showSlideModal.set(false); }

  async onSlideImageUpload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.editSlideImageFile = input.files[0];
      this.editSlideImagePreview = await this.productService.fileToBase64(input.files[0]);
    }
  }

  async saveSlide(): Promise<void> {
    if (!this.editSlideText) {
      this.toast.show('Complete el texto del slide'); return;
    }
    let image = this.editSlideImage;
    if (this.editSlideImageFile) {
      image = await this.productService.uploadImage(this.editSlideImageFile, 'slides');
    }
    if (!image) { this.toast.show('Sube una imagen para el slide'); return; }
    this.productService.updateSlide(this.editSlideIndex, {
      image,
      text: this.editSlideText,
      linkProduct: this.editSlideLink
    });
    this.toast.show('Slide actualizado');
    this.closeSlideModal();
    this.reinitSlider();
    this.cdr.detectChanges();
  }

  deleteSlide(index: number): void {
    if (!confirm('¿Eliminar este slide?')) return;
    this.productService.deleteSlide(index);
    this.toast.show('Slide eliminado');
    this.reinitSlider();
    this.cdr.detectChanges();
  }

  // ===== COMBOS =====
  openAddComboModal(): void {
    this.newComboName = '';
    this.newComboDescription = '';
    this.newComboPrice = '';
    this.newComboSpecialPrice = '';
    this.newComboBrand = '';
    this.newComboBadge = '';
    this.newComboButtonLabel = 'Pedir Ahora';
    this.newComboImagePreview = null;
    this.newComboImageFile = null;
    this.showAddComboModal.set(true);
  }

  closeAddComboModal(): void { this.showAddComboModal.set(false); }

  async onNewComboImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.newComboImageFile = input.files[0];
      this.newComboImagePreview = await this.productService.fileToBase64(input.files[0]);
    }
  }

  async saveNewCombo(): Promise<void> {
    if (!this.newComboName || !this.newComboPrice) {
      this.toast.show('Complete nombre y precio'); return;
    }
    let image = 'https://placehold.co/400x300/fdf2f8/d946ef?text=Promo';
    if (this.newComboImageFile) {
      image = await this.productService.uploadImage(this.newComboImageFile, 'combos');
    }
    this.productService.addCombo({
      name: this.newComboName,
      description: this.newComboDescription || 'Promoción especial',
      price: this.newComboPrice,
      specialPrice: this.newComboSpecialPrice || undefined,
      brand: this.newComboBrand || 'Manu Manu',
      badge: this.newComboBadge || 'Promo',
      image,
      buttonLabel: this.newComboButtonLabel || 'Pedir Ahora'
    });
    this.toast.show(`✅ Combo "${this.newComboName}" agregado`);
    this.closeAddComboModal();
    this.cdr.detectChanges();
  }

  openEditComboModal(combo: Combo): void {
    this.editComboId = combo.id;
    this.editComboName = combo.name;
    this.editComboDescription = combo.description;
    this.editComboPrice = combo.price;
    this.editComboSpecialPrice = combo.specialPrice || '';
    this.editComboBrand = combo.brand || '';
    this.editComboBadge = combo.badge;
    this.editComboButtonLabel = combo.buttonLabel;
    this.editComboImageUrl = combo.image;
    this.editComboImagePreview = combo.image.startsWith('data:') ? combo.image : null;
    this.editComboImageFile = null;
    this.showEditComboModal.set(true);
  }

  closeEditComboModal(): void { this.showEditComboModal.set(false); }

  async onEditComboImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.editComboImageFile = input.files[0];
      this.editComboImagePreview = await this.productService.fileToBase64(input.files[0]);
    }
  }

  async saveEditedCombo(): Promise<void> {
    if (!this.editComboName || !this.editComboPrice) {
      this.toast.show('Complete nombre y precio'); return;
    }
    let image = this.editComboImageUrl;
    if (this.editComboImageFile) {
      image = await this.productService.uploadImage(this.editComboImageFile, 'combos');
    }
    this.productService.updateCombo(this.editComboId, {
      name: this.editComboName,
      description: this.editComboDescription,
      price: this.editComboPrice,
      specialPrice: this.editComboSpecialPrice || undefined,
      brand: this.editComboBrand,
      badge: this.editComboBadge,
      image,
      buttonLabel: this.editComboButtonLabel
    });
    this.toast.show('Combo actualizado');
    this.closeEditComboModal();
    this.cdr.detectChanges();
  }

  deleteCombo(id: number): void {
    if (!confirm('¿Eliminar esta promoción?')) return;
    this.productService.deleteCombo(id);
    this.toast.show('Promoción eliminada');
    this.cdr.detectChanges();
  }

  // ===== AGREGAR SLIDE =====
  openAddSlideModal(): void {
    this.newSlideText = '';
    this.newSlideLink = '';
    this.newSlideImagePreview = null;
    this.newSlideImageFile = null;
    this.showAddSlideModal.set(true);
  }

  closeAddSlideModal(): void { this.showAddSlideModal.set(false); }

  async onNewSlideImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.newSlideImageFile = input.files[0];
      this.newSlideImagePreview = await this.productService.fileToBase64(input.files[0]);
    }
  }

  async saveNewSlide(): Promise<void> {
    if (!this.newSlideText || !this.newSlideImageFile) {
      this.toast.show('Sube una imagen y escribe el texto'); return;
    }
    const image = await this.productService.uploadImage(this.newSlideImageFile, 'slides');
    this.productService.addSlide({
      image,
      text: this.newSlideText,
      linkProduct: this.newSlideLink || this.newSlideText
    });
    this.toast.show('✅ Slide agregado');
    this.closeAddSlideModal();
    this.reinitSlider();
    this.cdr.detectChanges();
  }

  trackByCombo(index: number, combo: Combo): number { return combo.id; }
  trackByBanner(index: number, banner: PromoBanner): number { return banner.id; }

  // ===== BANNERS DESTACADOS (carrusel dinámico) =====
  openAddBannerModal(): void {
    this.newBannerTitle = '';
    this.newBannerButtonLabel = 'VER TODO';
    this.newBannerImagePreview = null;
    this.newBannerImageFile = null;
    this.showAddBannerModal.set(true);
  }

  closeAddBannerModal(): void { this.showAddBannerModal.set(false); }

  async onNewBannerImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.newBannerImageFile = input.files[0];
      this.newBannerImagePreview = await this.productService.fileToBase64(input.files[0]);
    }
  }

  async saveNewBanner(): Promise<void> {
    if (!this.newBannerTitle || !this.newBannerImageFile) {
      this.toast.show('Escribe un título y sube una imagen'); return;
    }
    const image = await this.productService.uploadImage(this.newBannerImageFile, 'banners');
    this.productService.addBanner({
      title: this.newBannerTitle,
      image,
      buttonLabel: this.newBannerButtonLabel || 'VER TODO'
    });
    this.toast.show('✅ Banner agregado');
    this.closeAddBannerModal();
    this.cdr.detectChanges();
  }

  openBannerModal(banner: PromoBanner): void {
    this.editBannerId = banner.id;
    this.editBannerTitle = banner.title;
    this.editBannerButtonLabel = banner.buttonLabel;
    this.editBannerImageUrl = banner.image;
    this.editBannerImagePreview = banner.image.startsWith('data:') ? banner.image : null;
    this.editBannerImageFile = null;
    this.showBannerModal.set(true);
  }

  closeBannerModal(): void { this.showBannerModal.set(false); }

  async onBannerImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.editBannerImageFile = input.files[0];
      this.editBannerImagePreview = await this.productService.fileToBase64(input.files[0]);
    }
  }

  async saveBanner(): Promise<void> {
    if (!this.editBannerTitle) { this.toast.show('Escribe un título para el banner'); return; }
    let image = this.editBannerImageUrl;
    if (this.editBannerImageFile) {
      image = await this.productService.uploadImage(this.editBannerImageFile, 'banners');
    }
    this.productService.updateBanner(this.editBannerId, {
      title: this.editBannerTitle,
      image,
      buttonLabel: this.editBannerButtonLabel || 'VER TODO'
    });
    this.toast.show('✅ Banner actualizado');
    this.closeBannerModal();
    this.cdr.detectChanges();
  }

  deleteBanner(id: number): void {
    if (!confirm('¿Eliminar este banner?')) return;
    this.productService.deleteBanner(id);
    if (this.currentBannerIndex() >= this.banners.length) this.currentBannerIndex.set(0);
    this.toast.show('Banner eliminado');
    this.cdr.detectChanges();
  }

  // ===== ANUNCIO SUPERIOR =====
  openAnnouncementModal(): void {
    this.editAnnouncementText = this.announcementText;
    this.showAnnouncementModal.set(true);
  }

  closeAnnouncementModal(): void { this.showAnnouncementModal.set(false); }

  saveAnnouncement(): void {
    if (!this.editAnnouncementText.trim()) { this.toast.show('Escribe un texto para el anuncio'); return; }
    this.productService.saveAnnouncement(this.editAnnouncementText.trim());
    this.toast.show('✅ Anuncio actualizado');
    this.closeAnnouncementModal();
    this.cdr.detectChanges();
  }
// ===== CARRITO =====
toggleCart(): void {
  this.showCart.update(value => !value);
}

get cartItems(): CartItem[] {
  return this.cartService.items();
}

get cartTotal(): number {
  return this.cartService.totalPrice;
}

get cartCount(): number {
  return this.cartService.totalItems;
}

get orders(): Order[] {
  return this.cartService.orders();
}

get pendingOrders(): number {
  return this.orders.filter(order => order.status === 'Pendiente' || order.status === 'Confirmado' || order.status === 'En elaboración').length;
}

get deliveredOrders(): number {
  return this.orders.filter(order => order.status === 'Entregado').length;
}

get monthSales(): number {
  const currentMonth = new Date().toISOString().slice(0, 7);
  return this.orders
    .filter(order => order.status !== 'Cancelado' && order.createdAt?.startsWith(currentMonth))
    .reduce((sum, order) => sum + Number(order.total || 0), 0);
}

readonly orderStatuses: Order['status'][] = ['Pendiente', 'Confirmado', 'En elaboración', 'Enviado', 'Entregado', 'Cancelado'];

async addToCart(product: Product, category: string): Promise<void> {
  const user = this.currentUser();

  if (!user?.uid) {
    this.toast.show('Debes iniciar sesión.');
    return;
  }

  await this.cartService.addToCart(user.uid, {
    ...product,
    category
  });

  this.toast.show(`${product.name} agregado al carrito.`);
}

async removeFromCart(itemId: number): Promise<void> {
  const user = this.currentUser();

  if (!user?.uid) return;

  await this.cartService.removeFromCart(user.uid, itemId);

  this.toast.show('Producto eliminado.');
}

async checkout(): Promise<void> {
  const user = this.currentUser();

  if (!user) {
    this.toast.show('Debes iniciar sesión para comprar.');
    return;
  }

  if (this.cartItems.length === 0) {
    this.toast.show('Tu carrito está vacío.');
    return;
  }

  const orderLines = this.cartItems
    .map((item, index) => `${index + 1}. ${item.name} x${item.quantity} - $${this.formatPrice(item.price * item.quantity)}`)
    .join('\n');

  const message = [
    'Hola, quiero realizar este pedido de Manu Manu:',
    '',
    orderLines,
    '',
    `Total: $${this.formatPrice(this.cartTotal)}`,
    '',
    `Cliente: ${user.username || 'Cliente'}`,
    `Correo: ${user.email || 'No registrado'}`
  ].join('\n');

  // Se abre inmediatamente para evitar que el navegador bloquee la ventana emergente.
  window.open(`https://wa.me/${this.PHONE}?text=${encodeURIComponent(message)}`, '_blank');

  try {
    await this.cartService.createOrder(user);
    this.toast.show('🎉 Pedido enviado a WhatsApp y guardado correctamente.');
    this.showCart.set(false);
  } catch (error: any) {
    console.error('Error al guardar el pedido:', error);
    this.toast.show(`El WhatsApp se abrió, pero no se guardó el pedido: ${error?.code || error?.message || 'error desconocido'}`);
  }
}


async updateOrderStatus(order: Order, status: Order['status']): Promise<void> {
  if (!order.id) return;
  try {
    await this.cartService.updateOrderStatus(order.id, status);
    this.toast.show(`Pedido ${order.orderNumber || ''} actualizado a ${status}.`);
  } catch (error: any) {
    console.error('Error al actualizar pedido:', error);
    this.toast.show(`No se pudo actualizar el pedido: ${error?.code || error?.message || 'error'}`);
  }
}

formatDate(value: string): string {
  if (!value) return '';
  return new Date(value).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' });
}

itemsSummary(order: Order): string {
  return order.items.map(item => `${item.name} x${item.quantity}`).join(', ');
}

// ===== UTILIDADES =====
  formatPrice(price: number): string { return price.toFixed(2); }
  getCategoryIcon(category: string): string { return this.fixedCategoryIcons[category] || '🏷️'; }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/400x300/fdf2f8/d946ef?text=Producto';
  }

  trackByCategory(index: number, cat: string): string { return cat; }
  trackByProduct(index: number, product: Product): number { return product.id; }
  trackByIndex(index: number): number { return index; }
}
