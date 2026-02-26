import { Component, OnInit} from '@angular/core';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [],
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.scss',
})
export class ThemeToggleComponent implements OnInit{
  isDark = false;

  ngOnInit(): void {
    this.isDark = this.getStoredTheme() === 'dark';
    this.setTheme(this.isDark ? 'dark' : 'light');
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    this.setTheme(this.isDark ? 'dark' : 'light');
    localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
  }

  private getStoredTheme(): string | null {
    return localStorage.getItem('theme') || 
           (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }

  private setTheme(theme: 'light' | 'dark'): void {
    const html = document.documentElement;
    html.setAttribute('data-theme', theme);
    this.isDark = theme === 'dark';
  }
}
