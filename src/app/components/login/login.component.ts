import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  readonly email = signal('');
  readonly password = signal('');
  readonly error = signal('');

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  useDemo(role: 'Administrador' | 'Supervisor'): void {
    if (role === 'Administrador') {
      this.email.set('admin@catsense.mx');
      this.password.set('Admin123!');
      return;
    }

    this.email.set('supervisor@catsense.mx');
    this.password.set('Supervisor123!');
  }

  submit(): void {
    const success = this.auth.login(this.email(), this.password());

    if (!success) {
      this.error.set('Credenciales inválidas. Usa uno de los usuarios demo.');
      return;
    }

    this.error.set('');
    this.router.navigate(['/dashboard']);
  }
}
