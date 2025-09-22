import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ItemsService } from '../../shared/api/items.service';
import { Item, PaginatedResponse } from '../../shared/models/item.interface';
import { ToastService } from '../../shared/services/toast.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let itemsService: jasmine.SpyObj<ItemsService>;
  let toastService: jasmine.SpyObj<ToastService>;

  const mockItem: Item = {
    id: '1',
    title: 'Test Item',
    description: 'Test Description',
    photoUrl: 'http://example.com/photo.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPaginatedResponse: PaginatedResponse<Item> = {
    items: [mockItem],
    pagination: {
      page: 1,
      limit: 25,
      total: 1,
      totalPages: 1,
    },
  };

  beforeEach(async () => {
    const itemsServiceSpy = jasmine.createSpyObj('ItemsService', [
      'getItems',
      'createItem',
      'updateItem',
      'deleteItem',
    ]);
    const toastServiceSpy = jasmine.createSpyObj('ToastService', [
      'success',
      'error',
      'warning',
      'info',
    ]);

    await TestBed.configureTestingModule({
      imports: [HomeComponent, HttpClientTestingModule, FormsModule],
      providers: [
        { provide: ItemsService, useValue: itemsServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    itemsService = TestBed.inject(ItemsService) as jasmine.SpyObj<ItemsService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load items on init', () => {
    spyOn(component, 'loadItems');
    component.ngOnInit();
    expect(component.loadItems).toHaveBeenCalled();
  });

  it('should load items successfully', () => {
    itemsService.getItems.and.returnValue(of(mockPaginatedResponse));
    component.loadItems();

    expect(component.isLoading).toBe(true);
    expect(itemsService.getItems).toHaveBeenCalled();
  });

  it('should handle error when loading items', () => {
    const error = { error: { message: 'Server error' } };
    itemsService.getItems.and.returnValue(throwError(() => error));
    component.loadItems();

    expect(toastService.error).toHaveBeenCalledWith('Erro ao carregar itens', 'Server error');
  });

  it('should update items per page', () => {
    spyOn(component, 'loadItems');
    component.selectItemsPerPage(50);

    expect(component.itemsPerPage).toBe(50);
    expect(component.currentPage).toBe(1);
    expect(component.loadItems).toHaveBeenCalled();
  });

  it('should update sort order', () => {
    spyOn(component, 'loadItems');
    component.selectSortOrder('oldest');

    expect(component.sortOrder).toBe('oldest');
    expect(component.currentPage).toBe(1);
    expect(component.loadItems).toHaveBeenCalled();
  });

  it('should create item successfully', () => {
    component.newItem = {
      name: 'Test Item',
      description: 'Test Description',
      image: 'test.jpg',
    };
    component.selectedFile = new File([''], 'test.jpg', { type: 'image/jpeg' });
    itemsService.createItem.and.returnValue(of(mockItem));
    spyOn(component, 'closeModal');
    spyOn(component, 'loadItems');

    component.saveItem();

    expect(itemsService.createItem).toHaveBeenCalled();
    expect(toastService.success).toHaveBeenCalled();
    expect(component.closeModal).toHaveBeenCalled();
    expect(component.loadItems).toHaveBeenCalled();
  });

  it('should show warning when required fields are missing', () => {
    component.newItem = {
      name: '',
      description: '',
      image: '',
    };
    component.selectedFile = null;

    component.saveItem();

    expect(toastService.warning).toHaveBeenCalledWith(
      'Campos obrigatórios',
      'Preencha todos os campos e selecione uma imagem.'
    );
  });

  it('should delete item successfully', () => {
    component.itemToDelete = mockItem;
    itemsService.deleteItem.and.returnValue(of(undefined));
    spyOn(component, 'closeDeleteModal');
    spyOn(component, 'loadItems');

    component.confirmDelete();

    expect(component.deleting).toBe(true);
    expect(itemsService.deleteItem).toHaveBeenCalledWith(mockItem.id);
    expect(toastService.success).toHaveBeenCalled();
    expect(component.closeDeleteModal).toHaveBeenCalled();
    expect(component.loadItems).toHaveBeenCalled();
  });

  it('should update item successfully', () => {
    component.itemToEdit = mockItem;
    const updateData = {
      title: 'Updated Item',
      description: 'Updated Description',
    };
    const updatedItem = { ...mockItem, title: 'Updated Item' };
    itemsService.updateItem.and.returnValue(of(updatedItem));
    spyOn(component, 'closeEditModal');
    spyOn(component, 'loadItems');

    component.updateItem(updateData);

    expect(component.updating).toBe(true);
    expect(itemsService.updateItem).toHaveBeenCalledWith(mockItem.id, updateData);
    expect(toastService.success).toHaveBeenCalled();
    expect(component.closeEditModal).toHaveBeenCalled();
    expect(component.loadItems).toHaveBeenCalled();
  });

  it('should get page numbers correctly', () => {
    component.currentPage = 3;
    component.totalPages = 10;

    const pages = component.getPageNumbers();

    expect(pages).toEqual([1, 2, 3, 4, 5]);
  });

  it('should go to page', () => {
    component.totalPages = 5;
    spyOn(component, 'loadItems');

    component.goToPage(3);

    expect(component.currentPage).toBe(3);
    expect(component.loadItems).toHaveBeenCalled();
  });

  it('should not go to invalid page', () => {
    component.totalPages = 5;
    spyOn(component, 'loadItems');

    component.goToPage(10);

    expect(component.currentPage).toBe(1);
    expect(component.loadItems).not.toHaveBeenCalled();
  });

  it('should process valid file', () => {
    const file = new File([''], 'test.jpg', { type: 'image/jpeg' });
    spyOn(URL, 'createObjectURL').and.returnValue('blob:url');

    component['processFile'](file);

    expect(component.selectedFile).toBe(file);
    expect(component.newItem.image).toBe('test.jpg');
    expect(component.imagePreviewUrl).toBe('blob:url');
  });

  it('should reject invalid file type', () => {
    const file = new File([''], 'test.txt', { type: 'text/plain' });

    component['processFile'](file);

    expect(toastService.error).toHaveBeenCalledWith(
      'Tipo de arquivo inválido',
      'Use apenas arquivos PNG ou JPG.'
    );
  });

  it('should get error message from array', () => {
    const error = {
      error: {
        message: ['Error 1', 'Error 2'],
      },
    };

    const result = component['getErrorMessage'](error);

    expect(result).toBe('Error 1, Error 2');
  });

  it('should get error message from string', () => {
    const error = {
      error: {
        message: 'Single error',
      },
    };

    const result = component['getErrorMessage'](error);

    expect(result).toBe('Single error');
  });

  it('should get default error message', () => {
    const error = {};

    const result = component['getErrorMessage'](error);

    expect(result).toBe('Ocorreu um erro inesperado. Tente novamente.');
  });
});
