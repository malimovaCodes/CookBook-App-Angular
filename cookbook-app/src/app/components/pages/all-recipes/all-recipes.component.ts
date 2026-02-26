import { Component, inject, OnInit } from '@angular/core';
import { Recipe } from '../../../models/recipe.model';
import { RecipeService } from '../../../services/recipe.service';
import { RecipeCardComponent } from '../../shared/recipe-card/recipe-card.component';
import { SearchService } from '../../../services/search.service';
import { map, Observable, combineLatest, catchError, of } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../../services/auth/auth.service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { startWith } from 'rxjs/operators';
import { Router } from '@angular/router';
import { SwalService } from '../../../services/swal.service';


@Component({
  selector: 'app-all-recipes',
  imports: [RecipeCardComponent, AsyncPipe, ReactiveFormsModule],
  templateUrl: './all-recipes.component.html',
  styleUrl: './all-recipes.component.scss',
})
export class AllRecipesComponent implements OnInit {
  categoryFilter = new FormControl<string>('');
  recipes: Recipe[] = [];
  filteredRecipes$: Observable<Recipe[]> = of([]);

  private _recipeService = inject(RecipeService);
  private _searchService = inject(SearchService);
  private _authService = inject(AuthService);
  private _router = inject(Router);
  private _swalService = inject(SwalService);

  ngOnInit() {
    const userId = this._authService.getCurrentUserId();
    if (!userId) {
      this.filteredRecipes$ = of([]);
      return;
    }

    this.filteredRecipes$ = combineLatest([
      this._recipeService.getAllRecipes(),
      this._searchService.searchTerm$,
      this.categoryFilter.valueChanges.pipe(startWith(''))
    ]).pipe(
      map(([recipes, searchTerm, category]) => {
        let userRecipes = recipes.filter(recipe => recipe.userId === userId);

        const term = searchTerm.toLowerCase().trim();
        if (term) {
          userRecipes = userRecipes.filter(r => r.title.toLowerCase().includes(term));
        }

        if (category) {
          userRecipes = userRecipes.filter(r => r.category === category);
        }

        return userRecipes;
      }),
      catchError(() => {
        this._swalService.showError('Ошибка', 'Не удалось загрузить рецепты.');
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
