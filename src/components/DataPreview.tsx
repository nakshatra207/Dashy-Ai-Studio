import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  BarChart3, PieChart, TrendingUp, ChartScatter as Scatter, Activity, 
  Eye, EyeOff, Sparkles, Target, Calculator, Clock, Zap, AlertTriangle,
  CheckCircle, TrendingDown, Database, FileText, Brain, Network
} from "lucide-react";
import { DataAnalysis, ChartSuggestion } from "@/utils/excelAnalyzer";

interface DataPreviewProps {
  analysis: DataAnalysis;
  onGenerateDashboard: (selectedCharts: ChartSuggestion[]) => void;
  fileName: string;
}

const chartIcons = {
  bar: BarChart3,
  line: TrendingUp,
  pie: PieChart,
  scatter: Scatter,
  area: Activity,
  donut: PieChart,
  heatmap: Activity,
  histogram: BarChart3,
  boxplot: Activity,
  violin: Activity,
  density: Activity,
  correlation: Target,
  timeseries: Clock,
  seasonal: Clock,
  autocorr: Clock,
  regression: Scatter,
  cluster: Network,
  pca: Brain,
  parallel: Network,
  treemap: BarChart3,
  sankey: Network,
  network: Network
};

const categoryColors = {
  univariate: 'bg-blue-100 text-blue-800 border-blue-200',
  bivariate: 'bg-green-100 text-green-800 border-green-200',
  multivariate: 'bg-purple-100 text-purple-800 border-purple-200',
  timeseries: 'bg-orange-100 text-orange-800 border-orange-200',
  correlation: 'bg-red-100 text-red-800 border-red-200',
  specialized: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  advanced: 'bg-pink-100 text-pink-800 border-pink-200'
};

export function DataPreview({ analysis, onGenerateDashboard, fileName }: DataPreviewProps) {
  const [selectedCharts, setSelectedCharts] = useState<ChartSuggestion[]>(
    analysis.suggestedCharts.slice(0, 8)
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const toggleChart = (chart: ChartSuggestion) => {
    setSelectedCharts(prev => {
      const exists = prev.find(c => c.title === chart.title);
      if (exists) {
        return prev.filter(c => c.title !== chart.title);
      } else {
        return [...prev, chart];
      }
    });
  };

  const selectAllCharts = () => {
    const filtered = selectedCategory === 'all' ? 
      analysis.suggestedCharts : 
      analysis.suggestedCharts.filter(c => c.category === selectedCategory);
    setSelectedCharts(filtered);
  };

  const clearAllCharts = () => {
    setSelectedCharts([]);
  };

  const handleGenerateDashboard = () => {
    if (selectedCharts.length === 0) {
      alert('Please select at least one chart to generate a dashboard.');
      return;
    }
    onGenerateDashboard(selectedCharts);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'number': return 'bg-green-100 text-green-800 border-green-200';
      case 'string': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'date': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'boolean': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredCharts = selectedCategory === 'all' ? 
    analysis.suggestedCharts : 
    analysis.suggestedCharts.filter(c => c.category === selectedCategory);

  const categories = ['all', ...Array.from(new Set(analysis.suggestedCharts.map(c => c.category)))];

  return (
    <div className="space-y-6">
      {/* Enhanced Header Card */}
      <Card className="dashboard-card border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-6 w-6 text-primary" />
            Advanced Analysis Complete - {fileName}
          </CardTitle>
          <p className="text-muted-foreground">
            Comprehensive data analysis with {analysis.suggestedCharts.length} visualization suggestions, 
            statistical insights, and quality assessment.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-white/50 rounded-lg border">
              <div className="text-2xl font-bold text-primary">{analysis.rowCount.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Total Rows</div>
            </div>
            <div className="text-center p-4 bg-white/50 rounded-lg border">
              <div className="text-2xl font-bold text-primary">{analysis.columns.length}</div>
              <div className="text-sm text-muted-foreground">Variables</div>
            </div>
            <div className="text-center p-4 bg-white/50 rounded-lg border">
              <div className="text-2xl font-bold text-primary">
                {analysis.statisticalSummary.numericColumns}
              </div>
              <div className="text-sm text-muted-foreground">Numeric</div>
            </div>
            <div className="text-center p-4 bg-white/50 rounded-lg border">
              <div className="text-2xl font-bold text-primary">{analysis.suggestedCharts.length}</div>
              <div className="text-sm text-muted-foreground">Chart Types</div>
            </div>
            <div className="text-center p-4 bg-white/50 rounded-lg border">
              <div className={`text-2xl font-bold ${getQualityColor(analysis.dataQuality.overallScore)}`}>
                {analysis.dataQuality.overallScore.toFixed(0)}%
              </div>
              <div className="text-sm text-muted-foreground">Quality Score</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="charts" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="charts">Chart Selection</TabsTrigger>
          <TabsTrigger value="insights">Advanced Insights</TabsTrigger>
          <TabsTrigger value="statistics">Statistical Summary</TabsTrigger>
          <TabsTrigger value="quality">Data Quality</TabsTrigger>
          <TabsTrigger value="patterns">Pattern Analysis</TabsTrigger>
          <TabsTrigger value="preview">Data Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="charts" className="space-y-4">
          <Card className="dashboard-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Advanced Chart Selection ({selectedCharts.length} selected)</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Choose from {analysis.suggestedCharts.length} AI-generated visualization recommendations
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={selectAllCharts}>
                    Select All
                  </Button>
                  <Button variant="outline" size="sm" onClick={clearAllCharts}>
                    Clear All
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Category Filter */}
              <div className="mb-6">
                <div className="flex flex-wrap gap-2">
                  {categories.map(category => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                      className="capitalize"
                     >
                       {category === 'all' ? 'All Categories' : category.replace('_', ' ')}
                       <Badge variant="secondary" className="ml-2">
                         {category === 'all' 
                           ? analysis.suggestedCharts.length 
                           : analysis.suggestedCharts.filter(c => c.category === category).length
                         }
                       </Badge>
                     </Button>
                  ))}
                </div>
              </div>

              <ScrollArea className="h-96">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-4">
                  {filteredCharts.map((chart, index) => {
                    const Icon = chartIcons[chart.type] || BarChart3;
                    const isSelected = selectedCharts.find(c => c.title === chart.title);
                    
                    return (
                      <div
                        key={index}
                        className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                          isSelected 
                            ? 'border-primary bg-primary/5 shadow-md ring-1 ring-primary/20' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => toggleChart(chart)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex items-center gap-2">
                            <Checkbox 
                              checked={!!isSelected}
                              onChange={() => toggleChart(chart)}
                            />
                            <div className={`p-2 rounded-md ${
                              isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
                            }`}>
                              <Icon className="h-4 w-4" />
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{chart.title}</h4>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{chart.description}</p>
                            <div className="flex flex-wrap gap-2 mb-2">
                              <Badge variant="outline" className="text-xs">
                                {chart.type.toUpperCase()}
                              </Badge>
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${categoryColors[chart.category] || 'bg-gray-100'}`}
                              >
                                {chart.category}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                Priority: {chart.priority}
                              </Badge>
                            </div>
                            {chart.insights && chart.insights.length > 0 && (
                              <div className="text-xs text-muted-foreground">
                                <strong>Insights:</strong> {chart.insights.slice(0, 2).join(', ')}
                              </div>
                            )}
                            {chart.statisticalTests && chart.statisticalTests.length > 0 && (
                              <div className="text-xs text-blue-600 mt-1">
                                <strong>Tests:</strong> {chart.statisticalTests.slice(0, 1).join(', ')}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
              
              <div className="flex justify-center pt-4 border-t">
                <Button
                  onClick={handleGenerateDashboard}
                  disabled={selectedCharts.length === 0}
                  className="gradient-primary px-8 py-3 text-lg"
                  size="lg"
                >
                  <Sparkles className="h-5 w-5 mr-2" />
                  Generate Advanced Dashboard with {selectedCharts.length} Charts
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  Key Insights & Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.insights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                      <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 bg-primary rounded-full" />
                      </div>
                      <p className="text-sm leading-relaxed">{insight}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Analysis Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.recommendations.map((rec, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-sm">{rec.title}</h4>
                        <Badge 
                          variant={rec.priority === 'high' ? 'destructive' : 
                                  rec.priority === 'medium' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{rec.description}</p>
                      <div className="text-xs text-blue-600">
                        <strong>Implementation:</strong> {rec.implementation}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="statistics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-primary" />
                  Statistical Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-muted/50 rounded">
                      <div className="text-lg font-bold">{analysis.statisticalSummary.totalRows.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Total Rows</div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded">
                      <div className="text-lg font-bold">{analysis.statisticalSummary.totalColumns}</div>
                      <div className="text-xs text-muted-foreground">Total Columns</div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded">
                      <div className="text-lg font-bold">{analysis.statisticalSummary.numericColumns}</div>
                      <div className="text-xs text-muted-foreground">Numeric Variables</div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded">
                      <div className="text-lg font-bold">{analysis.statisticalSummary.categoricalColumns}</div>
                      <div className="text-xs text-muted-foreground">Categorical Variables</div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Data Completeness:</span>
                      <span className="font-medium">{analysis.statisticalSummary.dataCompleteness.toFixed(1)}%</span>
                    </div>
                    <Progress value={analysis.statisticalSummary.dataCompleteness} className="h-2" />
                    
                    <div className="flex justify-between text-sm">
                      <span>Missing Values:</span>
                      <span className="font-medium">{analysis.statisticalSummary.missingValues.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span>Duplicate Rows:</span>
                      <span className="font-medium">{analysis.statisticalSummary.duplicateRows}</span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span>Memory Usage:</span>
                      <span className="font-medium">{analysis.statisticalSummary.memoryUsage}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Network className="h-5 w-5 text-primary" />
                  Correlation Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="text-2xl font-bold text-primary">
                      {analysis.correlationMatrix.strongCorrelations.length}
                    </div>
                    <div className="text-sm text-muted-foreground">Strong Correlations Found</div>
                  </div>
                  
                  {analysis.correlationMatrix.strongCorrelations.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Top Correlations:</h4>
                      {analysis.correlationMatrix.strongCorrelations.slice(0, 5).map((corr, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                          <div className="text-sm">
                            <span className="font-medium">{corr.col1}</span> ↔ <span className="font-medium">{corr.col2}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {corr.correlation.toFixed(3)}
                            </Badge>
                            <Badge 
                              variant={corr.strength === 'very_strong' ? 'destructive' : 
                                      corr.strength === 'strong' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {corr.strength.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="quality" className="space-y-4">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                Data Quality Assessment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="text-center">
                  <div className={`text-4xl font-bold ${getQualityColor(analysis.dataQuality.overallScore)}`}>
                    {analysis.dataQuality.overallScore.toFixed(0)}%
                  </div>
                  <div className="text-muted-foreground">Overall Quality Score</div>
                  <Progress value={analysis.dataQuality.overallScore} className="mt-2" />
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-medium mb-3">Quality Issues</h4>
                  {analysis.dataQuality.issues.length > 0 ? (
                    <div className="space-y-3">
                      {analysis.dataQuality.issues.map((issue, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <AlertTriangle className={`h-4 w-4 ${
                                issue.severity === 'high' ? 'text-red-500' :
                                issue.severity === 'medium' ? 'text-yellow-500' : 'text-blue-500'
                              }`} />
                              <span className="font-medium text-sm capitalize">
                                {issue.type.replace('_', ' ')}
                              </span>
                            </div>
                            <Badge 
                              variant={issue.severity === 'high' ? 'destructive' : 
                                      issue.severity === 'medium' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {issue.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{issue.description}</p>
                          <div className="text-xs text-blue-600">
                            Affected: {issue.affectedColumns.join(', ') || 'All columns'}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-green-600">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2" />
                      <p>No significant quality issues detected!</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Pattern Detection & Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analysis.patterns.length > 0 ? (
                <div className="space-y-4">
                  {analysis.patterns.map((pattern, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-card/50">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium capitalize">{pattern.type.replace('_', ' ')} Pattern</h4>
                        <Badge variant="outline" className="text-xs">
                          {(pattern.confidence * 100).toFixed(0)}% confidence
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{pattern.description}</p>
                      <div className="space-y-2">
                        <div className="text-xs">
                          <strong>Affected Variables:</strong> {pattern.affectedColumns.join(', ')}
                        </div>
                        <Progress value={pattern.confidence * 100} className="h-2" />
                        {pattern.details && (
                          <div className="text-xs text-blue-600">
                            <strong>Details:</strong> {JSON.stringify(pattern.details)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No specific patterns detected in this dataset</p>
                  <p className="text-xs mt-1">This doesn't mean the data lacks value - it may have subtle patterns requiring deeper analysis</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                Enhanced Data Preview & Column Analysis
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Detailed view of your data with advanced statistical information
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Column Statistics */}
                <div>
                  <h4 className="font-medium mb-4">Column Analysis & Statistics</h4>
                  <div className="space-y-4">
                    {analysis.columns.map((column, index) => (
                      <div key={index} className="p-4 border rounded-lg bg-card/50">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-medium text-lg">{column.name}</h5>
                          <div className="flex gap-2">
                            <Badge className={getTypeColor(column.type)}>
                              {column.type.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {column.dataQuality?.toFixed(1)}% complete
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                          <div className="text-center p-2 bg-muted/50 rounded">
                            <div className="text-sm text-muted-foreground">Unique Values</div>
                            <div className="font-medium">{column.uniqueValues.toLocaleString()}</div>
                          </div>
                          <div className="text-center p-2 bg-muted/50 rounded">
                            <div className="text-sm text-muted-foreground">Missing</div>
                            <div className="font-medium">{column.nullCount.toLocaleString()}</div>
                          </div>
                          {column.type === 'number' && (
                            <>
                              <div className="text-center p-2 bg-muted/50 rounded">
                                <div className="text-sm text-muted-foreground">Mean ± SD</div>
                                <div className="font-medium">{column.avg?.toFixed(2)} ± {column.stdDev?.toFixed(2)}</div>
                              </div>
                              <div className="text-center p-2 bg-muted/50 rounded">
                                <div className="text-sm text-muted-foreground">Range</div>
                                <div className="font-medium">{column.min?.toFixed(1)} - {column.max?.toFixed(1)}</div>
                              </div>
                            </>
                          )}
                        </div>
                        
                        {column.type === 'number' && column.percentiles && (
                          <div className="grid grid-cols-5 gap-2 mb-3">
                            <div className="text-center p-2 bg-blue-50 dark:bg-blue-950 rounded">
                              <div className="text-xs text-muted-foreground">P25</div>
                              <div className="font-medium text-sm">{column.percentiles.p25.toFixed(1)}</div>
                            </div>
                            <div className="text-center p-2 bg-green-50 dark:bg-green-950 rounded">
                              <div className="text-xs text-muted-foreground">Median</div>
                              <div className="font-medium text-sm">{column.percentiles.p50.toFixed(1)}</div>
                            </div>
                            <div className="text-center p-2 bg-blue-50 dark:bg-blue-950 rounded">
                              <div className="text-xs text-muted-foreground">P75</div>
                              <div className="font-medium text-sm">{column.percentiles.p75.toFixed(1)}</div>
                            </div>
                            <div className="text-center p-2 bg-yellow-50 dark:bg-yellow-950 rounded">
                              <div className="text-xs text-muted-foreground">P90</div>
                              <div className="font-medium text-sm">{column.percentiles.p90.toFixed(1)}</div>
                            </div>
                            <div className="text-center p-2 bg-red-50 dark:bg-red-950 rounded">
                              <div className="text-xs text-muted-foreground">P95</div>
                              <div className="font-medium text-sm">{column.percentiles.p95.toFixed(1)}</div>
                            </div>
                          </div>
                        )}
                        
                        {column.type === 'number' && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                            <div className="text-center p-2 bg-purple-50 dark:bg-purple-950 rounded">
                              <div className="text-xs text-muted-foreground">Skewness</div>
                              <div className="font-medium text-sm">{column.skewness?.toFixed(3)}</div>
                            </div>
                            <div className="text-center p-2 bg-purple-50 dark:bg-purple-950 rounded">
                              <div className="text-xs text-muted-foreground">Kurtosis</div>
                              <div className="font-medium text-sm">{column.kurtosis?.toFixed(3)}</div>
                            </div>
                            <div className="text-center p-2 bg-orange-50 dark:bg-orange-950 rounded">
                              <div className="text-xs text-muted-foreground">Outliers</div>
                              <div className="font-medium text-sm">{column.outliers?.length || 0}</div>
                            </div>
                            <div className="text-center p-2 bg-gray-50 dark:bg-gray-950 rounded">
                              <div className="text-xs text-muted-foreground">Mode</div>
                              <div className="font-medium text-sm">{column.mode || 'N/A'}</div>
                            </div>
                          </div>
                        )}
                        
                        {column.sampleValues && column.sampleValues.length > 0 && (
                          <div>
                            <div className="text-sm text-muted-foreground mb-2">Sample Values:</div>
                            <div className="flex flex-wrap gap-1">
                              {column.sampleValues.slice(0, 8).map((value, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {String(value).length > 15 ? String(value).substring(0, 15) + '...' : String(value)}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Data Preview Table */}
                <div>
                  <h4 className="font-medium mb-4">Data Preview (First 10 Rows)</h4>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">#</TableHead>
                          {analysis.columns.map((column) => (
                             <TableHead key={column.name} className="whitespace-nowrap min-w-[120px]">
                               <div className="flex flex-col gap-1">
                                 <span className="font-medium truncate max-w-20" title={column.name}>{column.name}</span>
                                 <Badge variant="outline" className={`text-xs w-fit whitespace-nowrap ${getTypeColor(column.type)}`}>
                                   {column.type}
                                 </Badge>
                               </div>
                             </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {analysis.dataPreview.slice(0, 10).map((row, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium text-muted-foreground">
                              {index + 1}
                            </TableCell>
                            {analysis.columns.map((column) => (
                               <TableCell key={column.name} className="whitespace-nowrap">
                                 <div className="truncate max-w-24" title={
                                   row[column.name] !== null && row[column.name] !== undefined 
                                     ? String(row[column.name])
                                     : '-'
                                 }>
                                   {row[column.name] !== null && row[column.name] !== undefined 
                                     ? String(row[column.name]).length > 30
                                       ? String(row[column.name]).substring(0, 30) + '...'
                                       : String(row[column.name])
                                     : '-'
                                   }
                                 </div>
                               </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}