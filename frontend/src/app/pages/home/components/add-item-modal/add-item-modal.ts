import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';

export interface NewItem {
  name: string;
  description: string;
  image: string;
}

@Component({
  selector: 'app-add-item-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './add-item-modal.html',
  styleUrls: ['./add-item-modal.css'],
})
export class AddItemModalComponent {
  @Input() isOpen = false;
  @Input() newItem: NewItem = { name: '', description: '', image: '' };
  @Input() selectedFile: File | null = null;
  @Input() imagePreviewUrl: string | null = null;
  @Input() isDragOver = false;
  @Output() modalClose = new EventEmitter<void>();
  @Output() saveItem = new EventEmitter<void>();
  @Output() removeFile = new EventEmitter<void>();
  @Output() fileSelected = new EventEmitter<Event>();
  @Output() dragOverEvent = new EventEmitter<DragEvent>();
  @Output() dragLeaveEvent = new EventEmitter<DragEvent>();
  @Output() dropEvent = new EventEmitter<DragEvent>();

  onClose() {
    this.modalClose.emit();
  }

  onSave() {
    this.saveItem.emit();
  }

  onRemoveFile() {
    this.removeFile.emit();
  }

  onFileSelected(event: Event) {
    this.fileSelected.emit(event);
  }

  onDragOver(event: DragEvent) {
    this.dragOverEvent.emit(event);
  }

  onDragLeave(event: DragEvent) {
    this.dragLeaveEvent.emit(event);
  }

  onDrop(event: DragEvent) {
    this.dropEvent.emit(event);
  }
}
