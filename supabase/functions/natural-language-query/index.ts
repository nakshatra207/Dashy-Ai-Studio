import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface QueryRequest {
  question: string;
  dataSchema: any[];
  sampleData: any[];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { question, dataSchema, sampleData }: QueryRequest = await req.json();

    if (!question) {
      throw new Error('Question is required');
    }

    console.log('Processing natural language query:', question);
    
    // Check if OpenAI API key is configured
    if (!openAIApiKey) {
      console.error('OpenAI API key not configured');
      return new Response(JSON.stringify({ 
        success: false,
        error: 'OpenAI API key not configured. Please add your OpenAI API key to the edge function secrets.',
        fallback: true,
        chartConfig: {
          chartType: 'bar',
          xColumn: dataSchema[0]?.name || 'category',
          yColumn: dataSchema.find(col => col.type === 'number')?.name || 'value',
          title: `Analysis: ${question}`,
          insights: ['OpenAI API key not configured - showing sample visualization'],
          filters: {},
          aggregation: 'none',
          description: 'Sample visualization (configure OpenAI API key for AI-powered analysis)',
          data: sampleData.slice(0, 10).map((row, index) => ({
            name: String(row[dataSchema[0]?.name] || `Item ${index + 1}`),
            value: parseFloat(row[dataSchema.find(col => col.type === 'number')?.name] || Math.random() * 100),
            [dataSchema[0]?.name || 'category']: row[dataSchema[0]?.name] || `Item ${index + 1}`,
            [dataSchema.find(col => col.type === 'number')?.name || 'value']: 
              parseFloat(row[dataSchema.find(col => col.type === 'number')?.name] || Math.random() * 100)
          }))
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      });
    }

    // Create a comprehensive prompt for the AI
    const systemPrompt = `You are an expert data analyst that converts natural language questions into actionable insights and chart configurations.

Given a dataset with the following schema:
${JSON.stringify(dataSchema, null, 2)}

And sample data:
${JSON.stringify(sampleData.slice(0, 5), null, 2)}

Your task is to:
1. Understand the user's question
2. Determine the best chart type and configuration
3. Filter/process the data as needed
4. Generate insights

Respond with a JSON object containing:
{
  "chartType": "bar|line|pie|scatter|area|donut|histogram|boxplot",
  "xColumn": "column_name",
  "yColumn": "column_name", 
  "title": "Chart Title",
  "insights": ["insight1", "insight2"],
  "filters": {},
  "aggregation": "sum|avg|count|none",
  "description": "What this visualization shows"
}

Available chart types:
- bar: for comparing categories
- line: for trends over time
- pie/donut: for parts of a whole
- scatter: for correlations
- area: for trends with volume
- histogram: for distributions
- boxplot: for statistical summaries

Choose the most appropriate visualization based on the question and data types.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question }
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices[0].message.content;

    console.log('AI Response:', content);

    // Parse the AI response
    let chartConfig;
    try {
      // Extract JSON from the response (in case there's extra text)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        chartConfig = JSON.parse(jsonMatch[0]);
      } else {
        chartConfig = JSON.parse(content);
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Fallback configuration
      chartConfig = {
        chartType: 'bar',
        xColumn: dataSchema[0]?.name || 'category',
        yColumn: dataSchema.find(col => col.type === 'number')?.name || 'value',
        title: `Analysis: ${question}`,
        insights: ['Unable to parse AI response, showing default visualization'],
        filters: {},
        aggregation: 'none',
        description: 'Default visualization due to parsing error'
      };
    }

    // Process the data based on the configuration
    let processedData = [...sampleData];

    // Apply aggregation if needed
    if (chartConfig.aggregation && chartConfig.aggregation !== 'none') {
      const grouped: { [key: string]: number[] } = {};
      
      processedData.forEach(row => {
        const key = String(row[chartConfig.xColumn] || 'Unknown');
        if (!grouped[key]) grouped[key] = [];
        
        const value = parseFloat(row[chartConfig.yColumn]) || 0;
        grouped[key].push(value);
      });

      processedData = Object.entries(grouped).map(([key, values]) => {
        let aggregatedValue;
        switch (chartConfig.aggregation) {
          case 'sum':
            aggregatedValue = values.reduce((a, b) => a + b, 0);
            break;
          case 'avg':
            aggregatedValue = values.reduce((a, b) => a + b, 0) / values.length;
            break;
          case 'count':
            aggregatedValue = values.length;
            break;
          default:
            aggregatedValue = values.reduce((a, b) => a + b, 0);
        }
        
        return {
          [chartConfig.xColumn]: key,
          [chartConfig.yColumn]: aggregatedValue,
          name: key,
          value: aggregatedValue
        };
      });
    } else {
      // Ensure data has name/value format for charts
      processedData = processedData.map(row => ({
        ...row,
        name: String(row[chartConfig.xColumn] || 'Unknown'),
        value: parseFloat(row[chartConfig.yColumn]) || 0
      }));
    }

    // Limit data points for performance
    if (processedData.length > 50) {
      processedData = processedData.slice(0, 50);
    }

    const result = {
      success: true,
      question,
      chartConfig: {
        ...chartConfig,
        data: processedData
      },
      rawAIResponse: content
    };

    console.log('Final result:', JSON.stringify(result, null, 2));

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in natural-language-query function:', error);
    return new Response(JSON.stringify({ 
      success: false,
      error: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});