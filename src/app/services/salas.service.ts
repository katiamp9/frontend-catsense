import { Injectable, signal } from '@angular/core';
import { SalaItem } from '../models/sala.model';

@Injectable({
  providedIn: 'root',
})
export class SalasService {
  private readonly salasData = signal<SalaItem[]>([
    {
      id: 1,
      nombre: 'Sala Renacimiento',
      material: 'Óleo',
      temperatura: 19.5,
      humedad: 48,
      luz: 180,
      uvRays: 0.5,
      estado: 'estable',
      icon: 'fa-palette',
      alertas: 0,
    },
    {
      id: 2,
      nombre: 'Sala Egipto',
      material: 'Papel',
      temperatura: 22.1,
      humedad: 55,
      luz: 210,
      uvRays: 0.08,
      estado: 'critico',
      mensaje: 'Acción Requerida: Atenuar Luces',
      icon: 'fa-scroll',
      alertas: 2,
    },
    {
      id: 3,
      nombre: 'Sala Barroco',
      material: 'Lienzo',
      temperatura: 18.9,
      humedad: 45,
      luz: 160,
      uvRays: 0.3,
      estado: 'estable',
      icon: 'fa-crown',
      alertas: 1,
    },
    {
      id: 4,
      nombre: 'Sala Medieval',
      material: 'Vidrio',
      temperatura: 20.2,
      humedad: 50,
      luz: 200,
      uvRays: 0.6,
      estado: 'estable',
      icon: 'fa-shield',
      alertas: 2,
    },
  ]);

  getSalas() {
    return this.salasData.asReadonly();
  }

  updateSalaAlertas(salaId: number, alertas: number): void {
    const currentSalas = this.salasData();
    const updatedSalas = currentSalas.map((sala) =>
      sala.id === salaId ? { ...sala, alertas } : sala
    );
    this.salasData.set(updatedSalas);
  }
}
