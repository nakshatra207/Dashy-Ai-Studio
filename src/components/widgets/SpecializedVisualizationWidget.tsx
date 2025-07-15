import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, Treemap, Cell, PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { cn } from "@/lib/utils";

interface SpecializedVisualizationWidgetProps {
  title: string;
  data: any[];
  chartType: 'treemap' | 'sunburst' | 'waterfall' | 'wordcloud' | 'gantt' | 'network' | 'choropleth';
  xColumn: string;
  yColumn: string;
  className?: string;
  config?: any;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#0088fe', '#ffbb28'];

export function SpecializedVisualizationWidget({
  title,
  data,
  chartType,
  xColumn,
  yColumn,
  className,
  config
}: SpecializedVisualizationWidgetProps) {
  
  const processDataForChart = () => {
    if (!data || data.length === 0) return [];
    
    switch (chartType) {
      case 'treemap':
        if (config?.hierarchy) {
          const hierarchy = config.hierarchy;
          const tree: any = {};
          
          data.forEach(d => {
            let current = tree;
            hierarchy.forEach((level: string, index: number) => {
              const key = d[level] || 'Unknown';
              if (!current[key]) {
                current[key] = index === hierarchy.length - 1 ? 0 : {};
              }
              if (index === hierarchy.length - 1) {
                current[key] += 1;
              } else {
                current = current[key];
              }
            });
          });

          const flattenTree = (obj: any, name = 'root', size = 0): any[] => {
            if (typeof obj === 'number') {
              return [{ name, size: obj }];
            }
            
            const children = Object.entries(obj).flatMap(([key, value]) => 
              flattenTree(value, key, typeof value === 'number' ? value : 0)
            );
            
            return [{ 
              name, 
              size: children.reduce((sum, child) => sum + child.size, 0),
              children 
            }];
          };

          return flattenTree(tree)[0].children || [];
        }
        
        // Fallback: simple treemap
        const counts: { [key: string]: number } = {};
        data.forEach(d => {
          const key = d[xColumn];
          counts[key] = (counts[key] || 0) + 1;
        });
        
        return Object.entries(counts).map(([name, size]) => ({ name, size }));

      case 'waterfall':
        let cumulative = 0;
        return data.map((d, index) => {
          const value = d[yColumn] || 0;
          const start = cumulative;
          cumulative += value;
          
          return {
            category: d[xColumn],
            value,
            start,
            end: cumulative,
            cumulative,
            isTotal: index === data.length - 1
          };
        });

      case 'wordcloud':
        // Count word frequencies
        const wordCounts: { [key: string]: number } = {};
        data.forEach(d => {
          const text = String(d[xColumn] || '').toLowerCase();
          const words = text.split(/\s+/).filter(word => word.length > 3);
          words.forEach(word => {
            wordCounts[word] = (wordCounts[word] || 0) + 1;
          });
        });
        
        return Object.entries(wordCounts)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 50)
          .map(([word, count]) => ({ text: word, value: count }));

      case 'gantt':
        return data.map((d, index) => ({
          task: d[xColumn],
          start: d.start || index,
          duration: d.duration || d[yColumn] || 1,
          end: (d.start || index) + (d.duration || d[yColumn] || 1),
          category: d.category || 'Task'
        }));

      case 'network':
        // Create network nodes and edges
        const nodes = new Set();
        const edges: any[] = [];
        
        data.forEach(d => {
          const source = d[xColumn];
          const target = d[yColumn];
          if (source && target) {
            nodes.add(source);
            nodes.add(target);
            edges.push({ source, target, value: d.weight || 1 });
          }
        });
        
        return {
          nodes: Array.from(nodes).map(id => ({ id, group: 1 })),
          edges
        };

      default:
        return data;
    }
  };

  const chartData = processDataForChart();

  const renderChart = () => {
    switch (chartType) {
      case 'treemap':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={chartData}
              dataKey="size"
              stroke="hsl(var(--border))"
              fill="hsl(var(--primary))"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Treemap>
          </ResponsiveContainer>
        );

      case 'waterfall':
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
              <YAxis className="text-xs fill-muted-foreground" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar 
                dataKey="cumulative" 
                fill="hsl(var(--primary))"
                name="Cumulative"
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'wordcloud':
        return (
          <div className="h-full overflow-auto p-4">
            <div className="flex flex-wrap gap-2 justify-center items-center">
              {chartData.slice(0, 30).map((word: any, index) => (
                <span
                  key={word.text}
                  className="px-2 py-1 rounded text-center"
                  style={{
                    fontSize: `${Math.max(12, Math.min(24, word.value * 2))}px`,
                    backgroundColor: `hsl(var(--primary) / ${Math.min(1, word.value / 10)})`,
                    color: word.value > 5 ? 'white' : 'hsl(var(--foreground))'
                  }}
                >
                  {word.text}
                </span>
              ))}
            </div>
          </div>
        );

      case 'gantt':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={chartData} 
              margin={{ left: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="task" 
                className="text-xs fill-muted-foreground"
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis className="text-xs fill-muted-foreground" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Bar dataKey="duration" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'network':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-4">
              <div className="grid grid-cols-3 gap-2 max-w-xs">
                {(chartData as any).nodes?.slice(0, 9).map((node: any, index: number) => (
                  <div
                    key={node.id}
                    className="aspect-square rounded-full border-2 border-primary flex items-center justify-center text-xs font-medium bg-primary/10"
                  >
                    {String(node.id).slice(0, 3)}
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Network: {(chartData as any).nodes?.length || 0} nodes, {(chartData as any).edges?.length || 0} edges
              </p>
            </div>
          </div>
        );

      case 'sunburst':
        // Simplified sunburst as nested pie charts
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={80}
                paddingAngle={5}
                dataKey="size"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'choropleth':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <div className="text-2xl">🗺️</div>
              <p className="text-sm text-muted-foreground">
                Choropleth Map
              </p>
              <p className="text-xs text-muted-foreground">
                Geographical visualization - Coming soon
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">Unsupported visualization</p>
          </div>
        );
    }
  };

  return (
    <Card className={cn("dashboard-card", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium truncate" title={title}>{title}</CardTitle>
        <div className="text-xs text-muted-foreground truncate" title={`${chartType.charAt(0).toUpperCase() + chartType.slice(1)} visualization`}>
          {chartType.charAt(0).toUpperCase() + chartType.slice(1)} visualization
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[200px]">
          {renderChart()}
        </div>
        {Array.isArray(chartData) && (
          <div className="mt-2 text-xs text-muted-foreground">
            {chartData.length} elements • {chartType} visualization
          </div>
        )}
      </CardContent>
    </Card>
  );
}