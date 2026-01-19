import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { Cliente } from '../models/cliente.model';

@Injectable({ providedIn: 'root' })
export class ClientesService {

  responsables: string[] = [
    'María Rodríguez', 'Carlos Mendoza', 'Ana López', 'Pedro Sánchez',
    'Laura García', 'Javier Ruiz', 'Sofía Martínez', 'Miguel Torres',
    'Elena Castro', 'David Jiménez', 'Paula Navarro', 'Juan Ortega', 'Lucía Díaz'
  ];

  clientes: Cliente[] = [];

  constructor() {
    const data = localStorage.getItem('clientesAsignados');
    if (data) this.clientes = JSON.parse(data);
  }

  private guardar() {
    localStorage.setItem('clientesAsignados', JSON.stringify(this.clientes));
  }

  asignarResponsable(): string {
    return this.responsables[Math.floor(Math.random() * this.responsables.length)];
  }

  generarCodigo(index: number): string {
    return `TSK-${String(index + 1).padStart(4, '0')}`;
  }

  calcularPrioridad(estado: string): 'Alta' | 'Media' | 'Baja' {
    return estado === 'Atrasado' || estado === 'Con reparo' ? 'Alta' : 'Media';
  }

  cargarExcel(file: File) {
    const reader = new FileReader();

    reader.onload = (e: any) => {
      const wb = XLSX.read(e.target.result, { type: 'binary' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<any>(ws);

      rows.forEach(row => {
        const id = row.ID || row.id || row.RUT || row.rut;
        if (!id) return;

        const estadoExcel = (row.estado || row.Estado || '').toLowerCase();
        let estado: Cliente['estado'] = 'En plazo';
        let reparo = false;

        if (estadoExcel.includes('atras')) estado = 'Atrasado';
        if (estadoExcel.includes('reparo')) {
          estado = 'Con reparo';
          reparo = true;
        }

        const existente = this.clientes.find(c => c.id === id);

        if (existente) {
          existente.estado = estado;
          existente.reparo = reparo;
          existente.prioridad = this.calcularPrioridad(estado);
        } else {
          this.clientes.push({
            id,
            nombre: row.Nombre || row.nombre || 'Sin nombre',
            responsable: this.asignarResponsable(),
            estado,
            dias: Number(row.vencimiento) || 0,
            reparo,
            codigo: this.generarCodigo(this.clientes.length),
            prioridad: this.calcularPrioridad(estado)
          });
        }
      });

      this.guardar();
    };

    reader.readAsBinaryString(file);
  }

  getClientes() {
    return this.clientes;
  }

  total() {
    return this.clientes.length;
  }

  enPlazo() {
    return this.clientes.filter(c => c.estado === 'En plazo').length;
  }

  atrasados() {
    return this.clientes.filter(c => c.estado === 'Atrasado').length;
  }

  conReparo() {
    return this.clientes.filter(c => c.reparo).length;
  }

  porResponsable(nombre: string) {
    return this.clientes.filter(c => c.responsable === nombre).length;
  }
}
