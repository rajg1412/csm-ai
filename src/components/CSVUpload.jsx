import React, { useState } from 'react';

export default function CSVUpload({ onDataParsed, onError }) {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    if (!file) return;
    
    // Check if it is a CSV file
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      onError('Invalid file format. Please upload a valid CSV file.');
      return;
    }

    setFileName(file.name);
    onDataParsed(file);
  };

  return (
    <div 
      className={`upload-zone ${dragActive ? 'active' : ''}`}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
    >
      <input 
        id="csv-file-input"
        type="file" 
        accept=".csv,text/csv" 
        onChange={handleChange}
        style={{ display: 'none' }}
      />
      <label htmlFor="csv-file-input" style={{ cursor: 'pointer' }}>
        <div>
          <p>Drag and drop your CSV file here, or click to browse</p>
          <span style={{ fontSize: '0.85em', color: '#666' }}>Supports .csv files</span>
        </div>
      </label>
      {fileName && (
        <div style={{ marginTop: '10px', fontSize: '0.9em', fontWeight: 'bold' }}>
          Selected File: {fileName}
        </div>
      )}
    </div>
  );
}
