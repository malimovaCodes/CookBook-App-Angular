import { Component, inject, OnInit } from '@angular/core';
import { Recipe } from '../../../models/recipe.model';
import { RecipeService } from '../../../services/recipe.service';
import { Router } from '@angular/router';
import { SwalService } from '../../../services/swal.service';


@Component({
  selector: 'app-featured-recipe',
  standalone: true,
  imports: [],
  templateUrl: './featured-recipe.component.html',
  styleUrl: './featured-recipe.component.scss',
})
export class FeaturedRecipeComponent implements OnInit {
  recipe: Recipe | null = null;

  private _recipeService = inject(RecipeService);
  private _router = inject(Router);
  private _swalService = inject(SwalService);

  ngOnInit(): void {
    this._recipeService.getRandomSystemRecipe().subscribe({
      next: (r) => {
        this.recipe = r;
      },
      error: () => {
        this._swalService.showError('Ошибка', 'Не удалось загрузить рецепт.');
      }
    });
  }

  goToRecipe(): void {
    if (this.recipe?.id) {
      this._router.navigate(['/recipe', this.recipe.id]);
    }
  }
}
