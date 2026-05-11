import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { BaseChartDirective } from 'ng2-charts';
import { Chart as ChartJS, ChartConfiguration, ChartOptions, registerables } from 'chart.js';
import { ActuatorToggleComponent } from './actuator-toggle.component';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute } from '@angular/router';
import { SalaData } from '../../models/sala.model';

ChartJS.register(...registerables);

@Component({
  selector: 'app-detalle-sala',
  imports: [BaseChartDirective, ActuatorToggleComponent],
  templateUrl: './detalle-sala.component.html',
  styleUrl: './detalle-sala.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetalleSalaComponent implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  
  // Convertir paramMap a signal para reaccionar a todos los cambios de ruta
  private readonly salaIdFromRoute = toSignal(
    this.route.paramMap.pipe(map(params => Number(params.get('id')) || 1))
  );
  
  readonly salaData = input<SalaData>(this.buildInitialData(1));
  readonly state = signal<SalaData>(this.buildInitialData(1));
  readonly canControlActuators = computed(() => this.auth.role() === 'Administrador');

  readonly chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 650 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { size: 13, weight: 'bold' },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 10,
        displayColors: false,
      },
    },
    scales: {
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.15)' },
        border: { display: false },
        ticks: { color: '#94a3b8', font: { size: 10, weight: 600 } },
      },
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#94a3b8', font: { size: 10, weight: 600 } },
      },
    },
  };

  readonly indicatorCards = computed(() => {
    const current = this.state();
    return [
      {
        key: 'temp',
        title: 'Temperatura',
        value: current.indicators.temperature.toFixed(1),
        unit: '°C',
        icon: 'fa-solid fa-temperature-half',
        iconClass: 'text-violet-700 bg-violet-50',
      },
      {
        key: 'humidity',
        title: 'Humedad',
        value: current.indicators.humidity.toFixed(0),
        unit: '%',
        icon: 'fa-solid fa-droplet',
        iconClass: 'text-cyan-700 bg-cyan-50',
      },
      {
        key: 'light',
        title: 'Luz',
        value: current.indicators.light.toFixed(0),
        unit: 'lux',
        icon: 'fa-solid fa-lightbulb',
        iconClass: 'text-amber-700 bg-amber-50',
      },
      {
        key: 'uv',
        title: 'Rayos UV',
        value: current.indicators.uv.toFixed(1),
        unit: 'UVI',
        icon: 'fa-solid fa-sun',
        iconClass: 'text-pink-700 bg-pink-50',
      },
    ];
  });

  readonly temperatureChartData = computed<ChartConfiguration<'line'>['data']>(() => {
    const current = this.state();
    return this.buildChartData(current.labels, current.charts.temperature, '#A07B1E', 'rgba(160, 123, 30, 0.12)');
  });

  readonly humidityChartData = computed<ChartConfiguration<'line'>['data']>(() => {
    const current = this.state();
    return this.buildChartData(current.labels, current.charts.humidity, '#0891B2', 'rgba(8, 145, 178, 0.12)');
  });

  readonly lightChartData = computed<ChartConfiguration<'line'>['data']>(() => {
    const current = this.state();
    return this.buildChartData(current.labels, current.charts.light, '#D97706', 'rgba(217, 119, 6, 0.12)');
  });

  readonly uvChartData = computed<ChartConfiguration<'line'>['data']>(() => {
    const current = this.state();
    return this.buildChartData(current.labels, current.charts.uv, '#DB2777', 'rgba(219, 39, 119, 0.12)');
  });

  private simulationTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    // Effect que reacciona a CUALQUIER cambio del ID en la ruta
    effect(() => {
      const salaId = this.salaIdFromRoute();
      if (salaId !== undefined) {
        const initialData = this.buildInitialData(salaId);
        this.state.set(initialData);
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit(): void {
    // Solo iniciar simulación después de que el componente está listo
    this.startSimulation();
  }

  ngOnDestroy(): void {
    if (this.simulationTimer) {
      clearInterval(this.simulationTimer);
    }
  }

  toggleMiniSplit(value: boolean): void {
    this.patchActuators({ miniSplitOn: value });
  }

  toggleDehumidifier(value: boolean): void {
    this.patchActuators({ dehumidifierOn: value });
  }

  toggleHumidifier(value: boolean): void {
    this.patchActuators({ humidifierOn: value });
  }

  toggleBlinds(value: boolean): void {
    this.patchActuators({ blindsOpen: value });
  }

  toggleDimmer(value: boolean): void {
    this.patchActuators({ dimmerOn: value });
  }

  private startSimulation(): void {
    this.simulationTimer = setInterval(() => {
      this.state.update((current) => {
        const labels = this.pushLabel(current.labels);

        const temperature = this.nextValue(current.indicators.temperature, 18, 24, 0.35);
        const humidity = this.nextValue(current.indicators.humidity, 42, 58, 1.4);
        const light = this.nextValue(current.indicators.light, 180, 640, 24);
        const uv = this.nextValue(current.indicators.uv, 0.1, 3.2, 0.25);

        return {
          ...current,
          labels,
          indicators: {
            temperature,
            humidity,
            light,
            uv,
          },
          charts: {
            temperature: this.shiftAndPush(current.charts.temperature, temperature),
            humidity: this.shiftAndPush(current.charts.humidity, humidity),
            light: this.shiftAndPush(current.charts.light, light),
            uv: this.shiftAndPush(current.charts.uv, uv),
          },
        };
      });
    }, 1800);
  }

  private buildChartData(
    labels: string[],
    values: number[],
    borderColor: string,
    backgroundColor: string,
  ): ChartConfiguration<'line'>['data'] {
    return {
      labels,
      datasets: [
        {
          data: values,
          fill: true,
          tension: 0.35,
          borderColor,
          backgroundColor,
          pointRadius: 2,
          pointHoverRadius: 4,
          borderWidth: 2,
        },
      ],
    };
  }

  private patchActuators(actuatorsPatch: Partial<SalaData['actuators']>): void {
    this.state.update((current) => ({
      ...current,
      actuators: {
        ...current.actuators,
        ...actuatorsPatch,
      },
    }));
  }

  private shiftAndPush(values: number[], next: number): number[] {
    return [...values.slice(1), Number(next.toFixed(1))];
  }

  private pushLabel(labels: string[]): string[] {
    const last = labels[labels.length - 1] ?? '12:00';
    const [hoursRaw, minutesRaw] = last.split(':').map((value) => Number(value));

    let hours = hoursRaw;
    let minutes = minutesRaw + 5;

    if (minutes >= 60) {
      minutes = 0;
      hours = (hours + 1) % 24;
    }

    const nextLabel = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    return [...labels.slice(1), nextLabel];
  }

  private nextValue(current: number, min: number, max: number, delta: number): number {
    const direction = Math.random() > 0.5 ? 1 : -1;
    const randomDelta = Math.random() * delta * direction;
    const next = current + randomDelta;
    return Math.max(min, Math.min(max, Number(next.toFixed(1))));
  }

  private cloneSalaData(data: SalaData): SalaData {
    return {
      ...data,
      labels: [...data.labels],
      indicators: { ...data.indicators },
      charts: {
        temperature: [...data.charts.temperature],
        humidity: [...data.charts.humidity],
        light: [...data.charts.light],
        uv: [...data.charts.uv],
      },
      actuators: { ...data.actuators },
    };
  }

  private buildInitialData(salaId: number): SalaData {
    // Base de datos de salas simulada
    const salasData: Record<number, Omit<SalaData, 'id'>> = {
      1: {
        roomName: 'Sala Renacimiento',
        connected: true,
        labels: ['12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30'],
        indicators: {
          temperature: 19.5,
          humidity: 48,
          light: 180,
          uv: 0.5,
        },
        charts: {
          temperature: [19.2, 19.4, 19.5, 19.3, 19.5, 19.4, 19.5],
          humidity: [47, 48, 49, 48, 48, 48, 48],
          light: [170, 175, 180, 175, 180, 180, 180],
          uv: [0.4, 0.45, 0.5, 0.48, 0.5, 0.5, 0.5],
        },
        actuators: {
          miniSplitOn: true,
          dehumidifierOn: false,
          humidifierOn: false,
          blindsOpen: false,
          dimmerOn: true,
        },
      },
      2: {
        roomName: 'Sala Egipto',
        connected: true,
        labels: ['12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30'],
        indicators: {
          temperature: 22.1,
          humidity: 55,
          light: 210,
          uv: 0.08,
        },
        charts: {
          temperature: [21.8, 22.0, 22.1, 22.2, 22.0, 22.1, 22.1],
          humidity: [54, 55, 56, 55, 55, 55, 55],
          light: [200, 205, 210, 215, 210, 210, 210],
          uv: [0.07, 0.08, 0.09, 0.08, 0.08, 0.08, 0.08],
        },
        actuators: {
          miniSplitOn: true,
          dehumidifierOn: true,
          humidifierOn: false,
          blindsOpen: true,
          dimmerOn: false,
        },
      },
      3: {
        roomName: 'Sala Barroco',
        connected: true,
        labels: ['12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30'],
        indicators: {
          temperature: 18.9,
          humidity: 45,
          light: 160,
          uv: 0.3,
        },
        charts: {
          temperature: [18.7, 18.8, 18.9, 18.8, 18.9, 18.9, 18.9],
          humidity: [44, 45, 46, 45, 45, 45, 45],
          light: [155, 158, 160, 158, 160, 160, 160],
          uv: [0.2, 0.25, 0.3, 0.28, 0.3, 0.3, 0.3],
        },
        actuators: {
          miniSplitOn: false,
          dehumidifierOn: false,
          humidifierOn: true,
          blindsOpen: false,
          dimmerOn: false,
        },
      },
      4: {
        roomName: 'Sala Medieval',
        connected: true,
        labels: ['12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30'],
        indicators: {
          temperature: 20.2,
          humidity: 50,
          light: 200,
          uv: 0.6,
        },
        charts: {
          temperature: [20.0, 20.1, 20.2, 20.1, 20.2, 20.2, 20.2],
          humidity: [49, 50, 51, 50, 50, 50, 50],
          light: [190, 195, 200, 195, 200, 200, 200],
          uv: [0.5, 0.55, 0.6, 0.58, 0.6, 0.6, 0.6],
        },
        actuators: {
          miniSplitOn: true,
          dehumidifierOn: false,
          humidifierOn: true,
          blindsOpen: true,
          dimmerOn: true,
        },
      },
    };

    const sala = salasData[salaId] || salasData[1];
    return {
      id: salaId,
      ...sala,
    };
  }
}
