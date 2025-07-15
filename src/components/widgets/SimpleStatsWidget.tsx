import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, TrendingDown, Minus, Calculator,
  BarChart3, Target, Users, DollarSign
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SimpleStatsWidgetProps {
  title: string;
  data: any[];
  column: string;
  className?: string;
  type?: 'number' | 'category' | 'currency';
  format?: 'percentage' | 'currency' | 'number';
}

export function SimpleStatsWidget({ 
  title, 
  data, 
  column,
  className,
  type = 'number',
  format = 'number'
}: SimpleStatsWidgetProps) {
  
  const stats = calculateStats(data, column, type);
  
  function calculateStats(data: any[], column: string, type: string) {
    if (!data || data.length === 0) {
      return {
        count: 0,
        main: 'No Data',
        description: 'Upload data to see statistics',
        trend: 'stable' as const,
        change: '0%',
        details: []
      };
    }

    if (type === 'category') {
      return calculateCategoryStats(data, column);
    } else {
      return calculateNumericStats(data, column);
    }
  }

  function calculateCategoryStats(data: any[], column: string) {
    const values = data.map(d => d[column]).filter(v => v != null && v !== '');
    const counts: { [key: string]: number } = {};
    
    values.forEach(value => {
      const key = String(value);
      counts[key] = (counts[key] || 0) + 1;
    });

    const sortedCategories = Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);

    const topCategory = sortedCategories[0];
    const uniqueCount = Object.keys(counts).length;
    
    return {
      count: values.length,
      main: topCategory ? topCategory[0] : 'N/A',
      description: `Most common value (${topCategory ? topCategory[1] : 0} occurrences)`,
      trend: 'stable' as const,
      change: `${uniqueCount} unique values`,
      details: [
        { label: 'Total Categories', value: uniqueCount.toString() },
        { label: 'Most Common', value: topCategory ? `${topCategory[0]} (${Math.round(topCategory[1] / values.length * 100)}%)` : 'N/A' },
        { label: 'Coverage', value: `${Math.round(values.length / data.length * 100)}%` }
      ]
    };
  }

  function calculateNumericStats(data: any[], column: string) {
    const values = data
      .map(d => {
        const val = d[column];
        return typeof val === 'number' ? val : parseFloat(val);
      })
      .filter(v => !isNaN(v) && isFinite(v));

    if (values.length === 0) {
      return {
        count: 0,
        main: 'No Valid Numbers',
        description: 'No numeric data found',
        trend: 'stable' as const,
        change: '0%',
        details: []
      };
    }

    const sum = values.reduce((a, b) => a + b, 0);
    const mean = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const median = getMedian(values);
    
    // Calculate trend (simplified - comparing first and last quarters)
    const quarterSize = Math.floor(values.length / 4);
    const firstQuarter = values.slice(0, quarterSize);
    const lastQuarter = values.slice(-quarterSize);
    
    const firstAvg = firstQuarter.reduce((a, b) => a + b, 0) / firstQuarter.length;
    const lastAvg = lastQuarter.reduce((a, b) => a + b, 0) / lastQuarter.length;
    
    const changePercent = firstAvg !== 0 ? ((lastAvg - firstAvg) / firstAvg) * 100 : 0;
    const trend = changePercent > 5 ? 'up' : changePercent < -5 ? 'down' : 'stable';

    return {
      count: values.length,
      main: formatValue(mean, format),
      description: `Average of ${values.length.toLocaleString()} values`,
      trend,
      change: `${changePercent > 0 ? '+' : ''}${changePercent.toFixed(1)}%`,
      details: [
        { label: 'Total', value: formatValue(sum, format) },
        { label: 'Average', value: formatValue(mean, format) },
        { label: 'Median', value: formatValue(median, format) },
        { label: 'Range', value: `${formatValue(min, format)} - ${formatValue(max, format)}` }
      ]
    };
  }

  function getMedian(values: number[]): number {
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 
      ? (sorted[mid - 1] + sorted[mid]) / 2 
      : sorted[mid];
  }

  function formatValue(value: number, format: string): string {
    if (isNaN(value)) return 'N/A';
    
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(value);
      case 'percentage':
        return `${value.toFixed(1)}%`;
      default:
        if (value > 1000000) {
          return `${(value / 1000000).toFixed(1)}M`;
        } else if (value > 1000) {
          return `${(value / 1000).toFixed(1)}K`;
        }
        return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return TrendingUp;
      case 'down': return TrendingDown;
      default: return Minus;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-muted-foreground';
    }
  };

  const getMainIcon = () => {
    if (format === 'currency') return DollarSign;
    if (type === 'category') return Users;
    return Calculator;
  };

  const MainIcon = getMainIcon();
  const TrendIcon = getTrendIcon(stats.trend);

  return (
    <Card className={cn("dashboard-card animate-fade-in-scale", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <MainIcon className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Main Metric */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold text-primary">
              {stats.main}
            </div>
            <div className={cn("flex items-center gap-1 text-sm", getTrendColor(stats.trend))}>
              <TrendIcon className="h-4 w-4" />
              <span>{stats.change}</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {stats.description}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 gap-2">
          {stats.details.map((detail, index) => (
            <div key={index} className="flex justify-between items-center p-2 bg-muted/30 rounded">
              <span className="text-xs text-muted-foreground">{detail.label}</span>
              <span className="text-xs font-medium">{detail.value}</span>
            </div>
          ))}
        </div>

        {/* Data Quality Indicator */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Data Points</span>
          <Badge variant="secondary" className="text-xs">
            {stats.count.toLocaleString()} / {data.length.toLocaleString()}
          </Badge>
        </div>

        {/* Insight */}
        {stats.trend !== 'stable' && (
          <div className={cn(
            "p-2 rounded text-xs",
            stats.trend === 'up' 
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          )}>
            {stats.trend === 'up' 
              ? "📈 Showing positive growth trend"
              : "📉 Showing declining trend"
            }
          </div>
        )}
        
      </CardContent>
    </Card>
  );
}