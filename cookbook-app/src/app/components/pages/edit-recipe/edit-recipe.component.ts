import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RecipeService } from '../../../services/recipe.service';
import { FormsModule } from '@angular/forms';
import { OnInit } from '@angular/core';
import { Recipe, Step, Ingredient } from '../../../models/recipe.model';
import { RecipeFormComponent } from '../recipe-form/recipe-form.component';
import { SwalService } from '../../../services/swal.service';

@Component({
  selector: 'app-edit-recipe',
  standalone: true,
  imports: [FormsModule, RecipeFormComponent],
  templateUrl: './edit-recipe.component.html',
  styleUrl: './edit-recipe.component.scss',
})
export class EditRecipeComponent implements OnInit {
  recipeId!: string;
  recipe!: Recipe;

  ingredientsText = '';
  stepsText = '';

  private _route = inject(ActivatedRoute);
  private _recipeService = inject(RecipeService);
  private _router = inject(Router);
  private _swalService = inject(SwalService);

  ngOnInit() {
    const id = this._route.snapshot.params['id'];
    this._recipeService.getRecipeById(id).subscribe({
      next: (recipe) => {
        this.recipe = recipe;

        this.ingredientsText = (this.recipe.ingredients || [])
          .map((i: string | Ingredient) =>
            typeof i === 'string' ? i : i.text
          )
          .join('\n');

        this.stepsText = (this.recipe.steps || [])
          .map((s: string | Step) =>
            typeof s === 'string' ? s : s.text
          )
          .join('\n');
      },
      error: () => {
        this._swalService.showError('Ошибка', 'Не удалось загрузить рецепт.');
      }
    });
  }

  onSubmit(): void {
    if (!this.recipe) return;

    const ing = (this.ingredientsText || '')
      .split('\n')
      .map(s => s.trim())
      .filter(s => s)
      .map(text => ({ id: crypto.randomUUID(), text }));

    const steps = (this.stepsText || '')
      .split('\n')
      .map(s => s.trim())
      .filter(s => s)
      .map(text => ({ id: crypto.randomUUID(), text }));

    this.recipe.ingredients = ing;
    this.recipe.steps = steps;

    this._recipeService.updateRecipe(this.recipe).subscribe({
      next: () => this._router.navigate(['/recipe', this.recipe.id]),
      error: () => this._swalService.showError('Ошибка', 'Не удалось сохранить рецепт.')
    });
  }

  onCancel(): void {
    this._router.navigate(['/discover']);
  }

  onSaved(updated: Recipe): void {
    this._swalService.showSuccess('Успех', 'Рецепт успешно сохранен.');
    this._router.navigate(['/recipe', updated.id]);
  }
}
