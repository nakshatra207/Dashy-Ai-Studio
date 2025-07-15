import { useState, useRef } from "react";
import { useDashboardStore } from "@/store/dashboardStore";
import { KPIWidget } from "./widgets/KPIWidget";
import { ChartWidget } from "./widgets/ChartWidget";
import { AdvancedChartWidget } from "./widgets/AdvancedChartWidget";
import { UnivariateAnalysisWidget } from "./widgets/UnivariateAnalysisWidget";
import { BivariateAnalysisWidget } from "./widgets/BivariateAnalysisWidget";
import { TimeSeriesWidget } from "./widgets/TimeSeriesWidget";
import { SpecializedVisualizationWidget } from "./widgets/SpecializedVisualizationWidget";
import { CorrelationMatrixWidget } from "./widgets/CorrelationMatrixWidget";
import { StatisticalSummaryWidget } from "./widgets/StatisticalSummaryWidget";
import { InsightsSummaryWidget } from "./widgets/InsightsSummaryWidget";
import { DataOverviewWidget } from "./widgets/DataOverviewWidget";
import { SimpleStatsWidget } from "./widgets/SimpleStatsWidget";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Move, Edit, Sparkles, Zap } from "lucide-react";
import { ErrorBoundary } from "./ErrorBoundary";

export function DashboardCanvas() {
  const { currentDashboard, updateWidget, removeWidget } = useDashboardStore();
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  if (!currentDashboard) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
            <Move className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-semibold">No Dashboard Selected</h2>
          <p className="text-muted-foreground max-w-md">
            Select an existing dashboard or create a new one to start building your visualizations
          </p>
        </div>
      </div>
    );
  }

  const handleMouseDown = (e: React.MouseEvent, widgetId: string) => {
    const target = e.target as HTMLElement;
    if (target.closest('.widget-controls') || target.closest('button')) return;
    
    e.preventDefault();
    setDraggedItem(widgetId);
    const widget = currentDashboard.widgets.find(w => w.id === widgetId);
    if (widget && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left - widget.position.x,
        y: e.clientY - rect.top - widget.position.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedItem || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(0, e.clientX - rect.left - dragOffset.x);
    const newY = Math.max(0, e.clientY - rect.top - dragOffset.y);

    updateWidget(draggedItem, {
      position: { x: newX, y: newY }
    });
  };

  const handleMouseUp = () => {
    setDraggedItem(null);
  };

  const renderWidget = (widget: any) => {
    const style = {
      position: 'absolute' as const,
      left: widget.position.x,
      top: widget.position.y,
      width: widget.size.width,
      height: widget.size.height,
      cursor: draggedItem === widget.id ? 'grabbing' : 'grab',
      zIndex: draggedItem === widget.id ? 1000 : 1,
      userSelect: 'none' as const
    };

    const widgetContent = (() => {
      try {
        switch (widget.type) {
          case 'kpi':
            return (
              <KPIWidget
                title={widget.title}
                value={widget.data?.value || '$0'}
                change={widget.data?.change || '0%'}
                trend={widget.data?.trend || 'up'}
                data={widget.data}
                config={widget.config}
                className="h-full"
              />
            );
          case 'chart':
            return widget.config?.chartType ? (
              <AdvancedChartWidget
                title={widget.title}
                data={widget.data || []}
                chartType={widget.config.chartType}
                xColumn={widget.config.xColumn || 'name'}
                yColumn={widget.config.yColumn || 'value'}
                className="h-full"
              />
            ) : (
              <ChartWidget
                title={widget.title}
                data={widget.data || []}
                className="h-full"
              />
            );
          case 'analytics':
            return (
              <UnivariateAnalysisWidget
                title={widget.title}
                data={widget.data || []}
                chartType={widget.config?.chartType || 'histogram'}
                xColumn={widget.config?.xColumn || 'value'}
                yColumn={widget.config?.yColumn || 'frequency'}
                className="h-full"
                config={widget.config}
              />
            );
          case 'correlation':
            return widget.config?.isMatrix ? (
              <CorrelationMatrixWidget
                title={widget.title}
                data={widget.data || []}
                columns={widget.columns || []}
              />
            ) : (
              <BivariateAnalysisWidget
                title={widget.title}
                data={widget.data || []}
                chartType={widget.config?.chartType || 'scatter'}
                xColumn={widget.config?.xColumn || 'x'}
                yColumn={widget.config?.yColumn || 'y'}
                className="h-full"
                config={widget.config}
              />
            );
          case 'timeseries':
            return (
              <TimeSeriesWidget
                title={widget.title}
                data={widget.data || []}
                chartType={widget.config?.chartType || 'line'}
                xColumn={widget.config?.xColumn || 'date'}
                yColumn={widget.config?.yColumn || 'value'}
                className="h-full"
                config={widget.config}
              />
            );
          case 'specialized':
            return (
              <SpecializedVisualizationWidget
                title={widget.title}
                data={widget.data || []}
                chartType={widget.config?.chartType || 'treemap'}
                xColumn={widget.config?.xColumn || 'category'}
                yColumn={widget.config?.yColumn || 'value'}
                className="h-full"
                config={widget.config}
              />
            );
          case 'statistical':
            return (
              <StatisticalSummaryWidget
                title={widget.title}
                data={widget.data || []}
                columns={widget.columns || []}
              />
            );
          case 'insights':
            return (
              <InsightsSummaryWidget
                title={widget.title}
                data={widget.data || []}
                className="h-full"
                insights={widget.config?.insights}
              />
            );
          case 'overview':
            return (
              <DataOverviewWidget
                title={widget.title}
                data={widget.data || []}
                columns={widget.columns || []}
                className="h-full"
              />
            );
          case 'simple-stats':
            return (
              <SimpleStatsWidget
                title={widget.title}
                data={widget.data || []}
                column={widget.config?.column || 'value'}
                className="h-full"
                type={widget.config?.type || 'number'}
                format={widget.config?.format || 'number'}
              />
            );
          case 'table':
            return (
              <Card className="dashboard-card h-full">
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2 truncate" title={widget.title}>{widget.title}</h3>
                  <div className="text-sm text-muted-foreground">
                    Table widget - Data visualization coming soon
                  </div>
                </CardContent>
              </Card>
            );
          case 'text':
            return (
              <Card className="dashboard-card h-full">
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2 truncate" title={widget.title}>{widget.title}</h3>
                  <div className="text-sm text-muted-foreground">
                    Text widget - Add custom content here
                  </div>
                </CardContent>
              </Card>
            );
          default:
            return (
              <Card className="dashboard-card h-full">
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2 truncate" title={widget.title}>Unknown Widget</h3>
                  <div className="text-sm text-muted-foreground truncate" title={`Widget type not supported: ${widget.type}`}>
                    Widget type not supported: {widget.type}
                  </div>
                </CardContent>
              </Card>
            );
        }
      } catch (error) {
        console.error('Error rendering widget:', error);
        return (
          <Card className="dashboard-card h-full">
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Error</h3>
              <div className="text-sm text-muted-foreground truncate" title={`Failed to render widget: ${widget.title}`}>
                Failed to render widget: {widget.title}
              </div>
            </CardContent>
          </Card>
        );
      }
    })();

    return (
      <div
        key={widget.id}
        style={style}
        onMouseDown={(e) => handleMouseDown(e, widget.id)}
        className="group select-none"
      >
        <div className="relative h-full">
          <ErrorBoundary>
            {widgetContent}
          </ErrorBoundary>
          
          {/* Widget Controls */}
          <div className="widget-controls absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-6 w-6 p-0 bg-background border shadow-sm hover:bg-muted"
              title="Move widget"
            >
              <Move className="h-3 w-3" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-6 w-6 p-0 bg-background border shadow-sm hover:bg-muted"
              title="Edit widget"
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                removeWidget(widget.id);
              }}
              title="Delete widget"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div 
      ref={canvasRef}
      className="flex-1 relative overflow-auto select-none min-h-[600px] w-full dashboard-premium-canvas dashboard-canvas"
      data-dashboard-canvas="true"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{
        background: `
          radial-gradient(circle at 20% 80%, hsl(266 100% 70% / 0.08) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, hsl(199 89% 60% / 0.08) 0%, transparent 50%),
          radial-gradient(circle at 40% 40%, hsl(142 76% 55% / 0.05) 0%, transparent 50%),
          radial-gradient(circle at 60% 60%, hsl(45 93% 65% / 0.05) 0%, transparent 50%),
          hsl(var(--dashboard-bg))
        `,
        maxHeight: 'calc(100vh - 4rem)',
        scrollbarWidth: 'thin',
        scrollbarColor: 'hsl(var(--muted-foreground)) transparent'
      }}
    >
      {/* Premium Grid Background with Subtle Glow */}
      <div 
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `
            linear-gradient(hsl(266 100% 70% / 0.15) 1px, transparent 1px),
            linear-gradient(90deg, hsl(266 100% 70% / 0.15) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />
      
      {/* Ambient Background Effects */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            conic-gradient(from 0deg at 20% 20%, transparent 0deg, hsl(266 100% 70% / 0.05) 60deg, transparent 120deg),
            conic-gradient(from 180deg at 80% 80%, transparent 0deg, hsl(199 89% 60% / 0.05) 60deg, transparent 120deg),
            conic-gradient(from 90deg at 50% 50%, transparent 0deg, hsl(142 76% 55% / 0.03) 60deg, transparent 120deg)
          `
        }}
      />
      
      {/* Widgets */}
      {currentDashboard.widgets.map(renderWidget)}
      
      {/* Premium Empty State */}
      {currentDashboard.widgets.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-6 max-w-md p-8 rounded-2xl bg-glass-bg border border-glass-border backdrop-blur-[20px] shadow-glass animate-fade-in">
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-glow animate-pulse">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              {/* Floating Sparkles */}
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full animate-pulse opacity-80"></div>
              <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full animate-pulse opacity-60" style={{ animationDelay: '0.5s' }}></div>
              <div className="absolute top-3 right-3 w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-pulse opacity-70" style={{ animationDelay: '1s' }}></div>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 bg-clip-text text-transparent">
                Welcome to Your Canvas
              </h3>
              <p className="text-dashboard-text-secondary leading-relaxed text-lg">
                Create stunning dashboards that rival PowerBI and Tableau with our AI-powered analytics platform. 
                Start by adding beautiful widgets from the library panel.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <div className="px-4 py-2 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 rounded-lg text-white text-sm font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                Drag & Drop Widgets
              </div>
              <div className="px-4 py-2 bg-dashboard-panel border border-dashboard-border rounded-lg text-dashboard-text-secondary text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-400" />
                AI-Powered Analytics
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}