import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartWidgetProps {
  title: string;
  data: Array<{ name: string; value: number }>;
  className?: string;
}

export function ChartWidget({ title, data, className }: ChartWidgetProps) {
  return (
    <Card className={`dashboard-chart-card animate-fade-in-scale hover-scale shadow-lg ${className}`}>
      <CardHeader className="pb-4 border-b border-dashboard-border/30">
        <CardTitle className="text-lg font-semibold truncate-title min-w-0 flex-1 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 bg-clip-text text-transparent" 
                   title={title}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="hsl(var(--dashboard-border))" 
                opacity={0.3}
              />
              <XAxis 
                dataKey="name" 
                tick={{ fill: 'hsl(var(--dashboard-text-secondary))', fontSize: 12 }}
                axisLine={{ stroke: 'hsl(var(--dashboard-border))' }}
                tickLine={{ stroke: 'hsl(var(--dashboard-border))' }}
              />
              <YAxis 
                tick={{ fill: 'hsl(var(--dashboard-text-secondary))', fontSize: 12 }}
                axisLine={{ stroke: 'hsl(var(--dashboard-border))' }}
                tickLine={{ stroke: 'hsl(var(--dashboard-border))' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--dashboard-panel))',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '8px',
                  color: 'hsl(var(--dashboard-text-primary))',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#8b5cf6" 
                fillOpacity={1} 
                fill="url(#colorValue)" 
                strokeWidth={3}
                activeDot={{ r: 6, stroke: '#8b5cf6', strokeWidth: 2, fill: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}