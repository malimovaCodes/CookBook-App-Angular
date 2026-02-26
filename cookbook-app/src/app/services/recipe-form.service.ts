import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Ingredient, Recipe, Step } from '../models/recipe.model';
import { FormGroup, FormArray } from '@angular/forms';
import { v4 as uuidv4 } from 'uuid';
import { AuthService } from './auth/auth.service';
import { DEFAULT_IMAGE_URL } from '../../constants/config';

@Injectable({ providedIn: 'root' })
export class RecipeFormService {

    private _http = inject(HttpClient);
    private _auth = inject(AuthService);


    private async uploadImage(file: File): Promise<string> {
        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await this._http.post<{ url: string }>('/api/upload', formData).toPromise();
            return response?.url || '';
        } catch {
            return await this.fileToDataUrl(file);
        }
    }

    private fileToDataUrl(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (e) => reject(e);
            reader.readAsDataURL(file);
        });
    }

    async buildRecipeFromForm(form: FormGroup, initialRecipe?: Recipe | null) {
        const v = form.value;

        const ingredientsArray = (form.get('ingredients') as FormArray)?.value || [];
        const stepsArray = (form.get('steps') as FormArray)?.value || [];

        const ingredients = (ingredientsArray || [])
            .map((ing: Ingredient) => ({ id: uuidv4(), text: (ing?.text || '').trim() }))
            .filter((i: Ingredient) => i.text);

        const steps = (stepsArray || [])
            .map((s: Step) => ({ id: uuidv4(), text: (s?.text || '').trim() }))
            .filter((s: Step) => s.text);

        let imageUrl = DEFAULT_IMAGE_URL;
        const cover = form.get('coverImage')?.value;
        if (cover instanceof File) {
            imageUrl = await this.uploadImage(cover);
        } else if (initialRecipe && initialRecipe.imageUrl) {
            imageUrl = initialRecipe.imageUrl;
        }

        const user = this._auth.getCurrentUser();
        const userIdRaw = user?.id || null;
        if (!userIdRaw) {
            throw new Error('Пользователь не авторизован.');
        }

        const userId = String(userIdRaw);


        const payload: Omit<Recipe, 'id'> = {
            userId,
            title: v.title!,
            description: v.description!,
            prepTime: +v.prepTime,
            servings: +v.servings,
            category: v.category!,
            difficulty: v.difficulty!,
            ingredients,
            steps,
            imageUrl,
            isFavorite: false,
            createdAt: new Date().toISOString(),
        };

        return payload as Partial<Recipe>;
    }
}
