import { Component } from '@angular/core';
import { Recipe } from '../../../models/recipe.model';
import { RecipeCardComponent } from '../../shared/recipe-card/recipe-card.component';
import { RecipeService } from '../../../services/recipe.service';
import { OnInit, inject } from '@angular/core';
import { FeaturedRecipeComponent } from '../featured-recipe/featured-recipe.component';
import { LatestRecipesComponent } from '../latest-recipes/latest-recipes.component';
import { SearchService } from '../../../services/search.service';
import { AsyncPipe } from '@angular/common';
import { switchMap } from 'rxjs/internal/operators/switchMap';
import { AuthService } from '../../../services/auth/auth.service';
import { Observable, of, combineLatest } from 'rxjs';
import { map,  catchError } from 'rxjs/operators';
import { SwalService } from '../../../services/swal.service';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FeaturedRecipeComponent, LatestRecipesComponent, AsyncPipe, RecipeCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  recipes: Recipe[] = [];

  private _recipeService = inject(RecipeService);
  private _authService = inject(AuthService);
  private _searchService = inject(SearchService);
  private _swalService = inject(SwalService);

  filteredRecipes$: Observable<Recipe[]> = of([]);

  searchTerm$ = this._searchService.searchTerm$.pipe(
    map(term => term.trim())
  );
  isSearching$ = this.searchTerm$.pipe(
    map(term => term.length > 0)
  );

  ngOnInit() {
    this.filteredRecipes$ = combineLatest([
      this._recipeService.getSystemRecipes(),        
      this._recipeService.getAllRecipes(),           
      this._authService.currentUser$,               
      this._searchService.searchTerm$               
    ]).pipe(
      map(([systemRecipes, allRecipes, user, searchTerm]) => {
        const myRecipes = user
          ? allRecipes.filter(r => r.userId === user.id.toString())
          : [];

        let combined = [...systemRecipes, ...myRecipes];

        const term = searchTerm.toLowerCase().trim();
        if (term) {
          combined = combined.filter(recipe =>
            recipe.title.toLowerCase().includes(term)
          );
        }

        return combined;
      }),
      catchError(() => {
        this._swalService.showError('Ошибка', 'Не удалось загрузить рецепты.');
        return of([]);
      })
    );
  }

  onDelete(recipeId: string) {
    if (confirm('Удалить рецепт?')) {
      this._recipeService.deleteRecipe(recipeId).subscribe({
        next: () => {
          this.recipes = this.recipes.filter(r => r.id !== recipeId);
        },
        error: () => {
          this._swalService.showError('Ошибка', 'Не удалось удалить рецепт.');
        }
      });
    }
  }

  latestRecipes$ = this._authService.currentUser$.pipe(
  switchMap(user => {
    if (!user) return of([]);
    return this._recipeService.getLatestRecipes(user.id.toString()).pipe(
      catchError(() => {
        this._swalService.showError('Ошибка', 'Не удалось загрузить последние рецепты.');
        return of([]);
      })
    );
  })
);
}
