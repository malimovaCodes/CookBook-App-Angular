import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private _searchTermSource = new BehaviorSubject<string>('');
  
  searchTerm$ = this._searchTermSource.asObservable(); 

  setSearchTerm(term: string): void {
    this._searchTermSource.next(term);
  }
}
