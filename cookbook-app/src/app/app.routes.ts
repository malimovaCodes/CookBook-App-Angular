import { Routes } from '@angular/router';
import { HomeComponent } from '../app/components/pages/home/home.component';
import { RecipeDetailComponent } from './components/pages/recipe-detail/recipe-detail.component';
import { EditRecipeComponent } from './components/pages/edit-recipe/edit-recipe.component';
import { RecipeFormComponent } from './components/pages/recipe-form/recipe-form.component';
import { AllRecipesComponent } from './components/pages/all-recipes/all-recipes.component';
import { SystemRecipesComponent } from './components/pages/system-recipes/system-recipes.component';
import { LoginComponent } from './components/pages/login/login.component';
import { authGuard } from './guards/auth-guard';


export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: HomeComponent, canActivate: [authGuard] },
  { path: 'recipes', component: AllRecipesComponent, canActivate: [authGuard] },
  { path: 'recipes/new', component: RecipeFormComponent, canActivate: [authGuard] },
  { path: 'recipe/:id', component: RecipeDetailComponent, canActivate: [authGuard] },
  { path: 'recipe/:id/edit', component: EditRecipeComponent, canActivate: [authGuard] },
  { path: 'all-recipes', component: SystemRecipesComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
