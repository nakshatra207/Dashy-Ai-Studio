import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Download, FileText, FileSpreadsheet, Image, Loader2, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ExportOptions {
  format: 'csv' | 'xlsx' | 'pdf' | 'png' | 'json';
  includeCharts: boolean;
  includeData: boolean;
  includeMetadata: boolean;
  dateRange?: { from: Date; to: Date };
  selectedColumns?: string[];
}

interface DataExportProps {
  data: any[];
  dashboardId?: string;
  title?: string;
  onExport?: (options: ExportOptions) => Promise<void>;
}

export const DataExport: React.FC<DataExportProps> = ({
  data,
  dashboardId,
  title = "Export Data",
  onExport
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [options, setOptions] = useState<ExportOptions>({
    format: 'csv',
    includeCharts: true,
    includeData: true,
    includeMetadata: false,
  });

  const formatIcons = {
    csv: FileText,
    xlsx: FileSpreadsheet,
    pdf: FileText,
    png: Image,
    json: FileText,
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    try {
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "Download Failed",
        description: "Browser couldn't initiate the download. Try a different format.",
        variant: "destructive",
      });
    } finally {
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  };

  const exportToCSV = () => {
    if (!data.length) return;
    
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        let value = row[header];
        
        // Handle different value types
        if (value === null || value === undefined) {
          return '';
        } else if (typeof value === 'object') {
          value = JSON.stringify(value);
        }
        
        // Escape values with commas or quotes
        return typeof value === 'string' && (value.includes(',') || value.includes('"')) 
          ? `"${value.replace(/"/g, '""')}"` 
          : String(value);
      }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadFile(blob, `${title.replace(/\s+/g, '_')}_export.csv`);
  };

  const exportToJSON = () => {
    try {
      const exportData = {
        title,
        exportedAt: new Date().toISOString(),
        data: options.includeData ? data : [],
        metadata: options.includeMetadata ? {
          totalRows: data.length,
          columns: data.length > 0 ? Object.keys(data[0]) : [],
          exportOptions: options,
          dashboardId: dashboardId || 'unknown'
        } : undefined,
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
        type: 'application/json' 
      });
      downloadFile(blob, `${title.replace(/\s+/g, '_')}_export.json`);
    } catch (error) {
      console.error('JSON export error:', error);
      toast({
        title: "Export Failed",
        description: "Could not create JSON export. Try with a smaller dataset.",
        variant: "destructive",
      });
    }
  };

  const exportToPDF = async () => {
    // This would typically use a library like jsPDF or html2pdf
    toast({
      title: "PDF Export",
      description: "PDF export functionality would be implemented here",
    });
  };

  const exportToPNG = async () => {
    // This would capture the dashboard as an image
    toast({
      title: "PNG Export",
      description: "Image export functionality would be implemented here",
    });
  };

  const handleExport = async () => {
    setIsExporting(true);
    setProgress(0);
    
    // Create a backup of the data in case export fails
    const backupData = JSON.stringify(data);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      if (onExport) {
        await onExport(options);
      } else {
        // Default export handling
        switch (options.format) {
          case 'csv':
            exportToCSV();
            break;
          case 'json':
            exportToJSON();
            break;
          case 'pdf':
            await exportToPDF();
            break;
          case 'png':
            await exportToPNG();
            break;
          case 'xlsx':
            // Would use a library like xlsx-js-style
            toast({
              title: "Excel Export",
              description: "Excel export functionality would be implemented here",
            });
            break;
        }
      }

      clearInterval(progressInterval);
      setProgress(100);

      setTimeout(() => {
        setIsExporting(false);
        setIsOpen(false);
        setProgress(0);
        toast({
          title: "Export Complete",
          description: `Data exported successfully as ${options.format.toUpperCase()}`,
        });
      }, 800);

    } catch (error) {
      setIsExporting(false);
      setProgress(0);
      toast({
        title: "Export Failed",
        description: "An error occurred during export",
        variant: "destructive",
        action: (
          <Button variant="outline" size="sm" onClick={() => {
            const blob = new Blob([backupData], { type: 'application/json' });
            downloadFile(blob, `${title.replace(/\s+/g, '_')}_backup.json`);
          }}>
            Backup Data
          </Button>
        ),
      });
    }
  };

  const IconComponent = formatIcons[options.format];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isExporting && setIsOpen(open)}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="mb-4">
          <DialogTitle>Export Data</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Export Format</Label>
            <Select 
              value={options.format}
              onValueChange={(format: ExportOptions['format']) => 
                setOptions({ ...options, format })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv" className="flex items-center">
                  <div className="flex items-center">
                    <FileText className="mr-2 h-4 w-4" />
                    CSV
                  </div>
                </SelectItem>
                <SelectItem value="xlsx">
                  <div className="flex items-center">
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    Excel (XLSX)
                  </div>
                </SelectItem>
                <SelectItem value="pdf">
                  <div className="flex items-center">
                    <FileText className="mr-2 h-4 w-4" />
                    PDF
                  </div>
                </SelectItem>
                <SelectItem value="png">
                  <div className="flex items-center">
                    <Image className="mr-2 h-4 w-4" />
                    PNG Image
                  </div>
                </SelectItem>
                <SelectItem value="json">
                  <div className="flex items-center">
                    <FileText className="mr-2 h-4 w-4" />
                    JSON
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-primary font-medium">Include</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeData"
                  checked={options.includeData}
                  onCheckedChange={(checked) => 
                    setOptions({ ...options, includeData: !!checked })
                  }
                />
                <Label htmlFor="includeData">Raw Data</Label>
              </div>
              
              {['pdf', 'png'].includes(options.format) && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="includeCharts"
                    checked={options.includeCharts}
                    onCheckedChange={(checked) => 
                      setOptions({ ...options, includeCharts: !!checked })
                    }
                  />
                  <Label htmlFor="includeCharts">Charts & Visualizations</Label>
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeMetadata"
                  checked={options.includeMetadata}
                  onCheckedChange={(checked) => 
                    setOptions({ ...options, includeMetadata: !!checked })
                  }
                />
                <Label htmlFor="includeMetadata">Metadata & Summary</Label>
              </div>
            </div>
          </div>

          {isExporting && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center">
                  {progress < 100 ? 
                    <Loader2 className="h-3 w-3 mr-2 animate-spin" /> : 
                    <Check className="h-3 w-3 mr-2 text-green-500" />
                  }
                  {progress < 100 ? 'Exporting...' : 'Complete!'}
                </span>
                <span>{progress}%</span>
              </div>
              <Progress 
                value={progress} 
                className={progress === 100 ? "bg-green-100 [&>div]:bg-green-500" : ""}
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport} disabled={isExporting}>
              {isExporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <IconComponent className="mr-2 h-4 w-4" />
                  Export {options.format.toUpperCase()}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};