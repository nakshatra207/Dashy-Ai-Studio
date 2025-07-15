import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, BarChart3 } from "lucide-react";
import { ColumnInfo } from "@/utils/excelAnalyzer";

interface StatisticsWidgetProps {
  columns: ColumnInfo[];
  data: any[];
  title?: string;
}

export function StatisticsWidget({ columns, data, title = "Data Statistics" }: StatisticsWidgetProps) {
  const numericColumns = columns.filter(c => c.type === 'number');
  
  const getCorrelation = (col1: ColumnInfo, col2: ColumnInfo) => {
    const values1 = data.map(row => row[col1.name]).filter(v => v !== null && v !== undefined && !isNaN(Number(v))).map(v => Number(v));
    const values2 = data.map(row => row[col2.name]).filter(v => v !== null && v !== undefined && !isNaN(Number(v))).map(v => Number(v));
    
    if (values1.length !== values2.length || values1.length < 2) return 0;
    
    const mean1 = values1.reduce((a, b) => a + b, 0) / values1.length;
    const mean2 = values2.reduce((a, b) => a + b, 0) / values2.length;
    
    const num = values1.reduce((sum, v1, i) => sum + (v1 - mean1) * (values2[i] - mean2), 0);
    const den1 = Math.sqrt(values1.reduce((sum, v) => sum + Math.pow(v - mean1, 2), 0));
    const den2 = Math.sqrt(values2.reduce((sum, v) => sum + Math.pow(v - mean2, 2), 0));
    
    return den1 && den2 ? num / (den1 * den2) : 0;
  };

  const highestCorrelation = numericColumns.length > 1 ? 
    numericColumns.reduce((max, col1, i) => {
      const correlations = numericColumns.slice(i + 1).map(col2 => ({
        col1: col1.name,
        col2: col2.name,
        correlation: Math.abs(getCorrelation(col1, col2))
      }));
      const maxCorr = correlations.reduce((m, c) => c.correlation > m.correlation ? c : m, { correlation: 0, col1: '', col2: '' });
      return maxCorr.correlation > max.correlation ? maxCorr : max;
    }, { correlation: 0, col1: '', col2: '' }) : null;

  const categoricalColumns = columns.filter(c => c.type === 'string' && c.uniqueValues < data.length * 0.5);
  const dateColumns = columns.filter(c => c.type === 'date');

  return (
    <Card className="dashboard-card h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Data Overview</p>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Rows:</span>
                <span className="font-medium">{data.length.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Columns:</span>
                <span className="font-medium">{columns.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Numeric Columns:</span>
                <span className="font-medium">{numericColumns.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date Columns:</span>
                <span className="font-medium">{dateColumns.length}</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <p className="text-sm font-medium">Top Numeric Column</p>
            {numericColumns.length > 0 ? (
              <div className="space-y-2">
                {numericColumns
                  .sort((a, b) => (b.sum || 0) - (a.sum || 0))
                  .slice(0, 3)
                  .map((col, index) => (
                    <div key={col.name} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground truncate max-w-20" title={col.name}>{col.name}</span>
                      <div className="flex items-center gap-1">
                        <Badge variant="outline" className="text-xs">
                          {col.sum ? `$${(col.sum / 1000).toFixed(0)}K` : 'N/A'}
                        </Badge>
                        {index === 0 && <TrendingUp className="h-3 w-3 text-dashboard-success" />}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No numeric columns found</p>
            )}
          </div>
        </div>

        {highestCorrelation && highestCorrelation.correlation > 0.3 && (
          <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <p className="text-sm font-medium mb-1">Strongest Correlation</p>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium truncate max-w-24 inline-block" title={highestCorrelation.col1}>{highestCorrelation.col1}</span> and{' '}
              <span className="font-medium truncate max-w-24 inline-block" title={highestCorrelation.col2}>{highestCorrelation.col2}</span>
            </p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs">
                {(highestCorrelation.correlation * 100).toFixed(0)}% correlation
              </Badge>
              {highestCorrelation.correlation > 0.7 ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : highestCorrelation.correlation > 0.5 ? (
                <Minus className="h-3 w-3 text-yellow-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500" />
              )}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <p className="text-sm font-medium">Data Quality</p>
          <div className="space-y-1">
            {columns.slice(0, 3).map((col) => {
              const completeness = col.values.length > 0 ? ((col.values.length - col.nullCount) / col.values.length * 100) : 0;
              return (
                <div key={col.name} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground truncate max-w-20" title={col.name}>{col.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs">
                      {completeness.toFixed(0)}% complete
                    </span>
                    <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full"
                        style={{
                          width: `${completeness}%`
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}