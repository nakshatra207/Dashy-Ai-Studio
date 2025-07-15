import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Zap, Brain, TrendingUp, Target, Lightbulb, 
  Sparkles, BarChart3, Users, DollarSign, 
  AlertTriangle, CheckCircle, ArrowRight 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Insight {
  id: string;
  type: 'trend' | 'anomaly' | 'opportunity' | 'prediction';
  title: string;
  description: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  category: string;
  actionable: boolean;
  data?: any;
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  expectedImpact: string;
  effort: 'low' | 'medium' | 'high';
  priority: number;
  category: string;
}

export function AIInsights() {
  const insights: Insight[] = [
    {
      id: '1',
      type: 'trend',
      title: 'Sales Dashboard Usage Trending Up',
      description: 'Sales dashboard views have increased by 34% over the past 2 weeks, indicating growing team engagement with sales metrics.',
      confidence: 92,
      impact: 'high',
      category: 'Engagement',
      actionable: true,
      data: { change: 34, period: '2 weeks' }
    },
    {
      id: '2',
      type: 'anomaly',
      title: 'Unusual Traffic Pattern Detected',
      description: 'Traffic to financial reports shows an unusual spike on Fridays at 4 PM, suggesting end-of-week reporting habits.',
      confidence: 87,
      impact: 'medium',
      category: 'Behavior',
      actionable: true,
      data: { day: 'Friday', time: '4 PM' }
    },
    {
      id: '3',
      type: 'opportunity',
      title: 'Underutilized Advanced Features',
      description: 'Only 23% of users are utilizing advanced filtering options, presenting an opportunity for user education.',
      confidence: 78,
      impact: 'medium',
      category: 'Feature Adoption',
      actionable: true,
      data: { adoption: 23 }
    },
    {
      id: '4',
      type: 'prediction',
      title: 'Expected Growth in Q4',
      description: 'Based on current trends, dashboard usage is predicted to increase by 45% in Q4, requiring infrastructure scaling.',
      confidence: 85,
      impact: 'high',
      category: 'Growth',
      actionable: true,
      data: { growth: 45, period: 'Q4' }
    }
  ];

  const recommendations: Recommendation[] = [
    {
      id: '1',
      title: 'Implement Advanced Filter Tutorials',
      description: 'Create interactive tutorials to increase adoption of advanced filtering features.',
      expectedImpact: '+15% feature adoption',
      effort: 'medium',
      priority: 1,
      category: 'User Experience'
    },
    {
      id: '2',
      title: 'Optimize Friday Performance',
      description: 'Pre-cache financial reports on Friday afternoons to handle traffic spikes.',
      expectedImpact: '-30% load time',
      effort: 'low',
      priority: 2,
      category: 'Performance'
    },
    {
      id: '3',
      title: 'Scale Infrastructure for Q4',
      description: 'Prepare for 45% growth in Q4 by upgrading server capacity and database performance.',
      expectedImpact: '99.9% uptime',
      effort: 'high',
      priority: 3,
      category: 'Infrastructure'
    },
    {
      id: '4',
      title: 'Create Sales Team Onboarding',
      description: 'Develop specialized onboarding for sales team to maximize dashboard engagement.',
      expectedImpact: '+20% engagement',
      effort: 'medium',
      priority: 4,
      category: 'Training'
    }
  ];

  const aiMetrics = [
    { label: 'Insights Generated', value: '247', change: '+12%', icon: Brain },
    { label: 'Accuracy Rate', value: '87.3%', change: '+2.1%', icon: Target },
    { label: 'Actions Taken', value: '89', change: '+25%', icon: CheckCircle },
    { label: 'Time Saved', value: '156h', change: '+18%', icon: Zap },
  ];

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend': return TrendingUp;
      case 'anomaly': return AlertTriangle;
      case 'opportunity': return Lightbulb;
      case 'prediction': return Sparkles;
      default: return Brain;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'trend': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'anomaly': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'opportunity': return 'text-green-600 bg-green-50 border-green-200';
      case 'prediction': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Insights</h2>
          <p className="text-muted-foreground">
            Get AI-powered insights and recommendations for your data
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">
            <Brain className="h-3 w-3 mr-1" />
            AI Powered
          </Badge>
          <Button>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate New Insights
          </Button>
        </div>
      </div>

      {/* AI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {aiMetrics.map((metric, index) => {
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

      <Tabs defaultValue="insights" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="insights">Latest Insights</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="analysis">Deep Analysis</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {insights.map((insight) => {
              const IconComponent = getInsightIcon(insight.type);
              
              return (
                <Card key={insight.id} className="dashboard-card">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={cn("p-2 rounded-lg", getInsightColor(insight.type))}>
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg mb-1">{insight.title}</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            {insight.category}
                          </Badge>
                        </div>
                      </div>
                      <Badge variant="outline" className={getImpactColor(insight.impact)}>
                        {insight.impact} impact
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {insight.description}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-medium">Confidence Level</span>
                        <span>{insight.confidence}%</span>
                      </div>
                      <Progress value={insight.confidence} className="h-2" />
                    </div>

                    {insight.actionable && (
                      <Button size="sm" className="w-full">
                        <ArrowRight className="h-4 w-4 mr-2" />
                        View Action Items
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <div className="space-y-4">
            {recommendations
              .sort((a, b) => a.priority - b.priority)
              .map((rec, index) => (
                <Card key={rec.id} className="dashboard-card">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="bg-primary/10 p-2 rounded-lg flex-shrink-0">
                          <span className="text-primary font-bold text-sm">#{rec.priority}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{rec.title}</h4>
                            <Badge variant="secondary" className="text-xs">
                              {rec.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {rec.description}
                          </p>
                          <div className="flex items-center gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Expected Impact: </span>
                              <span className="font-medium text-dashboard-success">{rec.expectedImpact}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Effort: </span>
                              <span className={cn("font-medium", getEffortColor(rec.effort))}>
                                {rec.effort}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          Learn More
                        </Button>
                        <Button size="sm">
                          Implement
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Usage Patterns Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-800 mb-2">Peak Usage Times</h4>
                    <p className="text-blue-700 text-sm">
                      Analysis shows highest activity between 10 AM - 2 PM and 4 PM - 6 PM on weekdays.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <h4 className="font-medium text-green-800 mb-2">User Engagement</h4>
                    <p className="text-green-700 text-sm">
                      Average session duration has increased by 23% over the past month.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  User Behavior Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <h4 className="font-medium text-purple-800 mb-2">Feature Adoption</h4>
                    <p className="text-purple-700 text-sm">
                      New users take an average of 3.2 sessions to discover advanced features.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <h4 className="font-medium text-yellow-800 mb-2">Navigation Patterns</h4>
                    <p className="text-yellow-700 text-sm">
                      Most common path: Home → Analytics → Sales Dashboard → Export.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Automated Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div>
                      <p className="font-medium">Auto-refresh dashboards</p>
                      <p className="text-sm text-muted-foreground">Every 5 minutes during peak hours</p>
                    </div>
                    <Badge variant="secondary">Active</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div>
                      <p className="font-medium">Performance alerts</p>
                      <p className="text-sm text-muted-foreground">Notify when response time &gt; 500ms</p>
                    </div>
                    <Badge variant="secondary">Active</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div>
                      <p className="font-medium">Usage reports</p>
                      <p className="text-sm text-muted-foreground">Weekly summary emails</p>
                    </div>
                    <Badge variant="outline">Inactive</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <h4 className="font-medium">Smart Notifications</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      AI will automatically notify you of significant changes in your data.
                    </p>
                    <Button size="sm" className="w-full">
                      Enable Smart Notifications
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}