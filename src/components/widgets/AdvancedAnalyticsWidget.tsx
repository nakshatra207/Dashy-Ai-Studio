import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LineChart, Line, ScatterChart, Scatter, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target, Zap, Activity } from "lucide-react";
import { ColumnInfo } from "@/utils/excelAnalyzer";

interface AdvancedAnalyticsWidgetProps {
  columns: ColumnInfo[];
  data: any[];
  title?: string;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export function AdvancedAnalyticsWidget({ columns, data, title = "Advanced Analytics" }: AdvancedAnalyticsWidgetProps) {
  const analytics = useMemo(() => {
    const numericColumns = columns.filter(c => c.type === 'number');
    const categoricalColumns = columns.filter(c => c.type === 'string' && c.uniqueValues < data.length * 0.3 && c.uniqueValues > 1);
    
    // Distribution analysis
    const distributions = numericColumns.map(col => {
      const values = data.map(row => row[col.name]).filter(v => v !== null && v !== undefined);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = max - min;
      const buckets = 5;
      const bucketSize = range / buckets;
      
      const histogram = Array.from({ length: buckets }, (_, i) => ({
        range: `${(min + i * bucketSize).toFixed(0)}-${(min + (i + 1) * bucketSize).toFixed(0)}`,
        count: 0,
        min: min + i * bucketSize,
        max: min + (i + 1) * bucketSize
      }));
      
      values.forEach(value => {
        const bucketIndex = Math.min(Math.floor((value - min) / bucketSize), buckets - 1);
        histogram[bucketIndex].count++;
      });
      
      return { name: col.name, histogram, total: values.length };
    });
    
    // Category analysis
    const categoryAnalysis = categoricalColumns.map(col => {
      const counts = data.reduce((acc, row) => {
        const value = row[col.name] || 'Unknown';
        acc[value] = (acc[value] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const chartData = Object.entries(counts)
        .sort(([,a], [,b]) => Number(b) - Number(a))
        .slice(0, 5)
        .map(([name, value]) => ({ name, value: Number(value), percentage: ((Number(value) / data.length) * 100).toFixed(1) }));
        
      return { name: col.name, data: chartData, totalCategories: Object.keys(counts).length };
    });
    
    // Outlier detection
    const outliers = numericColumns.map(col => {
      const values = data.map(row => row[col.name]).filter(v => v !== null && v !== undefined);
      if (values.length < 4) return { name: col.name, outliers: [], count: 0 };
      
      const sorted = [...values].sort((a, b) => Number(a) - Number(b));
      const q1 = Number(sorted[Math.floor(sorted.length * 0.25)]);
      const q3 = Number(sorted[Math.floor(sorted.length * 0.75)]);
      const iqr = q3 - q1;
      const lowerBound = q1 - 1.5 * iqr;
      const upperBound = q3 + 1.5 * iqr;
      
      const outlierValues = values.filter(v => v < lowerBound || v > upperBound);
      return { 
        name: col.name, 
        outliers: outlierValues.slice(0, 5), 
        count: outlierValues.length,
        percentage: ((outlierValues.length / values.length) * 100).toFixed(1)
      };
    });
    
    return { distributions, categoryAnalysis, outliers };
  }, [columns, data]);

  return (
    <Card className="dashboard-card h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="distributions" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="distributions">Distributions</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="outliers">Outliers</TabsTrigger>
          </TabsList>
          
          <TabsContent value="distributions" className="space-y-4">
            {analytics.distributions.slice(0, 2).map((dist, index) => (
              <div key={dist.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium truncate-title min-w-0 flex-1" title={`${dist.name} Distribution`}>{dist.name} Distribution</h4>
                  <Badge variant="outline" className="text-xs">
                    {dist.total} values
                  </Badge>
                </div>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dist.histogram}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="range" fontSize={10} />
                      <YAxis fontSize={10} />
                      <Tooltip />
                      <Bar dataKey="count" fill={COLORS[index % COLORS.length]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </TabsContent>
          
          <TabsContent value="categories" className="space-y-4">
            {analytics.categoryAnalysis.slice(0, 2).map((cat, index) => (
              <div key={cat.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium truncate-title min-w-0 flex-1" title={cat.name}>{cat.name}</h4>
                  <Badge variant="outline" className="text-xs">
                    {cat.totalCategories} categories
                  </Badge>
                </div>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={cat.data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                        outerRadius={40}
                        fill="#8884d8"
                        dataKey="value"
                        fontSize={10}
                      >
                        {cat.data.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </TabsContent>
          
          <TabsContent value="outliers" className="space-y-4">
            {analytics.outliers.filter(o => o.count > 0).slice(0, 3).map((outlier) => (
              <div key={outlier.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium truncate-title min-w-0 flex-1" title={outlier.name}>{outlier.name}</h4>
                  <div className="flex items-center gap-2">
                    <Badge variant={parseFloat(outlier.percentage) > 5 ? "destructive" : "secondary"} className="text-xs">
                      {outlier.count} outliers ({outlier.percentage}%)
                    </Badge>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Outlier values:</span>
                    <div className="flex gap-1">
                      {outlier.outliers.map((value, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {typeof value === 'number' ? value.toFixed(1) : value}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Progress 
                    value={Math.min(parseFloat(outlier.percentage), 20)} 
                    className="h-2"
                  />
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}