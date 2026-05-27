import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  username = '';
  password = '';
  message = '';

 constructor(
  private authService: AuthService,
  private router: Router,
) {}

  login() {
    this.authService.login(this.username, this.password).subscribe({
      next: () => {
  this.message = 'Login exitoso';
  this.router.navigate(['/players']);
},
      error: () => {
        this.message = 'Credenciales inválidas';
      },
    });
  }
}