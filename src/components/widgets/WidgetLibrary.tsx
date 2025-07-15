import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, Table, Type, Plus, Activity, GitBranch, Clock, Zap, Eye, Database, Calculator } from "lucide-react";
import { useDashboardStore } from "@/store/dashboardStore";

const widgetTypes = [
  {
    id: 'overview',
    name: 'Data Overview',
    icon: Database,
    description: 'Complete dataset summary and structure',
    defaultSize: { width: 400, height: 350 }
  },
  {
    id: 'insights',
    name: 'Smart Insights',
    icon: Eye,
    description: 'AI-powered insights and recommendations',
    defaultSize: { width: 450, height: 400 }
  },
  {
    id: 'simple-stats',
    name: 'Quick Stats',
    icon: Calculator,
    description: 'Easy-to-understand statistics',
    defaultSize: { width: 280, height: 200 }
  },
  {
    id: 'kpi',
    name: 'KPI Card',
    icon: TrendingUp,
    description: 'Display key metrics with trends',
    defaultSize: { width: 250, height: 120 }
  },
  {
    id: 'chart',
    name: 'Basic Chart',
    icon: BarChart3,
    description: 'Simple bar, line, and pie charts',
    defaultSize: { width: 400, height: 250 }
  },
  {
    id: 'analytics',
    name: 'Univariate Analysis',
    icon: Activity,
    description: 'Histograms, box plots, density plots',
    defaultSize: { width: 400, height: 300 }
  },
  {
    id: 'correlation',
    name: 'Bivariate Analysis',
    icon: GitBranch,
    description: 'Scatter plots, correlation analysis',
    defaultSize: { width: 400, height: 300 }
  },
  {
    id: 'timeseries',
    name: 'Time Series',
    icon: Clock,
    description: 'Time-based analysis and trends',
    defaultSize: { width: 500, height: 300 }
  },
  {
    id: 'specialized',
    name: 'Specialized Plots',
    icon: Zap,
    description: 'Treemaps, networks, word clouds',
    defaultSize: { width: 400, height: 300 }
  },
  {
    id: 'table',
    name: 'Data Table',
    icon: Table,
    description: 'Display structured data in table format',
    defaultSize: { width: 500, height: 300 }
  },
  {
    id: 'text',
    name: 'Text Widget',
    icon: Type,
    description: 'Add custom text and descriptions',
    defaultSize: { width: 300, height: 100 }
  }
];

export function WidgetLibrary() {
  const { addWidget } = useDashboardStore();

  const handleAddWidget = (type: string, defaultSize: { width: number; height: number }) => {
    const existingWidgets = useDashboardStore.getState().currentDashboard?.widgets || [];
    const gridSize = 20;
    
    // Calculate position to avoid overlaps
    let x = gridSize;
    let y = gridSize;
    
    // Find a free position
    let positionFound = false;
    while (!positionFound) {
      const overlapping = existingWidgets.some(widget => {
        const widgetRight = widget.position.x + widget.size.width;
        const widgetBottom = widget.position.y + widget.size.height;
        const newRight = x + defaultSize.width;
        const newBottom = y + defaultSize.height;
        
        return !(x >= widgetRight || newRight <= widget.position.x || 
                y >= widgetBottom || newBottom <= widget.position.y);
      });
      
      if (!overlapping) {
        positionFound = true;
      } else {
        x += defaultSize.width + gridSize;
        if (x > 800) {
          x = gridSize;
          y += defaultSize.height + gridSize;
        }
      }
    }
    
    const widget = {
      type: type as 'chart' | 'table' | 'kpi' | 'text',
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Widget`,
      position: { x, y },
      size: defaultSize,
      data: type === 'kpi' ? { value: '$0', change: '0%', trend: 'up' } : 
            type === 'chart' ? [
              { name: 'Jan', value: 100 },
              { name: 'Feb', value: 150 },
              { name: 'Mar', value: 120 }
            ] : null
    };

    addWidget(widget);
  };

  return (
    <Card className="dashboard-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Widget Library
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3">
          {widgetTypes.map((widget) => (
            <Button
              key={widget.id}
              variant="outline"
              className="h-auto p-3 justify-start hover:bg-primary/5 hover:border-primary/30"
              onClick={() => handleAddWidget(widget.id, widget.defaultSize)}
            >
              <div className="flex items-center gap-3 w-full">
                <div className="p-2 rounded-md bg-primary/10">
                  <widget.icon className="h-4 w-4 text-primary" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-sm">{widget.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {widget.description}
                  </div>
                </div>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}