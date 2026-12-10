
import { Routes } from '@angular/router';

import { CategoriesComponent } from './categories/categories.component';
import { HomeComponent } from './home/home.component';
import { ProductsComponent } from './products/products.component';

import { Login } from './components/login/login';
import { Register } from './components/register/register';

import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';

import { ProductDetailsComponent } from './components/product-details/product-details.component';
import { CartComponent } from './cart/cart.component';

export const routes: Routes = [

  // Login and Register
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  // Home page for logged-in users
  {
    path: 'home',
    component: HomeComponent,
    canActivate: [authGuard]
  },

  // Customer home and product catalogue
  {
    path: 'customer',
    component: HomeComponent,
    canActivate: [authGuard]
  },
  {
    path: 'products',
    component: HomeComponent,
    canActivate: [authGuard]
  },

  // Admin category management
  {
    path: 'admin/categories',
    component: CategoriesComponent,
    canActivate: [authGuard, adminGuard]
  },

  // Admin product management
  {
    path: 'admin/products',
    component: ProductsComponent,
    canActivate: [authGuard, adminGuard]
  },

  // Product details
  {
    path: 'products/:id',
    component: ProductDetailsComponent,
    canActivate: [authGuard]
  },

  // Shopping cart
  {
    path: 'cart',
    component: CartComponent,
    canActivate: [authGuard]
  },

  { path: '**', redirectTo: 'login' }
];
