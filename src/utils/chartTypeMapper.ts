// Chart type mapping utility to handle all chart types from Excel analyzer
export interface ChartTypeMapping {
  sourceType: string;
  targetWidget: 'chart' | 'analytics' | 'correlation' | 'timeseries' | 'specialized';
  targetChartType: string;
  category: string;
}

// Comprehensive mapping from Excel analyzer chart types to supported widget types
export const chartTypeMappings: ChartTypeMapping[] = [
  // Basic charts - supported by AdvancedChartWidget
  { sourceType: 'bar', targetWidget: 'chart', targetChartType: 'bar', category: 'basic' },
  { sourceType: 'line', targetWidget: 'chart', targetChartType: 'line', category: 'basic' },
  { sourceType: 'pie', targetWidget: 'chart', targetChartType: 'pie', category: 'basic' },
  { sourceType: 'scatter', targetWidget: 'chart', targetChartType: 'scatter', category: 'basic' },
  { sourceType: 'area', targetWidget: 'chart', targetChartType: 'area', category: 'basic' },
  { sourceType: 'donut', targetWidget: 'chart', targetChartType: 'donut', category: 'basic' },
  
  // Univariate analysis - supported by UnivariateAnalysisWidget
  { sourceType: 'histogram', targetWidget: 'analytics', targetChartType: 'histogram', category: 'univariate' },
  { sourceType: 'boxplot', targetWidget: 'analytics', targetChartType: 'boxplot', category: 'univariate' },
  { sourceType: 'violin', targetWidget: 'analytics', targetChartType: 'boxplot', category: 'univariate' }, // Map to boxplot
  { sourceType: 'density', targetWidget: 'analytics', targetChartType: 'histogram', category: 'univariate' }, // Map to histogram
  
  // Bivariate analysis - supported by BivariateAnalysisWidget
  { sourceType: 'hexbin', targetWidget: 'correlation', targetChartType: 'scatter', category: 'bivariate' }, // Map to scatter
  { sourceType: 'strip', targetWidget: 'correlation', targetChartType: 'scatter', category: 'bivariate' },
  { sourceType: 'swarm', targetWidget: 'correlation', targetChartType: 'scatter', category: 'bivariate' },
  { sourceType: 'grouped-bar', targetWidget: 'correlation', targetChartType: 'grouped-bar', category: 'bivariate' },
  { sourceType: 'stacked-bar', targetWidget: 'correlation', targetChartType: 'stacked-bar', category: 'bivariate' },
  { sourceType: 'heatmap', targetWidget: 'correlation', targetChartType: 'heatmap', category: 'bivariate' },
  { sourceType: 'correlation', targetWidget: 'correlation', targetChartType: 'heatmap', category: 'bivariate' },
  
  // Time series - supported by TimeSeriesWidget
  { sourceType: 'timeseries', targetWidget: 'timeseries', targetChartType: 'line', category: 'timeseries' },
  { sourceType: 'seasonal', targetWidget: 'timeseries', targetChartType: 'seasonal', category: 'timeseries' },
  { sourceType: 'autocorr', targetWidget: 'timeseries', targetChartType: 'autocorr', category: 'timeseries' },
  { sourceType: 'candlestick', targetWidget: 'timeseries', targetChartType: 'candlestick', category: 'timeseries' },
  
  // Specialized/Advanced - map to existing supported types
  { sourceType: 'treemap', targetWidget: 'chart', targetChartType: 'pie', category: 'specialized' }, // Map to pie for hierarchical data
  { sourceType: 'sankey', targetWidget: 'correlation', targetChartType: 'grouped-bar', category: 'specialized' }, // Map to grouped bar
  { sourceType: 'network', targetWidget: 'correlation', targetChartType: 'scatter', category: 'specialized' }, // Map to scatter
  { sourceType: 'parallel', targetWidget: 'correlation', targetChartType: 'line', category: 'specialized' }, // Map to line
  { sourceType: 'pca', targetWidget: 'correlation', targetChartType: 'scatter', category: 'specialized' }, // Map to scatter
  { sourceType: 'cluster', targetWidget: 'correlation', targetChartType: 'scatter', category: 'specialized' }, // Map to scatter
  { sourceType: 'regression', targetWidget: 'correlation', targetChartType: 'scatter', category: 'specialized' }, // Map to scatter
  { sourceType: 'bubble', targetWidget: 'correlation', targetChartType: 'scatter', category: 'specialized' }, // Map to scatter
  { sourceType: 'funnel', targetWidget: 'chart', targetChartType: 'bar', category: 'specialized' }, // Map to bar
  { sourceType: 'waterfall', targetWidget: 'chart', targetChartType: 'bar', category: 'specialized' }, // Map to bar
  { sourceType: 'radar', targetWidget: 'chart', targetChartType: 'line', category: 'specialized' }, // Map to line
  { sourceType: 'polar', targetWidget: 'chart', targetChartType: 'pie', category: 'specialized' }, // Map to pie
];

// Get the appropriate widget configuration for a chart type
export function mapChartType(sourceChartType: string): ChartTypeMapping {
  const mapping = chartTypeMappings.find(m => m.sourceType === sourceChartType);
  
  if (!mapping) {
    // Default fallback - map unknown types to basic chart
    console.warn(`Unknown chart type: ${sourceChartType}, mapping to bar chart`);
    return {
      sourceType: sourceChartType,
      targetWidget: 'chart',
      targetChartType: 'bar',
      category: 'basic'
    };
  }
  
  return mapping;
}

// Get all supported chart types for a widget
export function getSupportedChartTypes(widget: string): string[] {
  return chartTypeMappings
    .filter(m => m.targetWidget === widget)
    .map(m => m.targetChartType);
}

// Check if a chart type is supported
export function isChartTypeSupported(chartType: string): boolean {
  return chartTypeMappings.some(m => m.sourceType === chartType);
}

// Get widget category for dashboard organization
export function getWidgetCategory(chartType: string): string {
  const mapping = mapChartType(chartType);
  return mapping.category;
}