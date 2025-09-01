import { useState, useEffect, useCallback, useMemo } from 'react';
import useFetch from './useFetch';

const usePaginatedData = (baseUrl, options = {}) => {
  const {
    initialPage = 1,
    initialLimit = 20,
    initialSort = '',
    initialOrder = 'desc',
    initialFilters = {},
    cache = true,
    onDataChange,
    ...fetchOptions
  } = options;

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [sort, setSort] = useState(initialSort);
  const [order, setOrder] = useState(initialOrder);
  const [filters, setFilters] = useState(initialFilters);
  const [selectedRows, setSelectedRows] = useState([]);

  // Build URL with query parameters
  const url = useMemo(() => {
    const params = new URLSearchParams();
    
    // Pagination
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    // Sorting
    if (sort) {
      params.append('sort', sort);
      params.append('order', order);
    }
    
    // Filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v));
        } else {
          params.append(key, value.toString());
        }
      }
    });

    const queryString = params.toString();
    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
  }, [baseUrl, page, limit, sort, order, filters]);

  // Fetch data
  const { data, loading, error, refetch } = useFetch(url, {
    cache,
    ...fetchOptions
  });

  // Extract pagination info from response
  const pagination = useMemo(() => {
    if (!data) return null;
    
    return {
      currentPage: data.meta?.currentPage || page,
      totalPages: data.meta?.totalPages || 1,
      total: data.meta?.total || 0,
      perPage: data.meta?.perPage || limit,
      hasNextPage: data.meta?.hasNextPage || false,
      hasPrevPage: data.meta?.hasPrevPage || false
    };
  }, [data, page, limit]);

  // Data array
  const items = useMemo(() => {
    return data?.data || data?.items || [];
  }, [data]);

  // Navigation functions
  const goToPage = useCallback((newPage) => {
    setPage(newPage);
    setSelectedRows([]); // Clear selection on page change
  }, []);

  const nextPage = useCallback(() => {
    if (pagination?.hasNextPage) {
      goToPage(page + 1);
    }
  }, [pagination, page, goToPage]);

  const prevPage = useCallback(() => {
    if (pagination?.hasPrevPage) {
      goToPage(page - 1);
    }
  }, [pagination, page, goToPage]);

  const changeLimit = useCallback((newLimit) => {
    setLimit(newLimit);
    setPage(1); // Reset to first page
    setSelectedRows([]);
  }, []);

  // Sorting functions
  const handleSort = useCallback((newSort) => {
    if (sort === newSort) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(newSort);
      setOrder('asc');
    }
    setPage(1); // Reset to first page
    setSelectedRows([]);
  }, [sort, order]);

  // Filtering functions
  const setFilter = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPage(1); // Reset to first page
    setSelectedRows([]);
  }, []);

  const setFilters = useCallback((newFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page
    setSelectedRows([]);
  }, []);

  const clearFilter = useCallback((key) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
    setPage(1);
    setSelectedRows([]);
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters({});
    setPage(1);
    setSelectedRows([]);
  }, []);

  // Row selection functions
  const selectRow = useCallback((rowId) => {
    setSelectedRows(prev => [...prev, rowId]);
  }, []);

  const deselectRow = useCallback((rowId) => {
    setSelectedRows(prev => prev.filter(id => id !== rowId));
  }, []);

  const selectAllRows = useCallback(() => {
    setSelectedRows(items.map(item => item.id));
  }, [items]);

  const deselectAllRows = useCallback(() => {
    setSelectedRows([]);
  }, []);

  const toggleRow = useCallback((rowId) => {
    setSelectedRows(prev => 
      prev.includes(rowId) 
        ? prev.filter(id => id !== rowId)
        : [...prev, rowId]
    );
  }, []);

  // Reset function
  const reset = useCallback(() => {
    setPage(initialPage);
    setLimit(initialLimit);
    setSort(initialSort);
    setOrder(initialOrder);
    setFilters(initialFilters);
    setSelectedRows([]);
  }, [initialPage, initialLimit, initialSort, initialOrder, initialFilters]);

  // Effect to notify parent of data changes
  useEffect(() => {
    if (onDataChange) {
      onDataChange({
        items,
        pagination,
        loading,
        error,
        selectedRows
      });
    }
  }, [items, pagination, loading, error, selectedRows, onDataChange]);

  return {
    // Data
    items,
    pagination,
    loading,
    error,
    
    // Pagination controls
    page,
    limit,
    goToPage,
    nextPage,
    prevPage,
    changeLimit,
    
    // Sorting controls
    sort,
    order,
    handleSort,
    
    // Filtering controls
    filters,
    setFilter,
    setFilters,
    clearFilter,
    clearAllFilters,
    
    // Selection controls
    selectedRows,
    selectRow,
    deselectRow,
    selectAllRows,
    deselectAllRows,
    toggleRow,
    
    // Utility
    refetch,
    reset
  };
};

export default usePaginatedData;
