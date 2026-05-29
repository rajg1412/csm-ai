import React, { useState, useEffect } from 'react';

export default function CSVFilters({ headers, onFiltersChange }) {
  const [globalSearch, setGlobalSearch] = useState('');
  const [columnFilters, setColumnFilters] = useState({}); // { [colName]: string }

  // Propagate changes up to parent Orchestrator
  useEffect(() => {
    onFiltersChange({
      globalSearch,
      columnFilters
    });
  }, [globalSearch, columnFilters]);

  const handleColumnFilterChange = (col, value) => {
    setColumnFilters(prev => ({
      ...prev,
      [col]: value
    }));
  };

  const clearAllFilters = () => {
    setGlobalSearch('');
    setColumnFilters({});
  };

  const hasActiveFilters = globalSearch.trim() || Object.values(columnFilters).some(v => v && v.trim());

  return (
    <div className="filters-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <h3>Advanced Filters</h3>
        {hasActiveFilters && (
          <button type="button" onClick={clearAllFilters} style={{ padding: '6px 12px', background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--border)' }}>
            Reset Filters
          </button>
        )}
      </div>

      {/* Global Search Input */}
      <div>
        <label htmlFor="global-search-input" style={{ display: 'block', fontWeight: '600', marginBottom: '8px', fontSize: '0.9rem' }}>Global Search (All Columns)</label>
        <input
          id="global-search-input"
          type="text"
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          placeholder="Search anywhere in dataset..."
          style={{ width: '100%', maxWidth: '400px' }}
        />
      </div>

      {/* Dynamic Column Filters Grid */}
      <div>
        <span style={{ display: 'block', fontWeight: '600', marginBottom: '12px', fontSize: '0.9rem' }}>Filter by Column</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
          {headers.map((col) => (
            <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label htmlFor={`filter-${col}`} style={{ fontSize: '0.8rem', fontWeight: '500', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {col}
              </label>
              <input
                id={`filter-${col}`}
                type="text"
                value={columnFilters[col] || ''}
                onChange={(e) => handleColumnFilterChange(col, e.target.value)}
                placeholder={`Search ${col}...`}
                style={{ padding: '8px 12px', fontSize: '0.85rem' }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
