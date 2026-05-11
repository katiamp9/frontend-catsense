import { computed, Injectable, signal } from '@angular/core';
import { AuthUser, UserRole } from '../models/user.model';

const AUTH_STORAGE_KEY = 'catsense-auth-user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly users: AuthUser[] = [
    {
      name: 'René Méndez',
      email: 'admin@catsense.mx',
      password: 'Admin123!',
      role: 'Administrador',
    },
    {
      name: 'Sofía Navarro',
      email: 'supervisor@catsense.mx',
      password: 'Supervisor123!',
      role: 'Supervisor',
    },
  ];

  readonly currentUser = signal<Omit<AuthUser, 'password'> | null>(this.loadUser());
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly role = computed(() => this.currentUser()?.role ?? null);

  login(email: string, password: string): boolean {
    const user = this.users.find(
      (candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase() && candidate.password === password,
    );

    if (!user) {
      return false;
    }

    const safeUser = this.toSafeUser(user);
    this.currentUser.set(safeUser);
    this.persistUser(safeUser);
    return true;
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  private loadUser(): Omit<AuthUser, 'password'> | null {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as Omit<AuthUser, 'password'>;
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
  }

  private persistUser(user: Omit<AuthUser, 'password'>): void {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  }

  private toSafeUser(user: AuthUser): Omit<AuthUser, 'password'> {
    const { password, ...safeUser } = user;
    return safeUser;
  }
}
