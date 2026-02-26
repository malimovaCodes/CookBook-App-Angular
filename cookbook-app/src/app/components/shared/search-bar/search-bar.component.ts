import { Component, inject } from '@angular/core';
import { SearchService } from '../../../services/search.service';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
})
export class SearchBarComponent {
  searchTerm = '';

  private _searchService = inject(SearchService);

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
    this._searchService.setSearchTerm(this.searchTerm);
  }
}
