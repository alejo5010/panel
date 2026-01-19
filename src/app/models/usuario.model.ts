export interface Cliente {
  id: string;
  nombre: string;
  responsable: string;

  estado: 'En plazo' | 'Atrasado' | 'Con reparo';
  dias: number;
  reparo: boolean;

  codigo: string;
  prioridad: 'Alta' | 'Media' | 'Baja';
}
