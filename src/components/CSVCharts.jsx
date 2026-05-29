import React, { useState, useMemo } from 'react';

export default function CSVCharts({ headers, data }) {
  const [xAxisKey, setXAxisKey] = useState(headers[0] || '');
  const [yAxisKey, setYAxisKey] = useState('');
  const [chartType, setChartType] = useState('bar'); // 'bar' | 'line' | 'scatter'

  // Detect numeric columns for Y-Axis
  const numericColumns = useMemo(() => {
    if (!data || data.length === 0) return [];
    return headers.filter(header => {
      // Check if at least some rows have numeric values for this column
      return data.some(row => typeof row[header] === 'number');
    });
  }, [headers, data]);

  // Set default Y-Axis column if not set
  useMemo(() => {
    if (numericColumns.length > 0 && !yAxisKey) {
      setYAxisKey(numericColumns[0]);
    }
  }, [numericColumns, yAxisKey]);

  // If there's no numeric column, we cannot render a chart
  if (numericColumns.length === 0) {
    return (
      <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', textAlign: 'center', color: '#666', margin: '20px 0' }}>
        No numeric columns found in the CSV to plot.
      </div>
    );
  }

  // Chart Dimensions
  const width = 600;
  const height = 300;
  const padding = 50;

  // Prepare Chart Data
  const chartData = useMemo(() => {
    if (!xAxisKey || !yAxisKey || !data) return [];
    // Limit to first 30 rows to keep the chart readable
    return data.slice(0, 30).map(row => ({
      x: row[xAxisKey],
      y: Number(row[yAxisKey]) || 0
    }));
  }, [data, xAxisKey, yAxisKey]);

  // Calculate Scales
  const bounds = useMemo(() => {
    if (chartData.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
    const yValues = chartData.map(d => d.y);
    const maxY = Math.max(...yValues, 0) * 1.1; // Add 10% headroom
    const minY = Math.min(...yValues, 0);
    return { minY, maxY };
  }, [chartData]);

  const svgContent = useMemo(() => {
    if (chartData.length === 0) return null;

    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;
    const { minY, maxY } = bounds;
    const yRange = maxY - minY || 1;

    // X Scale (Ordinal or numeric mapping depending on items)
    const pointsCount = chartData.length;
    const getX = (index) => padding + (index / (pointsCount - 1 || 1)) * chartWidth;
    const getBarX = (index) => padding + (index / pointsCount) * chartWidth;
    const barWidth = Math.max((chartWidth / pointsCount) * 0.7, 5);

    // Y Scale
    const getY = (val) => {
      const ratio = (val - minY) / yRange;
      return height - padding - ratio * chartHeight;
    };

    const zeroY = getY(0);

    return (
      <g>
        {/* Gridlines & Y Axis Labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const val = minY + ratio * yRange;
          const yPos = getY(val);
          return (
            <g key={idx}>
              <line 
                x1={padding} 
                y1={yPos} 
                x2={width - padding} 
                y2={yPos} 
                stroke="#e5e7eb" 
                strokeDasharray="4 4"
              />
              <text 
                x={padding - 10} 
                y={yPos + 4} 
                textAnchor="end" 
                fontSize="10" 
                fill="#6b7280"
              >
                {val.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#9ca3af" strokeWidth="2" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#9ca3af" strokeWidth="2" />

        {/* Data Rendering */}
        {chartType === 'bar' && chartData.map((d, idx) => {
          const xPos = getBarX(idx) + (chartWidth / pointsCount - barWidth) / 2;
          const yPos = getY(d.y);
          const barHeight = Math.abs(zeroY - yPos);
          const topY = Math.min(zeroY, yPos);

          return (
            <g key={idx}>
              <rect
                x={xPos}
                y={topY}
                width={barWidth}
                height={Math.max(barHeight, 2)}
                fill="#3b82f6"
                rx="2"
              />
              {/* X Axis Label */}
              <text
                x={xPos + barWidth / 2}
                y={height - padding + 15}
                textAnchor="middle"
                fontSize="8"
                fill="#4b5563"
                transform={`rotate(45, ${xPos + barWidth / 2}, ${height - padding + 15})`}
              >
                {String(d.x).substring(0, 10)}
              </text>
            </g>
          );
        })}

        {chartType === 'line' && (
          <>
            <path
              d={chartData.map((d, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx)} ${getY(d.y)}`).join(' ')}
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
            />
            {chartData.map((d, idx) => (
              <circle
                key={idx}
                cx={getX(idx)}
                cy={getY(d.y)}
                r="4"
                fill="#059669"
              />
            ))}
            {chartData.map((d, idx) => (
              <text
                key={`lbl-${idx}`}
                x={getX(idx)}
                y={height - padding + 15}
                textAnchor="middle"
                fontSize="8"
                fill="#4b5563"
                transform={`rotate(45, ${getX(idx)}, ${height - padding + 15})`}
              >
                {String(d.x).substring(0, 10)}
              </text>
            ))}
          </>
        )}

        {chartType === 'scatter' && chartData.map((d, idx) => {
          const xPos = getX(idx);
          const yPos = getY(d.y);
          return (
            <g key={idx}>
              <circle
                cx={xPos}
                cy={yPos}
                r="6"
                fill="#ec4899"
              />
              <text
                x={xPos}
                y={height - padding + 15}
                textAnchor="middle"
                fontSize="8"
                fill="#4b5563"
                transform={`rotate(45, ${xPos}, ${height - padding + 15})`}
              >
                {String(d.x).substring(0, 10)}
              </text>
            </g>
          );
        })}
      </g>
    );
  }, [chartData, chartType, bounds]);

  return (
    <div className="charts-container" style={{ margin: '20px 0', padding: '15px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h3>Data Visualization</h3>
      
      <div style={{ display: 'flex', gap: '15px', marginBottom: '15px', flexWrap: 'wrap' }}>
        <div>
          <label htmlFor="select-x-axis" style={{ marginRight: '8px' }}>X-Axis:</label>
          <select id="select-x-axis" value={xAxisKey} onChange={(e) => setXAxisKey(e.target.value)} style={{ padding: '4px' }}>
            {headers.map(h => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="select-y-axis" style={{ marginRight: '8px' }}>Y-Axis (Numeric):</label>
          <select id="select-y-axis" value={yAxisKey} onChange={(e) => setYAxisKey(e.target.value)} style={{ padding: '4px' }}>
            {numericColumns.map(h => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="select-chart-type" style={{ marginRight: '8px' }}>Chart Type:</label>
          <select id="select-chart-type" value={chartType} onChange={(e) => setChartType(e.target.value)} style={{ padding: '4px' }}>
            <option value="bar">Bar Chart</option>
            <option value="line">Line Chart</option>
            <option value="scatter">Scatter Plot</option>
          </select>
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="auto" style={{ border: '1px solid #eee', background: '#fafafa' }}>
          {svgContent}
        </svg>
        <div style={{ textAlign: 'center', fontSize: '0.85em', color: '#666', marginTop: '10px' }}>
          Showing first 30 rows of data
        </div>
      </div>
    </div>
  );
}
