import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, Sankey, Treemap, Cell, PieChart, Pie } from 'recharts';
import { cn } from "@/lib/utils";
import { Network, GitBranch, Calendar, Filter, Users, Target } from "lucide-react";

interface AdvancedFlowWidgetProps {
  title: string;
  data: any[];
  chartType: 'sankey' | 'chord' | 'network-graph' | 'gantt' | 'funnel' | 'venn' | 'mosaic' | 'dendrogram';
  xColumn: string;
  yColumn: string;
  className?: string;
  config?: any;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#0088fe', '#ffbb28', '#ff8042'];

export function AdvancedFlowWidget({
  title,
  data,
  chartType,
  xColumn,
  yColumn,
  className,
  config
}: AdvancedFlowWidgetProps) {

  const processDataForFlow = () => {
    if (!data || data.length === 0) return [];

    switch (chartType) {
      case 'sankey':
        // Convert data to sankey format
        const flows: { [key: string]: number } = {};
        data.forEach(d => {
          const source = d[xColumn];
          const target = d[yColumn];
          const value = d[config?.valueColumn || 'value'] || 1;
          const key = `${source} -> ${target}`;
          flows[key] = (flows[key] || 0) + value;
        });

        const nodes = new Set<string>();
        const links = Object.entries(flows).map(([flow, value]) => {
          const [source, target] = flow.split(' -> ');
          nodes.add(source);
          nodes.add(target);
          return { source, target, value };
        });

        return {
          type: 'sankey' as const,
          nodes: Array.from(nodes).map(name => ({ name })),
          links
        };

      case 'funnel':
        // Create funnel stages
        const stages = data.map(d => ({
          stage: d[xColumn],
          value: d[yColumn],
          conversionRate: d[config?.conversionColumn] || 0
        })).sort((a, b) => b.value - a.value);

        return stages;

      case 'gantt':
        // Timeline data for Gantt chart
        return data.map(d => ({
          task: d[xColumn],
          start: new Date(d[config?.startColumn || 'start']),
          end: new Date(d[config?.endColumn || 'end']),
          duration: d[yColumn],
          progress: d[config?.progressColumn] || 0,
          category: d[config?.categoryColumn] || 'default'
        })).filter(d => !isNaN(d.start.getTime()) && !isNaN(d.end.getTime()));

      case 'network-graph':
        // Network nodes and edges
        const edges = data.map(d => ({
          source: d[xColumn],
          target: d[yColumn],
          weight: d[config?.weightColumn] || 1
        }));

        const nodeSet = new Set<string>();
        edges.forEach(edge => {
          nodeSet.add(edge.source);
          nodeSet.add(edge.target);
        });

        return {
          type: 'network' as const,
          nodes: Array.from(nodeSet).map(id => ({
            id,
            label: id,
            connections: edges.filter(e => e.source === id || e.target === id).length
          })),
          edges
        };

      case 'venn':
        // Venn diagram data - simplified for 2-3 sets
        const sets = {};
        data.forEach(d => {
          const setA = d[xColumn];
          const setB = d[yColumn];
          const setC = d[config?.setColumn];
          
          // Count overlaps
          if (!sets[setA]) sets[setA] = new Set();
          if (!sets[setB]) sets[setB] = new Set();
          if (setC && !sets[setC]) sets[setC] = new Set();
          
          const id = d[config?.idColumn || 'id'] || Math.random();
          sets[setA].add(id);
          sets[setB].add(id);
          if (setC) sets[setC].add(id);
        });

        return Object.entries(sets).map(([name, items]) => ({
          name,
          size: (items as Set<any>).size,
          items: Array.from(items as Set<any>)
        }));

      default:
        return data;
    }
  };

  const chartData = processDataForFlow();

  const renderFlowVisualization = () => {
    switch (chartType) {
      case 'sankey':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <Network className="h-16 w-16 text-muted-foreground" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-0.5 bg-primary animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Sankey Diagram</h3>
              <p className="text-sm text-muted-foreground">Flow of resources through system</p>
              {(chartData as any)?.nodes && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="text-xs">
                    <div>Nodes: {(chartData as any).nodes.length}</div>
                    <div>Flows: {(chartData as any).links.length}</div>
                    <div>Total Volume: {(chartData as any).links.reduce((sum: number, link: any) => sum + link.value, 0)}</div>
                  </div>
                  <div className="text-xs space-y-1 max-h-20 overflow-y-auto">
                    {(chartData as any).links.slice(0, 5).map((link: any, i: number) => (
                      <div key={i} className="flex justify-between">
                        <span>{link.source} → {link.target}</span>
                        <span className="font-mono">{link.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'funnel':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <Filter className="h-16 w-16 text-muted-foreground" />
              <div className="absolute inset-0 flex flex-col justify-center items-center space-y-1">
                <div className="w-8 h-1 bg-primary" />
                <div className="w-6 h-1 bg-primary/70" />
                <div className="w-4 h-1 bg-primary/40" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Funnel Chart</h3>
              <p className="text-sm text-muted-foreground">Conversion pipeline visualization</p>
              {Array.isArray(chartData) && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="text-xs space-y-1">
                    {chartData.map((stage, i) => (
                      <div key={i} className="flex justify-between items-center">
                        <span className="truncate">{stage.stage}</span>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono">{stage.value}</span>
                          {stage.conversionRate > 0 && (
                            <span className="text-xs text-muted-foreground">
                              ({(stage.conversionRate * 100).toFixed(1)}%)
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'gantt':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <Calendar className="h-16 w-16 text-muted-foreground" />
              <div className="absolute bottom-0 right-0 h-6 w-6 bg-primary rounded-sm flex items-center justify-center">
                <div className="w-3 h-0.5 bg-white" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Gantt Chart</h3>
              <p className="text-sm text-muted-foreground">Project timeline and dependencies</p>
              {Array.isArray(chartData) && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="text-xs">Tasks: {chartData.length}</div>
                  <div className="text-xs space-y-1 max-h-20 overflow-y-auto">
                    {chartData.slice(0, 5).map((task, i) => (
                      <div key={i} className="flex justify-between">
                        <span className="truncate">{task.task}</span>
                        <span className="text-muted-foreground">
                          {task.duration} days
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'network-graph':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <Network className="h-16 w-16 text-muted-foreground" />
              <div className="absolute -top-2 -right-2 h-4 w-4 bg-primary rounded-full animate-pulse" />
              <div className="absolute -bottom-1 -left-1 h-3 w-3 bg-primary/70 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
              <div className="absolute top-1 left-1 h-2 w-2 bg-primary/50 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }} />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Network Graph</h3>
              <p className="text-sm text-muted-foreground">Node relationships and connections</p>
              {(chartData as any)?.nodes && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>Nodes: {(chartData as any).nodes.length}</div>
                    <div>Edges: {(chartData as any).edges.length}</div>
                  </div>
                  <div className="text-xs">
                    Most Connected: {(chartData as any).nodes.reduce((max: any, node: any) => 
                      node.connections > max.connections ? node : max, (chartData as any).nodes[0] || {})?.label || 'N/A'}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'venn':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <div className="w-16 h-16 relative">
                <div className="absolute top-0 left-2 w-8 h-8 border-2 border-primary rounded-full opacity-60" />
                <div className="absolute top-2 right-2 w-8 h-8 border-2 border-secondary rounded-full opacity-60" />
                <div className="absolute bottom-0 left-4 w-8 h-8 border-2 border-accent rounded-full opacity-60" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Venn Diagram</h3>
              <p className="text-sm text-muted-foreground">Set relationships and overlaps</p>
              {Array.isArray(chartData) && (
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="text-xs">Sets: {chartData.length}</div>
                  <div className="text-xs space-y-1">
                    {chartData.map((set, i) => (
                      <div key={i} className="flex justify-between">
                        <span className="truncate">{set.name}</span>
                        <span className="font-mono">{set.size} items</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'chord':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-primary rounded-full opacity-30" />
              <div className="absolute inset-2 border-2 border-secondary rounded-full opacity-50" />
              <div className="absolute inset-4 border border-accent rounded-full opacity-70" />
              <Users className="absolute inset-0 m-auto h-6 w-6 text-muted-foreground" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Chord Diagram</h3>
              <p className="text-sm text-muted-foreground">Circular relationship matrix</p>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-xs">Complex relationship visualization between entities</p>
              </div>
            </div>
          </div>
        );

      case 'dendrogram':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <GitBranch className="h-16 w-16 text-muted-foreground" />
              <div className="absolute -top-1 right-2 h-3 w-3 bg-primary rounded-full" />
              <div className="absolute bottom-1 -left-1 h-2 w-2 bg-primary/70 rounded-full" />
              <div className="absolute top-4 -right-1 h-2 w-2 bg-primary/50 rounded-full" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Dendrogram</h3>
              <p className="text-sm text-muted-foreground">Hierarchical clustering tree</p>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-xs">Tree-like cluster structure visualization</p>
              </div>
            </div>
          </div>
        );

      case 'mosaic':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative w-16 h-16 grid grid-cols-3 gap-0.5 p-2">
              <div className="bg-primary/60 rounded-sm" />
              <div className="bg-primary/40 rounded-sm" />
              <div className="bg-primary/80 rounded-sm" />
              <div className="bg-primary/30 rounded-sm" />
              <div className="bg-primary/70 rounded-sm" />
              <div className="bg-primary/50 rounded-sm" />
              <div className="bg-primary/20 rounded-sm" />
              <div className="bg-primary/60 rounded-sm" />
              <div className="bg-primary/40 rounded-sm" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Mosaic Plot</h3>
              <p className="text-sm text-muted-foreground">Proportional categorical relationships</p>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-xs">Multi-dimensional categorical data visualization</p>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <Network className="h-12 w-12 text-muted-foreground mx-auto" />
              <p className="text-sm text-muted-foreground">
                Advanced flow visualization
              </p>
              <p className="text-xs text-muted-foreground">
                Advanced flow visualization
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
        <div className="text-xs text-muted-foreground truncate" title={`${chartType.toString().replace('-', ' ').charAt(0).toUpperCase() + chartType.toString().replace('-', ' ').slice(1)} • Advanced Flow`}>
          {chartType.toString().replace('-', ' ').charAt(0).toUpperCase() + chartType.toString().replace('-', ' ').slice(1)} • Advanced Flow
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[300px]">
          {renderFlowVisualization()}
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          Advanced {String(chartType).replace('-', ' ')} visualization • Interactive preview
        </div>
      </CardContent>
    </Card>
  );
}