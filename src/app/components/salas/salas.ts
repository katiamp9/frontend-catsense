import { Component, computed, signal, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SalaItem } from '../../models/sala.model';
import { SalasService } from '../../services/salas.service';

@Component({
  selector: 'app-salas',
  imports: [RouterLink, CommonModule],
  templateUrl: './salas.html',
  styleUrl: './salas.css',
})
export class Salas {
  readonly searchTerm = signal('');
  private readonly salasService = inject(SalasService);
  readonly salasData = this.salasService.getSalas();

  readonly salas = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const data = this.salasData();

    if (term.length === 0) {
      return data;
    }

    return data.filter((sala) =>
      [sala.nombre, sala.material].some((value) => value.toLowerCase().includes(term)),
    );
  });

  setSearchTerm(value: string): void {
    this.searchTerm.set(value);
  }

  getEstadoDinamico(sala: SalaItem): string {
    return sala.alertas >= 2 ? 'critico' : sala.estado;
  }
}
