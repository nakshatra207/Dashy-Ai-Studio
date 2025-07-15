import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";
import { AuthProvider } from "@/components/auth/AuthProvider";
import Index from "./pages/Index";
import DashboardPage from "./pages/DashboardPage";
import DataPage from "./pages/DataPage";
import ExcelUploadPage from "./pages/ExcelUploadPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";
import TeamPage from "./pages/TeamPage";
import DataSourcesPage from "./pages/DataSourcesPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const DashboardLayout = ({ children }: { children: React.ReactNode }) => (
  <SidebarProvider>
    <div className="flex min-h-screen w-full">
      <AppSidebar />
      <main className="flex-1">{children}</main>
    </div>
  </SidebarProvider>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/data" element={<DataPage />} />
            <Route path="/excel-upload" element={<ExcelUploadPage />} />
            <Route path="/upload" element={<ExcelUploadPage />} />
            <Route 
              path="/analytics" 
              element={
                <DashboardLayout>
                  <AnalyticsPage />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/dashboard/:id" 
              element={
                <DashboardLayout>
                  <DashboardPage />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/settings" 
              element={
                <DashboardLayout>
                  <SettingsPage />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/team" 
              element={
                <DashboardLayout>
                  <TeamPage />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/data-sources" 
              element={
                <DashboardLayout>
                  <DataSourcesPage />
                </DashboardLayout>
              } 
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
