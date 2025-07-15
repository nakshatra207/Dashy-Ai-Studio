import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Database, 
  Filter, 
  Zap, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  TrendingUp,
  BarChart3,
  Layers,
  RefreshCw,
  Play,
  Pause,
  Settings,
  Brain
} from "lucide-react";

interface PipelineStage {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  progress: number;
  duration?: string;
  description: string;
}

interface DataSource {
  id: string;
  name: string;
  type: 'csv' | 'json' | 'database' | 'api';
  status: 'connected' | 'error' | 'processing';
  records: number;
  lastSync: string;
}

export const AutomatedDataPipeline = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStage, setCurrentStage] = useState(0);
  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>([
    {
      id: 'extract',
      name: 'Data Extraction',
      status: 'pending',
      progress: 0,
      description: 'Collecting data from multiple sources'
    },
    {
      id: 'validate',
      name: 'Data Validation',
      status: 'pending',
      progress: 0,
      description: 'Checking data quality and consistency'
    },
    {
      id: 'transform',
      name: 'Data Transformation',
      status: 'pending',
      progress: 0,
      description: 'Cleaning and structuring data'
    },
    {
      id: 'analyze',
      name: 'AI Analysis',
      status: 'pending',
      progress: 0,
      description: 'Generating insights and patterns'
    },
    {
      id: 'visualize',
      name: 'Dashboard Creation',
      status: 'pending',
      progress: 0,
      description: 'Building interactive visualizations'
    }
  ]);

  const dataSources: DataSource[] = [
    {
      id: 'sales',
      name: 'Sales Database',
      type: 'database',
      status: 'connected',
      records: 50420,
      lastSync: '2 minutes ago'
    },
    {
      id: 'analytics',
      name: 'Analytics API',
      type: 'api',
      status: 'connected',
      records: 12350,
      lastSync: '5 minutes ago'
    },
    {
      id: 'customer',
      name: 'Customer Data',
      type: 'csv',
      status: 'processing',
      records: 8970,
      lastSync: 'Processing...'
    }
  ];

  const runAutomatedPipeline = async () => {
    setIsRunning(true);
    setCurrentStage(0);
    
    // Reset all stages
    setPipelineStages(stages => stages.map(stage => ({
      ...stage,
      status: 'pending',
      progress: 0
    })));

    // Simulate pipeline execution
    for (let i = 0; i < pipelineStages.length; i++) {
      setCurrentStage(i);
      
      // Mark current stage as running
      setPipelineStages(stages => stages.map((stage, index) => 
        index === i ? { ...stage, status: 'running' } : stage
      ));

      // Simulate progress
      const progressInterval = setInterval(() => {
        setPipelineStages(stages => stages.map((stage, index) => {
          if (index === i && stage.progress < 100) {
            const newProgress = Math.min(stage.progress + Math.random() * 15, 100);
            return { ...stage, progress: newProgress };
          }
          return stage;
        }));
      }, 200);

      // Wait for stage completion
      await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));
      
      clearInterval(progressInterval);
      
      // Mark stage as completed
      setPipelineStages(stages => stages.map((stage, index) => 
        index === i ? { 
          ...stage, 
          status: 'completed', 
          progress: 100,
          duration: `${(2 + Math.random()).toFixed(1)}s`
        } : stage
      ));
    }
    
    setIsRunning(false);
  };

  const getStageIcon = (stage: PipelineStage, index: number) => {
    const icons = [Database, Filter, Zap, Brain, BarChart3];
    const IconComponent = icons[index];
    
    if (stage.status === 'running') {
      return <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />;
    } else if (stage.status === 'completed') {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    } else if (stage.status === 'error') {
      return <AlertTriangle className="h-5 w-5 text-red-500" />;
    } else {
      return <IconComponent className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'processing': return 'bg-blue-500 animate-pulse';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center glow">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Automated Data Pipeline</h2>
            <p className="text-muted-foreground">End-to-end data processing and analysis</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={runAutomatedPipeline}
            disabled={isRunning}
            className="gradient-primary glow"
          >
            {isRunning ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Running Pipeline...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Start Automation
              </>
            )}
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Data Sources Overview */}
      <Card className="animate-scale-in">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-blue-500" />
            Connected Data Sources
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {dataSources.map((source, index) => (
              <div 
                key={source.id} 
                className="p-4 border rounded-lg hover:shadow-md transition-shadow animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${getStatusColor(source.status)}`} />
                    <span className="font-medium">{source.name}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {source.type.toUpperCase()}
                  </Badge>
                </div>
                <div className="text-2xl font-bold text-primary mb-1">
                  {source.records.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">
                  Last sync: {source.lastSync}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Stages */}
      <Card className="animate-scale-in" style={{ animationDelay: '200ms' }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Pipeline Execution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pipelineStages.map((stage, index) => (
              <div 
                key={stage.id} 
                className={`p-4 border rounded-lg transition-all duration-300 ${
                  stage.status === 'running' ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20' :
                  stage.status === 'completed' ? 'border-green-500 bg-green-50 dark:bg-green-950/20' :
                  stage.status === 'error' ? 'border-red-500 bg-red-50 dark:bg-red-950/20' :
                  'border-border'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getStageIcon(stage, index)}
                    <div>
                      <div className="font-medium">{stage.name}</div>
                      <div className="text-sm text-muted-foreground">{stage.description}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {stage.duration && (
                      <Badge variant="secondary" className="text-xs">
                        {stage.duration}
                      </Badge>
                    )}
                    <Badge 
                      variant={stage.status === 'completed' ? 'default' : 'secondary'}
                      className="capitalize"
                    >
                      {stage.status}
                    </Badge>
                  </div>
                </div>
                
                {(stage.status === 'running' || stage.status === 'completed') && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{Math.round(stage.progress)}%</span>
                    </div>
                    <Progress 
                      value={stage.progress} 
                      className={`h-2 ${stage.status === 'running' ? 'animate-pulse' : ''}`}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Real-time Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="animate-fade-in" style={{ animationDelay: '300ms' }}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">2.4M</div>
                <div className="text-sm text-muted-foreground">Records Processed</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-fade-in" style={{ animationDelay: '400ms' }}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-950 flex items-center justify-center">
                <Clock className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">47s</div>
                <div className="text-sm text-muted-foreground">Average Processing Time</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-fade-in" style={{ animationDelay: '500ms' }}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-950 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">12</div>
                <div className="text-sm text-muted-foreground">Dashboards Generated</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};