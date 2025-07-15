import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Share, Settings, Users, Download, FileImage, FileText, FileSpreadsheet, Sparkles } from "lucide-react";
import { useDashboardStore } from "@/store/dashboardStore";
import { FullPagePreview } from "./FullPagePreview";
import { DataExport } from "./advanced/DataExport";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export function DashboardHeader() {
  const { currentDashboard, dashboards } = useDashboardStore();

  const downloadAsPNG = async () => {
    if (!currentDashboard) {
      toast({
        title: "Error",
        description: "No dashboard selected for export",
        variant: "destructive",
      });
      return;
    }

    try {
      // Get the dashboard canvas element directly
      const dashboardElement = document.querySelector('[data-dashboard-canvas="true"]') as HTMLElement;
      
      if (!dashboardElement) {
        toast({
          title: "Error",
          description: "Dashboard content not found for export",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Generating Image...",
        description: "Please wait while we capture your dashboard",
      });

      // Calculate the actual content bounds
      const widgets = dashboardElement.querySelectorAll('[style*="position: absolute"]');
      let maxX = 800, maxY = 600; // minimum dimensions
      
      widgets.forEach((widget) => {
        const style = (widget as HTMLElement).style;
        const left = parseInt(style.left) || 0;
        const top = parseInt(style.top) || 0;
        const width = parseInt(style.width) || 250;
        const height = parseInt(style.height) || 120;
        
        maxX = Math.max(maxX, left + width + 40); // Add padding
        maxY = Math.max(maxY, top + height + 40);
      });

      // Wait a moment for UI updates
      await new Promise(resolve => setTimeout(resolve, 500));

      try {
        const canvas = await html2canvas(dashboardElement, {
          backgroundColor: '#0f1419',
          scale: 2,
          useCORS: true,
          allowTaint: true,
          logging: false,
          width: maxX,
          height: maxY,
          scrollX: 0,
          scrollY: 0,
          windowWidth: maxX,
          windowHeight: maxY,
          ignoreElements: (element) => {
            // Hide control elements and sidebar
            return element.classList.contains('widget-controls') || 
                   element.classList.contains('w-80') ||
                   element.closest('.widget-controls') !== null ||
                   element.closest('.w-80') !== null;
          },
          onclone: (clonedDoc, element) => {
            // Ensure proper styling and positioning
            const style = clonedDoc.createElement('style');
            style.textContent = `
              .widget-controls { display: none !important; }
              .w-80 { display: none !important; }
              * { 
                -webkit-font-smoothing: antialiased; 
                box-sizing: border-box;
              }
              body { 
                margin: 0; 
                padding: 0; 
                overflow: hidden;
              }
              [data-dashboard-canvas="true"] {
                position: relative !important;
                overflow: visible !important;
                width: ${maxX}px !important;
                height: ${maxY}px !important;
              }
            `;
            clonedDoc.head.appendChild(style);
            
            // Ensure all widgets are properly positioned
            const clonedWidgets = element.querySelectorAll('[style*="position: absolute"]');
            clonedWidgets.forEach((widget) => {
              (widget as HTMLElement).style.position = 'absolute';
              (widget as HTMLElement).style.zIndex = '1';
            });
          }
        });

        if (canvas.width === 0 || canvas.height === 0) {
          throw new Error('Canvas has zero dimensions');
        }

        const link = document.createElement('a');
        link.download = `${currentDashboard.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.png`;
        link.href = canvas.toDataURL('image/png', 1.0);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
          title: "Success!",
          description: `Dashboard downloaded as PNG (${canvas.width}x${canvas.height})`,
        });
      } catch (renderError) {
        console.error('Canvas rendering error:', renderError);
        toast({
          title: "Download Failed",
          description: "Error rendering dashboard image. Please try the JSON export instead.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('PNG download error:', error);
      toast({
        title: "Download Failed",
        description: "Could not capture dashboard as image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const downloadAsPDF = async () => {
    if (!currentDashboard) {
      toast({
        title: "Error",
        description: "No dashboard selected for export",
        variant: "destructive",
      });
      return;
    }

    try {
      // Get the dashboard canvas element directly
      const dashboardElement = document.querySelector('[data-dashboard-canvas="true"]') as HTMLElement;
      
      if (!dashboardElement) {
        toast({
          title: "Error",
          description: "Dashboard content not found for PDF export",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Generating PDF...",
        description: "Please wait while we create your PDF",
      });

      // Calculate the actual content bounds
      const widgets = dashboardElement.querySelectorAll('[style*="position: absolute"]');
      let maxX = 800, maxY = 600; // minimum dimensions
      
      widgets.forEach((widget) => {
        const style = (widget as HTMLElement).style;
        const left = parseInt(style.left) || 0;
        const top = parseInt(style.top) || 0;
        const width = parseInt(style.width) || 250;
        const height = parseInt(style.height) || 120;
        
        maxX = Math.max(maxX, left + width + 40); // Add padding
        maxY = Math.max(maxY, top + height + 40);
      });

      // Wait a moment for UI updates
      await new Promise(resolve => setTimeout(resolve, 500));

      try {
        const canvas = await html2canvas(dashboardElement, {
          backgroundColor: '#0f1419',
          scale: 1.5,
          useCORS: true,
          allowTaint: true,
          logging: false,
          width: maxX,
          height: maxY,
          scrollX: 0,
          scrollY: 0,
          windowWidth: maxX,
          windowHeight: maxY,
          ignoreElements: (element) => {
            return element.classList.contains('widget-controls') || 
                   element.classList.contains('w-80') ||
                   element.closest('.widget-controls') !== null ||
                   element.closest('.w-80') !== null;
          },
          onclone: (clonedDoc, element) => {
            // Ensure proper styling and positioning
            const style = clonedDoc.createElement('style');
            style.textContent = `
              .widget-controls { display: none !important; }
              .w-80 { display: none !important; }
              * { 
                -webkit-font-smoothing: antialiased; 
                box-sizing: border-box;
              }
              body { 
                margin: 0; 
                padding: 0; 
                overflow: hidden;
              }
              [data-dashboard-canvas="true"] {
                position: relative !important;
                overflow: visible !important;
                width: ${maxX}px !important;
                height: ${maxY}px !important;
              }
            `;
            clonedDoc.head.appendChild(style);
          }
        });

        if (canvas.width === 0 || canvas.height === 0) {
          throw new Error('Canvas has zero dimensions');
        }

        const imgData = canvas.toDataURL('image/png', 1.0);
        
        // Calculate optimal PDF dimensions maintaining aspect ratio
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;
        
        // Use A4 proportions but scale to fit content
        let pdfWidth, pdfHeight;
        if (ratio > 1.414) {
          // Wide content - use landscape A4
          pdfWidth = Math.min(imgWidth * 0.75, 1600);
          pdfHeight = pdfWidth / ratio;
        } else {
          // Tall content - use portrait A4
          pdfHeight = Math.min(imgHeight * 0.75, 1200);
          pdfWidth = pdfHeight * ratio;
        }

        const pdf = new jsPDF({
          orientation: ratio > 1.414 ? 'landscape' : 'portrait',
          unit: 'px',
          format: [pdfWidth, pdfHeight]
        });

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${currentDashboard.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);

        toast({
          title: "Success!",
          description: `Dashboard downloaded as PDF (${Math.round(pdfWidth)}x${Math.round(pdfHeight)})`,
        });
      } catch (renderError) {
        console.error('PDF rendering error:', renderError);
        toast({
          title: "PDF Generation Failed",
          description: "Error creating PDF. Try exporting as JSON instead.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('PDF download error:', error);
      toast({
        title: "Download Failed",
        description: "Could not generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const downloadAsJSON = () => {
    if (!currentDashboard) {
      toast({
        title: "Error",
        description: "No dashboard selected for export",
        variant: "destructive",
      });
      return;
    }

    try {
      const data = {
        name: currentDashboard.name,
        widgets: currentDashboard.widgets,
        exportedAt: new Date().toISOString(),
        metadata: {
          totalWidgets: currentDashboard.widgets.length,
          lastUpdated: currentDashboard.updatedAt,
          version: "1.0",
          dashboardId: currentDashboard.id
        }
      };
      
      const dataStr = JSON.stringify(data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentDashboard.name.replace(/\s+/g, '_')}_Data.json`;
      link.click();
      URL.revokeObjectURL(url);

      toast({
        title: "Success!",
        description: "Dashboard data downloaded as JSON",
      });
    } catch (error) {
      console.error('JSON export error:', error);
      toast({
        title: "Export Failed",
        description: "Could not export dashboard data. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!currentDashboard) {
    return (
      <div className="glass-card p-6 border-dashboard-border/50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-primary rounded-full animate-pulse" />
          <div>
            <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Loading Dashboard...
            </h1>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-elevated p-6 border-dashboard-border/50 backdrop-blur-[20px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 rounded-xl flex items-center justify-center shadow-glow animate-pulse">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 bg-clip-text text-transparent">
              {currentDashboard.name}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <Badge variant="secondary" className="text-xs bg-dashboard-panel border-dashboard-border">
                {currentDashboard.widgets.length} widgets
              </Badge>
              <span className="text-xs text-dashboard-text-secondary">
                Last updated {currentDashboard.updatedAt.toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <FullPagePreview />
          
          {/* Premium Download Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 text-white shadow-glow hover:shadow-xl transition-all duration-300 hover:scale-105">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="glass-card border-glass-border backdrop-blur-[20px] w-56 animate-scale-in">
              <DropdownMenuLabel className="text-dashboard-text-primary font-semibold">
                Export Dashboard
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-dashboard-border" />
              
              <DropdownMenuItem 
                onClick={downloadAsPNG}
                className="hover:bg-dashboard-accent/20 cursor-pointer transition-all duration-200 hover:translate-x-1"
              >
                <FileImage className="h-4 w-4 mr-3 text-chart-2" />
                <div>
                  <div className="font-medium">PNG Image</div>
                  <div className="text-xs text-muted-foreground">High-quality image export</div>
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuItem 
                onClick={downloadAsPDF}
                className="hover:bg-dashboard-accent/20 cursor-pointer transition-all duration-200 hover:translate-x-1"
              >
                <FileText className="h-4 w-4 mr-3 text-chart-4" />
                <div>
                  <div className="font-medium">PDF Document</div>
                  <div className="text-xs text-muted-foreground">Professional PDF report</div>
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuItem 
                onClick={downloadAsJSON}
                className="hover:bg-dashboard-accent/20 cursor-pointer transition-all duration-200 hover:translate-x-1"
              >
                <FileSpreadsheet className="h-4 w-4 mr-3 text-chart-3" />
                <div>
                  <div className="font-medium">JSON Data</div>
                  <div className="text-xs text-muted-foreground">Raw dashboard configuration</div>
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuSeparator className="bg-dashboard-border" />
              
              <DataExport 
                data={currentDashboard.widgets} 
                title={currentDashboard.name}
                dashboardId={currentDashboard.id}
              />
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="sm" className="glass-card border-glass-border hover:bg-dashboard-accent/10">
            <Users className="h-4 w-4 mr-2" />
            Collaborate
          </Button>
          
          <Button variant="outline" size="sm" className="glass-card border-glass-border hover:bg-dashboard-accent/10">
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
          
          <Button variant="outline" size="sm" className="glass-card border-glass-border hover:bg-dashboard-accent/10">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>
    </div>
  );
}