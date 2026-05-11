import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { UserRole, UsuarioItem } from '../../models/user.model';

@Component({
  selector: 'app-usuarios',
  imports: [],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Usuarios {
  readonly searchTerm = signal('');
  readonly selectedType = signal<'Todos' | UserRole>('Todos');

  readonly userTypes: Array<'Todos' | UserRole> = [
    'Todos',
    'Administrador',
    'Supervisor',
  ];

  readonly usuarios = signal<UsuarioItem[]>([
    { id: 'US-001', nombre: 'René Méndez', correo: 'rene.mendez@catsense.mx', tipo: 'Administrador' },
    { id: 'US-002', nombre: 'Lucía Torres', correo: 'lucia.torres@catsense.mx', tipo: 'Supervisor' },
    { id: 'US-003', nombre: 'Carlos Ibarra', correo: 'carlos.ibarra@catsense.mx', tipo: 'Supervisor' },
    { id: 'US-004', nombre: 'María López', correo: 'maria.lopez@catsense.mx', tipo: 'Supervisor' },
    { id: 'US-005', nombre: 'Andrea Salas', correo: 'andrea.salas@catsense.mx', tipo: 'Administrador' },
    { id: 'US-006', nombre: 'Diego Herrera', correo: 'diego.herrera@catsense.mx', tipo: 'Supervisor' },
    { id: 'US-007', nombre: 'Sofía Navarro', correo: 'sofia.navarro@catsense.mx', tipo: 'Supervisor' },
    { id: 'US-008', nombre: 'Pablo Cruz', correo: 'pablo.cruz@catsense.mx', tipo: 'Administrador' },
  ]);

  readonly filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const selectedType = this.selectedType();

    return this.usuarios().filter((user) => {
      const matchesType = selectedType === 'Todos' || user.tipo === selectedType;
      const matchesSearch =
        term.length === 0 ||
        [user.id, user.nombre, user.correo, user.tipo].some((value) =>
          value.toLowerCase().includes(term),
        );

      return matchesType && matchesSearch;
    });
  });

  setSearchTerm(value: string): void {
    this.searchTerm.set(value);
  }

  setSelectedType(value: 'Todos' | UserRole): void {
    this.selectedType.set(value);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  getUserBadgeClass(type: UserRole): string {
    switch (type) {
      case 'Administrador':
        return 'bg-violet-50 text-violet-700 border-violet-200';
      case 'Supervisor':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  }
}
