import {
  Component, OnInit, OnDestroy, AfterViewInit, signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { ToastService } from '../shared/services/toast.service';
import { ProductService } from '../shared/services/product.service';

declare const Swiper: any;

type FormView = 'login' | 'register' | 'changePassword';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, AfterViewInit, OnDestroy {
  heroVisible = signal(true);
  loginVisible = signal(false);
  activeForm = signal<FormView>('login');

  private heroTimer?: ReturnType<typeof setTimeout>;
  private loginTimer?: ReturnType<typeof setTimeout>;

  loginUsername = '';
  loginPassword = '';
  regUsername = '';
  regEmail = '';
  regPassword = '';
  changeUsername = '';
  changeEmail = '';
  newPassword = '';

  logoUrl = signal('assets/tu-logo.png');

  heroImages = [
    'assets/principal/principal1.jpg',
    'assets/principal/principal2.jpg',
    'assets/principal/principal3.jpg',
    'assets/principal/principal4.jpg'
  ];

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/tienda']);
      return;
    }

    const saved = this.productService.logo();
    if (saved) this.logoUrl.set(saved);

    this.heroTimer = setTimeout(() => {
      this.heroVisible.set(false);

      this.loginTimer = setTimeout(() => {
        this.loginVisible.set(true);
        this.initLoginCarousel();
      }, 800);
    }, 5000);
  }

  ngAfterViewInit(): void {
    this.initHeroCarousel();
  }

  ngOnDestroy(): void {
    if (this.heroTimer) clearTimeout(this.heroTimer);
    if (this.loginTimer) clearTimeout(this.loginTimer);
  }

  onHeroImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/800x600/9d4edd/ffffff?text=Manu+Manu';
  }

  onLogoError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/180x180/9d4edd/ffffff?text=MM';
  }

  private initHeroCarousel(): void {
    setTimeout(() => {
      if (typeof Swiper !== 'undefined') {
        new Swiper('.hero-background-swiper', {
          loop: true,
          autoplay: { delay: 4000, disableOnInteraction: false },
          effect: 'fade',
          fadeEffect: { crossFade: true },
          speed: 2000,
          allowTouchMove: false
        });
      }
    }, 100);
  }

  private initLoginCarousel(): void {
    setTimeout(() => {
      if (typeof Swiper !== 'undefined') {
        new Swiper('.login-carousel-swiper', {
          loop: true,
          autoplay: { delay: 4000, disableOnInteraction: false },
          effect: 'fade',
          fadeEffect: { crossFade: true },
          speed: 2000,
          allowTouchMove: false
        });
      }
    }, 100);
  }

  showForm(form: FormView): void {
    this.activeForm.set(form);
  }

  async doLogin(): Promise<void> {
    const result = await this.auth.login(
      this.loginUsername.trim(),
      this.loginPassword.trim()
    );

    this.toast.show(result.message);

    if (result.success) {
      setTimeout(() => this.router.navigate(['/tienda']), 500);
    }
  }

  async doRegister(): Promise<void> {
    const result = await this.auth.register(
      this.regUsername.trim(),
      this.regEmail.trim(),
      this.regPassword.trim()
    );

    this.toast.show(result.message);

    if (result.success) {
      this.regUsername = '';
      this.regEmail = '';
      this.regPassword = '';
      this.activeForm.set('login');
    }
  }

  async doChangePassword(): Promise<void> {
    const result = await this.auth.changePassword(
      this.changeUsername.trim(),
      this.changeEmail.trim(),
      this.newPassword.trim()
    );

    this.toast.show(result.message);

    if (result.success) {
      this.changeUsername = '';
      this.changeEmail = '';
      this.newPassword = '';
      this.activeForm.set('login');
    }
  }

  onEnterKey(): void {
    const form = this.activeForm();

    if (form === 'login') {
      this.doLogin();
    } else if (form === 'register') {
      this.doRegister();
    } else if (form === 'changePassword') {
      this.doChangePassword();
    }
  }
}