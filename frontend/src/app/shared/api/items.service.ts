import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateItemRequest,
  Item,
  ListItemsParams,
  PaginatedResponse,
  UpdateItemRequest,
} from '../models/item.interface';

@Injectable({
  providedIn: 'root',
})
export class ItemsService {
  private baseUrl = 'http://localhost:3000/api/items';

  constructor(private http: HttpClient) {}

  createItem(itemData: CreateItemRequest): Observable<Item> {
    const formData = new FormData();
    formData.append('title', itemData.title);
    formData.append('description', itemData.description);
    formData.append('photo', itemData.photo);

    return this.http.post<Item>(this.baseUrl, formData);
  }

  getItems(params?: ListItemsParams): Observable<PaginatedResponse<Item>> {
    let httpParams = new HttpParams();

    if (params?.page) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params?.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);

    return this.http.get<PaginatedResponse<Item>>(this.baseUrl, { params: httpParams });
  }

  updateItem(id: string, itemData: UpdateItemRequest): Observable<Item> {
    const formData = new FormData();
    formData.append('title', itemData.title);
    formData.append('description', itemData.description);
    if (itemData.photo) {
      formData.append('photo', itemData.photo);
    }

    return this.http.patch<Item>(`${this.baseUrl}/${id}`, formData);
  }

  deleteItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
