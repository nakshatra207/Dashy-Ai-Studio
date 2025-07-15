import { mapChartType, ChartTypeMapping } from './chartTypeMapper';
import { ChartSuggestion } from './excelAnalyzer';

export interface WidgetConfig {
  id: string;
  type: string;
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  data: any[];
  config?: {
    chartType: string;
    xColumn?: string;
    yColumn?: string;
    aggregation?: string;
    isMatrix?: boolean;
    [key: string]: any;
  };
  columns?: any[];
  description?: string;
}

// Create a widget from a chart suggestion
export function createWidgetFromChartSuggestion(
  suggestion: ChartSuggestion, 
  data: any[], 
  columns: any[], 
  position: { x: number; y: number },
  widgetId: string
): WidgetConfig {
  const mapping = mapChartType(suggestion.type);
  
  // Determine appropriate widget size based on chart type and category
  const size = getWidgetSize(suggestion.type, suggestion.category);
  
  // Create base widget configuration
  const widget: WidgetConfig = {
    id: widgetId,
    type: mapping.targetWidget,
    title: suggestion.title,
    position,
    size,
    data: processDataForWidget(data, suggestion, mapping),
    columns,
    description: suggestion.description
  };

  // Add specific configuration based on widget type
  switch (mapping.targetWidget) {
    case 'chart':
      widget.config = {
        chartType: mapping.targetChartType,
        xColumn: suggestion.xColumn,
        yColumn: suggestion.yColumn,
        ...suggestion.config
      };
      break;

    case 'analytics':
      widget.config = {
        chartType: mapping.targetChartType,
        xColumn: suggestion.xColumn || 'value',
        yColumn: suggestion.yColumn || 'frequency',
        ...suggestion.config
      };
      break;

    case 'correlation':
      widget.config = {
        chartType: mapping.targetChartType,
        xColumn: suggestion.xColumn,
        yColumn: suggestion.yColumn,
        isMatrix: suggestion.type === 'correlation' || suggestion.type === 'heatmap',
        ...suggestion.config
      };
      break;

    case 'timeseries':
      widget.config = {
        chartType: mapping.targetChartType,
        xColumn: suggestion.xColumn,
        yColumn: suggestion.yColumn,
        showTrend: true,
        showSeasonality: suggestion.type === 'seasonal',
        ...suggestion.config
      };
      break;

    case 'specialized':
      widget.config = {
        chartType: mapping.targetChartType,
        xColumn: suggestion.xColumn,
        yColumn: suggestion.yColumn,
        ...suggestion.config
      };
      break;
  }

  return widget;
}

// Get appropriate widget size based on chart type
function getWidgetSize(chartType: string, category: string): { width: number; height: number } {
  // Default sizes
  const sizes = {
    small: { width: 300, height: 200 },
    medium: { width: 400, height: 300 },
    large: { width: 500, height: 350 },
    wide: { width: 600, height: 300 },
    tall: { width: 400, height: 400 }
  };

  // Size mapping based on chart type and complexity
  switch (category) {
    case 'univariate':
      return chartType === 'boxplot' ? sizes.tall : sizes.medium;
    
    case 'bivariate':
    case 'correlation':
      return chartType === 'heatmap' || chartType === 'boxplot' ? sizes.large : sizes.medium;
    
    case 'timeseries':
      return sizes.wide;
    
    case 'multivariate':
    case 'specialized':
    case 'advanced':
      return sizes.large;
    
    default:
      return sizes.medium;
  }
}

// Process data specifically for the target widget type
function processDataForWidget(
  data: any[], 
  suggestion: ChartSuggestion, 
  mapping: ChartTypeMapping
): any[] {
  if (!data || data.length === 0) {
    return [];
  }

  // Apply data transformations based on the target chart type
  switch (mapping.targetChartType) {
    case 'histogram':
      return processHistogramData(data, suggestion.yColumn);
    
    case 'boxplot':
      return processBoxplotData(data, suggestion.xColumn, suggestion.yColumn);
    
    case 'pie':
    case 'donut':
      return processCategoricalData(data, suggestion.xColumn);
    
    case 'scatter':
      return processScatterData(data, suggestion.xColumn, suggestion.yColumn);
    
    case 'heatmap':
      return processHeatmapData(data, suggestion.xColumn, suggestion.yColumn);
    
    case 'bar':
      return processBarData(data, suggestion.xColumn, suggestion.yColumn);
    
    case 'line':
      return processLineData(data, suggestion.xColumn, suggestion.yColumn);
    
    default:
      return data;
  }
}

// Data processing functions
function processHistogramData(data: any[], column: string): any[] {
  if (!column) return data;
  
  const values = data
    .map(d => parseFloat(d[column]))
    .filter(v => !isNaN(v) && isFinite(v));
  
  if (values.length === 0) return [];
  
  const min = Math.min(...values);
  const max = Math.max(...values);
  const binCount = Math.min(20, Math.max(5, Math.ceil(Math.sqrt(values.length))));
  const binSize = (max - min) / binCount;
  
  const bins = Array.from({ length: binCount }, (_, i) => ({
    range: `${(min + i * binSize).toFixed(1)}-${(min + (i + 1) * binSize).toFixed(1)}`,
    count: 0,
    frequency: 0
  }));
  
  values.forEach(value => {
    const binIndex = binSize > 0 ? Math.min(Math.floor((value - min) / binSize), binCount - 1) : 0;
    if (binIndex >= 0 && binIndex < bins.length) {
      bins[binIndex].count++;
    }
  });
  
  bins.forEach(bin => {
    bin.frequency = bin.count / values.length;
  });
  
  return bins;
}

function processBoxplotData(data: any[], xColumn?: string, yColumn?: string): any[] {
  if (!yColumn) return data;
  
  if (xColumn) {
    // Bivariate box plot - group by categories
    const groups: { [key: string]: number[] } = {};
    data.forEach(d => {
      const category = String(d[xColumn] || 'Unknown');
      const value = parseFloat(d[yColumn]);
      if (!isNaN(value) && isFinite(value)) {
        if (!groups[category]) groups[category] = [];
        groups[category].push(value);
      }
    });
    
    return Object.entries(groups).map(([category, values]) => {
      if (values.length === 0) return { 
        category, min: 0, q1: 0, median: 0, q3: 0, max: 0, mean: 0, outliers: 0, count: 0 
      };
      
      const sorted = [...values].sort((a, b) => a - b);
      const q1 = sorted[Math.floor(sorted.length * 0.25)] || 0;
      const median = sorted[Math.floor(sorted.length * 0.5)] || 0;
      const q3 = sorted[Math.floor(sorted.length * 0.75)] || 0;
      const min = Math.min(...values);
      const max = Math.max(...values);
      const iqr = q3 - q1;
      const lowerWhisker = Math.max(min, q1 - 1.5 * iqr);
      const upperWhisker = Math.min(max, q3 + 1.5 * iqr);
      const outliers = values.filter(v => v < lowerWhisker || v > upperWhisker);
      
      return {
        category,
        min: lowerWhisker,
        q1,
        median,
        q3,
        max: upperWhisker,
        mean: values.reduce((a, b) => a + b, 0) / values.length,
        outliers: outliers.length,
        count: values.length
      };
    });
  } else {
    // Univariate box plot
    const values = data
      .map(d => parseFloat(d[yColumn]))
      .filter(v => !isNaN(v) && isFinite(v));
    
    if (values.length === 0) return [];
    
    const sorted = [...values].sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length * 0.25)] || 0;
    const median = sorted[Math.floor(sorted.length * 0.5)] || 0;
    const q3 = sorted[Math.floor(sorted.length * 0.75)] || 0;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const iqr = q3 - q1;
    const lowerWhisker = Math.max(min, q1 - 1.5 * iqr);
    const upperWhisker = Math.min(max, q3 + 1.5 * iqr);
    const outliers = values.filter(v => v < lowerWhisker || v > upperWhisker);
    
    return [{
      name: yColumn,
      min: lowerWhisker,
      q1,
      median,
      q3,
      max: upperWhisker,
      mean: values.reduce((a, b) => a + b, 0) / values.length,
      outliers: outliers.length,
      totalValues: values.length
    }];
  }
}

function processCategoricalData(data: any[], column: string): any[] {
  if (!column) return data;
  
  const counts: { [key: string]: number } = {};
  data.forEach(d => {
    const value = String(d[column] || 'Unknown');
    counts[value] = (counts[value] || 0) + 1;
  });
  
  return Object.entries(counts).map(([name, value]) => ({
    name,
    value,
    percentage: (value / data.length) * 100
  }));
}

function processScatterData(data: any[], xColumn: string, yColumn: string): any[] {
  if (!xColumn || !yColumn) return data;
  
  return data
    .map(d => ({
      x: parseFloat(d[xColumn]) || 0,
      y: parseFloat(d[yColumn]) || 0,
      [xColumn]: d[xColumn],
      [yColumn]: d[yColumn]
    }))
    .filter(d => !isNaN(d.x) && !isNaN(d.y) && isFinite(d.x) && isFinite(d.y));
}

function processHeatmapData(data: any[], xColumn: string, yColumn: string): any[] {
  if (!xColumn || !yColumn) return data;
  
  const crosstab: { [key: string]: { [subKey: string]: number } } = {};
  data.forEach(d => {
    const xVal = String(d[xColumn] || 'Unknown');
    const yVal = String(d[yColumn] || 'Unknown');
    if (!crosstab[xVal]) crosstab[xVal] = {};
    crosstab[xVal][yVal] = (crosstab[xVal][yVal] || 0) + 1;
  });
  
  const heatmapData = [];
  for (const [xVal, yVals] of Object.entries(crosstab)) {
    for (const [yVal, count] of Object.entries(yVals)) {
      heatmapData.push({
        x: xVal,
        y: yVal,
        value: count
      });
    }
  }
  return heatmapData;
}

function processBarData(data: any[], xColumn: string, yColumn?: string): any[] {
  if (!xColumn) return data;
  
  if (yColumn) {
    const grouped: { [key: string]: number[] } = {};
    data.forEach(d => {
      const key = String(d[xColumn] || 'Unknown');
      const value = parseFloat(d[yColumn]) || 0;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(value);
    });
    
    return Object.entries(grouped).map(([name, values]) => ({
      name,
      value: values.reduce((a, b) => a + b, 0) / values.length
    }));
  } else {
    return processCategoricalData(data, xColumn);
  }
}

function processLineData(data: any[], xColumn: string, yColumn: string): any[] {
  if (!xColumn || !yColumn) return data;
  
  return data
    .map(d => ({
      name: d[xColumn],
      value: parseFloat(d[yColumn]) || 0
    }))
    .filter(d => d.value !== null && !isNaN(d.value));
}

export { processDataForWidget };
