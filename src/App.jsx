import React, { useState } from 'react';
import CSVUpload from './components/CSVUpload';
import CSVFilters from './components/CSVFilters';
import DataTable from './components/DataTable';
import CSVCharts from './components/CSVCharts';
import ErrorBoundary from './components/ErrorBoundary';

// Custom Hooks
import useCSVParser from './hooks/useCSVParser';
import useFilteredData from './hooks/useFilteredData';

function App() {
  const [csvData, setCsvData] = useState(null); // { data, headers, fileName }
  const [error, setError] = useState('');

  const handleSuccess = (parsed) => {
    setCsvData(parsed);
    setError('');
  };

  const handleError = (errMsg) => {
    setError(errMsg);
    setCsvData(null);
  };

  // Custom Hooks Integration
  const { parseFile, isLoading } = useCSVParser(handleSuccess, handleError);
  const {
    globalSearch,
    setGlobalSearch,
    columnFilters,
    setColumnFilters,
    filteredData,
    clearAllFilters
  } = useFilteredData(csvData);

  const resetDashboard = () => {
    setCsvData(null);
    setError('');
    clearAllFilters();
  };

  // Client-side CSV export trigger
  const exportToCSV = () => {
    if (!filteredData || filteredData.length === 0) return;

    import('papaparse').then((Papa) => {
      const csvString = Papa.default.unparse({
        fields: csvData.headers,
        data: filteredData
      });

      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `filtered_${csvData.fileName || 'data.csv'}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }).catch(err => {
      setError('Failed to export CSV. Parser module unavailable.');
    });
  };

  return (
    <div className="app-container">
      <header>
        <h1>CSV Data Visualizer & Dashboard</h1>
        <p>Upload a CSV file to inspect, filter, and visualize your dataset in real-time.</p>
      </header>

      {error && (
        <div style={{ color: 'red', padding: '12px', border: '1px solid red', borderRadius: '4px', background: '#fee', margin: '15px 0' }}>
          <strong>Error: </strong> {error}
        </div>
      )}

      {!csvData && !isLoading ? (
        <div style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
          <CSVUpload 
            onDataParsed={parseFile} 
            onError={handleError} 
          />
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0', flexWrap: 'wrap', gap: '15px' }}>
            <h2>Dataset: {csvData ? csvData.fileName : 'Uploading dataset...'}</h2>
            <div style={{ display: 'flex', gap: '12px' }}>
              {!isLoading && csvData && filteredData.length > 0 && (
                <button 
                  type="button" 
                  onClick={exportToCSV}
                  style={{ background: 'var(--secondary)' }}
                >
                  Export Filtered CSV
                </button>
              )}
              <button 
                type="button" 
                onClick={resetDashboard} 
                style={{ background: 'var(--border)', color: 'var(--text-heading)' }}
              >
                Upload New File
              </button>
            </div>
          </div>

          {!isLoading && csvData && (
            <CSVFilters 
              headers={csvData.headers} 
              onFiltersChange={({ globalSearch, columnFilters }) => {
                setGlobalSearch(globalSearch);
                setColumnFilters(columnFilters);
              }} 
            />
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', marginTop: '24px' }}>
            <ErrorBoundary>
              {!isLoading && csvData && (
                <CSVCharts 
                  headers={csvData.headers} 
                  data={filteredData} 
                />
              )}
            </ErrorBoundary>
            
            <ErrorBoundary>
              <DataTable 
                data={filteredData} 
                columns={csvData ? csvData.headers : []} 
                isLoading={isLoading}
              />
            </ErrorBoundary>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
