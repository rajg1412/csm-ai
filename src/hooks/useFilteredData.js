import { useState, useMemo, useEffect } from 'react';

export default function useFilteredData(csvData) {
  const [globalSearch, setGlobalSearch] = useState('');
  const [columnFilters, setColumnFilters] = useState({});
  const [debouncedFilters, setDebouncedFilters] = useState({ globalSearch: '', columnFilters: {} });

  // Debounce filter updates to prevent CPU-heavy UI lags when typing quickly
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilters({ globalSearch, columnFilters });
    }, 200);

    return () => {
      clearTimeout(handler);
    };
  }, [globalSearch, columnFilters]);

  const filteredData = useMemo(() => {
    if (!csvData) return [];

    return csvData.data.filter(row => {
      // 1. Global Search matching
      if (debouncedFilters.globalSearch.trim()) {
        const query = debouncedFilters.globalSearch.toLowerCase();
        const matchesGlobal = csvData.headers.some(header => {
          const val = row[header];
          return val !== undefined && val !== null && String(val).toLowerCase().includes(query);
        });
        if (!matchesGlobal) return false;
      }

      // 2. Dynamic Column Filter matching
      for (const [col, filterVal] of Object.entries(debouncedFilters.columnFilters)) {
        if (!filterVal || !filterVal.trim()) continue;

        const rowVal = row[col];
        const valStr = rowVal !== undefined && rowVal !== null ? String(rowVal).toLowerCase() : '';
        const queryValStr = filterVal.toLowerCase();

        if (!valStr.includes(queryValStr)) {
          return false; // Fail AND condition
        }
      }

      return true;
    });
  }, [csvData, debouncedFilters]);

  const clearAllFilters = () => {
    setGlobalSearch('');
    setColumnFilters({});
  };

  return {
    globalSearch,
    setGlobalSearch,
    columnFilters,
    setColumnFilters,
    filteredData,
    clearAllFilters
  };
}
