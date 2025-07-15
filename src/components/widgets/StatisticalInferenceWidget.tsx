import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, ScatterChart, Scatter, AreaChart, Area } from 'recharts';
import { cn } from "@/lib/utils";

interface StatisticalInferenceWidgetProps {
  title: string;
  data: any[];
  chartType: 'qq-plot' | 'p-value-dist' | 't-distribution' | 'sampling-dist' | 'confidence-interval' | 'bootstrap-dist';
  xColumn: string;
  yColumn: string;
  className?: string;
  config?: any;
}

export function StatisticalInferenceWidget({
  title,
  data,
  chartType,
  xColumn,
  yColumn,
  className,
  config
}: StatisticalInferenceWidgetProps) {

  const processDataForChart = () => {
    if (!data || data.length === 0) return [];

    switch (chartType) {
      case 'qq-plot':
        // Quantile-Quantile plot against normal distribution
        const values = data.map(d => d[yColumn]).filter(v => v !== null && !isNaN(v)).sort((a, b) => a - b);
        const n = values.length;
        
        return values.map((value, i) => {
          const p = (i + 0.5) / n; // Plotting position
          const z = normalInverse(p); // Theoretical quantile from normal distribution
          return {
            theoretical: z,
            sample: value,
            index: i
          };
        });

      case 'p-value-dist':
        // Distribution of p-values
        const pValues = data.map(d => d[yColumn]).filter(v => v !== null && v >= 0 && v <= 1);
        const bins = 20;
        const binSize = 1 / bins;
        const histogram = [];
        
        for (let i = 0; i < bins; i++) {
          const binStart = i * binSize;
          const binEnd = (i + 1) * binSize;
          const count = pValues.filter(p => p >= binStart && p < binEnd).length;
          histogram.push({
            bin: `${binStart.toFixed(2)}-${binEnd.toFixed(2)}`,
            count,
            density: count / (pValues.length * binSize),
            binCenter: (binStart + binEnd) / 2
          });
        }
        return histogram;

      case 't-distribution':
        // T-distribution curve with different degrees of freedom
        const df = config?.degreesOfFreedom || 10;
        const tValues = [];
        for (let t = -4; t <= 4; t += 0.1) {
          tValues.push({
            t,
            density: tDistributionPDF(t, df),
            normalDensity: normalPDF(t) // Compare with normal
          });
        }
        return tValues;

      case 'sampling-dist':
        // Sampling distribution of means
        const sampleSize = config?.sampleSize || 30;
        const numSamples = config?.numSamples || 1000;
        const population = data.map(d => d[yColumn]).filter(v => v !== null && !isNaN(v));
        
        const sampleMeans = [];
        for (let i = 0; i < numSamples; i++) {
          const sample = [];
          for (let j = 0; j < sampleSize; j++) {
            sample.push(population[Math.floor(Math.random() * population.length)]);
          }
          const mean = sample.reduce((a, b) => a + b, 0) / sample.length;
          sampleMeans.push(mean);
        }
        
        // Create histogram of sample means
        const meanBins = 30;
        const minMean = Math.min(...sampleMeans);
        const maxMean = Math.max(...sampleMeans);
        const meanBinSize = (maxMean - minMean) / meanBins;
        
        const meanHistogram = [];
        for (let i = 0; i < meanBins; i++) {
          const binStart = minMean + i * meanBinSize;
          const binEnd = minMean + (i + 1) * meanBinSize;
          const count = sampleMeans.filter(m => m >= binStart && m < binEnd).length;
          meanHistogram.push({
            mean: (binStart + binEnd) / 2,
            count,
            density: count / (sampleMeans.length * meanBinSize)
          });
        }
        return meanHistogram;

      case 'confidence-interval':
        // Confidence intervals for means
        return data.map(d => {
          const mean = d[yColumn];
          const se = d[config?.seColumn || 'se'] || mean * 0.1; // Standard error
          const alpha = config?.alpha || 0.05;
          const criticalValue = 1.96; // Z-score for 95% CI
          
          return {
            category: d[xColumn],
            mean,
            lower: mean - criticalValue * se,
            upper: mean + criticalValue * se,
            se
          };
        }).filter(d => d.mean !== null);

      case 'bootstrap-dist':
        // Bootstrap distribution
        const originalData = data.map(d => d[yColumn]).filter(v => v !== null && !isNaN(v));
        const bootstrapSamples = [];
        const numBootstrap = config?.numBootstrap || 1000;
        
        for (let i = 0; i < numBootstrap; i++) {
          const bootstrap = [];
          for (let j = 0; j < originalData.length; j++) {
            bootstrap.push(originalData[Math.floor(Math.random() * originalData.length)]);
          }
          const statistic = bootstrap.reduce((a, b) => a + b, 0) / bootstrap.length; // Mean as statistic
          bootstrapSamples.push(statistic);
        }
        
        // Create histogram
        const bootBins = 50;
        const minBoot = Math.min(...bootstrapSamples);
        const maxBoot = Math.max(...bootstrapSamples);
        const bootBinSize = (maxBoot - minBoot) / bootBins;
        
        const bootHistogram = [];
        for (let i = 0; i < bootBins; i++) {
          const binStart = minBoot + i * bootBinSize;
          const binEnd = minBoot + (i + 1) * bootBinSize;
          const count = bootstrapSamples.filter(s => s >= binStart && s < binEnd).length;
          bootHistogram.push({
            value: (binStart + binEnd) / 2,
            count,
            density: count / (bootstrapSamples.length * bootBinSize)
          });
        }
        return bootHistogram;

      default:
        return data;
    }
  };

  // Helper functions for statistical distributions
  const normalInverse = (p: number): number => {
    // Approximation of inverse normal CDF
    const a = 8 * (Math.PI - 3) / (3 * Math.PI * (4 - Math.PI));
    const x = 2 / (Math.PI * a) + Math.log(1 - p * p) / 2;
    const sqrt = Math.sqrt(x * x - Math.log(1 - p * p) / a);
    return Math.sign(p - 0.5) * Math.sqrt(sqrt - x);
  };

  const normalPDF = (x: number): number => {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  };

  const tDistributionPDF = (t: number, df: number): number => {
    const gamma1 = gamma((df + 1) / 2);
    const gamma2 = gamma(df / 2);
    return gamma1 / (Math.sqrt(df * Math.PI) * gamma2) * Math.pow(1 + t * t / df, -(df + 1) / 2);
  };

  const gamma = (x: number): number => {
    // Stirling's approximation for gamma function
    if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
    x -= 1;
    let result = 1;
    for (let i = 0; i < 7; i++) {
      result *= (x + i);
    }
    return result * Math.sqrt(2 * Math.PI * x) * Math.pow(x / Math.E, x);
  };

  const chartData = processDataForChart();

  const renderChart = () => {
    switch (chartType) {
      case 'qq-plot':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="theoretical" 
                type="number"
                className="text-xs fill-muted-foreground"
                label={{ value: 'Theoretical Quantiles', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                dataKey="sample"
                type="number"
                className="text-xs fill-muted-foreground"
                label={{ value: 'Sample Quantiles', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Scatter dataKey="sample" fill="hsl(var(--primary))" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case 'p-value-dist':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="binCenter" 
                className="text-xs fill-muted-foreground"
                label={{ value: 'P-value', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }}
              />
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

      case 't-distribution':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="t" 
                type="number"
                className="text-xs fill-muted-foreground"
                label={{ value: 't-value', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Density', angle: -90, position: 'insideLeft' }}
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
                dataKey="density" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
                name="t-distribution"
              />
              <Line 
                type="monotone" 
                dataKey="normalDensity" 
                stroke="hsl(var(--muted-foreground))" 
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
                name="Normal"
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'sampling-dist':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="mean" 
                type="number"
                className="text-xs fill-muted-foreground"
                label={{ value: 'Sample Mean', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="count" 
                stroke="hsl(var(--primary))" 
                fill="hsl(var(--primary) / 0.3)"
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'confidence-interval':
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
              <YAxis 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Value', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="mean" fill="hsl(var(--primary))" />
              {/* Error bars would be implemented with custom components */}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'bootstrap-dist':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="value" 
                type="number"
                className="text-xs fill-muted-foreground"
                label={{ value: 'Bootstrap Statistic', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="count" 
                stroke="hsl(var(--primary))" 
                fill="hsl(var(--primary) / 0.3)"
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <div className="text-2xl">📊</div>
              <p className="text-sm text-muted-foreground">
                Statistical inference visualization
              </p>
              <p className="text-xs text-muted-foreground">
                Statistical inference visualization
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
        <div className="text-xs text-muted-foreground truncate" title={`${chartType.toString().replace('-', ' ').charAt(0).toUpperCase() + chartType.toString().replace('-', ' ').slice(1)} • Statistical Analysis`}>
          {chartType.toString().replace('-', ' ').charAt(0).toUpperCase() + chartType.toString().replace('-', ' ').slice(1)} • Statistical Analysis
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[300px]">
          {renderChart()}
        </div>
        {chartData.length > 0 && (
          <div className="mt-2 text-xs text-muted-foreground">
            {chartData.length} data points • {String(chartType)} analysis
          </div>
        )}
      </CardContent>
    </Card>
  );
}