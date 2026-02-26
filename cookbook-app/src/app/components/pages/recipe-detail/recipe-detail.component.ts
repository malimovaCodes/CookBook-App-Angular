import { Component, inject } from '@angular/core';
import { OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RecipeService } from '../../../services/recipe.service';
import { Recipe } from '../../../models/recipe.model';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { Location } from '@angular/common';
import { SwalService } from '../../../services/swal.service';
import { HttpErrorResponse } from '@angular/common/http';


@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './recipe-detail.component.html',
  styleUrl: './recipe-detail.component.scss',
})
export class RecipeDetailComponent implements OnInit {
  recipeId!: string;
  recipe!: Recipe;
  isSystemRecipe = false;

  private _route = inject(ActivatedRoute);
  private _recipeService = inject(RecipeService);
  private _router = inject(Router);
  private _location = inject(Location);
  private _swalService = inject(SwalService);

  ngOnInit() {
    this._route.params.subscribe(params => {
      const id = params['id'];

      this.isSystemRecipe = false;

      this._recipeService.getRecipeById(id).pipe(
        catchError((err: HttpErrorResponse) => {
          if (err.status === 404) {
            this.isSystemRecipe = true;
            return this._recipeService.getSystemRecipeById(id);
          }
          this._swalService.showError('Ошибка', 'Не удалось загрузить рецепт.');
          throw err;
        })).subscribe({
          next: (recipe: Recipe) => {
            this.recipe = recipe;
            this.isSystemRecipe = !recipe.userId; 
          },
          error: () => this._router.navigate(['/'])
        });
    });
  }

  editRecipe() {
    this._router.navigate(['/recipe', this.recipe.id, 'edit']);
  }

  deleteRecipe() {
    if (confirm('Вы уверены, что хотите удалить этот рецепт?')) {
      this._recipeService.deleteRecipe(this.recipe.id).subscribe({
        next: () => {
          this._router.navigate(['/']);
        },
        error: () => {
          this._swalService.showError('Ошибка', 'Не удалось удалить рецепт.');
        }
      });
    }
  }

  
  goBack() {
    this._location.back();
  }
}
