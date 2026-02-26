import { Component, Input, Output, EventEmitter} from '@angular/core';

@Component({
  selector: 'app-primary-button',
  standalone: true,
  imports: [ ],
  templateUrl: './primary-button.component.html',
  styleUrl: './primary-button.component.scss',
})
export class PrimaryButtonComponent {
  @Input() label = 'Button';
  @Input() icon?: string; 
  @Input() ariaLabel?: string;
  @Input() disabled = false;

  @Output() clickEvent = new EventEmitter<void>();

  onClick(): void {
    if (!this.disabled) {
      this.clickEvent.emit();
    }
  }
}
