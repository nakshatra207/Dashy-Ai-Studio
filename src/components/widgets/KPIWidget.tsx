import { TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatisticsWidget } from "./StatisticsWidget";
import { AdvancedAnalyticsWidget } from "./AdvancedAnalyticsWidget";
import { StatisticalSummaryWidget } from "./StatisticalSummaryWidget";
import { CorrelationMatrixWidget } from "./CorrelationMatrixWidget";

interface KPIWidgetProps {
  title: string;
  value?: string;
  change?: string;
  trend?: 'up' | 'down';
  className?: string;
  data?: any;
  config?: {
    widgetType?: 'statistics' | 'analytics' | 'statistical-summary' | 'correlation-matrix';
  };
}

export function KPIWidget({ title, value, change, trend, className, data, config }: KPIWidgetProps) {
  // Handle special widget types
  if (config?.widgetType === 'statistical-summary' && data?.columns && data?.rawData) {
    return <StatisticalSummaryWidget columns={data.columns} data={data.rawData} title={title} />;
  }
  
  if (config?.widgetType === 'correlation-matrix' && data?.columns && data?.rawData) {
    return <CorrelationMatrixWidget columns={data.columns} data={data.rawData} title={title} />;
  }
  
  if (config?.widgetType === 'statistics' && data?.columns && data?.rawData) {
    return <StatisticsWidget columns={data.columns} data={data.rawData} title={title} />;
  }
  
  if (config?.widgetType === 'analytics' && data?.columns && data?.rawData) {
    return <AdvancedAnalyticsWidget columns={data.columns} data={data.rawData} title={title} />;
  }
  
  // Backward compatibility: if data is provided in old format
  if (data && typeof data === 'object' && data.value) {
    value = data.value;
    change = data.change;
    trend = data.trend;
  }

  // Default values to prevent undefined display
  const displayValue = value || '$0';
  const displayChange = change || '0%';
  const displayTrend = trend || 'up';

  return (
    <div className={`glass-elevated group relative overflow-hidden h-full transition-all duration-500 hover:scale-105 hover:rotate-1 ${className || ''}`}>
      {/* Enhanced Premium Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-br from-chart-1/10 via-transparent to-chart-5/10" />
      
      {/* Floating Glow Elements */}
      <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
      <div className="absolute -bottom-2 -left-2 w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full blur-xl opacity-15 group-hover:opacity-30 transition-opacity duration-500" />
      
      {/* Animated Border Glow */}
      <div className="absolute inset-0 rounded-[var(--widget-border-radius)] bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 opacity-20 group-hover:opacity-40 transition-opacity duration-500" 
           style={{ mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', maskComposite: 'xor', padding: '2px' }} />
      
      {/* Content Container */}
      <div className="relative z-10 h-full flex flex-col p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-3 h-3 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 rounded-full animate-pulse shadow-glow" />
            <h3 className="text-sm font-semibold tracking-wide uppercase text-dashboard-text-secondary truncate" title={title}>
              {title}
            </h3>
          </div>
          <div className="h-0.5 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 rounded-full opacity-30" />
        </div>
        
        {/* Main Value */}
        <div className="flex-1 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="text-5xl font-black leading-none tracking-tight" title={displayValue}>
              <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 bg-clip-text text-transparent drop-shadow-lg">
                {displayValue}
              </span>
            </div>
            
            {/* Trend Indicator */}
            <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-300 ${
              displayTrend === 'up' 
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg' 
                : 'bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-lg'
            }`}>
              <div className={`p-1.5 rounded-full transition-all duration-300 ${
                displayTrend === 'up' 
                  ? 'bg-white/20' 
                  : 'bg-white/20'
              }`}>
                {displayTrend === 'up' ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
              </div>
              <span className="font-bold text-sm tracking-wide" title={displayChange}>
                {displayChange}
              </span>
            </div>
          </div>
        </div>
        
        {/* Bottom Accent */}
        <div className="mt-4 h-1 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 rounded-full shadow-glow animate-pulse" />
      </div>
      
      {/* Hover Shimmer Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </div>
    </div>
  );
}