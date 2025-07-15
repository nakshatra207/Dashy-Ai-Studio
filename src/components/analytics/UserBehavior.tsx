import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, MousePointer, Clock, Eye, 
  BarChart3, PieChart, Navigation, Target 
} from "lucide-react";

export function UserBehavior() {
  const behaviorMetrics = [
    { label: "Avg. Session Duration", value: "4m 32s", change: "+12%", icon: Clock },
    { label: "Pages Per Session", value: "3.8", change: "+8%", icon: Navigation },
    { label: "Bounce Rate", value: "24.5%", change: "-15%", icon: Target },
    { label: "Click-through Rate", value: "7.2%", change: "+5%", icon: MousePointer },
  ];

  const topPages = [
    { name: "Sales Dashboard", views: 15420, engagement: 92, avgTime: "5m 23s" },
    { name: "Analytics Overview", views: 12340, engagement: 87, avgTime: "4m 15s" },
    { name: "Customer Insights", views: 9870, engagement: 81, avgTime: "3m 45s" },
    { name: "Financial Reports", views: 8760, engagement: 75, avgTime: "6m 12s" },
    { name: "Marketing Metrics", views: 7650, engagement: 78, avgTime: "2m 58s" },
  ];

  const userSegments = [
    { segment: "Power Users", percentage: 25, count: 462, color: "bg-blue-500" },
    { segment: "Regular Users", percentage: 45, count: 832, color: "bg-green-500" },
    { segment: "Occasional Users", percentage: 20, count: 370, color: "bg-yellow-500" },
    { segment: "New Users", percentage: 10, count: 185, color: "bg-purple-500" },
  ];

  const heatmapData = [
    { hour: "00", activity: 12 },
    { hour: "02", activity: 8 },
    { hour: "04", activity: 5 },
    { hour: "06", activity: 15 },
    { hour: "08", activity: 45 },
    { hour: "10", activity: 78 },
    { hour: "12", activity: 65 },
    { hour: "14", activity: 92 },
    { hour: "16", activity: 87 },
    { hour: "18", activity: 56 },
    { hour: "20", activity: 34 },
    { hour: "22", activity: 23 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">User Behavior</h2>
          <p className="text-muted-foreground">
            Understand how users interact with your dashboards and widgets
          </p>
        </div>
        <Button size="sm">
          <Eye className="h-4 w-4 mr-2" />
          View Heatmap
        </Button>
      </div>

      {/* Behavior Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {behaviorMetrics.map((metric, index) => {
          const IconComponent = metric.icon;
          return (
            <Card key={index} className="dashboard-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <IconComponent className="h-4 w-4" />
                  {metric.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-2xl font-bold">{metric.value}</div>
                <div className="text-sm text-dashboard-success">{metric.change}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="pages" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pages">Page Analysis</TabsTrigger>
          <TabsTrigger value="segments">User Segments</TabsTrigger>
          <TabsTrigger value="activity">Activity Patterns</TabsTrigger>
          <TabsTrigger value="flows">User Flows</TabsTrigger>
        </TabsList>

        <TabsContent value="pages" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Top Performing Pages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topPages.map((page, index) => (
                  <div key={index} className="p-4 bg-muted/20 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{page.name}</h4>
                      <Badge variant="secondary">{page.views.toLocaleString()} views</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Engagement Score</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={page.engagement} className="h-2 flex-1" />
                          <span className="font-medium">{page.engagement}%</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Avg. Time</span>
                        <div className="font-medium mt-1">{page.avgTime}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                User Segments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userSegments.map((segment, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{segment.segment}</span>
                      <span className="text-sm text-muted-foreground">{segment.count} users</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Progress value={segment.percentage} className="h-3 flex-1" />
                      <span className="text-sm font-medium w-12">{segment.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>Activity Heatmap (24h)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-12 gap-2">
                {heatmapData.map((item, index) => (
                  <div key={index} className="text-center">
                    <div 
                      className="h-12 rounded mb-2 flex items-center justify-center text-xs font-medium text-white"
                      style={{
                        backgroundColor: `hsl(${210 + (item.activity * 1.5)}, 70%, ${30 + (item.activity * 0.5)}%)`
                      }}
                    >
                      {item.activity}%
                    </div>
                    <div className="text-xs text-muted-foreground">{item.hour}:00</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-sm text-muted-foreground text-center">
                Peak activity occurs between 2-4 PM
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="flows" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>Common User Flows</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-medium text-blue-800 mb-2">Most Common Path</h4>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="px-2 py-1 bg-blue-100 rounded">Home</span>
                    <span>→</span>
                    <span className="px-2 py-1 bg-blue-100 rounded">Sales Dashboard</span>
                    <span>→</span>
                    <span className="px-2 py-1 bg-blue-100 rounded">Analytics</span>
                  </div>
                  <p className="text-blue-700 text-sm mt-2">45% of users follow this path</p>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="font-medium text-green-800 mb-2">High Engagement Path</h4>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="px-2 py-1 bg-green-100 rounded">Analytics</span>
                    <span>→</span>
                    <span className="px-2 py-1 bg-green-100 rounded">Custom Dashboard</span>
                    <span>→</span>
                    <span className="px-2 py-1 bg-green-100 rounded">Export</span>
                  </div>
                  <p className="text-green-700 text-sm mt-2">Average session: 8m 45s</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}