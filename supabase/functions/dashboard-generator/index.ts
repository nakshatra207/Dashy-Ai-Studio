import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// Helper function to generate smart widgets when AI doesn't provide them
function generateSmartWidgets(businessDomain: string, columns: any[], dataPatterns: any): any[] {
  const widgets: any[] = [];
  const numericColumns = columns.filter((c: any) => c.type === 'number');
  const categoryColumns = columns.filter((c: any) => c.type === 'string' && c.uniqueValues < 20);
  const dateColumns = columns.filter((c: any) => c.type === 'date' || 
    c.name.toLowerCase().includes('date') || 
    c.name.toLowerCase().includes('time'));

  // Generate KPI widgets
  if (numericColumns.length > 0) {
    const primaryMetric = numericColumns.find((c: any) => 
      c.name.toLowerCase().includes('revenue') ||
      c.name.toLowerCase().includes('sales') ||
      c.name.toLowerCase().includes('total') ||
      c.name.toLowerCase().includes('amount')
    ) || numericColumns[0];

    widgets.push({
      type: 'kpi',
      title: `Total ${primaryMetric.name}`,
      position: { x: 20, y: 20 },
      size: { width: 280, height: 120 },
      yColumn: primaryMetric.name,
      aggregation: 'sum',
      description: `Sum of all ${primaryMetric.name}`
    });

    if (numericColumns.length > 1) {
      widgets.push({
        type: 'kpi',
        title: `Average ${primaryMetric.name}`,
        position: { x: 320, y: 20 },
        size: { width: 280, height: 120 },
        yColumn: primaryMetric.name,
        aggregation: 'avg',
        description: `Average ${primaryMetric.name}`
      });
    }
  }

  // Count KPI
  widgets.push({
    type: 'kpi',
    title: 'Total Records',
    position: { x: 620, y: 20 },
    size: { width: 280, height: 120 },
    aggregation: 'count',
    description: 'Total number of records'
  });

  // Generate chart widgets based on data patterns
  let yPosition = 160;

  // Time series chart if date column exists
  if (dateColumns.length > 0 && numericColumns.length > 0) {
    widgets.push({
      type: 'chart',
      title: 'Trends Over Time',
      chartType: 'line',
      position: { x: 20, y: yPosition },
      size: { width: 580, height: 300 },
      xColumn: dateColumns[0].name,
      yColumn: numericColumns[0].name,
      aggregation: 'sum',
      description: 'Trends analysis over time'
    });
    yPosition += 320;
  }

  // Category breakdown chart
  if (categoryColumns.length > 0) {
    const chartType = categoryColumns[0].uniqueValues > 10 ? 'bar' : 'pie';
    widgets.push({
      type: 'chart',
      title: `Breakdown by ${categoryColumns[0].name}`,
      chartType,
      position: { x: 20, y: yPosition },
      size: { width: 580, height: 300 },
      xColumn: categoryColumns[0].name,
      yColumn: numericColumns.length > 0 ? numericColumns[0].name : null,
      aggregation: numericColumns.length > 0 ? 'sum' : 'count',
      description: `Distribution by ${categoryColumns[0].name}`
    });
  }

  return widgets;
}

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AnalyzeSchemaRequest {
  columns: any[];
  sampleData: any[];
  fileName: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { columns, sampleData, fileName }: AnalyzeSchemaRequest = await req.json();

    console.log('Analyzing schema for dashboard generation:', fileName);

    // Enhanced data preprocessing for accurate analysis
    const processedColumns = columns.map(col => ({
      name: col.name,
      type: col.type,
      uniqueValues: col.uniqueValues,
      nullCount: col.nullCount,
      nullPercentage: Math.round((col.nullCount / sampleData.length) * 100),
      sampleValues: col.sampleValues?.slice(0, 5),
      min: col.min,
      max: col.max,
      avg: col.avg,
      dataQuality: col.dataQuality || ((sampleData.length - col.nullCount) / sampleData.length * 100)
    }));

    // AI-powered schema analysis prompt with enhanced accuracy
    const systemPrompt = `You are an expert data analyst and business intelligence consultant. Analyze the given dataset thoroughly and provide accurate business domain classification and dashboard recommendations.

CRITICAL ANALYSIS REQUIREMENTS:
1. Examine column names, data types, and sample values carefully
2. Identify true business patterns, not superficial matches
3. Consider data relationships and correlations
4. Provide confidence scores based on actual evidence

DATASET SCHEMA:
${JSON.stringify(processedColumns, null, 2)}

SAMPLE DATA (first 5 rows):
${JSON.stringify(sampleData.slice(0, 5), null, 2)}

STATISTICAL SUMMARY:
- Total rows: ${sampleData.length}
- Total columns: ${columns.length}
- Numeric columns: ${columns.filter(c => c.type === 'number').length}
- Date columns: ${columns.filter(c => c.type === 'date').length}
- Text columns: ${columns.filter(c => c.type === 'string').length}

FILE NAME: ${fileName}

BUSINESS DOMAIN DETECTION RULES:
- sales: Look for revenue, sales, deals, customers, regions, products
- finance: Look for expenses, profit, cost, budget, accounts, financial periods
- hr: Look for employees, departments, salaries, performance, headcount
- marketing: Look for campaigns, leads, conversions, clicks, impressions, ROI
- operations: Look for inventory, production, quality, efficiency, processes
- customer: Look for customer data, retention, churn, satisfaction, segments
- general: Mixed data that doesn't fit specific domain

RESPOND WITH ACCURATE JSON:
{
  "businessDomain": "sales|finance|hr|marketing|operations|customer|general",
  "domainConfidence": 0.85,
  "reasoning": "Explain why this domain was chosen based on actual data evidence",
  "dataPatterns": {
    "hasTimeSeries": boolean,
    "hasGeographicData": boolean,
    "hasCustomerData": boolean,
    "hasFinancialMetrics": boolean,
    "hasCategoricalDimensions": boolean,
    "hasPerformanceMetrics": boolean,
    "primaryMetrics": ["metric1", "metric2"],
    "primaryDimensions": ["dim1", "dim2"],
    "dateColumns": ["date_col"],
    "categoryColumns": ["cat_col"],
    "numericColumns": ["num_col"],
    "keyPatterns": ["pattern1", "pattern2"]
  },
  "dataQuality": {
    "overallScore": 0.85,
    "issues": ["Missing values in key columns", "Inconsistent formatting"],
    "recommendations": ["Clean missing data", "Standardize formats"]
  },
  "recommendedDashboards": [
    {
      "type": "sales_performance|financial_overview|hr_analytics|marketing_metrics|customer_retention|operations|custom",
      "title": "Descriptive Dashboard Title",
      "description": "Clear description of what this dashboard shows",
      "confidence": 0.9,
      "justification": "Why this dashboard type fits the data",
      "widgets": [
        {
          "type": "kpi|chart|table",
          "title": "Widget Title",
          "chartType": "bar|line|pie|donut|scatter|area|histogram|boxplot",
          "xColumn": "actual_column_name_from_data",
          "yColumn": "actual_column_name_from_data",
          "position": {"x": 20, "y": 20},
          "size": {"width": 300, "height": 200},
          "aggregation": "sum|avg|count|none",
          "description": "What insights this widget provides"
        }
      ]
    }
  ],
  "insights": [
    "Data-driven insights based on actual analysis",
    "Patterns observed in the dataset",
    "Business recommendations"
  ],
  "suggestedActions": [
    "Specific actions based on data analysis",
    "Data quality improvements needed",
    "Additional analysis recommendations"
  ]
}

VALIDATION CHECKLIST:
✓ Column names actually exist in the dataset
✓ Data types match the analysis
✓ Business domain makes sense for the data
✓ Widget configurations are logically sound
✓ Confidence scores reflect actual evidence
✓ No assumptions without data support

Be thorough, accurate, and evidence-based in your analysis.`;

    let response;
    try {
      response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openAIApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4.1-2025-04-14',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: 'Analyze this dataset and generate appropriate dashboard templates.' }
          ],
          temperature: 0.2,
          max_tokens: 2000,
        }),
      });
    } catch (fetchError) {
      console.error('Failed to fetch from OpenAI:', fetchError);
      // Continue to fallback analysis below
      response = null;
    }

    let aiResponse = null;
    if (response && response.ok) {
      try {
        aiResponse = await response.json();
      } catch (jsonError) {
        console.error('Failed to parse OpenAI response:', jsonError);
      }
    }
    
    // Parse the AI response with enhanced error handling
    let analysisResult;
    
    if (aiResponse && aiResponse.choices && aiResponse.choices[0]) {
      const content = aiResponse.choices[0].message.content;
      console.log('AI Schema Analysis Response:', content);
      
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          analysisResult = JSON.parse(jsonMatch[0]);
        } else {
          analysisResult = JSON.parse(content);
        }

        // Validate the analysis result
        if (!analysisResult.businessDomain || !analysisResult.dataPatterns) {
          throw new Error('Incomplete AI analysis response');
        }

        // Validate column references
        const availableColumns = columns.map(c => c.name);
        analysisResult.recommendedDashboards?.forEach((dashboard: any) => {
          dashboard.widgets?.forEach((widget: any) => {
            if (widget.xColumn && !availableColumns.includes(widget.xColumn)) {
              console.warn(`Widget references non-existent column: ${widget.xColumn}`);
              widget.xColumn = availableColumns.find(col => 
                col.toLowerCase().includes(widget.xColumn.toLowerCase()) ||
                widget.xColumn.toLowerCase().includes(col.toLowerCase())
              ) || availableColumns[0];
            }
            if (widget.yColumn && !availableColumns.includes(widget.yColumn)) {
              console.warn(`Widget references non-existent column: ${widget.yColumn}`);
              widget.yColumn = availableColumns.find(col => 
                col.toLowerCase().includes(widget.yColumn.toLowerCase()) ||
                widget.yColumn.toLowerCase().includes(col.toLowerCase())
              ) || columns.find(c => c.type === 'number')?.name || availableColumns[0];
            }
          });
        });
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError);
        analysisResult = null;
      }
    }
    
    // If AI analysis failed, use enhanced fallback
    if (!analysisResult) {
      
      // Enhanced fallback analysis with actual data inspection
      const numericColumns = columns.filter(c => c.type === 'number');
      const dateColumns = columns.filter(c => c.type === 'date' || 
        c.name.toLowerCase().includes('date') || 
        c.name.toLowerCase().includes('time'));
      const categoryColumns = columns.filter(c => c.type === 'string' && c.uniqueValues < 20);
      
      // Smart business domain detection
      let businessDomain = 'general';
      let domainConfidence = 0.3;
      
      const columnNames = columns.map(c => c.name.toLowerCase()).join(' ');
      
      if (columnNames.includes('revenue') || columnNames.includes('sales') || columnNames.includes('deal')) {
        businessDomain = 'sales';
        domainConfidence = 0.8;
      } else if (columnNames.includes('expense') || columnNames.includes('cost') || columnNames.includes('profit')) {
        businessDomain = 'finance';
        domainConfidence = 0.7;
      } else if (columnNames.includes('employee') || columnNames.includes('department') || columnNames.includes('salary')) {
        businessDomain = 'hr';
        domainConfidence = 0.7;
      } else if (columnNames.includes('campaign') || columnNames.includes('leads') || columnNames.includes('conversion')) {
        businessDomain = 'marketing';
        domainConfidence = 0.7;
      } else if (columnNames.includes('customer') || columnNames.includes('churn') || columnNames.includes('retention')) {
        businessDomain = 'customer';
        domainConfidence = 0.7;
      }

      analysisResult = {
        businessDomain,
        domainConfidence,
        reasoning: `Fallback analysis based on column patterns. AI parsing failed.`,
        dataPatterns: {
          hasTimeSeries: dateColumns.length > 0,
          hasGeographicData: columns.some(c => 
            c.name.toLowerCase().includes('region') || 
            c.name.toLowerCase().includes('country') ||
            c.name.toLowerCase().includes('state') ||
            c.name.toLowerCase().includes('city')),
          hasCustomerData: columns.some(c => 
            c.name.toLowerCase().includes('customer') ||
            c.name.toLowerCase().includes('user') ||
            c.name.toLowerCase().includes('client')),
          hasFinancialMetrics: columns.some(c => 
            c.name.toLowerCase().includes('revenue') ||
            c.name.toLowerCase().includes('sales') ||
            c.name.toLowerCase().includes('cost') ||
            c.name.toLowerCase().includes('profit') ||
            c.name.toLowerCase().includes('price')),
          hasCategoricalDimensions: categoryColumns.length > 0,
          hasPerformanceMetrics: numericColumns.length > 0,
          primaryMetrics: numericColumns.slice(0, 3).map(c => c.name),
          primaryDimensions: categoryColumns.slice(0, 2).map(c => c.name),
          dateColumns: dateColumns.map(c => c.name),
          categoryColumns: categoryColumns.map(c => c.name),
          numericColumns: numericColumns.map(c => c.name),
          keyPatterns: [businessDomain, 'fallback_analysis']
        },
        dataQuality: {
          overallScore: 0.7,
          issues: ['AI parsing failed - using fallback analysis'],
          recommendations: ['Verify data analysis manually', 'Check data format consistency']
        },
        recommendedDashboards: [{
          type: businessDomain === 'general' ? 'custom' : businessDomain + '_performance',
          title: `${fileName.split('.')[0]} ${businessDomain.charAt(0).toUpperCase() + businessDomain.slice(1)} Dashboard`,
          description: `${businessDomain} overview dashboard with key metrics and trends`,
          confidence: domainConfidence,
          justification: `Based on column pattern analysis`,
          widgets: []
        }],
        insights: [
          `Detected ${businessDomain} domain with ${Math.round(domainConfidence * 100)}% confidence`,
          `Found ${numericColumns.length} numeric metrics and ${categoryColumns.length} categorical dimensions`,
          'AI analysis failed - recommendations based on rule-based fallback'
        ],
        suggestedActions: [
          'Review and validate generated dashboards',
          'Consider manual data verification',
          'Check for data quality issues'
        ]
      };
    }

    // Enhanced dashboard templates with actual data processing
    const enhancedDashboards = analysisResult.recommendedDashboards.map((dashboard: any) => {
      // If dashboard has no widgets, generate them based on the business domain
      if (!dashboard.widgets || dashboard.widgets.length === 0) {
        dashboard.widgets = generateSmartWidgets(analysisResult.businessDomain, columns, analysisResult.dataPatterns);
      }

      const processedWidgets = dashboard.widgets.map((widget: any, index: number) => {
        // Validate and process data for each widget
        let processedData = [];
        
        try {
          if (widget.type === 'kpi') {
            // For KPI widgets, calculate the appropriate metric
            if (widget.yColumn && columns.find(c => c.name === widget.yColumn)) {
              const column = columns.find(c => c.name === widget.yColumn);
              if (column?.type === 'number') {
                const values = sampleData.map(row => parseFloat(row[widget.yColumn]) || 0).filter(v => !isNaN(v));
                const aggregatedValue = widget.aggregation === 'sum' 
                  ? values.reduce((a, b) => a + b, 0)
                  : widget.aggregation === 'avg'
                  ? values.reduce((a, b) => a + b, 0) / values.length
                  : widget.aggregation === 'count'
                  ? values.length
                  : values.reduce((a, b) => a + b, 0);
                
                processedData = [{ name: widget.title, value: aggregatedValue }];
              }
            } else {
              // Count total records
              processedData = [{ name: 'Total Records', value: sampleData.length }];
            }
          } else if (widget.type === 'chart') {
            // For chart widgets, process data based on chart type and aggregation
            if (widget.aggregation === 'count') {
              const counts: Record<string, number> = {};
              sampleData.forEach(row => {
                const key = widget.xColumn ? String(row[widget.xColumn] || 'Unknown') : 'Total';
                counts[key] = (counts[key] || 0) + 1;
              });
              processedData = Object.entries(counts)
                .slice(0, 15)
                .map(([name, value]) => ({ name, value }));
            } else if (widget.aggregation && widget.yColumn && widget.xColumn) {
              const grouped: Record<string, number[]> = {};
              sampleData.forEach(row => {
                const key = String(row[widget.xColumn] || 'Unknown');
                if (!grouped[key]) grouped[key] = [];
                const value = parseFloat(row[widget.yColumn]) || 0;
                if (!isNaN(value)) grouped[key].push(value);
              });
              
              processedData = Object.entries(grouped)
                .filter(([key, values]) => values.length > 0)
                .map(([key, values]) => ({
                  name: key,
                  value: widget.aggregation === 'sum' 
                    ? values.reduce((a, b) => a + b, 0)
                    : widget.aggregation === 'avg'
                    ? values.reduce((a, b) => a + b, 0) / values.length
                    : widget.aggregation === 'max'
                    ? Math.max(...values)
                    : widget.aggregation === 'min'
                    ? Math.min(...values)
                    : values.reduce((a, b) => a + b, 0)
                }))
                .slice(0, 15);
            } else {
              // Default processing for non-aggregated data
              processedData = sampleData
                .filter(row => widget.xColumn ? row[widget.xColumn] !== null && row[widget.xColumn] !== undefined : true)
                .slice(0, 30)
                .map(row => ({
                  name: widget.xColumn ? String(row[widget.xColumn] || 'Unknown') : 'Item',
                  value: widget.yColumn ? parseFloat(row[widget.yColumn]) || 0 : 1
                }));
            }
          }
        } catch (error) {
          console.error(`Error processing widget ${widget.title}:`, error);
          processedData = [{ name: 'Error', value: 0 }];
        }
        
        return {
          ...widget,
          id: `widget-${index}`,
          data: processedData,
          dataValidation: {
            columnsExist: widget.xColumn ? columns.some(c => c.name === widget.xColumn) : true,
            hasData: processedData.length > 0,
            dataQuality: processedData.length / Math.max(sampleData.length, 1)
          }
        };
      });
      
      return {
        ...dashboard,
        widgets: processedWidgets,
        metadata: {
          totalWidgets: processedWidgets.length,
          validWidgets: processedWidgets.filter(w => w.dataValidation.hasData).length,
          dataQuality: processedWidgets.reduce((sum, w) => sum + w.dataValidation.dataQuality, 0) / Math.max(processedWidgets.length, 1)
        }
      };
    });

    const result = {
      success: true,
      analysis: analysisResult,
      dashboards: enhancedDashboards,
      metadata: {
        fileName,
        columnsAnalyzed: columns.length,
        rowsAnalyzed: sampleData.length,
        businessDomain: analysisResult.businessDomain,
        templatesGenerated: enhancedDashboards.length,
        averageConfidence: enhancedDashboards.reduce((sum, d) => sum + (d.confidence || 0), 0) / Math.max(enhancedDashboards.length, 1)
      }
    };

    console.log('Schema analysis complete:', JSON.stringify(result, null, 2));

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in dashboard-generator function:', error);
    return new Response(JSON.stringify({ 
      success: false,
      error: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});