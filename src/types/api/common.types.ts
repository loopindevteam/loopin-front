export interface ApiResponse<T> {
    data: T;
    message?: string;
    success: boolean;
}

/** @deprecated Usar cursor/limite en URL. Solo para APIs legacy sin cursor. */
export interface PaginationParams {
    page: number;
    limit: number;
}

export interface CursorPaginationState {
    limite: number;
    hay_mas: boolean;
    siguiente_cursor: number | null;
    canGoBack: boolean;
    count: number;
    total?: number;
}

export interface SortingParams {
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
    search?: string;
    [key: string]: string | number | boolean | undefined;
}

export interface TableConfig<T> {
    data: T[];
    loading: boolean;
    error: string | null;
    pagination: CursorPaginationState;
    sorting: SortingParams;
    filters: FilterParams;
}
