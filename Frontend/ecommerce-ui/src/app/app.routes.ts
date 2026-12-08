import { Routes } from '@angular/router';

import { CategoriesComponent } from './categories/categories.component';
import { HomeComponent } from './home/home.component';
import { ProductsComponent } from './products/products.component';

import { Login } from './components/login/login';
import { Register } from './components/register/register';

import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: Login },
  { path: 'register', component: Register },

  {
    path: 'customer',
    component: HomeComponent,
    canActivate: [authGuard]
  },

  {
    path: 'admin/categories',
    component: CategoriesComponent,
    canActivate: [authGuard, adminGuard]
  },

  {
    path: 'admin/products',
    component: ProductsComponent,
    canActivate: [authGuard, adminGuard]
  },

  { path: '**', redirectTo: 'login' }
];