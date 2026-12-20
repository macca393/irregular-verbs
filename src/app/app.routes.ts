import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'quiz/all', data: { mode: 'all' }, loadComponent: () => import('./pages/quiz/quiz').then((m) => m.Quiz) },
  { path: 'quiz/mistakes', data: { mode: 'mistakes' }, loadComponent: () => import('./pages/quiz/quiz').then((m) => m.Quiz) },
  { path: 'forms/all', data: { mode: 'all' }, loadComponent: () => import('./pages/forms/forms').then((m) => m.FormsQuiz) },
  { path: 'forms/mistakes', data: { mode: 'mistakes' }, loadComponent: () => import('./pages/forms/forms').then((m) => m.FormsQuiz) },
  { path: 'verbs', loadComponent: () => import('./pages/verbs/verbs').then((m) => m.Verbs) },
  { path: 'rules', loadComponent: () => import('./pages/rules/rules').then((m) => m.Rules) },
  { path: '**', redirectTo: '' },
];
