import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';

/* =======================
   MODELO DE CLIENTE / TAREA
======================= */
interface Cliente {
  id: string;
  nombre: string;
  responsable: string;
  estado: 'En plazo' | 'Atrasado' | 'Con reparo';
  dias: number;
  reparo: boolean;
  codigo: string;
  prioridad: 'Alta' | 'Media' | 'Baja';
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {

  /* =======================
     LOGIN SIMPLE
  ======================= */
  usuarioInput = '';
  claveInput = '';
  usuarioActivo: string | null = null;
  errorLogin = false;

  /* =======================
     LISTA DE EJECUTIVOS
  ======================= */
  responsables: string[] = [
    'maria','carlos','ana','pedro','laura',
    'javier','sofia','miguel','elena','david',
    'paula','juan','lucia','jefe'
  ];

  /* =======================
     DATA PRINCIPAL
  ======================= */
  clientes: Cliente[] = [];

  /* =======================
     INIT
  ======================= */
  ngOnInit() {
    const u = localStorage.getItem('usuarioActivo');
    if (u) this.usuarioActivo = u;

    const data = localStorage.getItem('clientesAsignados');
    if (data) this.clientes = JSON.parse(data);
  }

  /* =======================
     LOGIN
  ======================= */
  login() {
    if (!this.usuarioInput.trim()) {
      this.errorLogin = true;
      return;
    }

    this.usuarioActivo = this.usuarioInput.toLowerCase();
    localStorage.setItem('usuarioActivo', this.usuarioActivo);
    this.errorLogin = false;
  }

  logout() {
    localStorage.removeItem('usuarioActivo');
    this.usuarioActivo = null;
  }

  /* =======================
     CARGA DE EXCEL
  ======================= */
  cargarExcel(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e: any) => {
      const wb = XLSX.read(e.target.result, { type: 'binary' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<any>(ws);

      const nuevos: Cliente[] = [];

      rows.forEach(row => {

        const id = row.ID || row.id || row.RUT;
        if (!id) return;

        const estadoExcel = (row.estado || row.Estado || '').toString().toLowerCase();

        let estado: Cliente['estado'] = 'En plazo';
        let reparo = false;

        if (estadoExcel.includes('atras')) estado = 'Atrasado';
        if (estadoExcel.includes('reparo')) {
          estado = 'Con reparo';
          reparo = true;
        }

        // 🔄 ACTUALIZA SI YA EXISTE
        const existe = this.clientes.find(c => c.id === id);
        if (existe) {
          existe.estado = estado;
          existe.reparo = reparo;
          existe.prioridad = estado !== 'En plazo' ? 'Alta' : 'Media';
          return;
        }

        // 🎯 ASIGNACIÓN ALEATORIA
        const responsable = this.responsables[
          Math.floor(Math.random() * (this.responsables.length - 1))
        ];

        nuevos.push({
          id,
          nombre: row.nombre || row.Nombre || 'Sin nombre',
          responsable,
          estado,
          dias: 0,
          reparo,
          codigo: `TSK-${this.clientes.length + nuevos.length}`,
          prioridad: estado !== 'En plazo' ? 'Alta' : 'Media'
        });
      });

      this.clientes = [...this.clientes, ...nuevos];
      localStorage.setItem('clientesAsignados', JSON.stringify(this.clientes));
    };

    reader.readAsBinaryString(file);
  }

  /* =======================
     FILTRO POR USUARIO
  ======================= */
  clientesVisibles(): Cliente[] {
    if (this.usuarioActivo === 'jefe') return this.clientes;
    return this.clientes.filter(c => c.responsable === this.usuarioActivo);
  }

  /* =======================
     KPI
  ======================= */
  get totalAsignadas() {
    return this.clientesVisibles().length;
  }

  get atrasadas() {
    return this.clientesVisibles().filter(c => c.estado === 'Atrasado').length;
  }

  get conReparo() {
    return this.clientesVisibles().filter(c => c.estado === 'Con reparo').length;
  }

  get enPlazo() {
    return this.clientesVisibles().filter(c => c.estado === 'En plazo').length;
  }
}
