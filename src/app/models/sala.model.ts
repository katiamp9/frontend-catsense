export interface SalaData {
  id: number;
  roomName: string;
  connected: boolean;
  labels: string[];
  indicators: {
    temperature: number;
    humidity: number;
    light: number;
    uv: number;
  };
  charts: {
    temperature: number[];
    humidity: number[];
    light: number[];
    uv: number[];
  };
  actuators: {
    miniSplitOn: boolean;
    dehumidifierOn: boolean;
    humidifierOn: boolean;
    blindsOpen: boolean;
    dimmerOn: boolean;
  };
}

export interface SalaItem {
  id: number;
  nombre: string;
  material: string;
  temperatura: number;
  humedad: number;
  luz?: number;
  uvRays?: number;
  estado: 'estable' | 'critico';
  mensaje?: string;
  icon: string;
  alertas: number; // Número de alertas en la sala
}
