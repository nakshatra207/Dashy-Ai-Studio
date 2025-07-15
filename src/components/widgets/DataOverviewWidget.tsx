import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Database, Users, Calendar, Hash, Type, 
  CheckCircle, AlertCircle, Info, TrendingUp,
  BarChart3, PieChart, Activity, Target
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DataOverviewWidgetProps {
  title: string;
  data: any[];
  columns?: any[];
  className?: string;
  config?: {
    columns?: any[];
  };
}

export function DataOverviewWidget({ 
  title, 
  data, 
  columns,
  className,
  config
}: DataOverviewWidgetProps) {
  
  // Use columns from props or config, with fallback to auto-detection
  const actualColumns = columns || config?.columns || autoDetectColumns(data);
  
  function autoDetectColumns(data: any[]) {
    if (data.length === 0) return [];
    const sample = data[0];
    return Object.keys(sample).map(key => ({
      name: key,
      type: typeof sample[key] === 'number' ? 'number' : 
            sample[key] instanceof Date ? 'date' : 'string'
    }));
  }
  
  const totalRows = data.length;
  const totalColumns = actualColumns.length;
  
  // Analyze column types
  const columnTypes = {
    numeric: actualColumns.filter(c => c.type === 'number').length,
    text: actualColumns.filter(c => c.type === 'string').length,
    date: actualColumns.filter(c => c.type === 'date').length,
    boolean: actualColumns.filter(c => c.type === 'boolean').length
  };

  // Calculate data completeness
  const completeness = calculateDataCompleteness(data, actualColumns);
  
  // Identify key metrics
  const keyMetrics = identifyKeyMetrics(actualColumns);
  
  // Data size assessment
  const dataSizeAssessment = getDataSizeAssessment(totalRows);
  
  function calculateDataCompleteness(data: any[], columns: any[]) {
    if (data.length === 0 || columns.length === 0) return 0;
    
    const totalCells = data.length * columns.length;
    let filledCells = 0;
    
    data.forEach(row => {
      columns.forEach(col => {
        const value = row[col.name];
        if (value !== null && value !== undefined && value !== '') {
          filledCells++;
        }
      });
    });
    
    return Math.round((filledCells / totalCells) * 100);
  }

  function identifyKeyMetrics(columns: any[]) {
    const metrics = [];
    
    // Find potential revenue/sales columns
    const revenueColumns = columns.filter(c => 
      c.type === 'number' && (
        c.name.toLowerCase().includes('revenue') ||
        c.name.toLowerCase().includes('sales') ||
        c.name.toLowerCase().includes('amount') ||
        c.name.toLowerCase().includes('price')
      )
    );

    // Find count-based columns
    const countColumns = columns.filter(c => 
      c.type === 'number' && (
        c.name.toLowerCase().includes('count') ||
        c.name.toLowerCase().includes('quantity') ||
        c.name.toLowerCase().includes('total')
      )
    );

    // Find categorical columns for segmentation
    const categoryColumns = columns.filter(c => 
      c.type === 'string' && c.uniqueValues && c.uniqueValues < 20
    );

    if (revenueColumns.length > 0) {
      metrics.push({
        type: 'Financial Metrics',
        columns: revenueColumns.slice(0, 3),
        icon: TrendingUp,
        description: 'Revenue, sales, and financial performance indicators'
      });
    }

    if (countColumns.length > 0) {
      metrics.push({
        type: 'Volume Metrics',
        columns: countColumns.slice(0, 3),
        icon: BarChart3,
        description: 'Quantity, count, and volume-based measurements'
      });
    }

    if (categoryColumns.length > 0) {
      metrics.push({
        type: 'Segmentation',
        columns: categoryColumns.slice(0, 3),
        icon: PieChart,
        description: 'Categories for grouping and analysis'
      });
    }

    return metrics;
  }

  function getDataSizeAssessment(rows: number) {
    if (rows < 100) {
      return {
        level: 'Small',
        color: 'text-orange-600 bg-orange-50 border-orange-200',
        description: 'Limited sample size - suitable for initial exploration',
        recommendation: 'Consider collecting more data for robust statistical analysis'
      };
    } else if (rows < 1000) {
      return {
        level: 'Medium',
        color: 'text-blue-600 bg-blue-50 border-blue-200',
        description: 'Good sample size for basic analysis and pattern detection',
        recommendation: 'Sufficient for most statistical analyses and trend identification'
      };
    } else {
      return {
        level: 'Large',
        color: 'text-green-600 bg-green-50 border-green-200',
        description: 'Excellent sample size for comprehensive statistical analysis',
        recommendation: 'Perfect for machine learning, complex analysis, and reliable insights'
      };
    }
  }

  const getCompletenessColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'number': return Hash;
      case 'string': return Type;
      case 'date': return Calendar;
      case 'boolean': return CheckCircle;
      default: return Info;
    }
  };

  return (
    <Card className={cn("dashboard-card animate-fade-in-scale", className)}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          Dataset Overview
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Complete summary of your data structure and characteristics
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20">
            <div className="text-3xl font-bold text-primary leading-none mb-1">{totalRows.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground font-medium">Data Records</div>
          </div>
          <div className="text-center p-4 bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg border border-secondary/20">
            <div className="text-3xl font-bold text-secondary leading-none mb-1">{totalColumns}</div>
            <div className="text-sm text-muted-foreground font-medium">Variables</div>
          </div>
        </div>

        {/* Data Size Assessment */}
        <div className={cn(
          "p-4 rounded-lg border",
          dataSizeAssessment.color
        )}>
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-4 w-4" />
            <span className="font-medium text-sm">Dataset Size: {dataSizeAssessment.level}</span>
          </div>
          <p className="text-sm mb-2">{dataSizeAssessment.description}</p>
          <p className="text-xs font-medium">{dataSizeAssessment.recommendation}</p>
        </div>

        {/* Data Completeness */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Data Completeness</span>
            <span className={cn("text-sm font-bold", getCompletenessColor(completeness))}>
              {completeness}%
            </span>
          </div>
          <Progress value={completeness} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {completeness >= 90 
              ? "Excellent - minimal missing data"
              : completeness >= 70 
              ? "Good - some fields may need attention"
              : "Fair - significant missing data detected"
            }
          </p>
        </div>

        {/* Column Type Distribution */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Data Types Distribution
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(columnTypes).map(([type, count]) => {
              const Icon = getTypeIcon(type);
              if (count === 0) return null;
              
              return (
                <div key={type} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm capitalize truncate-title min-w-0 flex-1">{type}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs font-semibold ml-2">
                    {count}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Metrics Identified */}
        {keyMetrics.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <Target className="h-4 w-4" />
              Key Metrics Identified
            </h4>
            <div className="space-y-2">
              {keyMetrics.map((metric, index) => {
                const Icon = metric.icon;
                return (
                  <div key={index} className="p-3 bg-muted/20 rounded border">
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">{metric.type}</span>
                      <Badge variant="outline" className="text-xs">
                        {metric.columns.length} columns
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      {metric.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {metric.columns.slice(0, 3).map((col, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {col.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Analysis Readiness */}
        <div className="p-4 bg-gradient-to-r from-green-50 to-transparent rounded-lg border border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="font-medium text-sm text-green-800">Analysis Readiness</span>
          </div>
          <p className="text-sm text-green-700">
            Your dataset is ready for analysis! {columnTypes.numeric > 0 && "Statistical analysis possible."} 
            {columnTypes.date > 0 && " Time-series analysis available."} 
            {columnTypes.text > 0 && " Categorical analysis supported."}
          </p>
        </div>
        
      </CardContent>
    </Card>
  );
}