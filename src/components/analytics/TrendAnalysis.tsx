import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, TrendingDown, Calendar, BarChart3, 
  LineChart, Activity, ArrowUp, ArrowDown 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TrendData {
  period: string;
  value: number;
  change: number;
  trend: 'up' | 'down';
}

export function TrendAnalysis() {
  const trendData: TrendData[] = [
    { period: "This Week", value: 24598, change: 12.5, trend: 'up' },
    { period: "This Month", value: 89432, change: 8.7, trend: 'up' },
    { period: "This Quarter", value: 245678, change: -3.2, trend: 'down' },
    { period: "This Year", value: 1234567, change: 15.8, trend: 'up' },
  ];

  const weeklyTrends = [
    { day: "Mon", value: 3200, change: 5.2 },
    { day: "Tue", value: 3800, change: 18.7 },
    { day: "Wed", value: 3400, change: -10.5 },
    { day: "Thu", value: 4100, change: 20.6 },
    { day: "Fri", value: 4500, change: 9.8 },
    { day: "Sat", value: 2800, change: -37.8 },
    { day: "Sun", value: 2700, change: -3.6 },
  ];

  const topPerformers = [
    { name: "Sales Dashboard", views: 15420, change: 23.5 },
    { name: "Marketing Analytics", views: 12340, change: 18.2 },
    { name: "Customer Insights", views: 9870, change: 12.7 },
    { name: "Financial Reports", views: 8760, change: -5.4 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Trend Analysis</h2>
          <p className="text-muted-foreground">
            Analyze patterns and trends in your dashboard data over time
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">
            <Activity className="h-3 w-3 mr-1" />
            Live Data
          </Badge>
          <Button size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Date Range
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Trend Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {trendData.map((item, index) => (
              <Card key={index} className="dashboard-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {item.period}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-2xl font-bold">
                    {item.value.toLocaleString()}
                  </div>
                  <div className={cn(
                    "flex items-center gap-1 text-sm",
                    item.trend === 'up' ? 'text-dashboard-success' : 'text-destructive'
                  )}>
                    {item.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    <span>{Math.abs(item.change)}%</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Trend Chart Placeholder */}
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" />
                Views Trend (Last 30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center border border-blue-100">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                  <p className="text-blue-600 font-medium">Interactive Trend Chart</p>
                  <p className="text-muted-foreground text-sm">Chart visualization would appear here</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="weekly" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>Weekly Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {weeklyTrends.map((day, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="font-medium text-sm w-12">{day.day}</div>
                      <div className="text-lg font-bold">{day.value.toLocaleString()}</div>
                    </div>
                    <div className={cn(
                      "flex items-center gap-1 text-sm",
                      day.change > 0 ? 'text-dashboard-success' : 'text-destructive'
                    )}>
                      {day.change > 0 ? (
                        <ArrowUp className="h-4 w-4" />
                      ) : (
                        <ArrowDown className="h-4 w-4" />
                      )}
                      <span>{Math.abs(day.change)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>Top Performing Dashboards</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topPerformers.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        <BarChart3 className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.views.toLocaleString()} views</p>
                      </div>
                    </div>
                    <Badge variant={item.change > 0 ? "default" : "destructive"}>
                      {item.change > 0 ? '+' : ''}{item.change}%
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>AI-Powered Predictions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-green-50 to-transparent rounded-lg border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-green-800">Projected Growth</span>
                  </div>
                  <p className="text-sm text-green-700">
                    Based on current trends, expect a 18.5% increase in dashboard views next month.
                  </p>
                </div>
                
                <div className="p-4 bg-gradient-to-r from-blue-50 to-transparent rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-blue-800">Peak Usage</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    Highest activity expected on Thursdays between 2-4 PM based on historical data.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}