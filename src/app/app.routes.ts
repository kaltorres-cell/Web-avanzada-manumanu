import { Routes } from '@angular/router';
import { authGuard } from './shared/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'tienda',
    loadComponent: () => import('./tienda/tienda.component').then(m => m.TiendaComponent),
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: 'login' }
];
