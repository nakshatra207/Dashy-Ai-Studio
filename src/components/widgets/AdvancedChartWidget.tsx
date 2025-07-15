import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface AdvancedChartWidgetProps {
  title: string;
  data: Array<any>;
  chartType: 'bar' | 'line' | 'pie' | 'scatter' | 'area' | 'donut' | 'histogram' | 'boxplot' | 'heatmap';
  xColumn: string;
  yColumn: string;
  className?: string;
}

const COLORS = [
  'hsl(var(--chart-1))',  // Electric Purple
  'hsl(var(--chart-2))',  // Vibrant Blue
  'hsl(var(--chart-3))',  // Emerald Green
  'hsl(var(--chart-4))',  // Golden Yellow
  'hsl(var(--chart-5))',  // Coral Red
  'hsl(var(--chart-6))',  // Sunset Orange
  'hsl(var(--chart-7))',  // Magenta Pink
  'hsl(var(--chart-8))',  // Teal Cyan
  'hsl(var(--chart-9))',  // Lime Green
  'hsl(var(--chart-10))', // Royal Blue
];

export function AdvancedChartWidget({ 
  title, 
  data, 
  chartType, 
  xColumn, 
  yColumn, 
  className 
}: AdvancedChartWidgetProps) {
  
  // Process data based on chart type
  const processData = () => {
    if (!data || data.length === 0) {
      return [];
    }

    // For histogram, create bins
    if (chartType === 'histogram') {
      const values = data.map(item => parseFloat(item[yColumn]) || 0).filter(v => !isNaN(v));
      if (values.length === 0) return [];
      
      const min = Math.min(...values);
      const max = Math.max(...values);
      const binCount = Math.min(20, Math.max(5, Math.ceil(Math.sqrt(values.length))));
      const binSize = (max - min) / binCount;
      
      const bins = Array.from({ length: binCount }, (_, i) => ({
        name: `${(min + i * binSize).toFixed(1)}-${(min + (i + 1) * binSize).toFixed(1)}`,
        value: 0,
        range: `${(min + i * binSize).toFixed(1)} - ${(min + (i + 1) * binSize).toFixed(1)}`
      }));
      
      values.forEach(value => {
        const binIndex = binSize > 0 ? Math.min(Math.floor((value - min) / binSize), binCount - 1) : 0;
        if (binIndex >= 0 && binIndex < bins.length) {
          bins[binIndex].value++;
        }
      });
      
      return bins;
    }

    // For boxplot, calculate statistics
    if (chartType === 'boxplot') {
      const values = data.map(item => parseFloat(item[yColumn]) || 0).filter(v => !isNaN(v));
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
        outliers: outliers.length,
        mean: values.reduce((a, b) => a + b, 0) / values.length
      }];
    }

    // For pie and donut charts, aggregate data by category
    if (chartType === 'pie' || chartType === 'donut') {
      if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object' && 'name' in data[0] && 'value' in data[0]) {
        // Data is already in the correct format
        return data.slice(0, 10);
      }
      
      const aggregated: { [key: string]: number } = {};
      
      data.forEach(item => {
        const category = String(item[xColumn] || 'Unknown');
        if (yColumn === 'count') {
          aggregated[category] = (aggregated[category] || 0) + 1;
        } else {
          const value = parseFloat(item[yColumn]) || 0;
          aggregated[category] = (aggregated[category] || 0) + value;
        }
      });

      return Object.entries(aggregated)
        .map(([name, value], index) => ({
          name,
          value,
          fill: COLORS[index % COLORS.length]
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);
    }

    // For scatter plots
    if (chartType === 'scatter') {
      return data
        .filter(item => 
          item[xColumn] !== null && item[xColumn] !== undefined &&
          item[yColumn] !== null && item[yColumn] !== undefined
        )
        .map(item => ({
          [xColumn]: parseFloat(item[xColumn]) || 0,
          [yColumn]: parseFloat(item[yColumn]) || 0
        }))
        .slice(0, 100);
    }

    // For other chart types, ensure proper data format
    if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object' && 'name' in data[0] && 'value' in data[0]) {
      // Data is already in the correct format
      return data.slice(0, 50);
    }

    // Convert data to standard format
    return data
      .filter(item => item[xColumn] !== null && item[xColumn] !== undefined)
      .map(item => ({
        name: String(item[xColumn]),
        value: parseFloat(item[yColumn]) || 0
      }))
      .slice(0, 50);
  };

  const processedData = processData();

  const renderChart = () => {
    if (processedData.length === 0) {
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          No data available for this chart
        </div>
      );
    }

    const commonProps = {
      data: processedData,
      margin: { top: 20, right: 30, left: 20, bottom: 20 }
    };

    switch (chartType) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="name"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--card-foreground))'
              }}
            />
            <Bar 
              dataKey="value"
              fill="hsl(var(--primary))" 
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="name"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <YAxis 
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--card-foreground))'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="value"
              stroke="hsl(var(--primary))" 
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
            />
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="name"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <YAxis 
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--card-foreground))'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="value"
              stroke="hsl(var(--primary))" 
              fillOpacity={1} 
              fill="url(#colorGradient)" 
              strokeWidth={2}
            />
          </AreaChart>
        );

      case 'pie':
      case 'donut':
        return (
          <PieChart>
            <Pie
              data={processedData}
              cx="50%"
              cy="50%"
              outerRadius={chartType === 'donut' ? 80 : 100}
              innerRadius={chartType === 'donut' ? 40 : 0}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
              labelLine={false}
            >
              {processedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--card-foreground))'
              }}
            />
            <Legend />
          </PieChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              type="number"
              dataKey={xColumn}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              name={xColumn}
            />
            <YAxis 
              type="number"
              dataKey={yColumn}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              name={yColumn}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--card-foreground))'
              }}
              cursor={{ strokeDasharray: '3 3' }}
            />
            <Scatter 
              dataKey={yColumn}
              fill="hsl(var(--primary))"
            />
          </ScatterChart>
        );

      case 'histogram':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="name"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--card-foreground))'
              }}
              formatter={(value) => [value, 'Frequency']}
            />
            <Bar 
              dataKey="value"
              fill="hsl(var(--primary))" 
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        );

      case 'boxplot':
        const boxplotData = processedData[0];
        if (!boxplotData) {
          return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No data available for box plot
            </div>
          );
        }
        
        return (
          <div className="h-full flex items-center justify-center p-4">
            <div className="text-center space-y-4 w-full">
              <h4 className="font-medium text-lg">{boxplotData.name} Box Plot</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-muted-foreground">Minimum</div>
                  <div className="font-bold text-lg">{boxplotData.min?.toFixed(2) || 'N/A'}</div>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-muted-foreground">Q1</div>
                  <div className="font-bold text-lg">{boxplotData.q1?.toFixed(2) || 'N/A'}</div>
                </div>
                <div className="text-center p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="text-muted-foreground">Median</div>
                  <div className="font-bold text-lg text-primary">{boxplotData.median?.toFixed(2) || 'N/A'}</div>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-muted-foreground">Q3</div>
                  <div className="font-bold text-lg">{boxplotData.q3?.toFixed(2) || 'N/A'}</div>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-muted-foreground">Maximum</div>
                  <div className="font-bold text-lg">{boxplotData.max?.toFixed(2) || 'N/A'}</div>
                </div>
                <div className="text-center p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
                  <div className="text-muted-foreground">Outliers</div>
                  <div className="font-bold text-lg text-orange-600">{boxplotData.outliers || 0}</div>
                </div>
              </div>
              <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                <div className="text-muted-foreground">Mean</div>
                <div className="font-bold text-xl text-green-600">{boxplotData.mean?.toFixed(2) || 'N/A'}</div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Unsupported chart type: {chartType}
          </div>
        );
    }
  };

  return (
    <div className={`glass-elevated group relative overflow-hidden transition-all duration-500 hover:scale-[1.02] ${className || ''}`}>
      {/* Premium Background Effects */}
      <div className="absolute inset-0 bg-gradient-secondary opacity-5" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-primary rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity duration-500" />
      
      {/* Animated Border */}
      <div className="absolute inset-0 rounded-[var(--widget-border-radius)] bg-gradient-primary opacity-20 group-hover:opacity-40 transition-opacity duration-500" 
           style={{ mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', maskComposite: 'xor', padding: '1px' }} />
      
      {/* Content */}
      <div className="relative z-10 p-6 h-full flex flex-col">
        {/* Header with Premium Styling */}
        <div className="mb-4 pb-4 border-b border-dashboard-border/50">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-gradient-primary rounded-full animate-pulse" />
            <h3 className="text-lg font-bold text-dashboard-text-primary truncate" title={title}>
              {title}
            </h3>
            <div className="ml-auto flex items-center gap-2">
              <div className="w-1 h-1 bg-chart-2 rounded-full opacity-60" />
              <div className="w-1.5 h-1.5 bg-chart-3 rounded-full opacity-70" />
              <div className="w-1 h-1 bg-chart-4 rounded-full opacity-60" />
            </div>
          </div>
        </div>
        
        {/* Chart Container */}
        <div className="flex-1 relative">
          <div className="h-[300px] w-full rounded-xl overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
          
          {/* Chart Overlay Glow */}
          <div className="absolute inset-0 bg-gradient-to-t from-dashboard-bg/20 via-transparent to-transparent pointer-events-none rounded-xl" />
        </div>
      </div>
      
      {/* Hover Shimmer Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/3 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </div>
    </div>
  );
}