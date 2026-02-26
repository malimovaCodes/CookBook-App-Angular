import { Component, Input} from '@angular/core';
import { Recipe } from '../../../models/recipe.model';
import { RecipeCardComponent } from '../../shared/recipe-card/recipe-card.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-latest-recipes',
  standalone: true,
  imports: [RecipeCardComponent, RouterLink],
  templateUrl: './latest-recipes.component.html',
  styleUrl: './latest-recipes.component.scss',
})

export class LatestRecipesComponent {
  @Input() recipes: Recipe[] = [];
}
