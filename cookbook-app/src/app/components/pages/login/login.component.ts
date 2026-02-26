import { Component } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth/auth.service';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { AuthResponse } from '../../../models/auth.model';
import { LogoComponent } from '../../shared/logo/logo.component';
import { SwalService } from '../../../services/swal.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, LogoComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private _authService = inject(AuthService);
  private _router = inject(Router);
  private _route = inject(ActivatedRoute);
  private _swalService = inject(SwalService);

  loginForm = new FormGroup({
    username: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  });

  onSubmit() {
    if (this.loginForm.valid) {
      const { username, password } = this.loginForm.value;

      const returnUrl = this._route.snapshot.queryParams['returnUrl'] || '/';

      this._authService.login({ username: username!, password: password! }).subscribe({
        next: (res) => {
          const auth = res as AuthResponse;

          if (auth && typeof auth.token === 'string') {
            this._authService.setSession(auth);
            this._router.navigateByUrl(returnUrl);
          } else {
            this._swalService.showError('Ошибка', 'Не удалось войти в систему.');
          }
        },
        error: (err) => {
          console.error('Login failed', err);
          this._swalService.showError('Ошибка', 'Не удалось войти в систему.');
        }
      });
    }
  }
}
