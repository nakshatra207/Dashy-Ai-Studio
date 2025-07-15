import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDashboardStore } from "@/store/dashboardStore";
import { DashboardHeader } from "@/components/DashboardHeader";
import { DashboardCanvas } from "@/components/DashboardCanvas";
import { WidgetLibrary } from "@/components/widgets/WidgetLibrary";

export default function DashboardPage() {
  const { id } = useParams();
  const { dashboards, setCurrentDashboard, currentDashboard, createDashboard } = useDashboardStore();

  useEffect(() => {
    if (id) {
      const dashboard = dashboards.find(d => d.id === id);
      if (dashboard) {
        setCurrentDashboard(dashboard);
      } else {
        // If dashboard doesn't exist, create a new one
        const newDashboard = dashboards.find(d => d.id.includes(id.split('-')[1])) || dashboards[dashboards.length - 1];
        if (newDashboard) {
          setCurrentDashboard(newDashboard);
        }
      }
    }
  }, [id, dashboards, setCurrentDashboard]);

  if (!currentDashboard) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Dashboard Not Found</h2>
          <p className="text-muted-foreground mb-4">The requested dashboard could not be found.</p>
          <button 
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        <div className="flex-1 overflow-hidden">
          <DashboardCanvas />
        </div>
      </div>

      {/* Widget Library Sidebar */}
      <div className="w-80 border-l border-border/40 bg-card/30 backdrop-blur-sm flex flex-col min-w-0">
        <div className="flex-1 overflow-y-auto p-4">
          <WidgetLibrary />
        </div>
      </div>
    </div>
  );
}