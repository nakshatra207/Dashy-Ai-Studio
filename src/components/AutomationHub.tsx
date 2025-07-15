import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Zap, 
  Brain, 
  TrendingUp, 
  BarChart3, 
  Clock, 
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Database,
  Settings,
  Play,
  Pause,
  RotateCcw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AutomationJob {
  id: string;
  name: string;
  type: 'analysis' | 'dashboard' | 'pipeline';
  status: 'running' | 'completed' | 'failed' | 'queued';
  progress: number;
  createdAt: Date;
  estimatedTime?: string;
}

interface AutomationMetric {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ComponentType<{ className?: string }>;
}

export const AutomationHub = () => {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeJobs, setActiveJobs] = useState<AutomationJob[]>([]);
  const [automationEnabled, setAutomationEnabled] = useState(true);

  const metrics: AutomationMetric[] = [
    {
      label: "Insights Generated",
      value: "247",
      change: "+12%",
      trend: "up",
      icon: Brain
    },
    {
      label: "Dashboards Created",
      value: "34",
      change: "+8%",
      trend: "up",
      icon: BarChart3
    },
    {
      label: "Data Processing",
      value: "89%",
      change: "+5%",
      trend: "up",
      icon: Database
    },
    {
      label: "Time Saved",
      value: "156h",
      change: "+18%",
      trend: "up",
      icon: Clock
    }
  ];

  const automatedActions = [
    {
      id: 1,
      name: "Auto-refresh Dashboards",
      description: "Updates every 5 minutes during peak hours",
      active: true,
      type: "dashboard"
    },
    {
      id: 2,
      name: "Performance Alerts",
      description: "Notify when response time > 500ms",
      active: true,
      type: "monitoring"
    },
    {
      id: 3,
      name: "Data Quality Checks",
      description: "Automated validation every hour",
      active: false,
      type: "pipeline"
    },
    {
      id: 4,
      name: "Insight Generation",
      description: "AI analyzes trends and patterns",
      active: true,
      type: "analysis"
    }
  ];

  const generateNewInsights = async () => {
    setIsGenerating(true);
    
    // Simulate AI insight generation
    const newJob: AutomationJob = {
      id: `job-${Date.now()}`,
      name: "AI Insights Generation",
      type: "analysis",
      status: "running",
      progress: 0,
      createdAt: new Date(),
      estimatedTime: "2-3 minutes"
    };

    setActiveJobs(prev => [...prev, newJob]);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setActiveJobs(prev => prev.map(job => {
        if (job.id === newJob.id && job.progress < 100) {
          const newProgress = Math.min(job.progress + Math.random() * 20, 100);
          return { 
            ...job, 
            progress: newProgress,
            status: newProgress === 100 ? 'completed' : 'running'
          };
        }
        return job;
      }));
    }, 500);

    setTimeout(() => {
      clearInterval(progressInterval);
      setIsGenerating(false);
      setActiveJobs(prev => prev.map(job => 
        job.id === newJob.id ? { ...job, status: 'completed', progress: 100 } : job
      ));
      
      toast({
        title: "New Insights Generated!",
        description: "15 new data insights have been discovered and analyzed.",
      });
    }, 3000);
  };

  const createAutomatedDashboard = async () => {
    const newJob: AutomationJob = {
      id: `job-${Date.now()}`,
      name: "Automated Dashboard Creation",
      type: "dashboard",
      status: "running",
      progress: 0,
      createdAt: new Date(),
      estimatedTime: "1-2 minutes"
    };

    setActiveJobs(prev => [...prev, newJob]);

    // Simulate dashboard creation
    const progressInterval = setInterval(() => {
      setActiveJobs(prev => prev.map(job => {
        if (job.id === newJob.id && job.progress < 100) {
          const newProgress = Math.min(job.progress + Math.random() * 25, 100);
          return { 
            ...job, 
            progress: newProgress,
            status: newProgress === 100 ? 'completed' : 'running'
          };
        }
        return job;
      }));
    }, 400);

    setTimeout(() => {
      clearInterval(progressInterval);
      setActiveJobs(prev => prev.map(job => 
        job.id === newJob.id ? { ...job, status: 'completed', progress: 100 } : job
      ));
      
      toast({
        title: "Dashboard Created!",
        description: "A new automated dashboard has been generated with AI insights.",
      });
    }, 2500);
  };

  useEffect(() => {
    // Clean up completed jobs after 10 seconds
    const cleanup = setInterval(() => {
      setActiveJobs(prev => prev.filter(job => 
        job.status !== 'completed' || (Date.now() - job.createdAt.getTime()) < 10000
      ));
    }, 5000);

    return () => clearInterval(cleanup);
  }, []);

  const getStatusIcon = (status: AutomationJob['status']) => {
    switch (status) {
      case 'running':
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center glow">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">AI Automation Hub</h2>
            <p className="text-muted-foreground">Intelligent data analysis and dashboard automation</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={automationEnabled ? "default" : "secondary"} className="flex items-center gap-1">
            <div className={`h-2 w-2 rounded-full ${automationEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
            {automationEnabled ? 'Active' : 'Paused'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutomationEnabled(!automationEnabled)}
          >
            {automationEnabled ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => {
          const IconComponent = metric.icon;
          return (
            <Card key={metric.label} className="hover-scale animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <IconComponent className="h-5 w-5 text-muted-foreground" />
                  <Badge variant="secondary" className="text-xs">
                    {metric.change}
                  </Badge>
                </div>
                <div className="text-2xl font-bold mb-1">{metric.value}</div>
                <div className="text-sm text-muted-foreground">{metric.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="animate-scale-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-500" />
              AI-Powered Generation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={generateNewInsights}
              disabled={isGenerating}
              className="w-full gradient-primary glow"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Generating Insights...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate New Insights
                </>
              )}
            </Button>
            <Button 
              onClick={createAutomatedDashboard}
              variant="outline"
              className="w-full"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Create Smart Dashboard
            </Button>
          </CardContent>
        </Card>

        <Card className="animate-scale-in" style={{ animationDelay: '200ms' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Real-time Monitoring
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Data Processing</span>
                <span className="text-sm font-medium">89%</span>
              </div>
              <Progress value={89} className="h-2" />
              <div className="flex justify-between items-center">
                <span className="text-sm">Pipeline Health</span>
                <span className="text-sm font-medium">94%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Jobs */}
      {activeJobs.length > 0 && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-blue-500" />
              Active Automation Jobs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(job.status)}
                    <div>
                      <div className="font-medium">{job.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {job.status === 'running' ? `Estimated: ${job.estimatedTime}` : 
                         job.status === 'completed' ? 'Completed successfully' : job.status}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium">{Math.round(job.progress)}%</div>
                    <Progress value={job.progress} className="w-24 h-2" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Automation Settings */}
      <Tabs defaultValue="actions" className="animate-fade-in">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="actions">Automated Actions</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="actions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automated Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {automatedActions.map((action) => (
                  <div key={action.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">{action.name}</div>
                      <div className="text-sm text-muted-foreground">{action.description}</div>
                    </div>
                    <Badge variant={action.active ? "default" : "secondary"}>
                      {action.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-950/20">
                  <div className="flex items-start gap-3">
                    <Brain className="h-5 w-5 text-blue-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-blue-900 dark:text-blue-100">
                        Optimize Data Pipeline
                      </div>
                      <div className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                        Consider adding data validation steps to improve accuracy by ~15%
                      </div>
                      <Button size="sm" className="mt-2" variant="outline">
                        Apply Recommendation
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-950/20">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-green-900 dark:text-green-100">
                        Dashboard Performance
                      </div>
                      <div className="text-sm text-green-700 dark:text-green-300 mt-1">
                        Add caching to reduce load times by up to 40%
                      </div>
                      <Button size="sm" className="mt-2" variant="outline">
                        Enable Caching
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automation Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Auto-refresh Frequency</div>
                    <div className="text-sm text-muted-foreground">How often to update dashboards</div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">AI Analysis Depth</div>
                    <div className="text-sm text-muted-foreground">Level of detail for insights</div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Adjust
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Notification Preferences</div>
                    <div className="text-sm text-muted-foreground">When to receive alerts</div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Customize
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};