import { Routes } from '@angular/router';
import { Login } from './pages/auth/login';
import { Register } from './pages/auth/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { Profile } from './pages/profile/profile';
import { Tasks } from './pages/tasks/tasks';
import { NewTask } from './pages/tasks/new-task/new-task';
import { Categories } from './pages/categories/categories';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard },
  { path: 'profile', component: Profile },
  { path: 'tasks', component: Tasks },
  { path: 'tasks/new', component: NewTask },
  { path: 'categories', component: Categories },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' }
];
