import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {

  usuario = '';
  rol: 'ejecutivo' | 'jefe' = 'ejecutivo';

  ingresar() {
    if (!this.usuario) return;

    localStorage.setItem('usuarioActivo', JSON.stringify({
      usuario: this.usuario,
      rol: this.rol
    }));

    location.reload();
  }
}
