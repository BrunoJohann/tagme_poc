import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css'],
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() showFooter = true;
  @Input() closeOnOverlayClick = true;
  @Input() zIndex = 50;

  @Output() modalClose = new EventEmitter<void>();

  onClose() {
    this.modalClose.emit();
  }

  onOverlayClick() {
    if (this.closeOnOverlayClick) {
      this.modalClose.emit();
    }
  }
}
