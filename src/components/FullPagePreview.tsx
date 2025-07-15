import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Eye, Maximize2, X, BarChart3, TrendingUp, Target, Calculator, Grid, Table, Type, PieChart, LineChart } from "lucide-react";
import { useDashboardStore } from "@/store/dashboardStore";
import { DashboardCanvas } from "./DashboardCanvas";

export function FullPagePreview() {
  const { currentDashboard } = useDashboardStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!currentDashboard) {
    return null;
  }

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'kpi': return <TrendingUp className="h-4 w-4" />;
      case 'chart': return <BarChart3 className="h-4 w-4" />;
      case 'analytics': return <PieChart className="h-4 w-4" />;
      case 'correlation': return <Target className="h-4 w-4" />;
      case 'timeseries': return <LineChart className="h-4 w-4" />;
      case 'specialized': return <Grid className="h-4 w-4" />;
      case 'statistical': return <Calculator className="h-4 w-4" />;
      case 'table': return <Table className="h-4 w-4" />;
      case 'text': return <Type className="h-4 w-4" />;
      default: return <BarChart3 className="h-4 w-4" />;
    }
  };

  const analysisFeatures = [
    {
      type: 'Univariate Analysis',
      description: 'Distribution analysis, histograms, box plots, violin plots',
      count: currentDashboard.widgets.filter(w => w.type === 'analytics').length,
      icon: <PieChart className="h-5 w-5 text-dashboard-info" />
    },
    {
      type: 'Bivariate Analysis', 
      description: 'Scatter plots, correlation analysis, regression analysis',
      count: currentDashboard.widgets.filter(w => w.type === 'correlation' && !w.config?.isMatrix).length,
      icon: <Target className="h-5 w-5 text-dashboard-accent" />
    },
    {
      type: 'Correlation Matrix',
      description: 'Correlation heatmaps, strength analysis, relationship insights',
      count: currentDashboard.widgets.filter(w => w.type === 'correlation' && w.config?.isMatrix).length,
      icon: <Grid className="h-5 w-5 text-dashboard-warning" />
    },
    {
      type: 'Time Series Analysis',
      description: 'Trend analysis, seasonal patterns, forecasting capabilities',
      count: currentDashboard.widgets.filter(w => w.type === 'timeseries').length,
      icon: <LineChart className="h-5 w-5 text-dashboard-success" />
    },
    {
      type: 'Statistical Summary',
      description: 'Descriptive statistics, skewness, kurtosis, outlier detection',
      count: currentDashboard.widgets.filter(w => w.type === 'statistical').length,
      icon: <Calculator className="h-5 w-5 text-primary" />
    },
    {
      type: 'Specialized Visualizations',
      description: 'TreeMaps, Sunburst, Sankey diagrams, Heatmaps',
      count: currentDashboard.widgets.filter(w => w.type === 'specialized').length,
      icon: <Grid className="h-5 w-5 text-dashboard-accent-light" />
    }
  ];

  const chartTypes = new Set(currentDashboard.widgets
    .filter(w => w.config?.chartType)
    .map(w => w.config.chartType)
  );

  const supportedChartTypes = [
    'bar', 'line', 'area', 'pie', 'scatter', 'bubble', 'histogram', 
    'boxplot', 'violin', 'treemap', 'sunburst', 'sankey', 'heatmap', 'candlestick'
  ];

  const PreviewContent = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold">{currentDashboard.name}</h1>
          <div className="flex items-center gap-4 mt-2">
            <Badge variant="secondary" className="text-sm">
              {currentDashboard.widgets.length} widgets
            </Badge>
            <Badge variant="outline" className="text-sm">
              {analysisFeatures.reduce((sum, feature) => sum + feature.count, 0)} analysis widgets
            </Badge>
            <Badge variant="outline" className="text-sm">
              {chartTypes.size} chart types
            </Badge>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge className="bg-dashboard-success text-white">
            Advanced Analytics Ready
          </Badge>
        </div>
      </div>

      {/* Advanced Data Analysis Features */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Advanced Data Analysis Capabilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {analysisFeatures.map((feature) => (
            <Card key={feature.type} className="dashboard-card">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {feature.icon}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-sm">{feature.type}</h3>
                      <Badge variant={feature.count > 0 ? "default" : "secondary"} className="text-xs">
                        {feature.count}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Supported Chart Types */}
        <Card className="dashboard-card mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Supported Visualization Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
              {supportedChartTypes.map((type) => (
                <Badge 
                  key={type} 
                  variant={chartTypes.has(type) ? "default" : "outline"}
                  className="justify-center py-1 text-xs"
                >
                  {type}
                </Badge>
              ))}
            </div>
            <div className="mt-3 text-sm text-muted-foreground">
              <span className="font-medium">Active:</span> {chartTypes.size} of {supportedChartTypes.length} chart types being used
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full Dashboard Canvas */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Dashboard Preview</h2>
        <Card className="dashboard-card">
          <CardContent className="p-0">
            <div className="h-[600px] w-full overflow-hidden rounded-lg">
              <div className="scale-[0.8] origin-top-left w-[125%] h-[125%]">
                <DashboardCanvas />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Analytics Insights */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Analytics Insights</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="text-base">Data Coverage Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total data points:</span>
                <span className="font-medium">
                  {currentDashboard.widgets.reduce((total, widget) => {
                    return total + (Array.isArray(widget.data) ? widget.data.length : 0);
                  }, 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Widgets with data:</span>
                <span className="font-medium">
                  {currentDashboard.widgets.filter(w => w.data && Array.isArray(w.data) && w.data.length > 0).length}
                  /{currentDashboard.widgets.length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Analysis complexity:</span>
                <span className="font-medium">
                  {analysisFeatures.reduce((sum, f) => sum + f.count, 0) > 5 ? 'High' :
                   analysisFeatures.reduce((sum, f) => sum + f.count, 0) > 2 ? 'Medium' : 'Basic'}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="text-base">Visualization Variety</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Chart diversity score:</span>
                <span className="font-medium">
                  {Math.round((chartTypes.size / supportedChartTypes.length) * 100)}%
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Most complex analysis:</span>
                <span className="font-medium">
                  {currentDashboard.widgets.some(w => w.type === 'specialized') ? 'Specialized Viz' :
                   currentDashboard.widgets.some(w => w.type === 'statistical') ? 'Statistical' :
                   currentDashboard.widgets.some(w => w.type === 'correlation') ? 'Correlation' :
                   currentDashboard.widgets.some(w => w.type === 'timeseries') ? 'Time Series' : 'Basic Charts'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Interactive elements:</span>
                <span className="font-medium">
                  {currentDashboard.widgets.filter(w => 
                    ['analytics', 'correlation', 'statistical', 'specialized'].includes(w.type)
                  ).length}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Regular Preview Button */}
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Eye className="h-4 w-4 text-primary" />
            Preview Dashboard
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Dashboard Preview</h2>
            <Button
              onClick={() => setIsFullscreen(true)}
              variant="outline"
              size="sm"
              className="gap-2"
              title="View in full screen mode"
            >
              <Maximize2 className="h-4 w-4" />
              Full Page
            </Button>
          </div>
          <PreviewContent />
        </DialogContent>
      </Dialog>

      {/* Full Page Preview Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-[100] bg-background">
          <div className="flex items-center justify-between p-4 border-b">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 bg-clip-text text-transparent">
              Full Page Preview
            </h1>
            <Button
              onClick={() => setIsFullscreen(false)}
              variant="outline"
              size="sm"
              className="gap-2"
              title="Exit full screen mode"
            >
              <X className="h-4 w-4" />
              Exit Preview
            </Button>
          </div>
          <div className="p-6 overflow-y-auto max-h-[calc(100vh-80px)]">
            <PreviewContent />
          </div>
        </div>
      )}
    </>
  );
}