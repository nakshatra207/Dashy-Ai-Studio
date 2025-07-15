import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Target, Plus, Calendar, TrendingUp, CheckCircle, 
  AlertTriangle, Clock, Users, DollarSign, BarChart3 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
  status: 'on-track' | 'at-risk' | 'achieved' | 'overdue';
  category: string;
  icon: any;
}

export function GoalTracking() {
  const [goals, setGoals] = useState<Goal[]>([
    {
      id: '1',
      title: 'Monthly Active Users',
      target: 2000,
      current: 1847,
      unit: 'users',
      deadline: '2024-12-31',
      status: 'on-track',
      category: 'Growth',
      icon: Users
    },
    {
      id: '2',
      title: 'Revenue Target',
      target: 50000,
      current: 42300,
      unit: '$',
      deadline: '2024-12-31',
      status: 'on-track',
      category: 'Revenue',
      icon: DollarSign
    },
    {
      id: '3',
      title: 'Dashboard Views',
      target: 100000,
      current: 95420,
      unit: 'views',
      deadline: '2024-12-15',
      status: 'achieved',
      category: 'Engagement',
      icon: BarChart3
    },
    {
      id: '4',
      title: 'Customer Satisfaction',
      target: 95,
      current: 87,
      unit: '%',
      deadline: '2024-12-31',
      status: 'at-risk',
      category: 'Quality',
      icon: Target
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'achieved': return 'text-green-600 bg-green-50 border-green-200';
      case 'on-track': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'at-risk': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'overdue': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'achieved': return CheckCircle;
      case 'on-track': return TrendingUp;
      case 'at-risk': return AlertTriangle;
      case 'overdue': return Clock;
      default: return Target;
    }
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getDaysRemaining = (deadline: string) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const goalsByCategory = goals.reduce((acc, goal) => {
    if (!acc[goal.category]) acc[goal.category] = [];
    acc[goal.category].push(goal);
    return acc;
  }, {} as Record<string, Goal[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Goal Tracking</h2>
          <p className="text-muted-foreground">
            Set and track goals for your key performance indicators
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Goal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Goal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Goal Title</Label>
                <Input id="title" placeholder="Enter goal title" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="target">Target Value</Label>
                  <Input id="target" type="number" placeholder="1000" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="users">Users</SelectItem>
                      <SelectItem value="dollars">Dollars</SelectItem>
                      <SelectItem value="percent">Percent</SelectItem>
                      <SelectItem value="views">Views</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline</Label>
                <Input id="deadline" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="growth">Growth</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="engagement">Engagement</SelectItem>
                    <SelectItem value="quality">Quality</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full">Create Goal</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="dashboard-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Goals</p>
                <p className="text-2xl font-bold">{goals.length}</p>
              </div>
              <Target className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Achieved</p>
                <p className="text-2xl font-bold text-green-600">
                  {goals.filter(g => g.status === 'achieved').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">On Track</p>
                <p className="text-2xl font-bold text-blue-600">
                  {goals.filter(g => g.status === 'on-track').length}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">At Risk</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {goals.filter(g => g.status === 'at-risk').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="categories">By Category</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {goals.map((goal) => {
              const IconComponent = goal.icon;
              const StatusIcon = getStatusIcon(goal.status);
              const progress = calculateProgress(goal.current, goal.target);
              const daysRemaining = getDaysRemaining(goal.deadline);
              
              return (
                <Card key={goal.id} className="dashboard-card">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <IconComponent className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{goal.title}</CardTitle>
                          <p className="text-sm text-muted-foreground">{goal.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusIcon className="h-4 w-4" />
                        <Badge variant="outline" className={getStatusColor(goal.status)}>
                          {goal.status.replace('-', ' ')}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Progress</span>
                        <span className="text-sm text-muted-foreground">
                          {goal.current.toLocaleString()} / {goal.target.toLocaleString()} {goal.unit}
                        </span>
                      </div>
                      <Progress value={progress} className="h-3" />
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-lg font-bold">
                          {progress.toFixed(1)}%
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {daysRemaining > 0 ? `${daysRemaining} days left` : 'Overdue'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Deadline: {new Date(goal.deadline).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          {Object.entries(goalsByCategory).map(([category, categoryGoals]) => (
            <Card key={category} className="dashboard-card">
              <CardHeader>
                <CardTitle>{category} Goals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categoryGoals.map((goal) => {
                    const progress = calculateProgress(goal.current, goal.target);
                    return (
                      <div key={goal.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{goal.title}</span>
                            <Badge variant="outline" className={getStatusColor(goal.status)}>
                              {goal.status.replace('-', ' ')}
                            </Badge>
                          </div>
                          <Progress value={progress} className="h-2" />
                          <div className="flex justify-between mt-1 text-sm text-muted-foreground">
                            <span>{goal.current.toLocaleString()} / {goal.target.toLocaleString()} {goal.unit}</span>
                            <span>{progress.toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle>Goal Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {goals
                  .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
                  .map((goal, index) => {
                    const daysRemaining = getDaysRemaining(goal.deadline);
                    const isOverdue = daysRemaining < 0;
                    
                    return (
                      <div key={goal.id} className="flex items-center gap-4 p-4 bg-muted/20 rounded-lg">
                        <div className="flex-shrink-0 w-2 h-12 bg-primary rounded"></div>
                        <div className="flex-1">
                          <h4 className="font-medium">{goal.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            Target: {goal.target.toLocaleString()} {goal.unit}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress value={calculateProgress(goal.current, goal.target)} className="h-2 flex-1" />
                            <span className="text-sm font-medium">
                              {calculateProgress(goal.current, goal.target).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {new Date(goal.deadline).toLocaleDateString()}
                          </div>
                          <div className={cn(
                            "text-xs",
                            isOverdue ? "text-red-600" : daysRemaining <= 7 ? "text-yellow-600" : "text-muted-foreground"
                          )}>
                            {isOverdue ? `${Math.abs(daysRemaining)} days overdue` : `${daysRemaining} days left`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}