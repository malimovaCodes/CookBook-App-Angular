import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Recipe } from '../models/recipe.model';
import { API_BASE_URL } from '../../constants/config';

@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  private _baseApiUrl = `${API_BASE_URL}/recipes`;
  private _systemRecipesUrl = `${API_BASE_URL}/system-recipes`;

  private _http = inject(HttpClient);


  getAllRecipes(): Observable<Recipe[]> {
    return this._http.get<Recipe[]>(this._baseApiUrl);
  }

  getSystemRecipes(): Observable<Recipe[]> {
    return this._http.get<Recipe[]>(this._systemRecipesUrl);
  }
  getRandomSystemRecipe(): Observable<Recipe | null> {
    return this.getSystemRecipes().pipe(
      map((list: Recipe[]) => {
        if (!list || list.length === 0) return null;
        const idx = Math.floor(Math.random() * list.length);
        return list[idx];
      })
    );
  }

  getRecipeById(id: string): Observable<Recipe> {
    return this._http.get<Recipe>(`${this._baseApiUrl}/${id}`);
  }

  getSystemRecipeById(id: string): Observable<Recipe> {
    return this._http.get<Recipe>(`${this._systemRecipesUrl}/${id}`);
  }

  addRecipe(recipe: Omit<Recipe, 'id'>): Observable<Recipe> {
    return this._http.post<Recipe>(this._baseApiUrl, recipe);
  }

  updateRecipe(recipe: Recipe): Observable<Recipe> {
    return this._http.put<Recipe>(`${this._baseApiUrl}/${recipe.id}`, recipe);
  }

  deleteRecipe(id: string): Observable<void> {
    return this._http.delete<void>(`${this._baseApiUrl}/${id}`);
  }

  getLatestRecipes(userId: string): Observable<Recipe[]> {
  return this._http.get<Recipe[]>(
    `${this._baseApiUrl}?userId=${userId}&_sort=createdAt&_order=desc&_limit=4`
  );
}
}