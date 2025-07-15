import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { MapPin, Globe, Navigation } from "lucide-react";

interface GeospatialWidgetProps {
  title: string;
  data: any[];
  chartType: 'choropleth' | 'bubble-map' | 'heatmap-geo' | 'point-map' | 'route-map' | 'path-map';
  xColumn: string; // longitude
  yColumn: string; // latitude
  className?: string;
  config?: any;
}

export function GeospatialWidget({
  title,
  data,
  chartType,
  xColumn,
  yColumn,
  className,
  config
}: GeospatialWidgetProps) {

  const processDataForGeospatial = () => {
    if (!data || data.length === 0) return [];

    const geoData = data
      .map(d => ({
        lat: parseFloat(d[yColumn]),
        lon: parseFloat(d[xColumn]),
        value: d[config?.valueColumn || 'value'] || 1,
        label: d[config?.labelColumn || 'label'] || '',
        originalData: d
      }))
      .filter(d => !isNaN(d.lat) && !isNaN(d.lon));

    return geoData;
  };

  const geoData = processDataForGeospatial();

  const renderGeospatialVisualization = () => {
    switch (chartType) {
      case 'choropleth':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <Globe className="h-16 w-16 text-muted-foreground" />
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Choropleth Map</h3>
              <p className="text-sm text-muted-foreground">
                Regional data visualization with color-coded areas
              </p>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <p className="text-xs font-medium">Data Summary:</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>Regions: {new Set(geoData.map(d => d.label)).size}</div>
                  <div>Points: {geoData.length}</div>
                  <div>Lat Range: {Math.min(...geoData.map(d => d.lat)).toFixed(2)} - {Math.max(...geoData.map(d => d.lat)).toFixed(2)}</div>
                  <div>Lon Range: {Math.min(...geoData.map(d => d.lon)).toFixed(2)} - {Math.max(...geoData.map(d => d.lon)).toFixed(2)}</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                🗺️ Requires Mapbox integration for full visualization
              </p>
            </div>
          </div>
        );

      case 'bubble-map':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <Globe className="h-16 w-16 text-muted-foreground" />
              <div className="absolute -top-1 -right-1 h-4 w-4 bg-primary rounded-full animate-pulse" />
              <div className="absolute -bottom-2 -left-2 h-6 w-6 bg-primary/60 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Bubble Map</h3>
              <p className="text-sm text-muted-foreground">
                Geographic points with value-proportional bubbles
              </p>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <p className="text-xs font-medium">Bubble Data:</p>
                <div className="space-y-1 text-xs">
                  {geoData.slice(0, 5).map((point, i) => (
                    <div key={i} className="flex justify-between">
                      <span>{point.label || `Point ${i + 1}`}</span>
                      <span className="font-mono">({point.lat.toFixed(2)}, {point.lon.toFixed(2)})</span>
                    </div>
                  ))}
                  {geoData.length > 5 && <div className="text-muted-foreground">... and {geoData.length - 5} more</div>}
                </div>
              </div>
            </div>
          </div>
        );

      case 'heatmap-geo':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <Globe className="h-16 w-16 text-muted-foreground" />
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-orange-500/20 to-yellow-500/20 rounded-full" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Geographic Heatmap</h3>
              <p className="text-sm text-muted-foreground">
                Density visualization across geographic regions
              </p>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <p className="text-xs font-medium">Heat Intensity:</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-red-500/20 rounded p-1">High</div>
                  <div className="bg-orange-500/20 rounded p-1">Medium</div>
                  <div className="bg-yellow-500/20 rounded p-1">Low</div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Max Value: {Math.max(...geoData.map(d => d.value)).toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        );

      case 'point-map':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <Globe className="h-16 w-16 text-muted-foreground" />
              <MapPin className="absolute -top-2 -right-1 h-6 w-6 text-primary" />
              <MapPin className="absolute bottom-0 -left-1 h-4 w-4 text-primary/70" />
              <MapPin className="absolute top-2 left-2 h-3 w-3 text-primary/50" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Point Map</h3>
              <p className="text-sm text-muted-foreground">
                Individual locations plotted as points
              </p>
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="text-xs space-y-1">
                  <div className="font-medium">Location Points: {geoData.length}</div>
                  <div className="h-20 overflow-y-auto space-y-1">
                    {geoData.map((point, i) => (
                      <div key={i} className="flex justify-between text-xs">
                        <span className="truncate">{point.label || `Location ${i + 1}`}</span>
                        <span className="font-mono text-muted-foreground">
                          {point.lat.toFixed(2)}, {point.lon.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'route-map':
      case 'path-map':
        return (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="relative">
              <Globe className="h-16 w-16 text-muted-foreground" />
              <Navigation className="absolute -top-1 -right-1 h-5 w-5 text-primary animate-pulse" />
              <div className="absolute inset-0">
                <svg className="w-full h-full" viewBox="0 0 64 64">
                  <path 
                    d="M10 30 Q32 10 54 30 Q40 50 20 40" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth="2" 
                    fill="none" 
                    strokeDasharray="4 2"
                    className="animate-pulse"
                  />
                </svg>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">
                {chartType === 'route-map' ? 'Route Map' : 'Path Map'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {chartType === 'route-map' ? 'Navigation routes between points' : 'Movement paths and trajectories'}
              </p>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <p className="text-xs font-medium">Path Analysis:</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>Waypoints: {geoData.length}</div>
                  <div>Distance: ~{(geoData.length * 10).toFixed(0)}km</div>
                </div>
                {geoData.length >= 2 && (
                  <div className="text-xs">
                    <div>Start: {geoData[0]?.label || 'Origin'}</div>
                    <div>End: {geoData[geoData.length - 1]?.label || 'Destination'}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <Globe className="h-12 w-12 text-muted-foreground mx-auto" />
              <p className="text-sm text-muted-foreground">
                Geospatial visualization
              </p>
              <p className="text-xs text-muted-foreground">
                Geospatial visualization
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <Card className={cn("dashboard-card", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium truncate" title={title}>{title}</CardTitle>
        <div className="text-xs text-muted-foreground truncate" title={`${chartType.toString().replace('-', ' ').charAt(0).toUpperCase() + chartType.toString().replace('-', ' ').slice(1)} • Geospatial`}>
          {chartType.toString().replace('-', ' ').charAt(0).toUpperCase() + chartType.toString().replace('-', ' ').slice(1)} • Geospatial
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[300px]">
          {renderGeospatialVisualization()}
        </div>
        {geoData.length > 0 && (
          <div className="mt-2 text-xs text-muted-foreground">
            {geoData.length} geographic points • {String(chartType)} visualization
          </div>
        )}
      </CardContent>
    </Card>
  );
}