import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';


@Component({
  selector: 'app-logo',
  standalone: true,
  imports: [],
  templateUrl: './logo.component.html',
  styleUrl: './logo.component.scss',
})
export class LogoComponent {

  private _router = inject(Router);

  goToHome() {
    this._router.navigate(['/']);
  }

  get isActive(): boolean {
    return this._router.url === '/';
  }
}
