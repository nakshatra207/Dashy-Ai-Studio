import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Zap, Server, Clock, Wifi, HardDrive, 
  Cpu, AlertTriangle, CheckCircle, RefreshCw 
} from "lucide-react";
import { cn } from "@/lib/utils";

export function PerformanceMetrics() {
  const systemMetrics = [
    { label: "Response Time", value: "234ms", score: 92, status: "excellent", icon: Clock },
    { label: "Uptime", value: "99.98%", score: 98, status: "excellent", icon: Server },
    { label: "Database Load", value: "34%", score: 85, status: "good", icon: HardDrive },
    { label: "CPU Usage", value: "12%", score: 95, status: "excellent", icon: Cpu },
  ];

  const pagePerformance = [
    { page: "Sales Dashboard", loadTime: 1.2, score: 94, requests: 12, size: "2.3MB" },
    { page: "Analytics Overview", loadTime: 0.8, score: 98, requests: 8, size: "1.8MB" },
    { page: "Customer Data", loadTime: 2.1, score: 76, requests: 18, size: "4.1MB" },
    { page: "Financial Reports", loadTime: 1.5, score: 89, requests: 14, size: "3.2MB" },
  ];

  const optimizations = [
    { 
      title: "Enable Image Compression", 
      impact: "High", 
      saving: "1.2s", 
      status: "pending",
      description: "Compress dashboard images to reduce load times" 
    },
    { 
      title: "Implement Caching", 
      impact: "Medium", 
      saving: "0.8s", 
      status: "in-progress",
      description: "Cache frequently accessed dashboard data" 
    },
    { 
      title: "Optimize Database Queries", 
      impact: "High", 
      saving: "2.1s", 
      status: "completed",
      description: "Optimize slow-running analytics queries" 
    },
    { 
      title: "Minify CSS/JS", 
      impact: "Low", 
      saving: "0.3s", 
      status: "pending",
      description: "Reduce file sizes for faster loading" 
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'poor': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getOptimizationStatus = (status: string) => {
    switch (status) {
      case 'completed': return { color: 'text-green-600', icon: CheckCircle };
      case 'in-progress': return { color: 'text-blue-600', icon: RefreshCw };
      case 'pending': return { color: 'text-yellow-600', icon: AlertTriangle };
      default: return { color: 'text-gray-600', icon: AlertTriangle };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Performance Metrics</h2>
          <p className="text-muted-foreground">
            Monitor dashboard performance and optimization opportunities
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">
            <Wifi className="h-3 w-3 mr-1" />
            Live Monitoring
          </Badge>
          <Button size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* System Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {systemMetrics.map((metric, index) => {
          const IconComponent = metric.icon;
          return (
            <Card key={index} className="dashboard-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <IconComponent className="h-4 w-4" />
                  {metric.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-2xl font-bold">{metric.value}</div>
                <div className="flex items-center gap-2">
                  <Progress value={metric.score} className="h-2 flex-1" />
                  <span className={cn("text-sm font-medium", getScoreColor(metric.score))}>
                    {metric.score}
                  </span>
                </div>
                <Badge variant="outline" className={getStatusColor(metric.status)}>
                  {metric.status}
                </Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="pages" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pages">Page Performance</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
          <TabsTrigger value="monitoring">Real-time</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="pages" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Page Load Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pagePerformance.map((page, index) => (
                  <div key={index} className="p-4 bg-muted/20 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{page.page}</h4>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{page.loadTime}s</Badge>
                        <span className={cn("text-sm font-medium", getScoreColor(page.score))}>
                          {page.score}/100
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Requests</span>
                        <div className="font-medium">{page.requests}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Size</span>
                        <div className="font-medium">{page.size}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Score</span>
                        <Progress value={page.score} className="h-2 mt-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>Optimization Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {optimizations.map((opt, index) => {
                  const statusInfo = getOptimizationStatus(opt.status);
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <div key={index} className="p-4 bg-muted/20 rounded-lg border">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <StatusIcon className={cn("h-5 w-5", statusInfo.color)} />
                          <div>
                            <h4 className="font-medium">{opt.title}</h4>
                            <p className="text-sm text-muted-foreground">{opt.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={opt.impact === 'High' ? 'destructive' : opt.impact === 'Medium' ? 'default' : 'secondary'}>
                            {opt.impact} Impact
                          </Badge>
                          <div className="text-sm text-muted-foreground mt-1">
                            Save {opt.saving}
                          </div>
                        </div>
                      </div>
                      {opt.status === 'pending' && (
                        <Button size="sm" className="mt-2">
                          Implement
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle>Live Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="font-medium">System Status</span>
                    </div>
                    <span className="text-green-600 font-medium">Healthy</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center p-3 bg-muted/30 rounded">
                      <div className="text-lg font-bold">156</div>
                      <div className="text-muted-foreground">Active Users</div>
                    </div>
                    <div className="text-center p-3 bg-muted/30 rounded">
                      <div className="text-lg font-bold">23ms</div>
                      <div className="text-muted-foreground">Avg Response</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle>Recent Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 p-2 rounded">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Database optimization completed</span>
                    <span className="text-muted-foreground ml-auto">2m ago</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <span>High CPU usage detected</span>
                    <span className="text-muted-foreground ml-auto">15m ago</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Cache cleared successfully</span>
                    <span className="text-muted-foreground ml-auto">1h ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>Performance History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center border border-blue-100">
                <div className="text-center">
                  <Zap className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                  <p className="text-blue-600 font-medium">Performance Timeline Chart</p>
                  <p className="text-muted-foreground text-sm">Historical performance data visualization</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}