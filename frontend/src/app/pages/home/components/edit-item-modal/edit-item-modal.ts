import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { Item, UpdateItemRequest } from '../../../../shared/models/item.interface';

@Component({
  selector: 'app-edit-item-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './edit-item-modal.html',
  styleUrls: ['./edit-item-modal.css'],
})
export class EditItemModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() item: Item | null = null;
  @Input() selectedFile: File | null = null;
  @Input() imagePreviewUrl: string | null = null;
  @Input() isDragOver = false;
  @Input() updating = false;
  @Output() modalClose = new EventEmitter<void>();
  @Output() updateItem = new EventEmitter<UpdateItemRequest>();
  @Output() removeFile = new EventEmitter<void>();
  @Output() fileSelected = new EventEmitter<Event>();
  @Output() dragOverEvent = new EventEmitter<DragEvent>();
  @Output() dragLeaveEvent = new EventEmitter<DragEvent>();
  @Output() dropEvent = new EventEmitter<DragEvent>();

  editData = {
    title: '',
    description: '',
  };

  ngOnChanges() {
    if (this.item) {
      this.editData = {
        title: this.item.title,
        description: this.item.description,
      };
    }
  }

  onClose() {
    this.modalClose.emit();
  }

  onUpdate() {
    if (this.item) {
      const updateData: UpdateItemRequest = {
        title: this.editData.title,
        description: this.editData.description,
        photo: this.selectedFile || undefined,
      };
      this.updateItem.emit(updateData);
    }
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
