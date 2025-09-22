import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CreateItemRequest, ListItemsParams, UpdateItemRequest } from '../models/item.interface';
import { ItemsService } from './items.service';

describe('ItemsService', () => {
  let service: ItemsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ItemsService],
    });
    service = TestBed.inject(ItemsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('createItem', () => {
    it('should create an item successfully', () => {
      const mockItem = {
        id: '1',
        title: 'Test Item',
        description: 'Test Description',
        photoUrl: 'http://example.com/photo.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const createRequest: CreateItemRequest = {
        title: 'Test Item',
        description: 'Test Description',
        photo: new File([''], 'test.jpg', { type: 'image/jpeg' }),
      };

      service.createItem(createRequest).subscribe((response) => {
        expect(response).toEqual(mockItem);
      });

      const req = httpMock.expectOne('http://localhost:3000/api/items');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toBeInstanceOf(FormData);
      req.flush(mockItem);
    });
  });

  describe('getItems', () => {
    it('should get items without parameters', () => {
      const mockResponse = {
        items: [],
        pagination: {
          page: 1,
          limit: 25,
          total: 0,
          totalPages: 1,
        },
      };

      service.getItems().subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne('http://localhost:3000/api/items');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should get items with parameters', () => {
      const params: ListItemsParams = {
        page: 2,
        limit: 50,
        search: 'test',
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };

      const mockResponse = {
        items: [],
        pagination: {
          page: 2,
          limit: 50,
          total: 0,
          totalPages: 1,
        },
      };

      service.getItems(params).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(
        'http://localhost:3000/api/items?page=2&limit=50&search=test&sortBy=createdAt&sortOrder=desc'
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('updateItem', () => {
    it('should update an item successfully', () => {
      const mockItem = {
        id: '1',
        title: 'Updated Item',
        description: 'Updated Description',
        photoUrl: 'http://example.com/updated-photo.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updateRequest: UpdateItemRequest = {
        title: 'Updated Item',
        description: 'Updated Description',
        photo: new File([''], 'updated.jpg', { type: 'image/jpeg' }),
      };

      service.updateItem('1', updateRequest).subscribe((response) => {
        expect(response).toEqual(mockItem);
      });

      const req = httpMock.expectOne('http://localhost:3000/api/items/1');
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toBeInstanceOf(FormData);
      req.flush(mockItem);
    });
  });

  describe('deleteItem', () => {
    it('should delete an item successfully', () => {
      service.deleteItem('1').subscribe((response) => {
        expect(response).toBeNull();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/items/1');
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });
});
