import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Bell, Plus, Trash2, Mail, Smartphone, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';

interface Alert {
  id: string;
  name: string;
  condition_config: {
    metric: string;
    operator: 'greater' | 'less' | 'equals';
    value: number;
    frequency: 'immediate' | 'hourly' | 'daily';
  };
  notification_config: {
    email: boolean;
    push: boolean;
    slack?: string;
  };
  is_active: boolean;
  last_triggered_at?: string;
}

interface AlertsSystemProps {
  dashboardId: string;
  availableMetrics?: Array<{ key: string; label: string }>;
}

export const AlertsSystem: React.FC<AlertsSystemProps> = ({
  dashboardId,
  availableMetrics = []
}) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const [newAlert, setNewAlert] = useState({
    name: '',
    metric: '',
    operator: 'greater' as const,
    value: 0,
    frequency: 'immediate' as const,
    email: true,
    push: false,
    slack: '',
  });

  useEffect(() => {
    if (user) {
      fetchAlerts();
    }
  }, [user, dashboardId]);

  const fetchAlerts = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .eq('dashboard_id', dashboardId)
        .eq('user_id', user.id);

      if (error) throw error;
      setAlerts((data || []).map(alert => ({
        ...alert,
        condition_config: alert.condition_config as Alert['condition_config'],
        notification_config: alert.notification_config as Alert['notification_config'],
      })));
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const createAlert = async () => {
    if (!user || !newAlert.name || !newAlert.metric) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('alerts')
        .insert({
          user_id: user.id,
          dashboard_id: dashboardId,
          name: newAlert.name,
          condition_config: {
            metric: newAlert.metric,
            operator: newAlert.operator,
            value: newAlert.value,
            frequency: newAlert.frequency,
          },
          notification_config: {
            email: newAlert.email,
            push: newAlert.push,
            slack: newAlert.slack || undefined,
          },
          is_active: true,
        });

      if (error) throw error;

      await fetchAlerts();
      setIsCreateOpen(false);
      setNewAlert({
        name: '',
        metric: '',
        operator: 'greater',
        value: 0,
        frequency: 'immediate',
        email: true,
        push: false,
        slack: '',
      });

      toast({
        title: "Alert Created",
        description: "Your alert has been created successfully",
      });
    } catch (error) {
      toast({
        title: "Failed to Create Alert",
        description: "An error occurred while creating the alert",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleAlert = async (alertId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('alerts')
        .update({ is_active: isActive })
        .eq('id', alertId);

      if (error) throw error;
      await fetchAlerts();

      toast({
        title: isActive ? "Alert Enabled" : "Alert Disabled",
        description: `Alert has been ${isActive ? 'enabled' : 'disabled'}`,
      });
    } catch (error) {
      toast({
        title: "Failed to Update Alert",
        description: "An error occurred while updating the alert",
        variant: "destructive",
      });
    }
  };

  const deleteAlert = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('alerts')
        .delete()
        .eq('id', alertId);

      if (error) throw error;
      await fetchAlerts();

      toast({
        title: "Alert Deleted",
        description: "Alert has been deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Failed to Delete Alert",
        description: "An error occurred while deleting the alert",
        variant: "destructive",
      });
    }
  };

  const getAlertIcon = (operator: string) => {
    switch (operator) {
      case 'greater':
        return <TrendingUp className="h-4 w-4" />;
      case 'less':
        return <TrendingDown className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getOperatorText = (operator: string) => {
    switch (operator) {
      case 'greater':
        return 'exceeds';
      case 'less':
        return 'falls below';
      case 'equals':
        return 'equals';
      default:
        return operator;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Alerts
        </h3>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              New Alert
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Alert</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="alert-name">Alert Name</Label>
                <Input
                  id="alert-name"
                  value={newAlert.name}
                  onChange={(e) => setNewAlert({ ...newAlert, name: e.target.value })}
                  placeholder="e.g., High CPU Usage"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Metric</Label>
                  <Select value={newAlert.metric} onValueChange={(value) => setNewAlert({ ...newAlert, metric: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select metric" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableMetrics.map((metric) => (
                        <SelectItem key={metric.key} value={metric.key}>
                          {metric.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Condition</Label>
                  <Select value={newAlert.operator} onValueChange={(value) => setNewAlert({ ...newAlert, operator: value as any })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="greater">Greater than</SelectItem>
                      <SelectItem value="less">Less than</SelectItem>
                      <SelectItem value="equals">Equals</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Threshold Value</Label>
                  <Input
                    type="number"
                    value={newAlert.value}
                    onChange={(e) => setNewAlert({ ...newAlert, value: Number(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Check Frequency</Label>
                  <Select value={newAlert.frequency} onValueChange={(value) => setNewAlert({ ...newAlert, frequency: value as any })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Notification Methods</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4" />
                      <span className="text-sm">Email Notifications</span>
                    </div>
                    <Switch
                      checked={newAlert.email}
                      onCheckedChange={(checked) => setNewAlert({ ...newAlert, email: checked })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Smartphone className="h-4 w-4" />
                      <span className="text-sm">Push Notifications</span>
                    </div>
                    <Switch
                      checked={newAlert.push}
                      onCheckedChange={(checked) => setNewAlert({ ...newAlert, push: checked })}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={createAlert} disabled={loading}>
                  {loading ? "Creating..." : "Create Alert"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-8">
              <div className="text-center space-y-2">
                <Bell className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">No alerts configured</p>
                <p className="text-sm text-muted-foreground">Create an alert to get notified about important changes</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          alerts.map((alert) => (
            <Card key={alert.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    {getAlertIcon(alert.condition_config.operator)}
                    {alert.name}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={alert.is_active}
                      onCheckedChange={(checked) => toggleAlert(alert.id, checked)}
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteAlert(alert.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Notify when {alert.condition_config.metric} {getOperatorText(alert.condition_config.operator)} {alert.condition_config.value}
                  </p>
                  
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant={alert.is_active ? "default" : "secondary"}>
                      {alert.is_active ? "Active" : "Inactive"}
                    </Badge>
                    <Badge variant="outline">
                      {alert.condition_config.frequency}
                    </Badge>
                    {alert.notification_config.email && (
                      <Badge variant="outline">
                        <Mail className="mr-1 h-3 w-3" />
                        Email
                      </Badge>
                    )}
                    {alert.notification_config.push && (
                      <Badge variant="outline">
                        <Smartphone className="mr-1 h-3 w-3" />
                        Push
                      </Badge>
                    )}
                  </div>
                  
                  {alert.last_triggered_at && (
                    <p className="text-xs text-muted-foreground">
                      Last triggered: {new Date(alert.last_triggered_at).toLocaleString()}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};