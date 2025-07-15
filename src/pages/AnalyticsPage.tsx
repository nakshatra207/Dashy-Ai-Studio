import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, Users, Target, Activity, Zap } from "lucide-react";
import { TrendAnalysis } from "@/components/analytics/TrendAnalysis";
import { UserBehavior } from "@/components/analytics/UserBehavior";
import { PerformanceMetrics } from "@/components/analytics/PerformanceMetrics";
import { GoalTracking } from "@/components/analytics/GoalTracking";
import { RealTimeMonitoring } from "@/components/analytics/RealTimeMonitoring";
import { AIInsights } from "@/components/analytics/AIInsights";
import { useState } from "react";

export default function AnalyticsPage() {
  const [activeFeature, setActiveFeature] = useState<string | null>(null);

  const renderFeatureContent = () => {
    switch (activeFeature) {
      case 'trends': return <TrendAnalysis />;
      case 'behavior': return <UserBehavior />;
      case 'performance': return <PerformanceMetrics />;
      case 'goals': return <GoalTracking />;
      case 'monitoring': return <RealTimeMonitoring />;
      case 'insights': return <AIInsights />;
      default: return null;
    }
  };

  if (activeFeature) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-6">
        <div className="max-w-7xl mx-auto">
          <Button 
            variant="outline" 
            onClick={() => setActiveFeature(null)}
            className="mb-6"
          >
            ← Back to Analytics
          </Button>
          {renderFeatureContent()}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="text-muted-foreground">
              Advanced analytics and insights for your dashboards
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              <Activity className="h-3 w-3 mr-1" />
              Real-time
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="dashboard-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Total Views
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24,598</div>
              <div className="text-xs text-dashboard-success">+12.5% from last month</div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Active Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,847</div>
              <div className="text-xs text-dashboard-success">+8.2% from last month</div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Target className="h-4 w-4" />
                Conversion Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3.24%</div>
              <div className="text-xs text-destructive">-2.1% from last month</div>
            </CardContent>
          </Card>
          
          <Card className="dashboard-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Performance Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">94.2</div>
              <div className="text-xs text-dashboard-success">+5.8% from last month</div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="dashboard-card cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveFeature('trends')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Trend Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Analyze trends and patterns in your dashboard data over time.
              </p>
              <Button variant="outline" className="w-full">
                View Trends
              </Button>
            </CardContent>
          </Card>

          <Card className="dashboard-card cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveFeature('behavior')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                User Behavior
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Understand how users interact with your dashboards and widgets.
              </p>
              <Button variant="outline" className="w-full">
                View Behavior
              </Button>
            </CardContent>
          </Card>

          <Card className="dashboard-card cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveFeature('performance')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Monitor dashboard performance and optimization opportunities.
              </p>
              <Button variant="outline" className="w-full">
                View Metrics
              </Button>
            </CardContent>
          </Card>

          <Card className="dashboard-card cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveFeature('goals')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Goal Tracking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Set and track goals for your key performance indicators.
              </p>
              <Button variant="outline" className="w-full">
                Set Goals
              </Button>
            </CardContent>
          </Card>

          <Card className="dashboard-card cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveFeature('monitoring')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Real-time Monitoring
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Monitor your dashboards and data sources in real-time.
              </p>
              <Button variant="outline" className="w-full">
                Start Monitoring
              </Button>
            </CardContent>
          </Card>

          <Card className="dashboard-card cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveFeature('insights')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                AI Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Get AI-powered insights and recommendations for your data.
              </p>
              <Button variant="outline" className="w-full">
                Get Insights
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}