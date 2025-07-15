// Enhanced Dashboard Generator with Diverse Colors and Fonts
import { DashboardTemplate, DASHBOARD_TEMPLATES, DashboardTemplateEngine } from './dashboardTemplates';

// Diverse color schemes for different dashboard types
export const COLOR_SCHEMES = {
  modern: {
    primary: '#8b5cf6',    // Purple
    secondary: '#ec4899',  // Pink  
    accent: '#3b82f6',     // Blue
    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
    textPrimary: '#f8fafc',
    textSecondary: '#cbd5e1'
  },
  vibrant: {
    primary: '#ec4899',    // Pink
    secondary: '#f59e0b',  // Amber
    accent: '#10b981',     // Emerald
    background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)',
    textPrimary: '#ffffff',
    textSecondary: '#d1d5db'
  },
  ocean: {
    primary: '#0ea5e9',    // Sky Blue
    secondary: '#06b6d4',  // Cyan
    accent: '#8b5cf6',     // Purple
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    textPrimary: '#f1f5f9',
    textSecondary: '#94a3b8'
  },
  sunset: {
    primary: '#f97316',    // Orange
    secondary: '#ec4899',  // Pink
    accent: '#eab308',     // Yellow
    background: 'linear-gradient(135deg, #7c2d12 0%, #451a03 100%)',
    textPrimary: '#fef7ed',
    textSecondary: '#fed7aa'
  },
  forest: {
    primary: '#059669',    // Emerald
    secondary: '#65a30d',  // Lime
    accent: '#0891b2',     // Cyan
    background: 'linear-gradient(135deg, #064e3b 0%, #022c22 100%)',
    textPrimary: '#ecfdf5',
    textSecondary: '#a7f3d0'
  },
  royal: {
    primary: '#7c3aed',    // Violet
    secondary: '#c026d3',  // Fuchsia
    accent: '#2563eb',     // Blue
    background: 'linear-gradient(135deg, #581c87 0%, #3b0764 100%)',
    textPrimary: '#faf5ff',
    textSecondary: '#e9d5ff'
  },
  professional: {
    primary: '#374151',    // Gray
    secondary: '#6b7280',  // Gray
    accent: '#3b82f6',     // Blue
    background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
    textPrimary: '#111827',
    textSecondary: '#6b7280'
  },
  neon: {
    primary: '#a855f7',    // Purple
    secondary: '#06b6d4',  // Cyan
    accent: '#f59e0b',     // Amber
    background: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
    textPrimary: '#ffffff',
    textSecondary: '#a3a3a3'
  }
};

// Font combinations for different themes
export const FONT_SCHEMES = {
  modern: {
    heading: 'Inter, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
    mono: 'JetBrains Mono, Consolas, monospace',
    weights: { light: '300', normal: '400', medium: '500', bold: '600', extrabold: '700' }
  },
  elegant: {
    heading: 'Playfair Display, Georgia, serif',
    body: 'Source Sans Pro, system-ui, sans-serif',
    mono: 'Fira Code, monospace',
    weights: { light: '300', normal: '400', medium: '500', bold: '600', extrabold: '700' }
  },
  tech: {
    heading: 'Space Grotesk, system-ui, sans-serif',
    body: 'IBM Plex Sans, system-ui, sans-serif',
    mono: 'IBM Plex Mono, monospace',
    weights: { light: '300', normal: '400', medium: '500', bold: '600', extrabold: '700' }
  },
  creative: {
    heading: 'Montserrat, system-ui, sans-serif',
    body: 'Open Sans, system-ui, sans-serif',
    mono: 'Source Code Pro, monospace',
    weights: { light: '300', normal: '400', medium: '500', bold: '600', extrabold: '800' }
  },
  minimal: {
    heading: 'Roboto, system-ui, sans-serif',
    body: 'Roboto, system-ui, sans-serif',
    mono: 'Roboto Mono, monospace',
    weights: { light: '300', normal: '400', medium: '500', bold: '700', extrabold: '900' }
  },
  corporate: {
    heading: 'Lato, system-ui, sans-serif',
    body: 'Lato, system-ui, sans-serif',
    mono: 'Inconsolata, monospace',
    weights: { light: '300', normal: '400', medium: '500', bold: '700', extrabold: '900' }
  }
};

// Widget style variations
export const WIDGET_STYLES = {
  glassmorphism: {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    border: '1.5px solid rgba(255, 255, 255, 0.25)',
    borderRadius: '16px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)'
  },
  neumorphism: {
    background: 'linear-gradient(145deg, #2a2a2a, #1a1a1a)',
    border: 'none',
    borderRadius: '20px',
    boxShadow: '20px 20px 60px #0a0a0a, -20px -20px 60px #3a3a3a'
  },
  gradient: {
    background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(236, 72, 153, 0.15) 100%)',
    border: '1.5px solid rgba(139, 92, 246, 0.3)',
    borderRadius: '12px',
    boxShadow: '0 8px 30px rgba(139, 92, 246, 0.2)'
  },
  minimal: {
    background: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '8px',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)'
  },
  neon: {
    background: 'rgba(0, 0, 0, 0.8)',
    border: '2px solid #8b5cf6',
    borderRadius: '12px',
    boxShadow: '0 0 30px rgba(139, 92, 246, 0.4), inset 0 0 20px rgba(139, 92, 246, 0.1)'
  }
};

// Enhanced dashboard generator
export class EnhancedDashboardGenerator {
  
  static generateEnhancedDashboards(columns: any[], sampleData: any[], fileName: string) {
    const baseTemplates = DashboardTemplateEngine.matchTemplates(columns, sampleData);
    const enhancedDashboards = [];
    
    // Generate multiple variations of each template
    for (const template of baseTemplates.slice(0, 3)) { // Top 3 templates
      const colorSchemes = Object.keys(COLOR_SCHEMES);
      const fontSchemes = Object.keys(FONT_SCHEMES);
      const widgetStyles = Object.keys(WIDGET_STYLES);
      
      // Create 3-4 variations per template
      for (let i = 0; i < 4; i++) {
        const colorScheme = colorSchemes[i % colorSchemes.length];
        const fontScheme = fontSchemes[i % fontSchemes.length];
        const widgetStyle = widgetStyles[i % widgetStyles.length];
        
        const enhancedDashboard = {
          ...template,
          id: `${template.type}_${colorScheme}_${i}`,
          title: `${template.title} - ${this.capitalize(colorScheme)} Theme`,
          description: `${template.description} with ${colorScheme} colors and ${fontScheme} typography`,
          theme: {
            colors: COLOR_SCHEMES[colorScheme],
            fonts: FONT_SCHEMES[fontScheme],
            widgetStyle: WIDGET_STYLES[widgetStyle],
            name: colorScheme
          },
          confidence: Math.max(0.7, 0.85 - (i * 0.1)), // Fixed: use base confidence since template might not have it
          widgets: this.enhanceWidgets(template.widgets, columns, sampleData, colorScheme, fontScheme)
        };
        
        enhancedDashboards.push(enhancedDashboard);
      }
    }
    
    // Add a few completely custom variations
    enhancedDashboards.push(...this.generateCustomVariations(columns, sampleData, fileName));
    
    // Sort by confidence and return top 8
    return enhancedDashboards
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 8);
  }
  
  static enhanceWidgets(widgets: any[], columns: any[], sampleData: any[], colorScheme: string, fontScheme: string) {
    return widgets.map((widget, index) => ({
      ...widget,
      id: `widget_${index}_${colorScheme}`,
      theme: {
        colorScheme,
        fontScheme,
        primaryColor: COLOR_SCHEMES[colorScheme].primary,
        backgroundColor: this.getWidgetBackgroundColor(index, colorScheme),
        textColor: COLOR_SCHEMES[colorScheme].textPrimary,
        fontFamily: FONT_SCHEMES[fontScheme].body
      },
      enhanced: true
    }));
  }
  
  static generateCustomVariations(columns: any[], sampleData: any[], fileName: string) {
    const customVariations = [];
    const numericColumns = columns.filter(c => c.type === 'number' || c.type === 'integer');
    const dateColumns = columns.filter(c => c.type === 'date' || c.type === 'datetime');
    const categoricalColumns = columns.filter(c => c.type === 'string' || c.type === 'category');
    
    // Create data-driven variations
    if (numericColumns.length >= 2) {
      customVariations.push(this.createComparisonDashboard(columns, sampleData, fileName));
    }
    
    if (dateColumns.length >= 1 && numericColumns.length >= 1) {
      customVariations.push(this.createTimeSeriesDashboard(columns, sampleData, fileName));
    }
    
    if (categoricalColumns.length >= 1 && numericColumns.length >= 1) {
      customVariations.push(this.createCategoricalDashboard(columns, sampleData, fileName));
    }
    
    return customVariations;
  }
  
  static createComparisonDashboard(columns: any[], sampleData: any[], fileName: string) {
    const numericColumns = columns.filter(c => c.type === 'number' || c.type === 'integer');
    
    return {
      type: 'comparison_analysis',
      title: `${fileName} - Comparison Analysis`,
      description: 'Compare multiple metrics side by side with advanced visualizations',
      businessDomain: 'analysis',
      confidence: 0.85,
      theme: {
        colors: COLOR_SCHEMES.vibrant,
        fonts: FONT_SCHEMES.tech,
        widgetStyle: WIDGET_STYLES.gradient,
        name: 'vibrant'
      },
      widgets: this.generateComparisonWidgets(numericColumns)
    };
  }
  
  static createTimeSeriesDashboard(columns: any[], sampleData: any[], fileName: string) {
    const dateColumns = columns.filter(c => c.type === 'date' || c.type === 'datetime');
    const numericColumns = columns.filter(c => c.type === 'number' || c.type === 'integer');
    
    return {
      type: 'time_series_analysis',
      title: `${fileName} - Time Series Analysis`,
      description: 'Analyze trends and patterns over time with interactive charts',
      businessDomain: 'analytics',
      confidence: 0.82,
      theme: {
        colors: COLOR_SCHEMES.ocean,
        fonts: FONT_SCHEMES.modern,
        widgetStyle: WIDGET_STYLES.glassmorphism,
        name: 'ocean'
      },
      widgets: this.generateTimeSeriesWidgets(dateColumns, numericColumns)
    };
  }
  
  static createCategoricalDashboard(columns: any[], sampleData: any[], fileName: string) {
    const categoricalColumns = columns.filter(c => c.type === 'string' || c.type === 'category');
    const numericColumns = columns.filter(c => c.type === 'number' || c.type === 'integer');
    
    return {
      type: 'categorical_breakdown',
      title: `${fileName} - Categorical Breakdown`,
      description: 'Explore data distributions across different categories',
      businessDomain: 'segmentation',
      confidence: 0.78,
      theme: {
        colors: COLOR_SCHEMES.sunset,
        fonts: FONT_SCHEMES.creative,
        widgetStyle: WIDGET_STYLES.neumorphism,
        name: 'sunset'
      },
      widgets: this.generateCategoricalWidgets(categoricalColumns, numericColumns)
    };
  }
  
  static generateComparisonWidgets(numericColumns: any[]) {
    return numericColumns.slice(0, 4).map((col, index) => ({
      type: 'kpi',
      title: this.formatColumnName(col.name),
      position: { x: 20 + (index * 280), y: 20 },
      size: { width: 260, height: 120 },
      dataMapping: {
        yColumn: col.name,
        aggregation: 'sum'
      },
      theme: {
        primaryColor: this.getColorByIndex(index),
        backgroundColor: this.getBackgroundByIndex(index)
      }
    }));
  }
  
  static generateTimeSeriesWidgets(dateColumns: any[], numericColumns: any[]) {
    const widgets = [];
    
    // Add KPIs
    numericColumns.slice(0, 3).forEach((col, index) => {
      widgets.push({
        type: 'kpi',
        title: this.formatColumnName(col.name),
        position: { x: 20 + (index * 340), y: 20 },
        size: { width: 320, height: 120 },
        dataMapping: {
          yColumn: col.name,
          aggregation: 'sum'
        }
      });
    });
    
    // Add time series chart
    if (dateColumns.length > 0 && numericColumns.length > 0) {
      widgets.push({
        type: 'chart',
        title: 'Trends Over Time',
        chartType: 'line',
        position: { x: 20, y: 160 },
        size: { width: 1000, height: 400 },
        dataMapping: {
          xColumn: dateColumns[0].name,
          yColumn: numericColumns[0].name,
          aggregation: 'sum'
        }
      });
    }
    
    return widgets;
  }
  
  static generateCategoricalWidgets(categoricalColumns: any[], numericColumns: any[]) {
    const widgets = [];
    
    if (categoricalColumns.length > 0 && numericColumns.length > 0) {
      // Pie chart
      widgets.push({
        type: 'chart',
        title: `Distribution by ${this.formatColumnName(categoricalColumns[0].name)}`,
        chartType: 'pie',
        position: { x: 20, y: 20 },
        size: { width: 500, height: 400 },
        dataMapping: {
          xColumn: categoricalColumns[0].name,
          yColumn: numericColumns[0].name,
          aggregation: 'sum'
        }
      });
      
      // Bar chart
      widgets.push({
        type: 'chart',
        title: `Analysis by ${this.formatColumnName(categoricalColumns[0].name)}`,
        chartType: 'bar',
        position: { x: 540, y: 20 },
        size: { width: 500, height: 400 },
        dataMapping: {
          xColumn: categoricalColumns[0].name,
          yColumn: numericColumns[0].name,
          aggregation: 'avg'
        }
      });
    }
    
    return widgets;
  }
  
  static getWidgetBackgroundColor(index: number, colorScheme: string): string {
    const colors = COLOR_SCHEMES[colorScheme];
    const backgrounds = [
      `linear-gradient(135deg, ${colors.primary}20, ${colors.secondary}20)`,
      `linear-gradient(135deg, ${colors.secondary}20, ${colors.accent}20)`,
      `linear-gradient(135deg, ${colors.accent}20, ${colors.primary}20)`,
      `linear-gradient(135deg, ${colors.primary}15, ${colors.accent}15)`
    ];
    return backgrounds[index % backgrounds.length];
  }
  
  static getColorByIndex(index: number): string {
    const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];
    return colors[index % colors.length];
  }
  
  static getBackgroundByIndex(index: number): string {
    const backgrounds = [
      'linear-gradient(135deg, #6366f120, #8b5cf620)',
      'linear-gradient(135deg, #8b5cf620, #06b6d420)', 
      'linear-gradient(135deg, #06b6d420, #10b98120)',
      'linear-gradient(135deg, #10b98120, #f59e0b20)'
    ];
    return backgrounds[index % backgrounds.length];
  }
  
  static formatColumnName(name: string): string {
    return name
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
      .trim();
  }
  
  static capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}