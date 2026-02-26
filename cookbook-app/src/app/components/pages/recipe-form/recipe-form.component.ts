import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RecipeService } from '../../../services/recipe.service';
import { Recipe } from '../../../models/recipe.model';
import { Ingredient, Step } from '../../../models/recipe-form.model';
import { FormsModule } from '@angular/forms';
import { RecipeFormService } from '../../../services/recipe-form.service';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { inject } from '@angular/core';
import { FormItem } from '../../../models/form-item.model';
import { SwalService } from '../../../services/swal.service';

@Component({
  selector: 'app-recipe-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './recipe-form.component.html',
  styleUrl: './recipe-form.component.scss',
})
export class RecipeFormComponent implements OnInit {

  @Input() initialRecipe?: Recipe | null;
  @Output() saved = new EventEmitter<Recipe>();

  recipeForm: FormGroup; 

  private _fb = inject(FormBuilder);
  private _router = inject(Router)
  private _recipeService = inject(RecipeService);
  private _recipeFormService = inject(RecipeFormService);
  private _swalService = inject(SwalService);

  constructor() {
    this.recipeForm = this._fb.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(150)]],
      prepTime: [45, [Validators.required, Validators.min(1), Validators.max(2160)]],
      servings: [4, [Validators.required, Validators.min(1), Validators.max(20)]],
      category: ['завтрак', Validators.required], 
      difficulty: ['легко', Validators.required],
      coverImage: [null],
      ingredients: this._fb.array([this.createIngredient()], this.nonEmptyArrayValidator(1)),
      steps: this._fb.array([this.createStep()], this.nonEmptyArrayValidator(1))
    });
  }

  ngOnInit(): void {
    if (this.initialRecipe) {
      this.patchRecipeToForm(this.initialRecipe);
    }
  }

  existingImageUrl: string | null = null;

  private patchRecipeToForm(recipe: Recipe): void {
    this.recipeForm.patchValue({
      title: recipe.title || '',
      description: recipe.description || '',
      prepTime: recipe.prepTime || 45,
      servings: recipe.servings || 4,
      category: recipe.category || 'завтрак',
      difficulty: recipe.difficulty || 'легко'
    });

    const ingArray = this.recipeForm.get('ingredients') as FormArray;
    while (ingArray.length) { ingArray.removeAt(0); }
    (recipe.ingredients || []).forEach((ing: Ingredient) => {
      ingArray.push(this._fb.group({
        id: [ing.id || crypto.randomUUID()],
        text: [ing.text || '', Validators.required]
      }));
    });

    const stepsArray = this.recipeForm.get('steps') as FormArray;
    while (stepsArray.length) { stepsArray.removeAt(0); }
    (recipe.steps || []).forEach((s: Step) => {
      stepsArray.push(this._fb.group({
        id: [s.id || crypto.randomUUID()],
        text: [s.text || '', Validators.required]
      }));
    });

    this.recipeForm.patchValue({ coverImage: null });
    this.existingImageUrl = recipe.imageUrl || null;
  }

  get ingredients(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  createIngredient(): FormGroup {
    return this._fb.group({
      id: [crypto.randomUUID()],
      text: ['', Validators.required]
    });
  }

  addIngredient(): void {
    this.ingredients.push(this.createIngredient());
  }

  removeIngredient(index: number): void {
    this.ingredients.removeAt(index);
  }

  get steps(): FormArray {
    return this.recipeForm.get('steps') as FormArray;
  }

  createStep(): FormGroup {
    return this._fb.group({
      id: [crypto.randomUUID()],
      text: ['', Validators.required]
    });
  }

  addStep(): void {
    this.steps.push(this.createStep());
  }

  removeStep(index: number): void {
    this.steps.removeAt(index);
  }

  onImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      if (!['image/png', 'image/jpeg'].includes(file.type)) {
        alert('Пожалуйста, загрузите изображение в формате PNG или JPG.');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert('Размер файла должен быть меньше 10 МБ.');
        return;
      }
      this.recipeForm.patchValue({ coverImage: file });
    }
  }

  showFormErrors = false;

  async onSubmit(): Promise<void> {
    this.recipeForm.markAllAsTouched();
    this.showFormErrors = false;
    if (this.recipeForm.invalid) {
      const message = this.formatValidationErrors();
      if (message) {
        alert('Пожалуйста, исправьте ошибки в форме:\n\n' + message);
      }
      this.showFormErrors = true;

      const firstInvalidControl = document.querySelector('.ng-invalid.ng-touched');

      if (firstInvalidControl) {
        firstInvalidControl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (firstInvalidControl as HTMLElement).focus();
      }
      return;
    }
    try {
      const payload = await this._recipeFormService.buildRecipeFromForm(this.recipeForm, this.initialRecipe);

      if (this.initialRecipe && this.initialRecipe.id) {
        const updated: Recipe = {
          ...(this.initialRecipe as Recipe),
          ...(payload as Partial<Recipe>)
        } as Recipe;

        this._recipeService.updateRecipe(updated).subscribe(res => {
          this.saved.emit(res);
          this._router.navigate(['/recipe', res.id]);
        });
      } else {
        const addPayload = payload as Omit<Recipe, 'id'>;
        this._recipeService.addRecipe(addPayload).subscribe(createdRecipe => {
          this.saved.emit(createdRecipe);
          this._router.navigate(['/recipe', createdRecipe.id]);
        });
      }
    } catch (error) {
      this._swalService.showError('Ошибка при сохранении', (error as Error).message || 'Неизвестная ошибка');
    }
  }

  private markFormGroupTouched(formGroup: FormGroup | FormArray): void {
    Object.values(formGroup.controls).forEach(control => {
      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      } else {
        control.markAsTouched();
      }
    });
  }

  async onCancel(): Promise<void> {
    if (this.recipeForm.dirty) {
      const confirmed = await this._swalService.showConfirmation('Подтвердите отмену', 'У вас есть несохраненные изменения. Вы уверены, что хотите отменить их?');
      if (!confirmed) {
        return;
      }
    }
    this._router.navigate(['/discover']);
  }

  enforceNumericLimits(controlName: string, min: number, max: number): void {
    const control = this.recipeForm.get(controlName);
    if (!control) return;

    const value = control.value;

    if (value === null || value === '' || isNaN(value)) {
      return;
    }

    const numValue = Number(value);

    if (numValue < min) {
      control.setValue(min, { emitEvent: false });
    } else if (numValue > max) {
      control.setValue(max, { emitEvent: false });
    }
  }

  nonEmptyArrayValidator(minItems = 1): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value || !Array.isArray(control.value)) {
        return { nonEmptyArray: true };
      }

      const nonEmptyItems = control.value.filter((item: FormItem) =>
        item && typeof item.text === 'string' && item.text.trim() !== ''
      );

      return nonEmptyItems.length >= minItems ? null : { nonEmptyArray: true };
    };
  }

  private formatValidationErrors(): string {
  const errors: string[] = [];

  const traverse = (control: AbstractControl, path: string) => {
    if (control instanceof FormGroup) {
      Object.entries(control.controls).forEach(([key, childControl]) => {
        const childPath = path ? `${path}.${key}` : key;
        traverse(childControl, childPath);
      });
      return;
    }

    if (control instanceof FormArray) {
      control.controls.forEach((childControl, index) => {
        const childPath = path ? `${path}[${index}]` : `[${index}]`;
        traverse(childControl, childPath);
      });
      return;
    }

    if (control.invalid && control.errors) {
      const parts: string[] = [];
      Object.entries(control.errors).forEach(([errKey, errVal]) => {
        switch (errKey) {
          case 'required':
            parts.push('обязательное поле');
            break;
          case 'minlength':
            parts.push(`минимальная длина ${(errVal as { requiredLength: number }).requiredLength}`);
            break;
          case 'maxlength':
            parts.push(`максимальная длина ${(errVal as { requiredLength: number }).requiredLength}`);
            break;
          case 'min':
            parts.push(`минимум ${(errVal as { min: number }).min}`);
            break;
          case 'max':
            parts.push(`максимум ${(errVal as { max: number }).max}`);
            break;
          case 'email':
            parts.push('некорректный email');
            break;
          case 'nonEmptyArray':
            parts.push('список не должен быть пустым');
            break;
          default:
            parts.push(errKey);
        }
      });
      const displayPath = path || 'поле';
      errors.push(`${displayPath}: ${parts.join(', ')}`);
    }
  };

  traverse(this.recipeForm, '');
  return errors.join('\n');
}
}

