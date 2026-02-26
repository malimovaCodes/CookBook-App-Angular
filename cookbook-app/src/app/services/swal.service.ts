import { Injectable } from '@angular/core';
import { showConfirmation, showError, showSuccess, showWarning } from '../swal/modal';

@Injectable({
  providedIn: 'root',
})
export class SwalService {
  showWarning(title: string, text: string) {
    return showWarning(title, text);
  }

  showError(title: string, text: string) {
    return showError(title, text);
  }

  showSuccess(title: string, text: string) {
    return showSuccess(title, text);
  }

  showConfirmation(title: string, text: string) {
    return showConfirmation(title, text);
  }
}