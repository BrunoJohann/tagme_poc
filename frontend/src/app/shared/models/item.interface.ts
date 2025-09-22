export interface Item {
  id: string;
  title: string;
  description: string;
  photoUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateItemRequest {
  title: string;
  description: string;
  photo: File;
}

export interface UpdateItemRequest {
  title: string;
  description: string;
  photo?: File;
}

export interface ListItemsParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: 'title' | 'description' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
