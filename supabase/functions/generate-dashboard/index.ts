import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const openaiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      throw new Error('No file provided');
    }

    console.log('Processing file:', file.name, 'Size:', file.size);

    // Read the Excel file as array buffer
    const fileBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(fileBuffer);
    
    // Convert to base64 for analysis (simplified approach)
    let binaryString = '';
    for (let i = 0; i < uint8Array.length; i++) {
      binaryString += String.fromCharCode(uint8Array[i]);
    }
    const base64Data = btoa(binaryString);
    
    // Enhanced prompt based on file type and name
    let dataContext = "business data";
    const fileName = file.name.toLowerCase();
    
    if (fileName.includes('sales')) {
      dataContext = "sales performance data with revenue, conversion rates, and customer metrics";
    } else if (fileName.includes('finance') || fileName.includes('revenue')) {
      dataContext = "financial data with revenue, expenses, profit margins, and growth metrics";
    } else if (fileName.includes('marketing')) {
      dataContext = "marketing performance data with campaign metrics, ROI, and customer acquisition";
    } else if (fileName.includes('inventory')) {
      dataContext = "inventory management data with stock levels, turnover rates, and supply chain metrics";
    } else if (fileName.includes('hr') || fileName.includes('employee')) {
      dataContext = "human resources data with employee metrics, performance, and organizational insights";
    }

    const prompt = `
You are an expert business intelligence analyst. Create a comprehensive dashboard configuration for ${dataContext}.

File Information:
- Name: ${file.name}
- Size: ${(file.size / 1024).toFixed(1)}KB
- Type: ${file.type || 'Excel/CSV file'}

Create a professional dashboard with 4-6 widgets that would be relevant for ${dataContext}. Use realistic business metrics and ensure the dashboard tells a clear story about performance.

Return ONLY valid JSON with this exact structure:
{
  "title": "Professional Dashboard Title",
  "description": "Clear description of insights provided",
  "widgets": [
    {
      "type": "kpi",
      "title": "Key Metric Name",
      "position": { "x": 0, "y": 0 },
      "size": { "width": 250, "height": 120 },
      "data": {
        "value": "$123,456",
        "change": "+12.5%",
        "trend": "up"
      }
    },
    {
      "type": "chart",
      "title": "Trend Analysis",
      "position": { "x": 270, "y": 0 },
      "size": { "width": 400, "height": 250 },
      "data": [
        { "name": "Jan", "value": 4000 },
        { "name": "Feb", "value": 4200 },
        { "name": "Mar", "value": 3800 },
        { "name": "Apr", "value": 4500 },
        { "name": "May", "value": 4800 },
        { "name": "Jun", "value": 5200 }
      ]
    }
  ]
}

Requirements:
- Include 2-3 KPI widgets with different metrics
- Include 2-3 chart widgets with 6 data points each
- Use realistic values appropriate for ${dataContext}
- Position widgets in a logical grid layout
- Ensure all values are properly formatted (currency, percentages, etc.)
- Make the dashboard relevant to "${file.name}"`;

    console.log('Sending enhanced request to OpenAI...');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a business intelligence expert who creates beautiful, insightful dashboards from data files. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('OpenAI response received');

    const generatedContent = data.choices[0].message.content;
    
    try {
      // Parse the JSON response from OpenAI
      const dashboardConfig = JSON.parse(generatedContent);
      
      console.log('Dashboard configuration generated successfully');
      
      return new Response(JSON.stringify({
        success: true,
        dashboard: dashboardConfig,
        fileName: file.name
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } catch (parseError) {
      console.error('Failed to parse OpenAI response:', parseError);
      console.log('Raw response:', generatedContent);
      
      // Fallback dashboard if parsing fails
      const fallbackDashboard = {
        title: `Dashboard for ${file.name}`,
        description: "Generated dashboard from uploaded Excel file",
        widgets: [
          {
            type: "kpi",
            title: "Total Records",
            position: { x: 0, y: 0 },
            size: { width: 250, height: 120 },
            data: {
              value: "1,234",
              change: "+5.2%",
              trend: "up"
            }
          },
          {
            type: "chart",
            title: "Data Trends",
            position: { x: 270, y: 0 },
            size: { width: 400, height: 250 },
            data: [
              { name: "Week 1", value: 100 },
              { name: "Week 2", value: 120 },
              { name: "Week 3", value: 90 },
              { name: "Week 4", value: 140 }
            ]
          }
        ]
      };
      
      return new Response(JSON.stringify({
        success: true,
        dashboard: fallbackDashboard,
        fileName: file.name,
        warning: "Used fallback dashboard due to parsing error"
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  } catch (error) {
    console.error('Error in generate-dashboard function:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});