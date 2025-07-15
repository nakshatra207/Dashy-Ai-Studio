import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Activity, Users, Server, Wifi, Bell, 
  Play, Pause, RefreshCw, AlertTriangle, 
  CheckCircle, Clock, TrendingUp, Eye 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface MetricData {
  label: string;
  value: string;
  change: number;
  status: 'healthy' | 'warning' | 'critical';
  icon: any;
}

interface AlertItem {
  id: string;
  type: 'warning' | 'error' | 'info';
  message: string;
  timestamp: string;
  source: string;
}

export function RealTimeMonitoring() {
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Simulate real-time updates
  useEffect(() => {
    if (!isMonitoring) return;
    
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 5000);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const [realTimeMetrics, setRealTimeMetrics] = useState<MetricData[]>([
    {
      label: 'Active Users',
      value: '1,247',
      change: 5.2,
      status: 'healthy',
      icon: Users
    },
    {
      label: 'Server Load',
      value: '67%',
      change: -2.1,
      status: 'warning',
      icon: Server
    },
    {
      label: 'Response Time',
      value: '245ms',
      change: 8.7,
      status: 'healthy',
      icon: Clock
    },
    {
      label: 'Uptime',
      value: '99.98%',
      change: 0.0,
      status: 'healthy',
      icon: Activity
    }
  ]);

  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: '1',
      type: 'warning',
      message: 'Server load above 70% threshold',
      timestamp: '2 minutes ago',
      source: 'System Monitor'
    },
    {
      id: '2',
      type: 'info',
      message: 'Scheduled maintenance completed',
      timestamp: '15 minutes ago',
      source: 'Maintenance'
    },
    {
      id: '3',
      type: 'error',
      message: 'Database connection timeout',
      timestamp: '1 hour ago',
      source: 'Database'
    }
  ]);

  const activeConnections = [
    { region: 'US East', users: 456, latency: '23ms', status: 'healthy' },
    { region: 'US West', users: 321, latency: '31ms', status: 'healthy' },
    { region: 'Europe', users: 289, latency: '45ms', status: 'warning' },
    { region: 'Asia', users: 181, latency: '78ms', status: 'healthy' },
  ];

  const systemEvents = [
    { time: '14:32:15', event: 'New user session started', user: 'user_12345' },
    { time: '14:32:12', event: 'Dashboard view', dashboard: 'Sales Analytics' },
    { time: '14:32:08', event: 'Data refresh completed', source: 'CRM' },
    { time: '14:32:05', event: 'Export generated', format: 'PDF' },
    { time: '14:32:01', event: 'User logout', user: 'user_67890' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return AlertTriangle;
      case 'warning': return AlertTriangle;
      case 'info': return CheckCircle;
      default: return AlertTriangle;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      case 'info': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Real-time Monitoring</h2>
          <p className="text-muted-foreground">
            Monitor your dashboards and data sources in real-time
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="monitoring-toggle" className="text-sm">
              Monitoring
            </Label>
            <Switch
              id="monitoring-toggle"
              checked={isMonitoring}
              onCheckedChange={setIsMonitoring}
            />
          </div>
          <Badge variant={isMonitoring ? "default" : "secondary"}>
            {isMonitoring ? (
              <>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                Live
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 mr-1" />
                Paused
              </>
            )}
          </Badge>
          <Button size="sm" variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Last Update Indicator */}
      {isMonitoring && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Last updated: {lastUpdate.toLocaleTimeString()}</span>
        </div>
      )}

      {/* Real-time Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {realTimeMetrics.map((metric, index) => {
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
                <div className="flex items-center justify-between">
                  <div className={cn(
                    "text-sm",
                    metric.change > 0 ? 'text-dashboard-success' : metric.change < 0 ? 'text-destructive' : 'text-muted-foreground'
                  )}>
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </div>
                  <Badge variant="outline" className={getStatusColor(metric.status)}>
                    {metric.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="connections">Connections</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium">Overall Status</span>
                    </div>
                    <span className="text-green-600 font-medium">Healthy</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-muted/30 rounded">
                      <div className="text-xl font-bold">99.98%</div>
                      <div className="text-sm text-muted-foreground">Uptime</div>
                    </div>
                    <div className="text-center p-3 bg-muted/30 rounded">
                      <div className="text-xl font-bold">245ms</div>
                      <div className="text-sm text-muted-foreground">Avg Response</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Live Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-32 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center border border-blue-100">
                  <div className="text-center">
                    <Activity className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                    <p className="text-blue-600 font-medium">Real-time Chart</p>
                    <p className="text-muted-foreground text-sm">Live metrics visualization</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Active Alerts
              </CardTitle>
              <Button size="sm" variant="outline">
                Configure Alerts
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.map((alert) => {
                  const AlertIcon = getAlertIcon(alert.type);
                  return (
                    <div key={alert.id} className="flex items-start gap-3 p-3 bg-muted/20 rounded-lg border">
                      <AlertIcon className={cn("h-5 w-5 mt-0.5", getAlertColor(alert.type))} />
                      <div className="flex-1">
                        <p className="font-medium">{alert.message}</p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>{alert.source}</span>
                          <span>{alert.timestamp}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost">
                        Dismiss
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="connections" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wifi className="h-5 w-5" />
                Active Connections by Region
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeConnections.map((connection, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-3 h-3 rounded-full",
                        connection.status === 'healthy' ? 'bg-green-500' : 'bg-yellow-500'
                      )}></div>
                      <div>
                        <p className="font-medium">{connection.region}</p>
                        <p className="text-sm text-muted-foreground">{connection.users} active users</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{connection.latency}</p>
                      <Badge variant="outline" className={getStatusColor(connection.status)}>
                        {connection.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Live System Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm font-mono">
                {systemEvents.map((event, index) => (
                  <div key={index} className="flex items-center gap-3 p-2 hover:bg-muted/20 rounded">
                    <span className="text-muted-foreground w-20">{event.time}</span>
                    <span className="flex-1">{event.event}</span>
                    {event.user && (
                      <Badge variant="secondary" className="text-xs">{event.user}</Badge>
                    )}
                    {event.dashboard && (
                      <Badge variant="outline" className="text-xs">{event.dashboard}</Badge>
                    )}
                    {event.source && (
                      <Badge variant="outline" className="text-xs">{event.source}</Badge>
                    )}
                    {event.format && (
                      <Badge variant="outline" className="text-xs">{event.format}</Badge>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <Button size="sm" variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Load More Events
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}