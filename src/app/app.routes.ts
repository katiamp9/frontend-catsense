import { Routes } from '@angular/router';
import { Dashboard } from './components/dashboard/dashboard';
import { Historial } from './components/historial/historial';
import { Usuarios } from './components/usuarios/usuarios';
import { Salas } from './components/salas/salas';
import { DetalleSalaComponent } from './components/detalle-sala/detalle-sala.component';
import { LoginComponent } from './components/login/login.component';
import { ShellComponent } from './components/shell/shell.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'historial', component: Historial },
      { path: 'usuarios', component: Usuarios },
      { path: 'salas', component: Salas },
      { path: 'salas/detalle/:id', component: DetalleSalaComponent },
    ],
  },
  { path: '**', redirectTo: 'login' }
];