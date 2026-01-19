import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as XLSX from 'xlsx';
import { ClientesService } from '../../services/clientes.service';

@Component({
  selector: 'app-carga-excel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carga-excel.component.html'
})
export class CargaExcelComponent {

  mensaje = '';

  constructor(private clientesService: ClientesService) {}

  cargar(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e: any) => {
      const wb = XLSX.read(e.target.result, { type: 'binary' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);

      this.clientesService.upsertClientes(rows);
      this.mensaje = 'Archivo procesado correctamente';
    };

    reader.readAsBinaryString(file);
  }
}
