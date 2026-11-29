import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home';

/*
 * Adresses :
 *   #/accueil  #/budget  #/budget/2026-12  #/budget/2026-12/definir  #/budget/2026-12/categorie/Essence
 *   #/ajouter  #/depenses  #/comptes  #/comptes/banque  #/comptes/especes  #/comptes/mvola  #/moto
 *
 * L'accueil est chargé tout de suite ; les autres pages seulement à leur première ouverture
 * (l'appli démarre plus vite, et le service worker les garde pour le mode hors ligne).
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'accueil' },
  { path: 'accueil', component: HomeComponent },
  { path: 'budget', loadComponent: () => import('./pages/budget/budget').then((m) => m.BudgetComponent) },
  { path: 'budget/:month', loadComponent: () => import('./pages/budget/budget').then((m) => m.BudgetComponent) },
  {
    path: 'budget/:month/definir',
    loadComponent: () => import('./pages/budget-form/budget-form').then((m) => m.BudgetFormComponent),
  },
  {
    path: 'budget/:month/categorie/:category',
    loadComponent: () => import('./pages/budget-category/budget-category').then((m) => m.BudgetCategoryComponent),
  },
  { path: 'ajouter', loadComponent: () => import('./pages/add-expense/add-expense').then((m) => m.AddExpenseComponent) },
  { path: 'depenses', loadComponent: () => import('./pages/journal/journal').then((m) => m.JournalComponent) },
  { path: 'comptes', loadComponent: () => import('./pages/accounts/accounts').then((m) => m.AccountsComponent) },
  { path: 'comptes/banque', loadComponent: () => import('./pages/bank/bank').then((m) => m.BankComponent) },
  { path: 'comptes/especes', loadComponent: () => import('./pages/cash/cash').then((m) => m.CashComponent) },
  { path: 'comptes/mvola', loadComponent: () => import('./pages/mvola/mvola').then((m) => m.MvolaComponent) },
  { path: 'moto', loadComponent: () => import('./pages/moto/moto').then((m) => m.MotoComponent) },
  // Anciennes adresses
  { path: 'tableau', redirectTo: 'depenses' },
  { path: 'revenus', redirectTo: 'comptes' },
  { path: '**', redirectTo: 'accueil' },
];
