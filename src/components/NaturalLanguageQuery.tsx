import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, MessageSquare, Sparkles, TrendingUp, BarChart3, PieChart, LineChart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AdvancedChartWidget } from "./widgets/AdvancedChartWidget";

interface QueryResult {
  success: boolean;
  question: string;
  chartConfig: {
    chartType: string;
    xColumn: string;
    yColumn: string;
    title: string;
    insights: string[];
    filters: any;
    aggregation: string;
    description: string;
    data: any[];
  };
  error?: string;
}

interface NaturalLanguageQueryProps {
  dataSchema: any[];
  sampleData: any[];
  onAddToDashboard?: (config: any) => void;
}

const chartIcons: { [key: string]: any } = {
  bar: BarChart3,
  line: LineChart,
  pie: PieChart,
  donut: PieChart,
  scatter: TrendingUp,
  area: LineChart,
  histogram: BarChart3,
  boxplot: BarChart3
};

const suggestedQuestions = [
  "Show me sales trends over time",
  "Which region has the highest revenue?",
  "What's the correlation between price and sales?",
  "Show me the distribution of customer ratings",
  "Compare performance across different categories"
];

export function NaturalLanguageQuery({ 
  dataSchema, 
  sampleData, 
  onAddToDashboard 
}: NaturalLanguageQueryProps) {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const { toast } = useToast();

  const handleQuery = async (question: string = query) => {
    if (!question.trim()) {
      toast({
        title: "Please enter a question",
        description: "Ask something about your data, like 'Show me sales trends'",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      console.log('Sending query to edge function:', question);
      
      const { data, error } = await supabase.functions.invoke('natural-language-query', {
        body: {
          question: question.trim(),
          dataSchema,
          sampleData: sampleData.slice(0, 100) // Limit sample data for performance
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'Failed to process query');
      }

      console.log('Received response:', data);

      // Handle both success and fallback responses
      if (data.success || data.fallback) {
        setResult(data);
        
        if (data.fallback) {
          toast({
            title: "Using sample data",
            description: "OpenAI API key not configured. Showing sample visualization.",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Query processed!",
            description: `Generated ${data.chartConfig.chartType} chart: ${data.chartConfig.title}`,
          });
        }
      } else {
        throw new Error(data.error || 'Query processing failed');
      }

    } catch (error) {
      console.error('Query error:', error);
      toast({
        title: "Query failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToDashboard = () => {
    if (result && onAddToDashboard) {
      onAddToDashboard({
        type: 'chart',
        title: result.chartConfig.title,
        data: result.chartConfig.data,
        config: {
          chartType: result.chartConfig.chartType,
          xColumn: result.chartConfig.xColumn,
          yColumn: result.chartConfig.yColumn,
          question: result.question,
          insights: result.chartConfig.insights
        }
      });
      
      toast({
        title: "Added to dashboard!",
        description: `${result.chartConfig.title} has been added to your dashboard`,
      });
    }
  };

  const ChartIcon = result ? chartIcons[result.chartConfig.chartType] || BarChart3 : MessageSquare;

  return (
    <div className="space-y-6">
      {/* Query Input */}
      <Card className="border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Ask Your Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="e.g., Show me sales trends over time..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleQuery()}
              className="flex-1"
            />
            <Button 
              onClick={() => handleQuery()}
              disabled={isLoading}
              className="px-6"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MessageSquare className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Suggested Questions */}
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Try these questions:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuery(suggestion)}
                  disabled={isLoading}
                  className="text-xs"
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Query Result */}
      {result && (
        <div className="space-y-4">
          {/* Chart Visualization */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <ChartIcon className="h-5 w-5 text-primary" />
                  {result.chartConfig.title}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="capitalize">
                    {result.chartConfig.chartType} Chart
                  </Badge>
                  {onAddToDashboard && (
                    <Button
                      onClick={handleAddToDashboard}
                      size="sm"
                      className="text-xs"
                    >
                      Add to Dashboard
                    </Button>
                  )}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {result.chartConfig.description}
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <AdvancedChartWidget
                  title=""
                  data={result.chartConfig.data}
                  chartType={result.chartConfig.chartType as any}
                  xColumn={result.chartConfig.xColumn}
                  yColumn={result.chartConfig.yColumn}
                  className="h-full border-0"
                />
              </div>
            </CardContent>
          </Card>

          {/* AI Insights */}
          {result.chartConfig.insights && result.chartConfig.insights.length > 0 && (
            <Card className="border-green-200 dark:border-green-800">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                  <TrendingUp className="h-5 w-5" />
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.chartConfig.insights.map((insight, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                      <span className="text-sm">{insight}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Technical Details */}
          <Card className="border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-blue-700 dark:text-blue-300 text-sm">
                Query Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-muted-foreground">
              <div><strong>Question:</strong> {result.question}</div>
              <div><strong>X-Axis:</strong> {result.chartConfig.xColumn}</div>
              <div><strong>Y-Axis:</strong> {result.chartConfig.yColumn}</div>
              <div><strong>Aggregation:</strong> {result.chartConfig.aggregation}</div>
              <div><strong>Data Points:</strong> {result.chartConfig.data.length}</div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}