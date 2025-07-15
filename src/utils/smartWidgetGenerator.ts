import { mapChartType } from './chartTypeMapper';

// Helper function to generate smart widgets when AI doesn't provide them
function generateSmartWidgets(businessDomain: string, columns: any[], dataPatterns: any): any[] {
  const widgets: any[] = [];
  const numericColumns = columns.filter(c => c.type === 'number');
  const categoryColumns = columns.filter(c => c.type === 'string' && c.uniqueValues < 20);
  const dateColumns = columns.filter(c => c.type === 'date' || 
    c.name.toLowerCase().includes('date') || 
    c.name.toLowerCase().includes('time'));

  // Generate KPI widgets
  if (numericColumns.length > 0) {
    const primaryMetric = numericColumns.find(c => 
      c.name.toLowerCase().includes('revenue') ||
      c.name.toLowerCase().includes('sales') ||
      c.name.toLowerCase().includes('total') ||
      c.name.toLowerCase().includes('amount')
    ) || numericColumns[0];

    widgets.push({
      type: 'kpi',
      title: `Total ${primaryMetric.name}`,
      position: { x: 20, y: 20 },
      size: { width: 320, height: 140 },
      yColumn: primaryMetric.name,
      aggregation: 'sum',
      description: `Sum of all ${primaryMetric.name}`,
      config: {
        style: 'professional',
        color: 'primary'
      }
    });

    if (numericColumns.length > 1) {
      widgets.push({
        type: 'kpi',
        title: `Average ${primaryMetric.name}`,
        position: { x: 360, y: 20 },
        size: { width: 320, height: 140 },
        yColumn: primaryMetric.name,
        aggregation: 'avg',
        description: `Average ${primaryMetric.name}`,
        config: {
          style: 'professional',
          color: 'success'
        }
      });
    }
  }

  // Count KPI
  widgets.push({
    type: 'kpi',
    title: 'Total Records',
    position: { x: 700, y: 20 },
    size: { width: 320, height: 140 },
    aggregation: 'count',
    description: 'Total number of records',
    config: {
      style: 'professional',
      color: 'info'
    }
  });

  // Generate chart widgets based on data patterns
  let yPosition = 160;

  // Time series chart if date column exists
  if (dateColumns.length > 0 && numericColumns.length > 0) {
    widgets.push({
      type: 'chart',
      title: 'Trends Over Time',
      chartType: 'line',
      position: { x: 20, y: yPosition },
      size: { width: 680, height: 350 },
      xColumn: dateColumns[0].name,
      yColumn: numericColumns[0].name,
      aggregation: 'sum',
      description: 'Trends analysis over time',
      config: {
        style: 'professional',
        theme: 'dark'
      }
    });
    yPosition += 370;
  }

  // Category breakdown chart
  if (categoryColumns.length > 0) {
    const chartType = categoryColumns[0].uniqueValues > 10 ? 'bar' : 'pie';
    widgets.push({
      type: 'chart',
      title: `Breakdown by ${categoryColumns[0].name}`,
      chartType,
      position: { x: 20, y: yPosition },
      size: { width: 680, height: 350 },
      xColumn: categoryColumns[0].name,
      yColumn: numericColumns.length > 0 ? numericColumns[0].name : null,
      aggregation: numericColumns.length > 0 ? 'sum' : 'count',
      description: `Distribution by ${categoryColumns[0].name}`,
      config: {
        style: 'professional',
        theme: 'dark'
      }
    });
  }

  return widgets;
}

export { generateSmartWidgets };