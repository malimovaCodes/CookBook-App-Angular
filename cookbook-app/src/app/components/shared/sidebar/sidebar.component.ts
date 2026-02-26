import { Component } from '@angular/core';
import { LogoComponent } from '../logo/logo.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { Router } from '@angular/router';
import { RouterLink, RouterLinkActive } from '@angular/router'; 
import { AuthService } from '../../../services/auth/auth.service';
import { AsyncPipe } from '@angular/common';
import { inject } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [LogoComponent, ThemeToggleComponent, RouterLink, RouterLinkActive, AsyncPipe],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private _authService = inject(AuthService);
  private _router = inject(Router);

  get currentUser$() {
    return this._authService.currentUser$;
  }

  onLogout(): void {
    this._authService.logout();
    this._router.navigate(['/login']);
  }
}
