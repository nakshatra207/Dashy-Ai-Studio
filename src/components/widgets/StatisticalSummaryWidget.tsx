import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calculator, TrendingUp, AlertTriangle, Target } from "lucide-react";
import { ColumnInfo } from "@/utils/excelAnalyzer";

interface StatisticalSummaryWidgetProps {
  columns: ColumnInfo[];
  data: any[];
  title?: string;
}

export function StatisticalSummaryWidget({ columns, data, title = "Statistical Summary" }: StatisticalSummaryWidgetProps) {
  const statisticalData = useMemo(() => {
    const numericColumns = columns.filter(c => c.type === 'number');
    
    const summaries = numericColumns.map(column => {
      const values = data
        .map(row => row[column.name])
        .filter(val => val !== null && val !== undefined && val !== '' && !isNaN(Number(val)))
        .map(val => Number(val));
      
      if (values.length === 0) return null;
      
      // Basic statistics
      const sorted = [...values].sort((a, b) => a - b);
      const n = values.length;
      const mean = values.reduce((sum, val) => sum + val, 0) / n;
      const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
      const stdDev = Math.sqrt(variance);
      
      // Percentiles
      const q1 = sorted[Math.floor(n * 0.25)];
      const median = n % 2 === 0 ? 
        (sorted[Math.floor(n / 2) - 1] + sorted[Math.floor(n / 2)]) / 2 : 
        sorted[Math.floor(n / 2)];
      const q3 = sorted[Math.floor(n * 0.75)];
      const iqr = q3 - q1;
      
      // Outliers
      const lowerBound = q1 - 1.5 * iqr;
      const upperBound = q3 + 1.5 * iqr;
      const outliers = values.filter(val => val < lowerBound || val > upperBound);
      
      // Skewness (measure of asymmetry)
      const skewness = values.reduce((sum, val) => sum + Math.pow((val - mean) / stdDev, 3), 0) / n;
      
      // Kurtosis (measure of tail heaviness)
      const kurtosis = values.reduce((sum, val) => sum + Math.pow((val - mean) / stdDev, 4), 0) / n - 3;
      
      // Coefficient of variation
      const cv = stdDev / mean;
      
      return {
        name: column.name,
        count: n,
        mean,
        median,
        mode: findMode(values),
        stdDev,
        variance,
        min: Math.min(...values),
        max: Math.max(...values),
        q1,
        q3,
        iqr,
        skewness,
        kurtosis,
        cv,
        outliers: outliers.length,
        outliersPercentage: (outliers.length / n) * 100,
        range: Math.max(...values) - Math.min(...values)
      };
    }).filter(Boolean);
    
    return summaries;
  }, [columns, data]);

  const findMode = (values: number[]): number | null => {
    const frequency: Record<number, number> = {};
    values.forEach(val => {
      frequency[val] = (frequency[val] || 0) + 1;
    });
    
    let maxFreq = 0;
    let mode = null;
    
    Object.entries(frequency).forEach(([val, freq]) => {
      if (freq > maxFreq) {
        maxFreq = freq;
        mode = Number(val);
      }
    });
    
    return maxFreq > 1 ? mode : null;
  };

  const getSkewnessInterpretation = (skewness: number): { label: string; color: string } => {
    if (skewness > 1) return { label: 'Highly Right Skewed', color: 'text-destructive' };
    if (skewness > 0.5) return { label: 'Moderately Right Skewed', color: 'text-dashboard-warning' };
    if (skewness < -1) return { label: 'Highly Left Skewed', color: 'text-destructive' };
    if (skewness < -0.5) return { label: 'Moderately Left Skewed', color: 'text-dashboard-warning' };
    return { label: 'Approximately Symmetric', color: 'text-dashboard-success' };
  };

  const getVariabilityLevel = (cv: number): { label: string; color: string } => {
    if (cv > 1) return { label: 'Very High Variability', color: 'text-destructive' };
    if (cv > 0.5) return { label: 'High Variability', color: 'text-dashboard-warning' };
    if (cv > 0.25) return { label: 'Moderate Variability', color: 'text-dashboard-info' };
    return { label: 'Low Variability', color: 'text-dashboard-success' };
  };

  return (
    <Card className="dashboard-card h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="summary">Summary Stats</TabsTrigger>
            <TabsTrigger value="distribution">Distribution</TabsTrigger>
            <TabsTrigger value="quality">Data Quality</TabsTrigger>
          </TabsList>
          
          <TabsContent value="summary" className="space-y-4">
            <div className="max-h-80 overflow-y-auto space-y-4">
              {statisticalData.slice(0, 3).map((stats, index) => (
                <div key={stats.name} className="p-3 border rounded-lg bg-card/50">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <span className="truncate-title min-w-0 flex-1" title={stats.name}>{stats.name}</span>
                    <Badge variant="outline" className="text-xs whitespace-nowrap">
                      {stats.count} values
                    </Badge>
                  </h4>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Mean:</span>
                      <div className="font-medium">{stats.mean.toFixed(2)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Median:</span>
                      <div className="font-medium">{stats.median.toFixed(2)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Std Dev:</span>
                      <div className="font-medium">{stats.stdDev.toFixed(2)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Min - Max:</span>
                      <div className="font-medium">{stats.min.toFixed(1)} - {stats.max.toFixed(1)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Q1 - Q3:</span>
                      <div className="font-medium">{stats.q1.toFixed(1)} - {stats.q3.toFixed(1)}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Outliers:</span>
                      <div className="font-medium flex items-center gap-1">
                        {stats.outliers}
                        {stats.outliersPercentage > 5 && (
                          <AlertTriangle className="h-3 w-3 text-dashboard-warning" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="distribution" className="space-y-4">
            {statisticalData.slice(0, 2).map((stats, index) => {
              const skewnessInfo = getSkewnessInterpretation(stats.skewness);
              
              return (
                <div key={stats.name} className="space-y-3">
                  <h4 className="font-medium truncate-title min-w-0 flex-1" title={`${stats.name} Distribution Analysis`}>{stats.name} Distribution Analysis</h4>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Skewness:</span>
                        <span className={`font-medium ${skewnessInfo.color}`}>
                          {stats.skewness.toFixed(3)}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {skewnessInfo.label}
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Kurtosis:</span>
                        <span className="font-medium">{stats.kurtosis.toFixed(3)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {stats.kurtosis > 0 ? 'Heavy-tailed' : 'Light-tailed'} distribution
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Coefficient of Variation:</span>
                        <span className="font-medium">{(stats.cv * 100).toFixed(1)}%</span>
                      </div>
                      <div className={`text-xs ${getVariabilityLevel(stats.cv).color}`}>
                        {getVariabilityLevel(stats.cv).label}
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">IQR:</span>
                        <span className="font-medium">{stats.iqr.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </TabsContent>
          
          <TabsContent value="quality" className="space-y-4">
            <div className="space-y-3">
              {statisticalData.map((stats, index) => (
                <div key={stats.name} className="p-3 border rounded-lg bg-card/50">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium truncate-title min-w-0 flex-1" title={stats.name}>{stats.name}</h4>
                    <Badge 
                      variant={stats.outliersPercentage > 10 ? "destructive" : stats.outliersPercentage > 5 ? "secondary" : "default"}
                      className="text-xs"
                    >
                      {stats.outliersPercentage.toFixed(1)}% outliers
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Data Completeness:</span>
                      <span className="font-medium">
                        {((stats.count / data.length) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={(stats.count / data.length) * 100} className="h-2" />
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Data Quality Score:</span>
                      <span className="font-medium">
                        {Math.max(0, 100 - stats.outliersPercentage * 2).toFixed(0)}/100
                      </span>
                    </div>
                    <Progress 
                      value={Math.max(0, 100 - stats.outliersPercentage * 2)} 
                      className="h-2" 
                    />
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}