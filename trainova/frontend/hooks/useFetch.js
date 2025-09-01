import { useState, useEffect, useCallback, useRef } from 'react';

const useFetch = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refetch, setRefetch] = useState(0);
  
  const {
    method = 'GET',
    body = null,
    headers = {},
    immediate = true,
    cache = true,
    cacheKey = null,
    onSuccess,
    onError,
    ...fetchOptions
  } = options;

  const abortControllerRef = useRef(null);
  const cacheTimeoutRef = useRef(null);

  // Cache management
  const getCacheKey = useCallback(() => {
    return cacheKey || `${method}:${url}:${JSON.stringify(body)}`;
  }, [cacheKey, method, url, body]);

  const getCachedData = useCallback(() => {
    if (!cache) return null;
    
    const key = getCacheKey();
    const cached = sessionStorage.getItem(key);
    
    if (cached) {
      try {
        const { data: cachedData, timestamp } = JSON.parse(cached);
        const now = Date.now();
        const cacheAge = now - timestamp;
        const maxAge = 5 * 60 * 1000; // 5 minutes
        
        if (cacheAge < maxAge) {
          return cachedData;
        } else {
          sessionStorage.removeItem(key);
        }
      } catch (e) {
        sessionStorage.removeItem(key);
      }
    }
    
    return null;
  }, [cache, getCacheKey]);

  const setCachedData = useCallback((data) => {
    if (!cache) return;
    
    const key = getCacheKey();
    const cacheData = {
      data,
      timestamp: Date.now()
    };
    
    sessionStorage.setItem(key, JSON.stringify(cacheData));
  }, [cache, getCacheKey]);

  const clearCache = useCallback(() => {
    if (!cache) return;
    
    const key = getCacheKey();
    sessionStorage.removeItem(key);
  }, [cache, getCacheKey]);

  // Fetch function
  const fetchData = useCallback(async (customOptions = {}) => {
    if (!url) return;

    // Check cache first
    const cachedData = getCachedData();
    if (cachedData) {
      setData(cachedData);
      setLoading(false);
      setError(null);
      onSuccess?.(cachedData);
      return;
    }

    setLoading(true);
    setError(null);

    // Abort previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      const token = localStorage.getItem('trainova_token');
      const defaultHeaders = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...headers
      };

      const response = await fetch(url, {
        method,
        headers: defaultHeaders,
        body: body ? JSON.stringify(body) : null,
        signal: abortControllerRef.current.signal,
        ...fetchOptions,
        ...customOptions
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      setData(result);
      setCachedData(result);
      onSuccess?.(result);

    } catch (err) {
      if (err.name === 'AbortError') {
        return; // Request was aborted
      }
      
      setError(err.message);
      onError?.(err);
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }, [url, method, body, headers, fetchOptions, getCachedData, setCachedData, onSuccess, onError]);

  // Manual refetch
  const refetchData = useCallback(() => {
    clearCache();
    setRefetch(prev => prev + 1);
  }, [clearCache]);

  // Effect for automatic fetch
  useEffect(() => {
    if (immediate && url) {
      fetchData();
    } else if (!immediate) {
      setLoading(false);
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [url, immediate, refetch, fetchData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (cacheTimeoutRef.current) {
        clearTimeout(cacheTimeoutRef.current);
      }
    };
  }, []);

  return {
    data,
    loading,
    error,
    refetch: refetchData,
    clearCache,
    fetchData
  };
};

export default useFetch;
