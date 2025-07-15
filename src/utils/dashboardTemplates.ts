// Pre-built dashboard templates for different business domains
// Each template defines the optimal layout and visualizations for specific use cases

export interface DashboardTemplate {
  type: string;
  title: string;
  description: string;
  businessDomain: string;
  requirements: {
    requiredColumns: string[];
    optionalColumns: string[];
    dataPatterns: string[];
  };
  widgets: TemplateWidget[];
}

export interface TemplateWidget {
  type: 'kpi' | 'chart' | 'table';
  title: string;
  chartType?: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  dataMapping: {
    xColumn?: string;
    yColumn?: string;
    aggregation?: 'sum' | 'avg' | 'count' | 'max' | 'min';
    filters?: any;
  };
  fallbackColumns?: string[]; // Alternative column names to try
  description: string;
}

export const DASHBOARD_TEMPLATES: DashboardTemplate[] = [
  // 📈 SALES PERFORMANCE DASHBOARD
  {
    type: 'sales_performance',
    title: 'Sales Performance Dashboard',
    description: 'Revenue tracking, deal pipeline, regional performance, and sales team metrics',
    businessDomain: 'sales',
    requirements: {
      requiredColumns: ['revenue', 'sales', 'amount', 'value'],
      optionalColumns: ['date', 'region', 'salesperson', 'product', 'customer', 'deal_stage'],
      dataPatterns: ['financial_metrics', 'time_series', 'geographic_data']
    },
    widgets: [
      {
        type: 'kpi',
        title: 'Total Revenue',
        position: { x: 20, y: 20 },
        size: { width: 280, height: 120 },
        dataMapping: {
          yColumn: 'revenue',
          aggregation: 'sum'
        },
        fallbackColumns: ['sales', 'amount', 'value', 'total'],
        description: 'Sum of all revenue'
      },
      {
        type: 'kpi',
        title: 'Average Deal Size',
        position: { x: 320, y: 20 },
        size: { width: 280, height: 120 },
        dataMapping: {
          yColumn: 'revenue',
          aggregation: 'avg'
        },
        fallbackColumns: ['sales', 'amount', 'deal_value'],
        description: 'Average revenue per deal'
      },
      {
        type: 'kpi',
        title: 'Total Deals',
        position: { x: 620, y: 20 },
        size: { width: 280, height: 120 },
        dataMapping: {
          aggregation: 'count'
        },
        description: 'Total number of deals'
      },
      {
        type: 'chart',
        title: 'Revenue Trends',
        chartType: 'line',
        position: { x: 20, y: 160 },
        size: { width: 580, height: 300 },
        dataMapping: {
          xColumn: 'date',
          yColumn: 'revenue',
          aggregation: 'sum'
        },
        fallbackColumns: ['month', 'quarter', 'time', 'period'],
        description: 'Revenue over time'
      },
      {
        type: 'chart',
        title: 'Regional Performance',
        chartType: 'bar',
        position: { x: 620, y: 160 },
        size: { width: 380, height: 300 },
        dataMapping: {
          xColumn: 'region',
          yColumn: 'revenue',
          aggregation: 'sum'
        },
        fallbackColumns: ['territory', 'area', 'location', 'country'],
        description: 'Revenue by region'
      },
      {
        type: 'chart',
        title: 'Sales by Product',
        chartType: 'pie',
        position: { x: 20, y: 480 },
        size: { width: 380, height: 250 },
        dataMapping: {
          xColumn: 'product',
          yColumn: 'revenue',
          aggregation: 'sum'
        },
        fallbackColumns: ['category', 'item', 'service'],
        description: 'Revenue distribution by product'
      },
      {
        type: 'chart',
        title: 'Top Performers',
        chartType: 'bar',
        position: { x: 420, y: 480 },
        size: { width: 580, height: 250 },
        dataMapping: {
          xColumn: 'salesperson',
          yColumn: 'revenue',
          aggregation: 'sum'
        },
        fallbackColumns: ['rep', 'agent', 'employee', 'seller'],
        description: 'Revenue by salesperson'
      }
    ]
  },

  // 📊 FINANCIAL OVERVIEW DASHBOARD
  {
    type: 'financial_overview',
    title: 'Financial Overview Dashboard',
    description: 'P&L analysis, cash flow, expenses, and profit margins',
    businessDomain: 'finance',
    requirements: {
      requiredColumns: ['revenue', 'profit', 'expense', 'cost'],
      optionalColumns: ['date', 'category', 'department', 'margin'],
      dataPatterns: ['financial_metrics', 'time_series']
    },
    widgets: [
      {
        type: 'kpi',
        title: 'Total Revenue',
        position: { x: 20, y: 20 },
        size: { width: 240, height: 120 },
        dataMapping: {
          yColumn: 'revenue',
          aggregation: 'sum'
        },
        description: 'Total revenue'
      },
      {
        type: 'kpi',
        title: 'Total Expenses',
        position: { x: 280, y: 20 },
        size: { width: 240, height: 120 },
        dataMapping: {
          yColumn: 'expense',
          aggregation: 'sum'
        },
        fallbackColumns: ['cost', 'expenditure'],
        description: 'Total expenses'
      },
      {
        type: 'kpi',
        title: 'Net Profit',
        position: { x: 540, y: 20 },
        size: { width: 240, height: 120 },
        dataMapping: {
          yColumn: 'profit',
          aggregation: 'sum'
        },
        fallbackColumns: ['net_income', 'earnings'],
        description: 'Net profit'
      },
      {
        type: 'kpi',
        title: 'Profit Margin',
        position: { x: 800, y: 20 },
        size: { width: 240, height: 120 },
        dataMapping: {
          yColumn: 'margin',
          aggregation: 'avg'
        },
        description: 'Average profit margin'
      },
      {
        type: 'chart',
        title: 'Revenue vs Expenses',
        chartType: 'line',
        position: { x: 20, y: 160 },
        size: { width: 620, height: 300 },
        dataMapping: {
          xColumn: 'date',
          yColumn: 'revenue',
          aggregation: 'sum'
        },
        description: 'Revenue and expense trends'
      },
      {
        type: 'chart',
        title: 'Expense Breakdown',
        chartType: 'donut',
        position: { x: 660, y: 160 },
        size: { width: 380, height: 300 },
        dataMapping: {
          xColumn: 'category',
          yColumn: 'expense',
          aggregation: 'sum'
        },
        fallbackColumns: ['type', 'department'],
        description: 'Expenses by category'
      }
    ]
  },

  // 👤 HR ANALYTICS DASHBOARD
  {
    type: 'hr_analytics',
    title: 'HR Analytics Dashboard',
    description: 'Headcount, attrition, demographics, and performance metrics',
    businessDomain: 'hr',
    requirements: {
      requiredColumns: ['employee', 'department', 'salary'],
      optionalColumns: ['hire_date', 'age', 'gender', 'performance', 'status'],
      dataPatterns: ['employee_data', 'demographic_data']
    },
    widgets: [
      {
        type: 'kpi',
        title: 'Total Employees',
        position: { x: 20, y: 20 },
        size: { width: 260, height: 120 },
        dataMapping: {
          aggregation: 'count'
        },
        description: 'Total headcount'
      },
      {
        type: 'kpi',
        title: 'Average Salary',
        position: { x: 300, y: 20 },
        size: { width: 260, height: 120 },
        dataMapping: {
          yColumn: 'salary',
          aggregation: 'avg'
        },
        fallbackColumns: ['wage', 'compensation'],
        description: 'Average employee salary'
      },
      {
        type: 'chart',
        title: 'Department Headcount',
        chartType: 'bar',
        position: { x: 20, y: 160 },
        size: { width: 520, height: 300 },
        dataMapping: {
          xColumn: 'department',
          aggregation: 'count'
        },
        fallbackColumns: ['division', 'team'],
        description: 'Employees by department'
      },
      {
        type: 'chart',
        title: 'Age Distribution',
        chartType: 'histogram',
        position: { x: 560, y: 160 },
        size: { width: 460, height: 300 },
        dataMapping: {
          xColumn: 'age',
          aggregation: 'count'
        },
        description: 'Employee age distribution'
      }
    ]
  },

  // 📢 MARKETING METRICS DASHBOARD
  {
    type: 'marketing_metrics',
    title: 'Marketing Performance Dashboard',
    description: 'Campaign performance, lead generation, conversion rates, and ROI',
    businessDomain: 'marketing',
    requirements: {
      requiredColumns: ['campaign', 'leads', 'conversions'],
      optionalColumns: ['cost', 'revenue', 'source', 'date', 'clicks'],
      dataPatterns: ['campaign_data', 'conversion_data']
    },
    widgets: [
      {
        type: 'kpi',
        title: 'Total Leads',
        position: { x: 20, y: 20 },
        size: { width: 260, height: 120 },
        dataMapping: {
          yColumn: 'leads',
          aggregation: 'sum'
        },
        description: 'Total leads generated'
      },
      {
        type: 'kpi',
        title: 'Conversion Rate',
        position: { x: 300, y: 20 },
        size: { width: 260, height: 120 },
        dataMapping: {
          yColumn: 'conversions',
          aggregation: 'avg'
        },
        description: 'Average conversion rate'
      },
      {
        type: 'chart',
        title: 'Campaign Performance',
        chartType: 'bar',
        position: { x: 20, y: 160 },
        size: { width: 540, height: 300 },
        dataMapping: {
          xColumn: 'campaign',
          yColumn: 'leads',
          aggregation: 'sum'
        },
        description: 'Leads by campaign'
      }
    ]
  },

  // 🧑‍💼 CUSTOMER RETENTION DASHBOARD
  {
    type: 'customer_retention',
    title: 'Customer Retention Dashboard',
    description: 'Churn analysis, customer lifetime value, and retention metrics',
    businessDomain: 'customer',
    requirements: {
      requiredColumns: ['customer', 'status', 'value'],
      optionalColumns: ['churn_date', 'segment', 'tenure', 'satisfaction'],
      dataPatterns: ['customer_data', 'churn_data']
    },
    widgets: [
      {
        type: 'kpi',
        title: 'Customer Count',
        position: { x: 20, y: 20 },
        size: { width: 260, height: 120 },
        dataMapping: {
          aggregation: 'count'
        },
        description: 'Total customers'
      },
      {
        type: 'kpi',
        title: 'Average LTV',
        position: { x: 300, y: 20 },
        size: { width: 260, height: 120 },
        dataMapping: {
          yColumn: 'value',
          aggregation: 'avg'
        },
        fallbackColumns: ['ltv', 'lifetime_value'],
        description: 'Average customer lifetime value'
      },
      {
        type: 'chart',
        title: 'Customer Segments',
        chartType: 'pie',
        position: { x: 20, y: 160 },
        size: { width: 540, height: 300 },
        dataMapping: {
          xColumn: 'segment',
          aggregation: 'count'
        },
        fallbackColumns: ['category', 'tier'],
        description: 'Customers by segment'
      }
    ]
  },

  // 🏭 OPERATIONS DASHBOARD
  {
    type: 'operations',
    title: 'Operations Dashboard',
    description: 'Inventory levels, production metrics, and operational efficiency',
    businessDomain: 'operations',
    requirements: {
      requiredColumns: ['inventory', 'production', 'efficiency'],
      optionalColumns: ['date', 'location', 'product', 'quality'],
      dataPatterns: ['operational_data', 'inventory_data']
    },
    widgets: [
      {
        type: 'kpi',
        title: 'Inventory Level',
        position: { x: 20, y: 20 },
        size: { width: 260, height: 120 },
        dataMapping: {
          yColumn: 'inventory',
          aggregation: 'sum'
        },
        fallbackColumns: ['stock', 'quantity'],
        description: 'Current inventory levels'
      },
      {
        type: 'chart',
        title: 'Production Trends',
        chartType: 'line',
        position: { x: 20, y: 160 },
        size: { width: 540, height: 300 },
        dataMapping: {
          xColumn: 'date',
          yColumn: 'production',
          aggregation: 'sum'
        },
        fallbackColumns: ['output', 'units_produced'],
        description: 'Production over time'
      }
    ]
  },

  // 🧮 CUSTOM DASHBOARD
  {
    type: 'custom',
    title: 'General Analytics Dashboard',
    description: 'Flexible dashboard for mixed or general-purpose data analysis',
    businessDomain: 'general',
    requirements: {
      requiredColumns: [],
      optionalColumns: [],
      dataPatterns: []
    },
    widgets: [
      {
        type: 'kpi',
        title: 'Total Records',
        position: { x: 20, y: 20 },
        size: { width: 260, height: 120 },
        dataMapping: {
          aggregation: 'count'
        },
        description: 'Total number of records'
      },
      {
        type: 'chart',
        title: 'Data Overview',
        chartType: 'bar',
        position: { x: 20, y: 160 },
        size: { width: 540, height: 300 },
        dataMapping: {
          aggregation: 'count'
        },
        description: 'General data overview'
      }
    ]
  }
];

// Template matching algorithm
export class DashboardTemplateEngine {
  static matchTemplates(columns: any[], sampleData: any[], businessDomain?: string): DashboardTemplate[] {
    const matches: Array<{ template: DashboardTemplate; score: number }> = [];
    
    const columnNames = columns.map(c => c.name.toLowerCase());
    const numericColumns = columns.filter(c => c.type === 'number').map(c => c.name.toLowerCase());
    const dateColumns = columns.filter(c => c.type === 'date').map(c => c.name.toLowerCase());
    
    for (const template of DASHBOARD_TEMPLATES) {
      let score = 0;
      
      // Business domain match (high weight)
      if (businessDomain && template.businessDomain === businessDomain) {
        score += 50;
      }
      
      // Required columns match
      const requiredMatches = template.requirements.requiredColumns.filter(req =>
        columnNames.some(col => col.includes(req.toLowerCase()) || req.toLowerCase().includes(col))
      );
      score += (requiredMatches.length / template.requirements.requiredColumns.length) * 30;
      
      // Optional columns match
      const optionalMatches = template.requirements.optionalColumns.filter(opt =>
        columnNames.some(col => col.includes(opt.toLowerCase()) || opt.toLowerCase().includes(col))
      );
      score += (optionalMatches.length / Math.max(template.requirements.optionalColumns.length, 1)) * 20;
      
      // Data pattern match
      if (template.requirements.dataPatterns.includes('financial_metrics') && 
          numericColumns.some(col => ['revenue', 'sales', 'profit', 'cost'].some(fin => col.includes(fin)))) {
        score += 15;
      }
      
      if (template.requirements.dataPatterns.includes('time_series') && dateColumns.length > 0) {
        score += 10;
      }
      
      matches.push({ template, score });
    }
    
    // Sort by score and return top matches
    return matches
      .sort((a, b) => b.score - a.score)
      .filter(m => m.score > 10) // Only return reasonable matches
      .slice(0, 5) // Top 5 templates
      .map(m => ({
        ...m.template,
        confidence: Math.min(m.score / 100, 0.95) // Convert to confidence score
      }));
  }
  
  static generateWidgetsFromTemplate(
    template: DashboardTemplate, 
    columns: any[], 
    sampleData: any[]
  ): any[] {
    const columnNames = columns.map(c => c.name);
    
    return template.widgets.map(widget => {
      // Find the best matching columns
      let xColumn = widget.dataMapping.xColumn;
      let yColumn = widget.dataMapping.yColumn;
      
      // Try to find matching columns
      if (xColumn && !columnNames.includes(xColumn)) {
        xColumn = this.findBestMatch(xColumn, columnNames, widget.fallbackColumns);
      }
      
      if (yColumn && !columnNames.includes(yColumn)) {
        yColumn = this.findBestMatch(yColumn, columnNames, widget.fallbackColumns);
      }
      
      // If still no match, use first available columns
      if (!xColumn && columns.length > 0) {
        xColumn = columns.find(c => c.type === 'string')?.name || columns[0].name;
      }
      
      if (!yColumn && widget.type === 'chart') {
        yColumn = columns.find(c => c.type === 'number')?.name || columns[0].name;
      }
      
      // Process data for the widget
      const processedData = this.processWidgetData(
        sampleData, 
        xColumn, 
        yColumn, 
        widget.dataMapping.aggregation
      );
      
      return {
        ...widget,
        data: processedData,
        config: {
          chartType: widget.chartType,
          xColumn,
          yColumn,
          aggregation: widget.dataMapping.aggregation
        }
      };
    });
  }
  
  private static findBestMatch(target: string, available: string[], fallbacks?: string[]): string | undefined {
    // Direct match
    if (available.includes(target)) return target;
    
    // Fuzzy match
    const fuzzyMatch = available.find(col => 
      col.toLowerCase().includes(target.toLowerCase()) || 
      target.toLowerCase().includes(col.toLowerCase())
    );
    
    if (fuzzyMatch) return fuzzyMatch;
    
    // Try fallbacks
    if (fallbacks) {
      for (const fallback of fallbacks) {
        const fallbackMatch = available.find(col =>
          col.toLowerCase().includes(fallback.toLowerCase()) ||
          fallback.toLowerCase().includes(col.toLowerCase())
        );
        if (fallbackMatch) return fallbackMatch;
      }
    }
    
    return undefined;
  }
  
  private static processWidgetData(
    sampleData: any[], 
    xColumn?: string, 
    yColumn?: string, 
    aggregation?: string
  ): any[] {
    if (!sampleData.length) return [];
    
    if (aggregation === 'count') {
      const counts: Record<string, number> = {};
      sampleData.forEach(row => {
        const key = xColumn ? String(row[xColumn] || 'Unknown') : 'Total';
        counts[key] = (counts[key] || 0) + 1;
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }
    
    if (aggregation && yColumn && xColumn) {
      const grouped: Record<string, number[]> = {};
      sampleData.forEach(row => {
        const key = String(row[xColumn] || 'Unknown');
        if (!grouped[key]) grouped[key] = [];
        const value = parseFloat(row[yColumn]) || 0;
        grouped[key].push(value);
      });
      
      return Object.entries(grouped).map(([key, values]) => ({
        name: key,
        value: aggregation === 'sum' 
          ? values.reduce((a, b) => a + b, 0)
          : aggregation === 'avg'
          ? values.reduce((a, b) => a + b, 0) / values.length
          : aggregation === 'max'
          ? Math.max(...values)
          : aggregation === 'min'
          ? Math.min(...values)
          : values.reduce((a, b) => a + b, 0)
      }));
    }
    
    // Default: return sample data as-is
    return sampleData.slice(0, 20).map(row => ({
      name: xColumn ? String(row[xColumn] || 'Unknown') : 'Item',
      value: yColumn ? parseFloat(row[yColumn]) || 0 : 1
    }));
  }
}