import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle, 
  Info, Lightbulb, Target, BarChart3, Users, Calendar 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface InsightsSummaryWidgetProps {
  title: string;
  data: any[];
  className?: string;
  insights?: {
    type: 'positive' | 'negative' | 'neutral' | 'warning';
    title: string;
    description: string;
    value?: string;
    trend?: 'up' | 'down' | 'stable';
    confidence?: number;
  }[];
}

export function InsightsSummaryWidget({ 
  title, 
  data, 
  className,
  insights = []
}: InsightsSummaryWidgetProps) {
  
  // Generate automatic insights if none provided
  const autoInsights = insights.length > 0 ? insights : generateAutoInsights(data);

  function generateAutoInsights(data: any[]) {
    const insights = [];
    
    if (data.length === 0) {
      return [{
        type: 'neutral' as const,
        title: 'No Data Available',
        description: 'Upload data to see insights and patterns',
        confidence: 0
      }];
    }

    // Data volume insight
    insights.push({
      type: 'positive' as const,
      title: 'Data Volume',
      description: `Dataset contains ${data.length.toLocaleString()} records, providing substantial data for analysis`,
      value: data.length.toLocaleString(),
      trend: 'up' as const,
      confidence: 100
    });

    // Data completeness insight
    const numericColumns = Object.keys(data[0] || {}).filter(key => 
      typeof data[0][key] === 'number' || !isNaN(Number(data[0][key]))
    );
    
    if (numericColumns.length > 0) {
      insights.push({
        type: 'positive' as const,
        title: 'Quantitative Analysis Ready',
        description: `Found ${numericColumns.length} numeric columns suitable for statistical analysis and trend identification`,
        value: `${numericColumns.length} metrics`,
        confidence: 90
      });
    }

    // Data quality insight
    const completenessScore = calculateDataCompleteness(data);
    insights.push({
      type: completenessScore > 80 ? 'positive' : completenessScore > 60 ? 'warning' : 'negative',
      title: 'Data Quality Score',
      description: `${completenessScore}% of data fields are complete. ${
        completenessScore > 80 ? 'Excellent data quality for reliable analysis' :
        completenessScore > 60 ? 'Good quality with some missing values' :
        'Data has significant gaps that may affect analysis accuracy'
      }`,
      value: `${completenessScore}%`,
      confidence: completenessScore
    });

    // Variability insight
    if (numericColumns.length > 0) {
      const variabilityInsight = analyzeVariability(data, numericColumns[0]);
      insights.push(variabilityInsight);
    }

    return insights.slice(0, 4); // Limit to 4 insights for readability
  }

  function calculateDataCompleteness(data: any[]): number {
    if (data.length === 0) return 0;
    
    const totalFields = data.length * Object.keys(data[0]).length;
    const filledFields = data.reduce((count, row) => {
      return count + Object.values(row).filter(value => 
        value !== null && value !== undefined && value !== ''
      ).length;
    }, 0);
    
    return Math.round((filledFields / totalFields) * 100);
  }

  function analyzeVariability(data: any[], column: string) {
    const values = data.map(d => Number(d[column])).filter(v => !isNaN(v));
    if (values.length === 0) return null;

    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const cv = Math.sqrt(variance) / mean;

    return {
      type: cv > 0.5 ? 'warning' : 'positive' as const,
      title: 'Data Variability',
      description: cv > 0.5 
        ? 'High variability detected - data shows significant spread, revealing diverse patterns'
        : 'Moderate variability - data shows consistent patterns with some natural variation',
      value: `CV: ${(cv * 100).toFixed(1)}%`,
      confidence: 85
    };
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'positive': return CheckCircle;
      case 'negative': return AlertTriangle;
      case 'warning': return AlertTriangle;
      default: return Info;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'positive': return 'text-green-600 bg-green-50 border-green-200';
      case 'negative': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'up': return TrendingUp;
      case 'down': return TrendingDown;
      default: return BarChart3;
    }
  };

  return (
    <Card className={cn("dashboard-card animate-fade-in-scale", className)}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-primary" />
          Key Insights & Analysis Summary
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Automatically generated insights to help you understand your data patterns
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {autoInsights.map((insight, index) => {
          const Icon = getInsightIcon(insight.type);
          const TrendIcon = getTrendIcon(insight.trend);
          
          return (
            <div
              key={index}
              className={cn(
                "p-4 rounded-lg border transition-all duration-200 hover:shadow-md",
                getInsightColor(insight.type)
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-medium text-sm truncate flex-1 min-w-0">{insight.title}</h4>
                      {insight.trend && (
                        <TrendIcon className="h-4 w-4 flex-shrink-0" />
                      )}
                      {insight.value && (
                        <Badge variant="secondary" className="text-xs flex-shrink-0">
                          {insight.value}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed break-words">
                      {insight.description}
                    </p>
                    {insight.confidence && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Confidence Level</span>
                          <span>{insight.confidence}%</span>
                        </div>
                        <Progress value={insight.confidence} className="h-1.5" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Quick Action Suggestions */}
        <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-primary" />
            <h4 className="font-medium text-sm">Recommended Next Steps</h4>
          </div>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li className="flex items-center gap-2">
              <div className="w-1 h-1 bg-primary rounded-full"></div>
              Explore correlation patterns between key variables
            </li>
            <li className="flex items-center gap-2">
              <div className="w-1 h-1 bg-primary rounded-full"></div>
              Identify trends and seasonal patterns in time-based data
            </li>
            <li className="flex items-center gap-2">
              <div className="w-1 h-1 bg-primary rounded-full"></div>
              Create targeted visualizations for stakeholder presentations
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}