import { Component, Input, Output, EventEmitter} from '@angular/core';
import { Recipe } from '../../../models/recipe.model';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [ CommonModule],
  templateUrl: './recipe-card.component.html',
  styleUrl: './recipe-card.component.scss',
})
export class RecipeCardComponent {
  @Input({ required: true }) recipe!: Recipe;
  @Input() variant: 'default' | 'latest' = 'default';

  @Output() delete = new EventEmitter<string>();

  onDelete(id: string) {
    this.delete.emit(id);
  }
}
