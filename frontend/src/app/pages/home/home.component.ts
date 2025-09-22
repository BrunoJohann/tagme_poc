import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { ItemsService } from '../../shared/api/items.service';
import { CreateItemRequest, Item, ListItemsParams } from '../../shared/models/item.interface';
import { ToastService } from '../../shared/services/toast.service';
import { AddItemModalComponent } from './components/add-item-modal/add-item-modal';
import { DeleteConfirmationModalComponent } from './components/delete-confirmation-modal/delete-confirmation-modal';
import { EditItemModalComponent } from './components/edit-item-modal/edit-item-modal';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AddItemModalComponent,
    DeleteConfirmationModalComponent,
    EditItemModalComponent,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit, OnDestroy {
  modalOpen = false;
  itemsPerPage = 25;
  itemsPerPageDropdownOpen = false;
  sortOrder: 'newest' | 'oldest' = 'newest';
  sortOrderDropdownOpen = false;
  newItem = {
    name: '',
    description: '',
    image: '',
  };
  selectedFile: File | null = null;
  imagePreviewUrl: string | null = null;
  isDragOver = false;

  products: Item[] = [];
  currentPage = 1;
  totalPages = 1;
  totalItems = 0;
  isLoading = false;
  searchTerm = '';

  showDeleteModal = false;
  itemToDelete: Item | null = null;
  deleting = false;

  showEditModal = false;
  itemToEdit: Item | null = null;
  updating = false;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();
  isSearching = false;

  constructor(private itemsService: ItemsService, private toastService: ToastService) {}

  private getErrorMessage(error: any): string {
    if (error?.error?.message) {
      if (Array.isArray(error.error.message)) {
        return error.error.message.join(', ');
      }
      return error.error.message;
    }
    if (error?.message) {
      return error.message;
    }
    return 'Ocorreu um erro inesperado. Tente novamente.';
  }

  ngOnInit() {
    this.loadItems();
    this.setupSearchDebounce();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearchDebounce() {
    this.searchSubject
      .pipe(debounceTime(3000), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((searchTerm) => {
        this.isSearching = false;
        this.searchTerm = searchTerm;
        this.currentPage = 1;
        this.loadItems();
      });
  }

  get sortOrderText() {
    return this.sortOrder === 'newest' ? 'Mais recentes' : 'Mais antigos';
  }

  loadItems() {
    this.isLoading = true;
    const params: ListItemsParams = {
      page: this.currentPage,
      limit: this.itemsPerPage,
      search: this.searchTerm || undefined,
      sortBy: 'createdAt',
      sortOrder: this.sortOrder === 'newest' ? 'desc' : 'asc',
    };

    this.itemsService.getItems(params).subscribe({
      next: (response) => {
        this.products = response.items;
        this.totalPages = response.pagination.totalPages;
        this.totalItems = response.pagination.total;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar itens:', error);
        const errorMessage = this.getErrorMessage(error);
        this.toastService.error('Erro ao carregar itens', errorMessage);
        this.isLoading = false;
      },
    });
  }

  onSearch() {
    this.isSearching = true;
    this.searchSubject.next(this.searchTerm);
  }

  toggleItemsPerPageDropdown() {
    this.itemsPerPageDropdownOpen = !this.itemsPerPageDropdownOpen;
    this.sortOrderDropdownOpen = false;
  }

  selectItemsPerPage(value: number) {
    this.itemsPerPage = value;
    this.currentPage = 1;
    this.itemsPerPageDropdownOpen = false;
    this.loadItems();
  }

  toggleSortOrderDropdown() {
    this.sortOrderDropdownOpen = !this.sortOrderDropdownOpen;
    this.itemsPerPageDropdownOpen = false;
  }

  selectSortOrder(order: 'newest' | 'oldest') {
    this.sortOrder = order;
    this.currentPage = 1;
    this.sortOrderDropdownOpen = false;
    this.loadItems();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.processFile(file);
    }
  }

  removeFile() {
    if (this.imagePreviewUrl) {
      URL.revokeObjectURL(this.imagePreviewUrl);
    }

    this.selectedFile = null;
    this.newItem.image = '';
    this.imagePreviewUrl = null;

    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      this.processFile(file);
    }
  }

  private processFile(file: File) {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      this.toastService.error('Tipo de arquivo inválido', 'Use apenas arquivos PNG ou JPG.');
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      this.toastService.error('Arquivo muito grande', 'O tamanho máximo permitido é 5MB.');
      return;
    }

    if (this.imagePreviewUrl) {
      URL.revokeObjectURL(this.imagePreviewUrl);
    }

    this.selectedFile = file;
    this.newItem.image = file.name;
    this.imagePreviewUrl = URL.createObjectURL(file);
  }

  saveItem() {
    if (this.newItem.name && this.newItem.description && this.selectedFile) {
      const itemData: CreateItemRequest = {
        title: this.newItem.name,
        description: this.newItem.description,
        photo: this.selectedFile,
      };

      this.itemsService.createItem(itemData).subscribe({
        next: (item) => {
          this.toastService.success(
            'Item criado com sucesso!',
            `"${item.title}" foi adicionado à lista.`
          );
          this.closeModal();
          this.loadItems();
        },
        error: (error) => {
          console.error('Erro ao criar item:', error);
          const errorMessage = this.getErrorMessage(error);
          this.toastService.error('Erro ao criar item', errorMessage);
        },
      });
    } else {
      this.toastService.warning(
        'Campos obrigatórios',
        'Preencha todos os campos e selecione uma imagem.'
      );
    }
  }

  openModal() {
    this.modalOpen = true;
  }

  closeModal() {
    this.modalOpen = false;
    this.newItem = {
      name: '',
      description: '',
      image: '',
    };
    this.removeFile();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadItems();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    const startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  goToPreviousPage() {
    if (this.currentPage > 1) {
      this.goToPage(this.currentPage - 1);
    }
  }

  goToNextPage() {
    if (this.currentPage < this.totalPages) {
      this.goToPage(this.currentPage + 1);
    }
  }

  openDeleteModal(item: Item) {
    this.itemToDelete = item;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.itemToDelete = null;
    this.deleting = false;
  }

  confirmDelete() {
    if (!this.itemToDelete) return;

    this.deleting = true;
    this.itemsService.deleteItem(this.itemToDelete.id).subscribe({
      next: () => {
        this.toastService.success(
          'Item deletado com sucesso!',
          `"${this.itemToDelete!.title}" foi removido da lista.`
        );
        this.closeDeleteModal();
        this.loadItems();
      },
      error: (error) => {
        console.error('Erro ao deletar item:', error);
        const errorMessage = this.getErrorMessage(error);
        this.toastService.error('Erro ao deletar item', errorMessage);
        this.deleting = false;
      },
    });
  }

  openEditModal(item: Item) {
    this.itemToEdit = item;
    this.showEditModal = true;
    this.selectedFile = null;
    this.imagePreviewUrl = null;
  }

  closeEditModal() {
    this.showEditModal = false;
    this.itemToEdit = null;
    this.selectedFile = null;
    this.imagePreviewUrl = null;
  }

  updateItem(updateData: any) {
    if (!this.itemToEdit) return;

    this.updating = true;
    this.itemsService.updateItem(this.itemToEdit.id, updateData).subscribe({
      next: (updatedItem) => {
        this.updating = false;
        this.toastService.success(
          'Item atualizado com sucesso!',
          `"${updatedItem.title}" foi atualizado.`
        );
        this.closeEditModal();
        this.loadItems();
      },
      error: (error) => {
        console.error('Erro ao atualizar item:', error);
        const errorMessage = this.getErrorMessage(error);
        this.toastService.error('Erro ao atualizar item', errorMessage);
        this.updating = false;
      },
    });
  }
}
