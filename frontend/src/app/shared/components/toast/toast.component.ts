import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Toast } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css'],
})
export class ToastComponent {
  @Input() toast!: Toast;
  @Output() toastClose = new EventEmitter<void>();

  getIconClass(): string {
    const iconClass = {
      success: 'check_circle',
      error: 'error',
      warning: 'warning',
      info: 'info',
    };
    return iconClass[this.toast.type] || 'info';
  }

  getToastClass(): string {
    return `toast toast-${this.toast.type}`;
  }

  onClose(): void {
    this.toastClose.emit();
  }
}
