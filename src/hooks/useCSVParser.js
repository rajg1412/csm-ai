import { useState } from 'react';

export default function useCSVParser(onSuccess, onError) {
  const [isLoading, setIsLoading] = useState(false);

  const parseFile = (file) => {
    if (!file) return;
    
    setIsLoading(true);

    // Basic MIME type validation
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      onError('Invalid file format. Please upload a valid CSV file.');
      setIsLoading(false);
      return;
    }

    import('papaparse').then((Papa) => {
      Papa.default.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: 'greedy',
        complete: (results) => {
          if (results.errors && results.errors.length > 0) {
            const errorMsg = results.errors
              .slice(0, 3) // show first 3 errors to keep UI clean
              .map((err) => `Row ${err.row ? err.row : ''}: ${err.message}`)
              .join(', ');
            onError(`Parsing error: ${errorMsg}`);
            setIsLoading(false);
            return;
          }

          if (!results.meta || !results.meta.fields || results.meta.fields.length === 0) {
            onError('Missing columns or header row in CSV.');
            setIsLoading(false);
            return;
          }

          if (results.data.length === 0) {
            onError('The CSV file contains no data rows.');
            setIsLoading(false);
            return;
          }

          onSuccess({
            data: results.data,
            headers: results.meta.fields,
            fileName: file.name
          });
          setIsLoading(false);
        },
        error: (error) => {
          onError(`Read error: ${error.message}`);
          setIsLoading(false);
        }
      });
    }).catch(err => {
      onError('Failed to load CSV Parser engine.');
      setIsLoading(false);
    });
  };

  return { parseFile, isLoading };
}
