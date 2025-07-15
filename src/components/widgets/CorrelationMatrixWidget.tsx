import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Target, AlertTriangle } from "lucide-react";
import { ColumnInfo } from "@/utils/excelAnalyzer";

interface CorrelationMatrixWidgetProps {
  columns: ColumnInfo[];
  data: any[];
  title?: string;
}

export function CorrelationMatrixWidget({ columns, data, title = "Correlation Analysis" }: CorrelationMatrixWidgetProps) {
  const correlationData = useMemo(() => {
    const numericColumns = columns.filter(c => c.type === 'number');
    if (numericColumns.length < 2) return null;

    const correlationMatrix: Array<Array<{ value: number; col1: string; col2: string }>> = [];
    const strongCorrelations: Array<{ col1: string; col2: string; correlation: number; type: 'positive' | 'negative' }> = [];

    // Calculate correlation matrix
    numericColumns.forEach((col1, i) => {
      const row: Array<{ value: number; col1: string; col2: string }> = [];
      numericColumns.forEach((col2, j) => {
        const correlation = calculateCorrelation(col1, col2, data);
        row.push({ value: correlation, col1: col1.name, col2: col2.name });
        
        // Track strong correlations (exclude self-correlation)
        if (i !== j && Math.abs(correlation) > 0.5) {
          strongCorrelations.push({
            col1: col1.name,
            col2: col2.name,
            correlation,
            type: correlation > 0 ? 'positive' : 'negative'
          });
        }
      });
      correlationMatrix.push(row);
    });

    // Remove duplicate correlations (since matrix is symmetric)
    const uniqueCorrelations = strongCorrelations.filter((corr, index, arr) => {
      return !arr.slice(0, index).some(prev => 
        (prev.col1 === corr.col2 && prev.col2 === corr.col1)
      );
    }).sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));

    return {
      matrix: correlationMatrix,
      columns: numericColumns.map(c => c.name),
      strongCorrelations: uniqueCorrelations.slice(0, 6)
    };
  }, [columns, data]);

  const calculateCorrelation = (col1: ColumnInfo, col2: ColumnInfo, data: any[]): number => {
    const pairs = data
      .map(row => ({ x: row[col1.name], y: row[col2.name] }))
      .filter(pair => 
        pair.x !== null && pair.x !== undefined && pair.x !== '' &&
        pair.y !== null && pair.y !== undefined && pair.y !== ''
      )
      .map(pair => ({ x: Number(pair.x), y: Number(pair.y) }))
      .filter(pair => !isNaN(pair.x) && !isNaN(pair.y));

    if (pairs.length < 2) return 0;

    const n = pairs.length;
    const sumX = pairs.reduce((sum, p) => sum + p.x, 0);
    const sumY = pairs.reduce((sum, p) => sum + p.y, 0);
    const sumXY = pairs.reduce((sum, p) => sum + p.x * p.y, 0);
    const sumX2 = pairs.reduce((sum, p) => sum + p.x * p.x, 0);
    const sumY2 = pairs.reduce((sum, p) => sum + p.y * p.y, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    return denominator === 0 ? 0 : numerator / denominator;
  };

  const getCorrelationColor = (value: number): string => {
    if (Math.abs(value) > 0.7) return 'bg-destructive';
    if (Math.abs(value) > 0.5) return 'bg-dashboard-warning';
    if (Math.abs(value) > 0.3) return 'bg-dashboard-info';
    return 'bg-dashboard-success';
  };

  const getCorrelationStrength = (value: number): string => {
    const abs = Math.abs(value);
    if (abs > 0.7) return 'Very Strong';
    if (abs > 0.5) return 'Strong';
    if (abs > 0.3) return 'Moderate';
    if (abs > 0.1) return 'Weak';
    return 'Very Weak';
  };

  if (!correlationData) {
    return (
      <Card className="dashboard-card h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center text-muted-foreground">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
            <p>Need at least 2 numeric columns for correlation analysis</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="dashboard-card h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="matrix" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="matrix">Correlation Matrix</TabsTrigger>
            <TabsTrigger value="insights">Key Insights</TabsTrigger>
          </TabsList>
          
          <TabsContent value="matrix" className="space-y-4">
            <div className="overflow-x-auto">
              <div className="grid gap-1 p-2" style={{ 
                gridTemplateColumns: `repeat(${correlationData.columns.length + 1}, minmax(0, 1fr))` 
              }}>
                {/* Header row */}
                <div></div>
                {correlationData.columns.map((col, index) => (
                  <div key={index} className="text-xs font-medium p-1 text-center truncate">
                    {col.length > 8 ? col.substring(0, 8) + '...' : col}
                  </div>
                ))}
                
                {/* Data rows */}
                {correlationData.matrix.map((row, i) => (
                  <React.Fragment key={`row-${i}`}>
                    <div className="text-xs font-medium p-1 truncate">
                      {correlationData.columns[i].length > 8 ? 
                        correlationData.columns[i].substring(0, 8) + '...' : 
                        correlationData.columns[i]
                      }
                    </div>
                    {row.map((cell, j) => (
                      <div
                        key={`cell-${i}-${j}`}
                        className={`h-8 w-full rounded flex items-center justify-center text-xs font-medium text-white ${getCorrelationColor(cell.value)}`}
                        style={{ opacity: Math.abs(cell.value) }}
                        title={`${cell.col1} vs ${cell.col2}: ${cell.value.toFixed(2)}`}
                      >
                        {cell.value.toFixed(2)}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-xs">
              <span>Correlation Strength:</span>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-destructive rounded"></div>
                <span>Very Strong (0.7+)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-dashboard-warning rounded"></div>
                <span>Strong (0.5+)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-dashboard-info rounded"></div>
                <span>Moderate (0.3+)</span>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="insights" className="space-y-4">
            <div className="space-y-3">
              <h4 className="font-medium">Strongest Correlations</h4>
              {correlationData.strongCorrelations.length > 0 ? (
                correlationData.strongCorrelations.map((corr, index) => (
                  <div key={index} className="p-3 border rounded-lg bg-card/50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{corr.col1}</span>
                        <span className="text-muted-foreground">vs</span>
                        <span className="text-sm font-medium">{corr.col2}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={corr.type === 'positive' ? 'default' : 'destructive'} className="text-xs">
                          {corr.type === 'positive' ? 'Positive' : 'Negative'}
                        </Badge>
                        {corr.type === 'positive' ? (
                          <TrendingUp className="h-3 w-3 text-dashboard-success" />
                        ) : (
                          <TrendingUp className="h-3 w-3 text-destructive rotate-180" />
                        )}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Correlation: {corr.correlation.toFixed(3)}</span>
                        <span>{getCorrelationStrength(corr.correlation)}</span>
                      </div>
                      <Progress value={Math.abs(corr.correlation) * 100} className="h-2" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-4">
                  <AlertTriangle className="h-6 w-6 mx-auto mb-2" />
                  <p>No strong correlations found (|r| &gt; 0.5)</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}