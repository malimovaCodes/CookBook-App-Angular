import { Component, inject } from '@angular/core';
import { SearchBarComponent } from '../search-bar/search-bar.component';
import { PrimaryButtonComponent } from '../primary-button/primary-button.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';
import { AsyncPipe, CommonModule } from '@angular/common';

@Component({
    selector: 'app-header',
    imports: [
        CommonModule,
        SearchBarComponent,
        PrimaryButtonComponent,
        ThemeToggleComponent,
        RouterLink,
        RouterLinkActive,
        AsyncPipe
    ],
    standalone: true,
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss',
})
export class HeaderComponent {

    private _router = inject(Router);

    private _authService = inject(AuthService);

    mobileNavOpen = false;

    constructor() {
        this._router.events.subscribe(evt => {
            if (evt instanceof NavigationEnd) {
                this.mobileNavOpen = false;
            }
        });
    }

    get currentUser$() {
        return this._authService.currentUser$;
    }

    navigateToNewRecipe(): void {
        this._router.navigate(['/recipes/new']);
    }

    onLogout(): void {
        this._authService.logout();
        this._router.navigate(['/login']);
    }
}
