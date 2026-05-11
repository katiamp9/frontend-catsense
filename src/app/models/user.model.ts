export type UserRole = 'Administrador' | 'Supervisor';

export interface AuthUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UsuarioItem {
  id: string;
  nombre: string;
  correo: string;
  tipo: UserRole;
}
