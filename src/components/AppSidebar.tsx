import { useState } from "react";
import { LayoutDashboard, Plus, Settings, BarChart3, Users, Database, FileSpreadsheet } from "lucide-react";
import { NavLink } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useDashboardStore } from "@/store/dashboardStore";

const menuItems = [
  { title: "Dashboards", url: "/", icon: LayoutDashboard },
  { title: "Excel Upload", url: "/excel-upload", icon: FileSpreadsheet },
  { title: "Data Sources", url: "/data", icon: Database },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Team", url: "/team", icon: Users },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { dashboards, createDashboard } = useDashboardStore();

  const handleCreateDashboard = () => {
    const name = `Dashboard ${dashboards.length + 1}`;
    createDashboard(name);
  };

  return (
    <Sidebar className="border-r border-border/40">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
            <LayoutDashboard className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-lg">DashBuilder</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={({ isActive }) => 
                        isActive 
                          ? "bg-primary text-primary-foreground font-medium" 
                          : "hover:bg-accent hover:text-accent-foreground"
                      }
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <div className="flex items-center justify-between">
            <SidebarGroupLabel>My Dashboards</SidebarGroupLabel>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCreateDashboard}
              className="h-6 w-6 p-0 hover:bg-primary hover:text-primary-foreground"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {dashboards.map((dashboard) => (
                <SidebarMenuItem key={dashboard.id}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={`/dashboard/${dashboard.id}`}
                      className="hover:bg-accent hover:text-accent-foreground"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span>{dashboard.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}