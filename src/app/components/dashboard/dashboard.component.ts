import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientesService } from '../../services/clientes.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {

  filtro = 'Todos';

  constructor(public cs: ClientesService) {}

  cargar(event: any) {
    const file = event.target.files[0];
    if (file) this.cs.cargarExcel(file);
  }

  clientes() {
    return this.filtro === 'Todos'
      ? this.cs.getClientes()
      : this.cs.getClientes().filter(c => c.responsable === this.filtro);
  }
}
