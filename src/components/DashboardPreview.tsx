import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Eye, BarChart3, PieChart, LineChart, TrendingUp, Target, Calculator, Grid, Table, Type } from "lucide-react";
import { useDashboardStore } from "@/store/dashboardStore";

export function DashboardPreview() {
  const { currentDashboard } = useDashboardStore();

  if (!currentDashboard) {
    return null;
  }

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'kpi':
        return <TrendingUp className="h-4 w-4" />;
      case 'chart':
        return <BarChart3 className="h-4 w-4" />;
      case 'analytics':
        return <PieChart className="h-4 w-4" />;
      case 'correlation':
        return <Target className="h-4 w-4" />;
      case 'timeseries':
        return <LineChart className="h-4 w-4" />;
      case 'specialized':
        return <Grid className="h-4 w-4" />;
      case 'statistical':
        return <Calculator className="h-4 w-4" />;
      case 'table':
        return <Table className="h-4 w-4" />;
      case 'text':
        return <Type className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getWidgetTypeName = (type: string) => {
    switch (type) {
      case 'kpi':
        return 'KPI';
      case 'chart':
        return 'Chart';
      case 'analytics':
        return 'Univariate Analysis';
      case 'correlation':
        return 'Correlation Analysis';
      case 'timeseries':
        return 'Time Series';
      case 'specialized':
        return 'Specialized Visualization';
      case 'statistical':
        return 'Statistical Summary';
      case 'table':
        return 'Data Table';
      case 'text':
        return 'Text Widget';
      default:
        return 'Unknown Widget';
    }
  };

  const getChartTypeName = (config: any) => {
    if (!config?.chartType) return '';
    
    const chartTypes: Record<string, string> = {
      'bar': 'Bar Chart',
      'line': 'Line Chart',
      'area': 'Area Chart',
      'pie': 'Pie Chart',
      'scatter': 'Scatter Plot',
      'bubble': 'Bubble Chart',
      'histogram': 'Histogram',
      'boxplot': 'Box Plot',
      'violin': 'Violin Plot',
      'treemap': 'TreeMap',
      'sunburst': 'Sunburst',
      'sankey': 'Sankey Diagram',
      'heatmap': 'Heatmap',
      'candlestick': 'Candlestick'
    };
    
    return chartTypes[config.chartType] || config.chartType;
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Eye className="h-4 w-4" />
          Preview Dashboard
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Dashboard Preview: {currentDashboard.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Dashboard Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Grid className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-medium">Total Widgets</div>
                    <div className="text-2xl font-bold">{currentDashboard.widgets.length}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-500" />
                  <div>
                    <div className="font-medium">Chart Widgets</div>
                    <div className="text-2xl font-bold">
                      {currentDashboard.widgets.filter(w => 
                        ['chart', 'analytics', 'correlation', 'timeseries', 'specialized'].includes(w.type)
                      ).length}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-dashboard-success" />
                  <div>
                    <div className="font-medium">KPI Widgets</div>
                    <div className="text-2xl font-bold">
                      {currentDashboard.widgets.filter(w => w.type === 'kpi').length}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Widget List */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Widget Overview</h3>
            <ScrollArea className="h-60">
              <div className="space-y-3">
                {currentDashboard.widgets.map((widget, index) => (
                  <Card key={widget.id} className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          {getWidgetIcon(widget.type)}
                          <span className="font-medium">{widget.title}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {getWidgetTypeName(widget.type)}
                        </Badge>
                        {widget.config?.chartType && (
                          <Badge variant="secondary" className="text-xs">
                            {getChartTypeName(widget.config)}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{widget.size.width}×{widget.size.height}</span>
                        <span>@({widget.position.x}, {widget.position.y})</span>
                      </div>
                    </div>
                    
                    {widget.config && Object.keys(widget.config).length > 0 && (
                      <div className="mt-2 pt-2 border-t">
                        <div className="text-xs text-muted-foreground">
                          <strong>Configuration:</strong>
                          {widget.config.xColumn && (
                            <span className="ml-2">X: {widget.config.xColumn}</span>
                          )}
                          {widget.config.yColumn && (
                            <span className="ml-2">Y: {widget.config.yColumn}</span>
                          )}
                          {widget.config.isMatrix && (
                            <span className="ml-2">Matrix View</span>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {widget.data && Array.isArray(widget.data) && (
                      <div className="mt-1 text-xs text-muted-foreground">
                        Data points: {widget.data.length}
                      </div>
                    )}
                  </Card>
                ))}
                
                {currentDashboard.widgets.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    <Grid className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No widgets in this dashboard yet</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Dashboard Insights */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Dashboard Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Most used widget type:</span>
                  <span className="font-medium">
                    {currentDashboard.widgets.length > 0 ? (() => {
                      const typeCounts = currentDashboard.widgets.reduce((acc: Record<string, number>, widget) => {
                        acc[widget.type] = (acc[widget.type] || 0) + 1;
                        return acc;
                      }, {});
                      const mostUsed = Object.entries(typeCounts).sort(([,a], [,b]) => b - a)[0];
                      return mostUsed ? getWidgetTypeName(mostUsed[0]) : 'None';
                    })() : 'None'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Canvas coverage:</span>
                  <span className="font-medium">
                    {currentDashboard.widgets.length > 0 ? (() => {
                      const totalArea = currentDashboard.widgets.reduce((acc, widget) => 
                        acc + (widget.size.width * widget.size.height), 0
                      );
                      const estimatedCanvasArea = 1200 * 800; // Approximate canvas size
                      const coverage = Math.min(100, (totalArea / estimatedCanvasArea) * 100);
                      return `${coverage.toFixed(1)}%`;
                    })() : '0%'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Average widget size:</span>
                  <span className="font-medium">
                    {currentDashboard.widgets.length > 0 ? (() => {
                      const avgWidth = currentDashboard.widgets.reduce((acc, w) => acc + w.size.width, 0) / currentDashboard.widgets.length;
                      const avgHeight = currentDashboard.widgets.reduce((acc, w) => acc + w.size.height, 0) / currentDashboard.widgets.length;
                      return `${Math.round(avgWidth)}×${Math.round(avgHeight)}`;
                    })() : 'N/A'}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Analysis types:</span>
                  <span className="font-medium">
                    {(() => {
                      const analysisTypes = new Set(currentDashboard.widgets
                        .filter(w => ['analytics', 'correlation', 'statistical', 'timeseries'].includes(w.type))
                        .map(w => w.type)
                      );
                      return analysisTypes.size > 0 ? `${analysisTypes.size} types` : 'None';
                    })()}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Chart variety:</span>
                  <span className="font-medium">
                    {(() => {
                      const chartTypes = new Set(currentDashboard.widgets
                        .filter(w => w.config?.chartType)
                        .map(w => w.config.chartType)
                      );
                      return chartTypes.size > 0 ? `${chartTypes.size} types` : 'None';
                    })()}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Data-driven widgets:</span>
                  <span className="font-medium">
                    {currentDashboard.widgets.filter(w => w.data && Array.isArray(w.data) && w.data.length > 0).length}
                    /{currentDashboard.widgets.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}