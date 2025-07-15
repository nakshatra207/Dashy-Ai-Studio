import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, ScatterChart, Scatter, Cell } from 'recharts';
import { cn } from "@/lib/utils";

interface MLEvaluationWidgetProps {
  title: string;
  data: any[];
  chartType: 'roc-curve' | 'precision-recall' | 'confusion-matrix' | 'lift-chart' | 'ks-statistic' | 'feature-importance' | 'learning-curve' | 'validation-curve' | 'residual-plot' | 'shap-summary';
  xColumn: string;
  yColumn: string;
  className?: string;
  config?: any;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#0088fe', '#ffbb28', '#ff8042'];

export function MLEvaluationWidget({
  title,
  data,
  chartType,
  xColumn,
  yColumn,
  className,
  config
}: MLEvaluationWidgetProps) {

  const processDataForChart = () => {
    if (!data || data.length === 0) return [];

    switch (chartType) {
      case 'roc-curve':
        // Calculate ROC curve points
        const predictions = data.map(d => ({ actual: d[yColumn], predicted: d[xColumn] }))
          .filter(d => d.actual !== null && d.predicted !== null);
        
        // Simple ROC calculation
        const thresholds = Array.from(new Set(predictions.map(p => p.predicted))).sort((a, b) => b - a);
        const rocPoints = thresholds.map(threshold => {
          const tp = predictions.filter(p => p.predicted >= threshold && p.actual === 1).length;
          const fp = predictions.filter(p => p.predicted >= threshold && p.actual === 0).length;
          const tn = predictions.filter(p => p.predicted < threshold && p.actual === 0).length;
          const fn = predictions.filter(p => p.predicted < threshold && p.actual === 1).length;
          
          const tpr = tp / (tp + fn) || 0;
          const fpr = fp / (fp + tn) || 0;
          
          return { fpr, tpr, threshold };
        });
        
        return [{ fpr: 0, tpr: 0 }, ...rocPoints, { fpr: 1, tpr: 1 }];

      case 'precision-recall':
        const prData = data.map(d => ({ actual: d[yColumn], predicted: d[xColumn] }))
          .filter(d => d.actual !== null && d.predicted !== null);
        
        const prThresholds = Array.from(new Set(prData.map(p => p.predicted))).sort((a, b) => b - a);
        return prThresholds.map(threshold => {
          const tp = prData.filter(p => p.predicted >= threshold && p.actual === 1).length;
          const fp = prData.filter(p => p.predicted >= threshold && p.actual === 0).length;
          const fn = prData.filter(p => p.predicted < threshold && p.actual === 1).length;
          
          const precision = tp / (tp + fp) || 0;
          const recall = tp / (tp + fn) || 0;
          
          return { recall, precision, threshold };
        });

      case 'confusion-matrix':
        const confusionData = data.map(d => ({ actual: d[yColumn], predicted: d[xColumn] }))
          .filter(d => d.actual !== null && d.predicted !== null);
        
        const matrix = { tp: 0, tn: 0, fp: 0, fn: 0 };
        confusionData.forEach(d => {
          if (d.actual === 1 && d.predicted === 1) matrix.tp++;
          else if (d.actual === 0 && d.predicted === 0) matrix.tn++;
          else if (d.actual === 0 && d.predicted === 1) matrix.fp++;
          else if (d.actual === 1 && d.predicted === 0) matrix.fn++;
        });
        
        return [
          { category: 'True Positive', value: matrix.tp, x: 0, y: 0 },
          { category: 'False Positive', value: matrix.fp, x: 1, y: 0 },
          { category: 'False Negative', value: matrix.fn, x: 0, y: 1 },
          { category: 'True Negative', value: matrix.tn, x: 1, y: 1 }
        ];

      case 'feature-importance':
        return data.map(d => ({
          feature: d[xColumn],
          importance: d[yColumn],
          rank: d.rank || 0
        })).sort((a, b) => b.importance - a.importance);

      case 'learning-curve':
        return data.map(d => ({
          sampleSize: d[xColumn],
          trainScore: d[config?.trainColumn || 'train_score'],
          valScore: d[config?.valColumn || 'val_score'],
          originalData: d
        })).filter(d => d.sampleSize !== null && d.trainScore !== null);

      case 'validation-curve':
        return data.map(d => ({
          parameter: d[xColumn],
          trainScore: d[config?.trainColumn || 'train_score'],
          valScore: d[config?.valColumn || 'val_score'],
          originalData: d
        })).filter(d => d.parameter !== null);

      case 'residual-plot':
        return data.map(d => ({
          predicted: d[xColumn],
          residual: d[yColumn] - d[xColumn], // actual - predicted
          actual: d[yColumn],
          originalData: d
        })).filter(d => d.predicted !== null && !isNaN(d.residual));

      case 'lift-chart':
        const liftData = data.map(d => ({ score: d[xColumn], actual: d[yColumn] }))
          .filter(d => d.score !== null && d.actual !== null)
          .sort((a, b) => b.score - a.score);
        
        const deciles = [];
        const decileSize = Math.floor(liftData.length / 10);
        
        for (let i = 0; i < 10; i++) {
          const start = i * decileSize;
          const end = i === 9 ? liftData.length : (i + 1) * decileSize;
          const decileData = liftData.slice(start, end);
          const positives = decileData.filter(d => d.actual === 1).length;
          const total = decileData.length;
          const lift = (positives / total) / (liftData.filter(d => d.actual === 1).length / liftData.length);
          
          deciles.push({
            decile: i + 1,
            lift,
            positiveRate: positives / total,
            cumulative: liftData.slice(0, end).filter(d => d.actual === 1).length / (end * liftData.filter(d => d.actual === 1).length / liftData.length)
          });
        }
        return deciles;

      case 'shap-summary':
        return data.map(d => ({
          feature: d[xColumn],
          shapValue: d[yColumn],
          featureValue: d[config?.valueColumn || 'feature_value'],
          originalData: d
        })).filter(d => d.feature && d.shapValue !== null);

      default:
        return data;
    }
  };

  const chartData = processDataForChart();

  const renderChart = () => {
    switch (chartType) {
      case 'roc-curve':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="fpr" 
                type="number"
                domain={[0, 1]}
                className="text-xs fill-muted-foreground"
                label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                dataKey="tpr"
                type="number"
                domain={[0, 1]}
                className="text-xs fill-muted-foreground"
                label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft' }}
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
                dataKey="tpr" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
              />
              <Line 
                data={[{fpr: 0, tpr: 0}, {fpr: 1, tpr: 1}]}
                type="monotone" 
                dataKey="tpr" 
                stroke="hsl(var(--muted-foreground))" 
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'precision-recall':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="recall" 
                type="number"
                domain={[0, 1]}
                className="text-xs fill-muted-foreground"
                label={{ value: 'Recall', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                dataKey="precision"
                type="number"
                domain={[0, 1]}
                className="text-xs fill-muted-foreground"
                label={{ value: 'Precision', angle: -90, position: 'insideLeft' }}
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
                dataKey="precision" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'confusion-matrix':
        return (
          <div className="h-full flex flex-col items-center justify-center p-4">
            <div className="grid grid-cols-2 gap-2 w-full max-w-48">
              {chartData.map((cell, index) => (
                <div
                  key={index}
                  className="aspect-square rounded border-2 flex flex-col items-center justify-center text-center p-2"
                  style={{
                    backgroundColor: `hsl(var(--primary) / ${Math.min(1, cell.value / Math.max(...chartData.map(d => d.value)))})`,
                    color: cell.value > Math.max(...chartData.map(d => d.value)) / 2 ? 'white' : 'black'
                  }}
                >
                  <div className="text-lg font-bold">{cell.value}</div>
                  <div className="text-xs">{cell.category.split(' ')[0]}</div>
                  <div className="text-xs">{cell.category.split(' ')[1]}</div>
                </div>
              ))}
            </div>
            <div className="mt-2 text-xs text-muted-foreground text-center">
              <div>Predicted →</div>
              <div>Actual ↓</div>
            </div>
          </div>
        );

      case 'feature-importance':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                type="number"
                className="text-xs fill-muted-foreground"
              />
              <YAxis 
                dataKey="feature" 
                type="category"
                className="text-xs fill-muted-foreground"
                width={80}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="importance" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'learning-curve':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="sampleSize" 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Training Set Size', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Score', angle: -90, position: 'insideLeft' }}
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
                dataKey="trainScore" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                name="Training Score"
              />
              <Line 
                type="monotone" 
                dataKey="valScore" 
                stroke="hsl(var(--destructive))" 
                strokeWidth={2}
                name="Validation Score"
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'residual-plot':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="predicted" 
                type="number"
                className="text-xs fill-muted-foreground"
                label={{ value: 'Predicted Values', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                dataKey="residual"
                type="number"
                className="text-xs fill-muted-foreground"
                label={{ value: 'Residuals', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Scatter dataKey="residual" fill="hsl(var(--primary))" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case 'lift-chart':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="decile" 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Decile', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Lift', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="lift" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <div className="text-2xl">🤖</div>
              <p className="text-sm text-muted-foreground">
                {chartType.replace('-', ' ').charAt(0).toUpperCase() + chartType.replace('-', ' ').slice(1)}
              </p>
              <p className="text-xs text-muted-foreground">
                ML evaluation chart
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <Card className={cn("dashboard-card", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium truncate" title={title}>{title}</CardTitle>
        <div className="text-xs text-muted-foreground truncate" title={`${chartType.replace('-', ' ').charAt(0).toUpperCase() + chartType.replace('-', ' ').slice(1)} • ML Evaluation`}>
          {chartType.replace('-', ' ').charAt(0).toUpperCase() + chartType.replace('-', ' ').slice(1)} • ML Evaluation
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[300px]">
          {renderChart()}
        </div>
        {chartData.length > 0 && (
          <div className="mt-2 text-xs text-muted-foreground">
            {chartData.length} data points • {chartType} analysis
          </div>
        )}
      </CardContent>
    </Card>
  );
}