import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { ExcelAnalyzer, DataAnalysis, ChartSuggestion } from "@/utils/excelAnalyzer";
import { createWidgetFromChartSuggestion } from "@/utils/widgetFactory";
import { NaturalLanguageQuery } from "@/components/NaturalLanguageQuery";
import { DashboardGenerator } from "@/components/DashboardGenerator";
import { DataPreview } from "@/components/DataPreview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet, Loader2, Sparkles, CheckCircle, AlertCircle, Download, BarChart3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useDashboardStore } from "@/store/dashboardStore";

export default function ExcelUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DataAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { createDashboard, setCurrentDashboard, addWidget } = useDashboardStore();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false
  });

  const handleFileSelect = (selectedFile: File) => {
    setError(null);
    
    if (!selectedFile.name.match(/\.(xlsx|xls|csv)$/i)) {
      const errorMsg = "Invalid file type. Please upload an Excel file (.xlsx, .xls) or CSV file";
      setError(errorMsg);
      toast({
        title: "Invalid file type",
        description: errorMsg,
        variant: "destructive"
      });
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
      const errorMsg = "File too large. Please upload a file smaller than 10MB";
      setError(errorMsg);
      toast({
        title: "File too large",
        description: errorMsg,
        variant: "destructive"
      });
      return;
    }

    setFile(selectedFile);
    setAnalysis(null);
    toast({
      title: "File selected",
      description: `Ready to analyze ${selectedFile.name}`,
    });
  };

  const generateSampleData = () => {
    // Create a comprehensive CSV sample for testing
    const csvContent = `Date,Revenue,Customers,Conversion Rate,Marketing Spend,Product Category,Region,Sales Rep,Units Sold,Customer Satisfaction
2024-01-01,45000,1200,3.2,8000,Electronics,North,John Smith,450,4.5
2024-02-01,52000,1350,3.8,9500,Electronics,North,John Smith,520,4.6
2024-03-01,48000,1180,3.5,7500,Clothing,South,Jane Doe,480,4.3
2024-04-01,58000,1420,4.1,10000,Electronics,East,Mike Johnson,580,4.7
2024-05-01,61000,1500,4.3,11000,Home & Garden,West,Sarah Wilson,610,4.4
2024-06-01,67000,1650,4.7,12000,Electronics,North,John Smith,670,4.8
2024-07-01,72000,1800,5.1,13500,Clothing,South,Jane Doe,720,4.6
2024-08-01,69000,1720,4.8,12800,Home & Garden,West,Sarah Wilson,690,4.5
2024-09-01,75000,1900,5.3,14000,Electronics,East,Mike Johnson,750,4.9
2024-10-01,78000,1950,5.5,14500,Clothing,South,Jane Doe,780,4.7
2024-11-01,82000,2100,5.8,15000,Electronics,North,John Smith,820,4.8
2024-12-01,89000,2300,6.2,16000,Home & Garden,West,Sarah Wilson,890,4.9`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const file = new File([blob], 'comprehensive-sales-data.csv', { type: 'text/csv' });
    handleFileSelect(file);
    
    toast({
      title: "Sample data loaded",
      description: "Comprehensive sales dataset loaded with multiple dimensions for analysis",
    });
  };

  const analyzeFile = async () => {
    if (!file) return;

    setAnalyzing(true);
    setError(null);
    
    try {
      const analysisResult = await ExcelAnalyzer.analyzeFile(file);
      setAnalysis(analysisResult);
      
      toast({
        title: "Analysis complete!",
        description: `Found ${analysisResult.columns.length} columns and ${analysisResult.suggestedCharts.length} chart suggestions`,
      });
    } catch (error) {
      console.error('Error analyzing file:', error);
      const errorMessage = error instanceof Error ? error.message : "Failed to analyze file";
      setError(errorMessage);
      toast({
        title: "Analysis failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const generateDashboard = async (selectedCharts: ChartSuggestion[]) => {
    if (!file || !analysis) return;

    setUploading(true);
    try {
      // Create dashboard with selected charts
      const dashboardName = `${file.name.split('.')[0]} Analytics Dashboard`;
      const newDashboardId = createDashboard(dashboardName);
      
      // Add user-friendly overview widgets first
      addWidget({
        type: 'overview' as any,
        title: 'Dataset Overview',
        position: { x: 20, y: 20 },
        size: { width: 400, height: 350 },
        data: analysis.dataPreview,
        config: { columns: analysis.columns }
      });

      addWidget({
        type: 'insights' as any,
        title: 'Key Insights',
        position: { x: 440, y: 20 },
        size: { width: 450, height: 350 },
        data: analysis.dataPreview,
        config: {
          insights: [
            {
              type: 'positive',
              title: 'Data Quality',
              description: `Your dataset contains ${analysis.rowCount.toLocaleString()} records with ${analysis.columns.length} variables, providing excellent coverage for analysis.`,
              confidence: 95
            }
          ]
        }
      });
      
      // Add KPI widgets for top numeric columns
      const numericColumns = analysis.columns.filter(c => c.type === 'number').slice(0, 3);
      numericColumns.forEach((column, index) => {
        const value = column.sum ? column.sum : column.avg || 0;
        const formattedValue = column.name.toLowerCase().includes('revenue') || column.name.toLowerCase().includes('sales') 
          ? `$${Math.round(value).toLocaleString()}` 
          : Math.round(value).toLocaleString();
          
        addWidget({
          type: 'simple-stats' as any,
          title: column.name,
          position: { x: 20 + (index * 300), y: 390 },
          size: { width: 280, height: 200 },
          data: analysis.dataPreview,
          config: {
            column: column.name,
            type: 'number',
            format: column.name.toLowerCase().includes('revenue') || column.name.toLowerCase().includes('sales') ? 'currency' : 'number'
          }
        });
      });
      
      // Use widget factory to create properly mapped widgets
      selectedCharts.forEach((chart, index) => {
        const row = Math.floor(index / 2);
        const col = index % 2;
        
        const position = { x: 20 + (col * 420), y: 610 + (row * 350) }; // Start after the stats widgets
        const widgetId = `widget_${Date.now()}_${index}`;
        
        // Create widget using the factory with proper chart type mapping
        const widget = createWidgetFromChartSuggestion(
          chart,
          analysis.dataPreview,
          analysis.columns,
          position,
          widgetId
        );
        
        // Add the properly configured widget (without columns property)
        addWidget({
          type: widget.type as any,
          title: widget.title,
          position: widget.position,
          size: widget.size,
          data: widget.data,
          config: widget.config
        });
      });
      
      toast({
        title: "Dashboard created!",
        description: `Generated dashboard with ${selectedCharts.length} charts from ${file.name}`,
      });

      // Navigate to the dashboard
      navigate(`/dashboard/${newDashboardId}`);
    } catch (error) {
      console.error('Error generating dashboard:', error);
      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "Failed to generate dashboard",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {analysis ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={resetUpload}>
                ← Upload New File
              </Button>
            </div>
            <div className="space-y-6">
              {/* Dynamic Dashboard Auto-Generator */}
              <DashboardGenerator
                columns={analysis.columns}
                sampleData={analysis.dataPreview}
                fileName={file.name}
                onDashboardGenerated={(dashboards) => {
                  dashboards.forEach((dashboard, index) => {
                    const dashboardId = createDashboard(dashboard.title);
                    
                    // Add all widgets from the generated dashboard
                    dashboard.widgets?.forEach((widget: any, widgetIndex: number) => {
                      addWidget({
                        type: widget.type || 'chart',
                        title: widget.title,
                        position: widget.position || { x: 20 + (widgetIndex % 3) * 320, y: 20 + Math.floor(widgetIndex / 3) * 220 },
                        size: widget.size || { width: 300, height: 200 },
                        data: widget.data || [],
                        config: {
                          chartType: widget.chartType,
                          xColumn: widget.xColumn,
                          yColumn: widget.yColumn,
                          aggregation: widget.aggregation
                        }
                      });
                    });
                    
                    // Navigate to the first dashboard created
                    if (index === 0) {
                      navigate(`/dashboard/${dashboardId}`);
                    }
                  });
                }}
              />

              {/* Natural Language Query Interface */}
              <NaturalLanguageQuery
                dataSchema={analysis.columns}
                sampleData={analysis.dataPreview}
                onAddToDashboard={(config) => {
                  const newDashboardId = createDashboard(`${file.name.split('.')[0]} NLQ Dashboard`);
                  addWidget({
                    ...config,
                    position: { x: 20, y: 20 },
                    size: { width: 600, height: 400 }
                  });
                  navigate(`/dashboard/${newDashboardId}`);
                }}
              />

              {/* Traditional Chart Selection */}
              <DataPreview 
                analysis={analysis} 
                onGenerateDashboard={generateDashboard}
                fileName={file?.name || ''}
              />
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="text-center space-y-2">
              <h1 className="text-4xl font-bold tracking-tight flex items-center justify-center gap-2">
                <Sparkles className="h-8 w-8 text-primary" />
                Excel to Dashboard AI
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Transform your Excel files into beautiful, interactive dashboards with AI-powered analysis. 
                Upload your data and get instant insights with professional visualizations.
              </p>
            </div>

            {/* Upload Card */}
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5" />
                  Upload & Analyze Excel File
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Supports Excel (.xlsx, .xls) and CSV files up to 10MB
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Drop Zone */}
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
                    isDragActive 
                      ? 'border-primary bg-primary/5 scale-105' 
                      : error
                      ? 'border-destructive bg-destructive/5'
                      : file
                      ? 'border-green-500 bg-green-50 dark:bg-green-950'
                      : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/20'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                      {error ? (
                        <AlertCircle className="h-8 w-8 text-destructive" />
                      ) : file ? (
                        <CheckCircle className="h-8 w-8 text-green-600" />
                      ) : (
                        <Upload className="h-8 w-8 text-primary" />
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-medium">
                        {error ? 'Upload Error' :
                         file ? file.name : 
                         isDragActive ? 'Drop the file here...' : 
                         'Drop your Excel file here'}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {error ? error :
                         file ? `${(file.size / 1024 / 1024).toFixed(2)} MB - Ready to analyze!` :
                         'or click to browse files (Excel .xlsx/.xls or CSV, max 10MB)'
                        }
                      </p>
                    </div>
                    {!file && !error && (
                      <Button variant="outline" disabled={analyzing}>
                        <Upload className="h-4 w-4 mr-2" />
                        Choose File
                      </Button>
                    )}
                  </div>
                </div>

                {/* File Info */}
                {file && !error && (
                  <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium text-green-800 dark:text-green-200">{file.name}</p>
                        <p className="text-sm text-green-600 dark:text-green-400">
                          {(file.size / 1024 / 1024).toFixed(2)} MB • Ready for analysis
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetUpload}
                      disabled={analyzing}
                    >
                      Remove
                    </Button>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-4">
                  {!file && (
                    <div className="flex gap-3">
                      <Button
                        onClick={generateSampleData}
                        variant="outline"
                        className="flex-1"
                        disabled={analyzing}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Try Sample Dataset
                      </Button>
                    </div>
                  )}
                  
                  <Button
                    onClick={analyzeFile}
                    disabled={!file || analyzing || !!error}
                    className="w-full gradient-primary"
                    size="lg"
                  >
                    {analyzing ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Analyzing File...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 mr-2" />
                        Analyze File & Generate Charts
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="dashboard-card">
                <CardContent className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">AI-Powered Analysis</h3>
                  <p className="text-sm text-muted-foreground">
                    Advanced algorithms automatically detect data patterns and suggest the most relevant visualizations for your dataset.
                  </p>
                </CardContent>
              </Card>

              <Card className="dashboard-card">
                <CardContent className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                    <FileSpreadsheet className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">Multiple Formats</h3>
                  <p className="text-sm text-muted-foreground">
                    Support for Excel (.xlsx, .xls) and CSV files with intelligent data type detection and cleaning.
                  </p>
                </CardContent>
              </Card>

              <Card className="dashboard-card">
                <CardContent className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">Professional Charts</h3>
                  <p className="text-sm text-muted-foreground">
                    Generate bar charts, line graphs, pie charts, scatter plots, and more with interactive features.
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}