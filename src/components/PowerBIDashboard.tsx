import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Download, Share2, Eye, Settings, BarChart3, TrendingUp, 
  Users, DollarSign, Calendar, Target, Zap, Sparkles 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PowerBIDashboardProps {
  title: string;
  widgets: any[];
  insights: string[];
  className?: string;
  onDownload?: () => void;
}

export function PowerBIDashboard({ 
  title, 
  widgets = [], 
  insights = [],
  className,
  onDownload
}: PowerBIDashboardProps) {

  const handleDownload = () => {
    // Create a beautiful HTML export
    const dashboardHtml = generateDashboardHTML();
    const blob = new Blob([dashboardHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}_Dashboard.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    if (onDownload) onDownload();
  };

  const generateDashboardHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #333;
            padding: 20px;
        }
        .dashboard-container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .dashboard-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .dashboard-title {
            font-size: 2.5em;
            font-weight: bold;
            margin-bottom: 10px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .dashboard-subtitle {
            font-size: 1.2em;
            opacity: 0.9;
        }
        .widgets-grid {
            padding: 30px;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 25px;
        }
        .widget-card {
            background: white;
            border-radius: 15px;
            box-shadow: 0 8px 25px rgba(0,0,0,0.1);
            padding: 25px;
            border: 1px solid #e2e8f0;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .widget-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 35px rgba(0,0,0,0.15);
        }
        .widget-title {
            font-size: 1.3em;
            font-weight: 600;
            margin-bottom: 15px;
            color: #2d3748;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .widget-value {
            font-size: 2.5em;
            font-weight: bold;
            color: #667eea;
            margin-bottom: 10px;
        }
        .widget-description {
            color: #718096;
            font-size: 0.9em;
            line-height: 1.5;
        }
        .insights-section {
            background: #f7fafc;
            padding: 30px;
            border-top: 1px solid #e2e8f0;
        }
        .insights-title {
            font-size: 1.5em;
            font-weight: 600;
            margin-bottom: 20px;
            color: #2d3748;
            text-align: center;
        }
        .insights-list {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 15px;
        }
        .insight-item {
            background: white;
            padding: 20px;
            border-radius: 10px;
            border-left: 4px solid #667eea;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
        .footer {
            background: #2d3748;
            color: white;
            padding: 20px;
            text-align: center;
            font-size: 0.9em;
        }
        .icon {
            width: 24px;
            height: 24px;
            fill: currentColor;
        }
    </style>
</head>
<body>
    <div class="dashboard-container">
        <div class="dashboard-header">
            <h1 class="dashboard-title">${title}</h1>
            <p class="dashboard-subtitle">Professional Analytics Dashboard • Generated ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="widgets-grid">
            ${widgets.map(widget => `
                <div class="widget-card">
                    <div class="widget-title">
                        <svg class="icon" viewBox="0 0 24 24">
                            <path d="M3 3v18h18V3H3zm16 16H5V5h14v14z"/>
                        </svg>
                        ${widget.title}
                    </div>
                    ${widget.type === 'kpi' ? `
                        <div class="widget-value">${widget.data?.[0]?.value || 'N/A'}</div>
                        <div class="widget-description">${widget.description || ''}</div>
                    ` : `
                        <div class="widget-description">${widget.description || 'Chart visualization'}</div>
                        <div style="height: 200px; background: linear-gradient(45deg, #f0f0f0, #e0e0e0); border-radius: 8px; display: flex; align-items: center; justify-content: center; margin-top: 15px;">
                            <span style="color: #666;">📊 ${widget.chartType || 'Chart'} Visualization</span>
                        </div>
                    `}
                </div>
            `).join('')}
        </div>
        
        ${insights.length > 0 ? `
            <div class="insights-section">
                <h2 class="insights-title">🔍 Key Insights & Recommendations</h2>
                <div class="insights-list">
                    ${insights.map(insight => `
                        <div class="insight-item">
                            ${insight}
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : ''}
        
        <div class="footer">
            📊 Beautiful Dashboard Export • Created with Advanced Analytics Platform
        </div>
    </div>
</body>
</html>`;
  };

  const getWidgetIcon = (type: string) => {
    switch (type) {
      case 'kpi': return TrendingUp;
      case 'chart': return BarChart3;
      case 'user': return Users;
      case 'financial': return DollarSign;
      case 'time': return Calendar;
      default: return Target;
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Enhanced Power BI Style Header */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 text-white p-8 rounded-xl shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <Sparkles className="h-8 w-8" />
              {title}
            </h1>
            <p className="text-blue-100 text-lg animate-fade-in" style={{ animationDelay: '0.4s' }}>
              Professional Analytics Dashboard • {widgets.length} Interactive Widgets
            </p>
          </div>
          <div className="flex gap-3 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <Button 
              onClick={handleDownload}
              className="bg-white/20 hover:bg-white/30 text-white border-white/30 hover:scale-105 transition-transform duration-300"
              size="lg"
            >
              <Download className="h-5 w-5 mr-2" />
              Download
            </Button>
            <Button 
              variant="outline" 
              className="bg-white/10 hover:bg-white/20 text-white border-white/30 hover:scale-105 transition-transform duration-300"
              size="lg"
            >
              <Share2 className="h-5 w-5 mr-2" />
              Share
            </Button>
          </div>
        </div>
      </div>

      {/* Power BI Style Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-in" style={{ animationDelay: '0.8s' }}>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Total Widgets</p>
                <p className="text-3xl font-bold text-green-700">{widgets.length}</p>
              </div>
              <div className="bg-green-500 p-3 rounded-full">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Data Points</p>
                <p className="text-3xl font-bold text-blue-700">
                  {widgets.reduce((sum, w) => sum + (w.data?.length || 0), 0)}
                </p>
              </div>
              <div className="bg-blue-500 p-3 rounded-full">
                <Target className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Insights</p>
                <p className="text-3xl font-bold text-purple-700">{insights.length}</p>
              </div>
              <div className="bg-purple-500 p-3 rounded-full">
                <Zap className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-xl transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-600 text-sm font-medium">Status</p>
                <p className="text-lg font-bold text-orange-700">Live</p>
              </div>
              <div className="bg-orange-500 p-3 rounded-full">
                <Eye className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Widgets Grid - Power BI Style */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in" style={{ animationDelay: '1s' }}>
        {widgets.map((widget, index) => {
          const IconComponent = getWidgetIcon(widget.type);
          
          return (
            <Card 
              key={index} 
              className="hover:shadow-xl transition-all duration-300 hover:-translate-y-2 hover:scale-105 border-0 shadow-lg animate-fade-in"
              style={{ animationDelay: `${1.2 + index * 0.1}s` }}
            >
              <CardHeader className="pb-3 border-b border-gray-100">
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg flex-shrink-0 shadow-md">
                    <IconComponent className="h-5 w-5 text-white" />
                  </div>
                  <span className="truncate flex-1 min-w-0" title={widget.title}>{widget.title}</span>
                  <Badge variant="secondary" className="ml-auto flex-shrink-0 text-xs">
                    {widget.type.toUpperCase()}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {widget.type === 'kpi' ? (
                  <>
                    <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 bg-clip-text text-transparent leading-none truncate" title={widget.data?.[0]?.value?.toLocaleString() || 'N/A'}>
                      {widget.data?.[0]?.value?.toLocaleString() || 'N/A'}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <TrendingUp className="h-4 w-4 text-green-500 flex-shrink-0" />
                      <span className="text-green-600 font-medium">+12.5%</span>
                      <span className="text-muted-foreground text-sm">vs last period</span>
                    </div>
                  </>
                ) : (
                  <div className="h-32 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center border border-blue-100">
                    <div className="text-center p-4 animate-pulse">
                      <BarChart3 className="h-8 w-8 text-blue-500 mx-auto mb-2 animate-bounce" style={{ animationDuration: '2s' }} />
                      <span className="text-blue-600 font-medium text-center break-words bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        {widget.chartType || 'Chart'} Visualization
                      </span>
                    </div>
                  </div>
                )}
                
                <p className="text-sm text-muted-foreground leading-relaxed break-words hyphens-auto">
                  {widget.description || 'Interactive data visualization'}
                </p>
                
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <span className="text-xs text-muted-foreground truncate">
                    {widget.data?.length || 0} data points
                  </span>
                  <Button variant="ghost" size="sm" className="h-8 px-3 flex-shrink-0">
                    <Settings className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Insights Section - Power BI Style */}
      {insights.length > 0 && (
        <Card className="bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200 animate-fade-in" style={{ animationDelay: '1.5s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="bg-gradient-to-br from-yellow-500 to-orange-500 p-2 rounded-lg shadow-md">
                <Zap className="h-6 w-6 text-white" />
              </div>
              Key Insights & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((insight, index) => (
                <div 
                  key={index}
                  className="bg-white p-4 rounded-lg border-l-4 border-blue-500 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:border-l-6 hover:border-purple-500"
                  style={{ animationDelay: `${1.6 + index * 0.1}s` }}
                >
                  <p className="text-sm leading-relaxed">{insight}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}