import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ComposedChart, Line } from 'recharts';
import { cn } from "@/lib/utils";

interface UnivariateAnalysisWidgetProps {
  title: string;
  data: any[];
  chartType: 'histogram' | 'boxplot' | 'density' | 'violin' | 'bar' | 'pie' | 'donut';
  xColumn: string;
  yColumn: string;
  className?: string;
  config?: any;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#0088fe', '#ffbb28'];

export function UnivariateAnalysisWidget({
  title,
  data,
  chartType,
  xColumn,
  yColumn,
  className,
  config
}: UnivariateAnalysisWidgetProps) {
  
  const processDataForChart = () => {
    if (!data || data.length === 0) return [];
    
    switch (chartType) {
      case 'boxplot':
        // Calculate box plot statistics
        const values = data
          .map(d => d[yColumn])
          .filter(v => v !== null && v !== undefined && v !== '' && !isNaN(Number(v)))
          .map(v => Number(v));
          
        if (values.length === 0) return [];
        
        const sorted = [...values].sort((a, b) => a - b);
        const q1 = sorted[Math.floor(sorted.length * 0.25)] || 0;
        const median = sorted[Math.floor(sorted.length * 0.5)] || 0;
        const q3 = sorted[Math.floor(sorted.length * 0.75)] || 0;
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        const iqr = q3 - q1;
        const lowerWhisker = Math.max(minValue, q1 - 1.5 * iqr);
        const upperWhisker = Math.min(maxValue, q3 + 1.5 * iqr);
        const outliers = values.filter(v => v < lowerWhisker || v > upperWhisker);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        
        return [{
          name: yColumn,
          min: lowerWhisker,
          q1,
          median,
          q3,
          max: upperWhisker,
          mean,
          outliers: outliers.length,
          totalValues: values.length
        }];

      case 'histogram':
        const histValues = data
          .map(d => d[xColumn])
          .filter(v => v !== null && v !== undefined && v !== '' && !isNaN(Number(v)))
          .map(v => Number(v));
          
        if (histValues.length === 0) return [];
        
        const histMin = Math.min(...histValues);
        const histMax = Math.max(...histValues);
        const bins = Math.min(10, Math.max(3, Math.ceil(Math.sqrt(histValues.length))));
        const binSize = (histMax - histMin) / bins;
        
        if (binSize === 0) return [{ range: `${histMin}`, count: histValues.length, frequency: 1 }];
        
        const histogram = [];
        for (let i = 0; i < bins; i++) {
          const binStart = histMin + i * binSize;
          const binEnd = histMin + (i + 1) * binSize;
          const count = histValues.filter(v => v >= binStart && v < binEnd).length;
          histogram.push({
            range: `${binStart.toFixed(1)}-${binEnd.toFixed(1)}`,
            count,
            frequency: count / histValues.length
          });
        }
        return histogram;
        
      case 'bar':
        const counts: { [key: string]: number } = {};
        data.forEach(d => {
          const value = d[xColumn];
          if (value !== null && value !== undefined) {
            counts[value] = (counts[value] || 0) + 1;
          }
        });
        
        return Object.entries(counts).map(([key, value]) => ({
          category: key,
          count: value,
          percentage: (value / data.length) * 100
        }));
        
      case 'pie':
      case 'donut':
        const pieCounts: { [key: string]: number } = {};
        data.forEach(d => {
          const value = d[xColumn];
          if (value !== null && value !== undefined) {
            pieCounts[value] = (pieCounts[value] || 0) + 1;
          }
        });
        
        return Object.entries(pieCounts).map(([key, value]) => ({
          name: key,
          value: value,
          percentage: (value / data.length) * 100
        }));
        
      default:
        return data;
    }
  };

  const chartData = processDataForChart();

  const renderChart = () => {
    switch (chartType) {
      case 'boxplot':
        const boxData = chartData[0];
        if (!boxData) {
          return (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">No data available for box plot</p>
            </div>
          );
        }
        
        return (
          <div className="h-full flex flex-col items-center justify-center p-4 space-y-4">
            <h4 className="font-medium text-lg text-center">{boxData.name} Box Plot Statistics</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm w-full max-w-2xl">
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-muted-foreground text-xs">Min</div>
                <div className="font-bold text-base">{boxData.min?.toFixed(2) || 'N/A'}</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-muted-foreground text-xs">Q1</div>
                <div className="font-bold text-base">{boxData.q1?.toFixed(2) || 'N/A'}</div>
              </div>
              <div className="text-center p-3 bg-primary/10 rounded-lg border border-primary/20">
                <div className="text-muted-foreground text-xs">Median</div>
                <div className="font-bold text-base text-primary">{boxData.median?.toFixed(2) || 'N/A'}</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-muted-foreground text-xs">Q3</div>
                <div className="font-bold text-base">{boxData.q3?.toFixed(2) || 'N/A'}</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-muted-foreground text-xs">Max</div>
                <div className="font-bold text-base">{boxData.max?.toFixed(2) || 'N/A'}</div>
              </div>
              <div className="text-center p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
                <div className="text-muted-foreground text-xs">Outliers</div>
                <div className="font-bold text-base text-orange-600">{boxData.outliers || 0}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm w-full max-w-md">
              <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                <div className="text-muted-foreground text-xs">Mean</div>
                <div className="font-bold text-lg text-green-600">{boxData.mean?.toFixed(2) || 'N/A'}</div>
              </div>
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="text-muted-foreground text-xs">Count</div>
                <div className="font-bold text-lg text-blue-600">{boxData.totalValues || 0}</div>
              </div>
            </div>
          </div>
        );

      case 'histogram':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="range" 
                className="text-xs fill-muted-foreground"
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis className="text-xs fill-muted-foreground" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="count" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="category" 
                className="text-xs fill-muted-foreground"
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis className="text-xs fill-muted-foreground" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="count" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
      case 'donut':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={chartType === 'donut' ? 40 : 0}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'violin':
      case 'density':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <div className="text-2xl">📊</div>
              <p className="text-sm text-muted-foreground">
                {chartType.charAt(0).toUpperCase() + chartType.slice(1)} visualization
              </p>
              <p className="text-xs text-muted-foreground">
                Advanced statistical plot - Coming soon
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">Unsupported chart type</p>
          </div>
        );
    }
  };

  return (
    <Card className={cn("dashboard-card", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium truncate" title={title}>{title}</CardTitle>
        <div className="text-xs text-muted-foreground truncate" title={`${chartType.charAt(0).toUpperCase() + chartType.slice(1)} • ${data?.length || 0} data points`}>
          {chartType.charAt(0).toUpperCase() + chartType.slice(1)} • {data?.length || 0} data points
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[200px]">
          {renderChart()}
        </div>
        {chartData.length > 0 && (
          <div className="mt-2 text-xs text-muted-foreground">
            Showing {chartType} for {chartType === 'boxplot' ? yColumn : xColumn}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
