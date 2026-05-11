import { Component, OnInit, ChangeDetectorRef, OnDestroy, computed, inject } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, LineController, Title, Tooltip, Legend, Filler } from 'chart.js';
import { SalasService } from '../../services/salas.service';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, LineController, Title, Tooltip, Legend, Filler);

@Component({
  selector: 'app-dashboard',
  imports: [BaseChartDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
  private intervalTempId: any;
  private intervalHumidityId: any;
  private readonly salasService = inject(SalasService);
  readonly salasData = this.salasService.getSalas();

  // Cálculos dinámicos para las tarjetas del dashboard
  readonly totalSalas = computed(() => this.salasData().length);

  readonly avgTemperatura = computed(() => {
    const data = this.salasData();
    const sum = data.reduce((acc, sala) => acc + sala.temperatura, 0);
    return (sum / data.length).toFixed(1);
  });

  readonly avgHumedad = computed(() => {
    const data = this.salasData();
    const sum = data.reduce((acc, sala) => acc + sala.humedad, 0);
    return Math.round(sum / data.length);
  });

  readonly totalAlertas = computed(() => {
    return this.salasData().reduce((acc, sala) => acc + sala.alertas, 0);
  });

  // 1. Datos para la Gráfica de Temperatura Comparativa
  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30'],
    datasets: [
      {
        data: [19.2, 19.8, 20.1, 19.9, 20.5, 20.2, 19.7],
        label: 'Sala Renacimiento',
        fill: true,
        tension: 0.4,
        borderColor: '#A07B1E',
        backgroundColor: 'rgba(160, 123, 30, 0.1)',
        pointBackgroundColor: '#A07B1E',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#A07B1E',
        borderWidth: 2,
      },
      {
        data: [21.8, 22.0, 22.1, 22.2, 22.0, 22.1, 22.1],
        label: 'Sala Egipto',
        fill: true,
        tension: 0.4,
        borderColor: '#A855F7',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        pointBackgroundColor: '#A855F7',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#A855F7',
        borderWidth: 2,
      },
      {
        data: [18.7, 18.8, 18.9, 18.8, 18.9, 18.9, 18.9],
        label: 'Sala Barroco',
        fill: true,
        tension: 0.4,
        borderColor: '#22D3EE',
        backgroundColor: 'rgba(34, 211, 238, 0.1)',
        pointBackgroundColor: '#22D3EE',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#22D3EE',
        borderWidth: 2,
      },
    ]
  };

  // 2. Datos para la Gráfica de Humedad Comparativa
  public humidityChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30'],
    datasets: [
      {
        data: [47, 48, 49, 48, 48, 48, 48],
        label: 'Sala Renacimiento',
        fill: true,
        tension: 0.4,
        borderColor: '#A07B1E',
        backgroundColor: 'rgba(160, 123, 30, 0.1)',
        pointBackgroundColor: '#A07B1E',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#A07B1E',
        borderWidth: 2,
      },
      {
        data: [54, 55, 56, 55, 55, 55, 55],
        label: 'Sala Egipto',
        fill: true,
        tension: 0.4,
        borderColor: '#A855F7',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        pointBackgroundColor: '#A855F7',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#A855F7',
        borderWidth: 2,
      },
      {
        data: [44, 45, 46, 45, 45, 45, 45],
        label: 'Sala Barroco',
        fill: true,
        tension: 0.4,
        borderColor: '#22D3EE',
        backgroundColor: 'rgba(34, 211, 238, 0.1)',
        pointBackgroundColor: '#22D3EE',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#22D3EE',
        borderWidth: 2,
      },
    ]
  };

  // 3. Opciones de las Gráficas con leyenda activa
  public lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 750
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          font: { size: 12, weight: 500 },
          color: '#64748b',
          padding: 15,
          usePointStyle: true,
        }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { size: 14, weight: 'bold' },
        bodyFont: { size: 13 },
        padding: 12,
        cornerRadius: 10,
        displayColors: true,
      }
    },
    scales: {
      y: {
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.03)',
        },
        ticks: {
          font: { size: 11, weight: 500 },
          color: '#94a3b8'
        },
        border: { display: false }
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 11, weight: 500 },
          color: '#94a3b8'
        },
        border: { display: false }
      }
    }
  };

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.initializeRealtimeUpdates();
  }

  private initializeRealtimeUpdates() {
    // Actualizar temperatura cada 2 segundos
    this.intervalTempId = setInterval(() => {
      this.updateTemperatureData();
    }, 2000);

    // Actualizar humedad cada 2.5 segundos
    this.intervalHumidityId = setInterval(() => {
      this.updateHumidityData();
    }, 2500);
  }

  private updateTemperatureData() {
    // Actualizar todos los datasets de temperatura
    const datasets = this.lineChartData.datasets as any[];
    
    datasets.forEach((dataset, index) => {
      const tempData = dataset.data as number[];
      
      // Generar temperaturas aleatorias para cada sala
      let randomTemp: number;
      if (index === 0) {
        randomTemp = Math.random() * 2 + 19; // Sala Renacimiento: 19-21
      } else if (index === 1) {
        randomTemp = Math.random() * 2 + 21; // Sala Egipto: 21-23
      } else {
        randomTemp = Math.random() * 2 + 18; // Sala Barroco: 18-20
      }
      
      tempData.shift();
      tempData.push(Number(randomTemp.toFixed(1)));
    });
    
    // Actualizar etiquetas con horas simuladas
    const labels = this.lineChartData.labels as string[];
    const lastTime = labels[labels.length - 1];
    const [hours, minutes] = lastTime.split(':').map(Number);
    let newMinutes = minutes + 5;
    let newHours = hours;
    
    if (newMinutes >= 60) {
      newMinutes = 0;
      newHours += 1;
    }
    
    labels.shift();
    labels.push(`${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`);
    
    // Forzar actualización de Angular
    this.lineChartData = {
      ...this.lineChartData,
      datasets: [...this.lineChartData.datasets]
    };
    this.cdr.detectChanges();
  }

  private updateHumidityData() {
    // Actualizar todos los datasets de humedad
    const datasets = this.humidityChartData.datasets as any[];
    
    datasets.forEach((dataset, index) => {
      const humidityData = dataset.data as number[];
      
      // Generar humedades aleatorias para cada sala
      let randomHumidity: number;
      if (index === 0) {
        randomHumidity = Math.random() * 4 + 46; // Sala Renacimiento: 46-50
      } else if (index === 1) {
        randomHumidity = Math.random() * 4 + 53; // Sala Egipto: 53-57
      } else {
        randomHumidity = Math.random() * 4 + 43; // Sala Barroco: 43-47
      }
      
      humidityData.shift();
      humidityData.push(Math.round(randomHumidity));
    });
    
    // Actualizar etiquetas
    const labels = this.humidityChartData.labels as string[];
    const lastTime = labels[labels.length - 1];
    const [hours, minutes] = lastTime.split(':').map(Number);
    let newMinutes = minutes + 5;
    let newHours = hours;
    
    if (newMinutes >= 60) {
      newMinutes = 0;
      newHours += 1;
    }
    
    labels.shift();
    labels.push(`${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`);
    
    // Forzar actualización de Angular
    this.humidityChartData = {
      ...this.humidityChartData,
      datasets: [...this.humidityChartData.datasets]
    };
    this.cdr.detectChanges();
  }

  ngOnDestroy() {
    // Limpiar intervalos
    if (this.intervalTempId) {
      clearInterval(this.intervalTempId);
    }
    if (this.intervalHumidityId) {
      clearInterval(this.intervalHumidityId);
    }
  }
}
