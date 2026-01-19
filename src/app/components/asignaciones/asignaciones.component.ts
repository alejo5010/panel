import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientesService } from '../../services/clientes.service';

@Component({
  selector: 'app-asignaciones',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './asignaciones.component.html'
})
export class AsignacionesComponent {
  constructor(public clientesService: ClientesService) {}
}
