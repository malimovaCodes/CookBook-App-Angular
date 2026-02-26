import { Component, inject } from '@angular/core';
import { Recipe } from '../../../models/recipe.model';
import { RecipeService } from '../../../services/recipe.service';
import { RecipeCardComponent } from '../../shared/recipe-card/recipe-card.component';
import { SearchService } from '../../../services/search.service';
import { catchError, Observable, of, map, combineLatest } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OnInit } from '@angular/core';
import { startWith } from 'rxjs/operators';
import { Router } from '@angular/router';
import { SwalService } from '../../../services/swal.service';


@Component({
  selector: 'app-system-recipes',
  imports: [RecipeCardComponent, AsyncPipe, ReactiveFormsModule],
  templateUrl: './system-recipes.component.html',
  styleUrl: './system-recipes.component.scss',
})
export class SystemRecipesComponent implements OnInit {
  categoryFilter = new FormControl<string>('');
  recipes: Recipe[] = [];
  filteredRecipes$: Observable<Recipe[]> = of([]);

  private _recipeService = inject(RecipeService);
  private _searchService = inject(SearchService);
  private _router = inject(Router);
  private _swalService = inject(SwalService);

  ngOnInit() {
    this.filteredRecipes$ = combineLatest([
      this._recipeService.getSystemRecipes(),
      this._searchService.searchTerm$,
      this.categoryFilter.valueChanges.pipe(startWith('')) 
    ]).pipe(
      map(([recipes, searchTerm, category]) => {
        let result = [...recipes];

        const term = searchTerm.toLowerCase().trim();
        if (term) {
          result = result.filter(r => r.title.toLowerCase().includes(term));
        }

        if (category) {
          result = result.filter(r => r.category === category);
        }

        return result;
      }),
      catchError(error => {
        this._swalService.showError('Ошибка загрузки системных рецептов', (error as Error).message || 'Неизвестная ошибка');
        return of([]);
      })
    );
  }

  goToRecipe(recipe: Recipe): void {
    if (recipe?.id) {
      this._router.navigate(['/recipe', recipe.id]);
    }
  }
}
