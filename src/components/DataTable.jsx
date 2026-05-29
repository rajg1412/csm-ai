import React, { useState, useMemo, useEffect } from 'react';

export default function DataTable({ 
  data = [], 
  isLoading = false, 
  initialRowsPerPage = 10,
  columns: customColumns = null 
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'none' });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);

  // Automatically extract column headers from data object keys
  const headers = useMemo(() => {
    if (customColumns && customColumns.length > 0) {
      return customColumns;
    }
    if (!data || data.length === 0) {
      return [];
    }
    // Collect all unique keys from all items to ensure no columns are missed
    const keys = new Set();
    data.forEach(item => {
      if (item && typeof item === 'object') {
        Object.keys(item).forEach(k => keys.add(k));
      }
    });
    return Array.from(keys);
  }, [data, customColumns]);

  // Reset page on data length change (e.g. after filtering)
  useEffect(() => {
    setCurrentPage(1);
  }, [data.length]);

  // Sorting Logic
  const sortedData = useMemo(() => {
    if (!sortConfig.key || sortConfig.direction === 'none') {
      return data;
    }

    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === undefined || aValue === null) return 1;
      if (bValue === undefined || bValue === null) return -1;

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }

      const aString = String(aValue).toLowerCase();
      const bString = String(bValue).toLowerCase();

      if (aString < bString) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aString > bString) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  // Pagination Logic
  const totalPages = Math.ceil(sortedData.length / rowsPerPage) || 1;
  const activePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const startIndex = (activePage - 1) * rowsPerPage;
    return sortedData.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedData, activePage, rowsPerPage]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key) {
      if (sortConfig.direction === 'asc') {
        direction = 'desc';
      } else if (sortConfig.direction === 'desc') {
        direction = 'none';
      }
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return '↕';
    if (sortConfig.direction === 'asc') return '▲';
    if (sortConfig.direction === 'desc') return '▼';
    return '↕';
  };

  // Render skeleton screens for loading state
  const renderSkeletons = () => {
    const skeletonHeaders = headers.length > 0 ? headers : ['Col 1', 'Col 2', 'Col 3', 'Col 4'];
    const rowCount = 5;
    return (
      <div className="table-loading-container" style={{ opacity: 0.7 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-app)' }}>
              {skeletonHeaders.map((col, i) => (
                <th key={i} style={{ padding: '12px 15px', borderBottom: '2px solid var(--border)' }}>
                  <div className="skeleton" style={{ height: '16px', width: '70px', background: 'var(--border)', borderRadius: '4px' }}></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowCount }).map((_, rIdx) => (
              <tr key={rIdx} style={{ borderBottom: '1px solid var(--border)' }}>
                {skeletonHeaders.map((_, cIdx) => (
                  <td key={cIdx} style={{ padding: '16px 15px' }}>
                    <div className="skeleton-row" style={{ height: '12px', background: 'var(--border)', borderRadius: '2px', animation: 'pulse 1.5s infinite ease-in-out' }}></div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <style>{`
          @keyframes pulse {
            0% { opacity: 0.6; }
            50% { opacity: 1; }
            100% { opacity: 0.6; }
          }
        `}</style>
      </div>
    );
  };

  // Render empty state
  const renderEmptyState = () => (
    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
      <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ marginBottom: '12px', opacity: 0.5 }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.58 4 8 4s8-1.79 8-4M4 7c0-2.21 3.58-4 8-4s8 1.79 8 4m0 5c0 2.21-3.58 4-8 4s-8-1.79-8-4" />
      </svg>
      <p style={{ fontWeight: '600', color: 'var(--text-heading)' }}>No Data Available</p>
      <p style={{ fontSize: '0.875rem' }}>Upload a dataset or adjust filters to see details.</p>
    </div>
  );

  return (
    <div className="table-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ fontWeight: '500' }}>
          {isLoading ? (
            <span>Loading entries...</span>
          ) : (
            <span>
              Showing {data.length > 0 ? Math.min((activePage - 1) * rowsPerPage + 1, sortedData.length) : 0} to {Math.min(activePage * rowsPerPage, sortedData.length)} of {sortedData.length} entries
            </span>
          )}
        </div>
        {!isLoading && data.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label htmlFor="rows-per-page-select" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Rows per page:</label>
            <select
              id="rows-per-page-select"
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              style={{ padding: '6px 10px' }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        )}
      </div>

      <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
        {isLoading ? (
          renderSkeletons()
        ) : data.length === 0 ? (
          renderEmptyState()
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-app)' }}>
                {headers.map((header) => (
                  <th 
                    key={header} 
                    onClick={() => requestSort(header)}
                    style={{ 
                      padding: '12px 15px', 
                      cursor: 'pointer',
                      userSelect: 'none',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {header}
                      <span style={{ fontSize: '0.8em', color: 'var(--text-muted)' }}>{getSortIndicator(header)}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, idx) => (
                <tr key={idx}>
                  {headers.map((header) => (
                    <td key={header} style={{ padding: '12px 15px', whiteSpace: 'nowrap' }}>
                      {row[header] !== undefined && row[header] !== null ? String(row[header]) : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!isLoading && data.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '16px' }}>
          <button
            type="button"
            disabled={activePage === 1}
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            style={{ padding: '8px 16px' }}
          >
            Previous
          </button>
          <span style={{ fontSize: '0.95rem' }}>
            Page <strong>{activePage}</strong> of {totalPages}
          </span>
          <button
            type="button"
            disabled={activePage === totalPages}
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            style={{ padding: '8px 16px' }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
