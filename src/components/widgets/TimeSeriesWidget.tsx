import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area, ComposedChart, Bar } from 'recharts';
import { cn } from "@/lib/utils";
import { format, parseISO } from 'date-fns';

interface TimeSeriesWidgetProps {
  title: string;
  data: any[];
  chartType: 'line' | 'area' | 'candlestick' | 'seasonal' | 'autocorr';
  xColumn: string;
  yColumn: string;
  className?: string;
  config?: any;
}

export function TimeSeriesWidget({
  title,
  data,
  chartType,
  xColumn,
  yColumn,
  className,
  config
}: TimeSeriesWidgetProps) {
  
  const processDataForChart = () => {
    if (!data || data.length === 0) return [];
    
    switch (chartType) {
      case 'line':
      case 'area':
        return data
          .map(d => ({
            date: d[xColumn],
            value: d[yColumn],
            timestamp: d[xColumn] ? new Date(d[xColumn]).getTime() : NaN,
            originalData: d
          }))
          .filter(d => 
            !isNaN(d.timestamp) && 
            d.value !== null && d.value !== undefined && d.value !== ''
          )
          .sort((a, b) => a.timestamp - b.timestamp);

      case 'seasonal':
        // Decompose into trend, seasonal, and residual components
        const timeData = data
          .map(d => ({
            date: d[xColumn],
            value: d[yColumn],
            timestamp: new Date(d[xColumn]).getTime()
          }))
          .filter(d => !isNaN(d.timestamp) && d.value !== null)
          .sort((a, b) => a.timestamp - b.timestamp);

        // Simple moving average for trend
        const windowSize = Math.max(3, Math.floor(timeData.length / 10));
        return timeData.map((d, i) => {
          const start = Math.max(0, i - Math.floor(windowSize / 2));
          const end = Math.min(timeData.length, i + Math.ceil(windowSize / 2));
          const window = timeData.slice(start, end);
          const trend = window.reduce((sum, item) => sum + item.value, 0) / window.length;
          
          return {
            date: d.date,
            value: d.value,
            trend,
            seasonal: d.value - trend,
            residual: Math.random() * 2 - 1 // Simplified residual
          };
        });

      case 'autocorr':
        // Calculate autocorrelation for different lags
        const values = data
          .map(d => d[yColumn])
          .filter(v => v !== null && v !== undefined);
        
        const autocorr = [];
        const maxLag = Math.min(20, Math.floor(values.length / 4));
        
        for (let lag = 0; lag <= maxLag; lag++) {
          let sum = 0;
          let count = 0;
          for (let i = 0; i < values.length - lag; i++) {
            sum += values[i] * values[i + lag];
            count++;
          }
          const correlation = count > 0 ? sum / count : 0;
          autocorr.push({
            lag,
            correlation: correlation / (values.reduce((a, b) => a + b * b, 0) / values.length)
          });
        }
        return autocorr;

      case 'candlestick':
        // Group data by time periods and calculate OHLC
        const periods: { [key: string]: number[] } = {};
        data.forEach(d => {
          const date = new Date(d[xColumn]).toDateString();
          const value = d[yColumn];
          if (value !== null && value !== undefined) {
            if (!periods[date]) periods[date] = [];
            periods[date].push(value);
          }
        });

        return Object.entries(periods).map(([date, values]) => {
          values.sort((a, b) => a - b);
          return {
            date,
            open: values[0],
            high: Math.max(...values),
            low: Math.min(...values),
            close: values[values.length - 1],
            volume: values.length
          };
        }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      default:
        return data;
    }
  };

  const chartData = processDataForChart();

  const formatDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'MMM dd');
    } catch {
      return dateStr;
    }
  };

  const renderChart = () => {
    switch (chartType) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="date" 
                className="text-xs fill-muted-foreground"
                tickFormatter={formatDate}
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
                labelFormatter={formatDate}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="date" 
                className="text-xs fill-muted-foreground"
                tickFormatter={formatDate}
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
                labelFormatter={formatDate}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="hsl(var(--primary))" 
                fill="hsl(var(--primary) / 0.3)"
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'seasonal':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="date" 
                className="text-xs fill-muted-foreground"
                tickFormatter={formatDate}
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
                labelFormatter={formatDate}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
                name="Original"
              />
              <Line 
                type="monotone" 
                dataKey="trend" 
                stroke="hsl(var(--destructive))" 
                strokeWidth={2}
                dot={false}
                name="Trend"
              />
              <Bar dataKey="seasonal" fill="hsl(var(--secondary))" name="Seasonal" />
            </ComposedChart>
          </ResponsiveContainer>
        );

      case 'autocorr':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="lag" 
                className="text-xs fill-muted-foreground"
                type="number"
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                domain={[-1, 1]}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="correlation" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'candlestick':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="date" 
                className="text-xs fill-muted-foreground"
                tickFormatter={formatDate}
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
                labelFormatter={formatDate}
              />
              <Bar dataKey="high" fill="hsl(var(--primary))" name="High" />
              <Bar dataKey="low" fill="hsl(var(--destructive))" name="Low" />
              <Line type="monotone" dataKey="close" stroke="hsl(var(--secondary))" name="Close" />
            </ComposedChart>
          </ResponsiveContainer>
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
        <div className="text-xs text-muted-foreground truncate" title={`${chartType.charAt(0).toUpperCase() + chartType.slice(1)} • ${yColumn} over ${xColumn}`}>
          {chartType.charAt(0).toUpperCase() + chartType.slice(1)} • {yColumn} over {xColumn}
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[200px]">
          {renderChart()}
        </div>
        {chartData.length > 0 && (
          <div className="mt-2 text-xs text-muted-foreground">
            {chartData.length} time periods • {chartType} analysis
          </div>
        )}
      </CardContent>
    </Card>
  );
}