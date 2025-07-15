import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend, ComposedChart, Line } from 'recharts';
import { cn } from "@/lib/utils";

interface BivariateAnalysisWidgetProps {
  title: string;
  data: any[];
  chartType: 'scatter' | 'hexbin' | 'bubble' | 'grouped-bar' | 'stacked-bar' | 'heatmap' | 'boxplot' | 'violin' | 'strip';
  xColumn: string;
  yColumn: string;
  className?: string;
  config?: any;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#0088fe', '#ffbb28'];

export function BivariateAnalysisWidget({
  title,
  data,
  chartType,
  xColumn,
  yColumn,
  className,
  config
}: BivariateAnalysisWidgetProps) {
  
  const processDataForChart = () => {
    if (!data || data.length === 0) return [];
    
    switch (chartType) {
      case 'boxplot':
        // Group numerical values by category for comparative box plots
        const boxplotGroups: { [key: string]: number[] } = {};
        data.forEach(d => {
          const category = String(d[xColumn] || 'Unknown');
          const value = parseFloat(d[yColumn]);
          if (!isNaN(value) && value !== null && value !== undefined) {
            if (!boxplotGroups[category]) boxplotGroups[category] = [];
            boxplotGroups[category].push(value);
          }
        });
        
        return Object.entries(boxplotGroups).map(([category, values]) => {
          if (values.length === 0) return { 
            category, 
            min: 0, q1: 0, median: 0, q3: 0, max: 0, mean: 0, outliers: 0, count: 0 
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

      case 'scatter':
      case 'bubble':
        return data
          .map(d => ({
            x: d[xColumn],
            y: d[yColumn],
            size: config?.sizeColumn ? d[config.sizeColumn] : 20,
            originalData: d
          }))
          .filter(d => 
            d.x !== null && d.x !== undefined && d.x !== '' &&
            d.y !== null && d.y !== undefined && d.y !== ''
          );

      case 'grouped-bar':
        if (config?.groupBy) {
          const grouped: { [key: string]: { [subKey: string]: number } } = {};
          data.forEach(d => {
            const xVal = d[xColumn];
            const groupVal = d[config.groupBy];
            if (!grouped[xVal]) grouped[xVal] = {};
            grouped[xVal][groupVal] = (grouped[xVal][groupVal] || 0) + 1;
          });
          
          return Object.entries(grouped).map(([key, subGroups]) => ({
            category: key,
            ...subGroups
          }));
        }
        return data.reduce((acc: any[], d) => {
          const category = d[xColumn];
          const existing = acc.find(item => item.category === category);
          if (existing) {
            existing.value += 1;
          } else {
            acc.push({ category, value: 1 });
          }
          return acc;
        }, []);

      case 'stacked-bar':
        if (config?.stackBy) {
          const stacked: { [key: string]: { [subKey: string]: number } } = {};
          data.forEach(d => {
            const xVal = d[xColumn];
            const stackVal = d[config.stackBy];
            if (!stacked[xVal]) stacked[xVal] = {};
            stacked[xVal][stackVal] = (stacked[xVal][stackVal] || 0) + 1;
          });
          
          return Object.entries(stacked).map(([key, subGroups]) => ({
            category: key,
            total: Object.values(subGroups).reduce((a: number, b: number) => a + b, 0),
            ...subGroups
          }));
        }
        return data.reduce((acc: any[], d) => {
          const category = d[xColumn];
          const existing = acc.find(item => item.category === category);
          if (existing) {
            existing.value += 1;
          } else {
            acc.push({ category, value: 1 });
          }
          return acc;
        }, []);

      case 'heatmap':
        const crosstab: { [key: string]: { [subKey: string]: number } } = {};
        data.forEach(d => {
          const xVal = d[xColumn];
          const yVal = d[yColumn];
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

      default:
        return data || [];
    }
  };

  const chartData = processDataForChart();

  const renderChart = () => {
    switch (chartType) {
      case 'boxplot':
        if (chartData.length === 0) {
          return (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">No data available for box plot comparison</p>
            </div>
          );
        }
        
        return (
          <div className="h-full overflow-auto p-2">
            <h4 className="font-medium text-sm mb-3 text-center">{yColumn} by {xColumn}</h4>
            <div className="space-y-3">
              {chartData.map((boxData: any, index) => (
                <div key={boxData.category} className="border rounded-lg p-3 bg-card/50">
                  <h5 className="font-medium text-sm mb-2 text-center">{boxData.category}</h5>
                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <div className="text-muted-foreground">Min</div>
                      <div className="font-bold">{boxData.min?.toFixed(1)}</div>
                    </div>
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <div className="text-muted-foreground">Q1</div>
                      <div className="font-bold">{boxData.q1?.toFixed(1)}</div>
                    </div>
                    <div className="text-center p-2 bg-primary/10 rounded border border-primary/20">
                      <div className="text-muted-foreground">Median</div>
                      <div className="font-bold text-primary">{boxData.median?.toFixed(1)}</div>
                    </div>
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <div className="text-muted-foreground">Q3</div>
                      <div className="font-bold">{boxData.q3?.toFixed(1)}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-xs mt-2">
                    <div className="text-center p-2 bg-muted/50 rounded">
                      <div className="text-muted-foreground">Max</div>
                      <div className="font-bold">{boxData.max?.toFixed(1)}</div>
                    </div>
                    <div className="text-center p-2 bg-green-50 dark:bg-green-950 rounded border border-green-200 dark:border-green-800">
                      <div className="text-muted-foreground">Mean</div>
                      <div className="font-bold text-green-600">{boxData.mean?.toFixed(1)}</div>
                    </div>
                    <div className="text-center p-2 bg-orange-50 dark:bg-orange-950 rounded border border-orange-200 dark:border-orange-800">
                      <div className="text-muted-foreground">Outliers</div>
                      <div className="font-bold text-orange-600">{boxData.outliers || 0}</div>
                    </div>
                    <div className="text-center p-2 bg-blue-50 dark:bg-blue-950 rounded border border-blue-200 dark:border-blue-800">
                      <div className="text-muted-foreground">Count</div>
                      <div className="font-bold text-blue-600">{boxData.count}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="x" 
                type="number" 
                className="text-xs fill-muted-foreground"
                name={xColumn}
              />
              <YAxis 
                dataKey="y" 
                type="number" 
                className="text-xs fill-muted-foreground"
                name={yColumn}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Scatter dataKey="y" fill="hsl(var(--primary))" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case 'bubble':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="x" 
                type="number" 
                className="text-xs fill-muted-foreground"
                name={xColumn}
              />
              <YAxis 
                dataKey="y" 
                type="number" 
                className="text-xs fill-muted-foreground"
                name={yColumn}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Scatter dataKey="y" fill="hsl(var(--primary))" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case 'grouped-bar':
        const groupKeys = chartData.length > 0 ? Object.keys(chartData[0]).filter(k => k !== 'category') : [];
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
              <Legend />
              {groupKeys.map((key, index) => (
                <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'stacked-bar':
        const stackKeys = chartData.length > 0 ? Object.keys(chartData[0]).filter(k => k !== 'category' && k !== 'total') : [];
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
              <Legend />
              {stackKeys.map((key, index) => (
                <Bar key={key} dataKey={key} stackId="a" fill={COLORS[index % COLORS.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'heatmap':
        return (
          <div className="h-full overflow-auto">
            <div className="grid gap-1 p-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.sqrt(chartData.length))}, 1fr)` }}>
              {chartData.map((cell, index) => (
                <div
                  key={index}
                  className="aspect-square rounded border flex items-center justify-center text-xs"
                  style={{
                    backgroundColor: `hsl(var(--primary) / ${Math.min(1, cell.value / 10)})`,
                    color: cell.value > 5 ? 'white' : 'black'
                  }}
                  title={`${cell.x} × ${cell.y}: ${cell.value}`}
                >
                  {cell.value}
                </div>
              ))}
            </div>
          </div>
        );

      case 'hexbin':
      case 'violin':
      case 'strip':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <div className="text-2xl">📈</div>
              <p className="text-sm text-muted-foreground">
                {chartType.charAt(0).toUpperCase() + chartType.slice(1)} visualization
              </p>
              <p className="text-xs text-muted-foreground">
                Advanced bivariate plot - Coming soon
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
        <div className="text-xs text-muted-foreground truncate" title={`${chartType.charAt(0).toUpperCase() + chartType.slice(1)} • ${xColumn} vs ${yColumn}`}>
          {chartType.charAt(0).toUpperCase() + chartType.slice(1)} • {xColumn} vs {yColumn}
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[200px]">
          {renderChart()}
        </div>
        {chartData.length > 0 && (
          <div className="mt-2 text-xs text-muted-foreground">
            {data?.length || 0} data points analyzed
          </div>
        )}
      </CardContent>
    </Card>
  );
}
