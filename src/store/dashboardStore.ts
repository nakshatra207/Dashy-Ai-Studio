import { create } from 'zustand';

export interface Widget {
  id: string;
  type: 'chart' | 'table' | 'kpi' | 'text' | 'analytics' | 'correlation' | 'statistical' | 'distribution' | 'timeseries' | 'multivariate' | 'specialized';
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  data?: any;
  config?: any;
  category?: 'univariate' | 'bivariate' | 'multivariate' | 'timeseries' | 'correlation' | 'specialized';
}

export interface Dashboard {
  id: string;
  name: string;
  widgets: Widget[];
  createdAt: Date;
  updatedAt: Date;
}

interface DashboardStore {
  dashboards: Dashboard[];
  currentDashboard: Dashboard | null;
  draggedWidget: Widget | null;
  
  // Actions
  createDashboard: (name: string) => string;
  setCurrentDashboard: (dashboard: Dashboard) => void;
  addWidget: (widget: Omit<Widget, 'id'>) => void;
  addAnalyticsWidget: (widgetType: string, analysis: any, config?: any) => void;
  updateWidget: (id: string, updates: Partial<Widget>) => void;
  removeWidget: (id: string) => void;
  setDraggedWidget: (widget: Widget | null) => void;
  deleteDashboard: (id: string) => void;
}

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  dashboards: [
    {
      id: 'demo-dashboard',
      name: 'Demo Dashboard',
      widgets: [
        {
          id: 'widget-1',
          type: 'kpi',
          title: 'Total Revenue',
          position: { x: 20, y: 20 },
          size: { width: 250, height: 120 },
          data: { value: '$24,598', change: '+12.5%', trend: 'up' }
        },
        {
          id: 'widget-2',
          type: 'chart',
          title: 'Sales Overview',
          position: { x: 290, y: 20 },
          size: { width: 400, height: 250 },
          data: [
            { name: 'Jan', value: 4000 },
            { name: 'Feb', value: 3000 },
            { name: 'Mar', value: 5000 },
            { name: 'Apr', value: 4500 },
            { name: 'May', value: 6000 },
            { name: 'Jun', value: 5500 }
          ]
        },
        {
          id: 'widget-3',
          type: 'kpi',
          title: 'Active Users',
          position: { x: 20, y: 160 },
          size: { width: 250, height: 120 },
          data: { value: '1,847', change: '+8.2%', trend: 'up' }
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ],
  currentDashboard: {
    id: 'demo-dashboard',
    name: 'Demo Dashboard',
    widgets: [
      {
        id: 'widget-1',
        type: 'kpi',
        title: 'Total Revenue',
        position: { x: 20, y: 20 },
        size: { width: 250, height: 120 },
        data: { value: '$24,598', change: '+12.5%', trend: 'up' }
      },
      {
        id: 'widget-2',
        type: 'chart',
        title: 'Sales Overview',
        position: { x: 290, y: 20 },
        size: { width: 400, height: 250 },
        data: [
          { name: 'Jan', value: 4000 },
          { name: 'Feb', value: 3000 },
          { name: 'Mar', value: 5000 },
          { name: 'Apr', value: 4500 },
          { name: 'May', value: 6000 },
          { name: 'Jun', value: 5500 }
        ]
      },
      {
        id: 'widget-3',
        type: 'kpi',
        title: 'Active Users',
        position: { x: 20, y: 160 },
        size: { width: 250, height: 120 },
        data: { value: '1,847', change: '+8.2%', trend: 'up' }
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  draggedWidget: null,

  createDashboard: (name: string) => {
    const newDashboard: Dashboard = {
      id: `dashboard-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      widgets: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    set((state) => ({
      dashboards: [...state.dashboards, newDashboard],
      currentDashboard: newDashboard
    }));
    
    return newDashboard.id;
  },

  setCurrentDashboard: (dashboard: Dashboard) => {
    set({ currentDashboard: dashboard });
  },

  addWidget: (widget: Omit<Widget, 'id'>) => {
    const { currentDashboard } = get();
    if (!currentDashboard) return;

    const newWidget: Widget = {
      ...widget,
      id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    const updatedDashboard = {
      ...currentDashboard,
      widgets: [...currentDashboard.widgets, newWidget],
      updatedAt: new Date()
    };

    set((state) => ({
      currentDashboard: updatedDashboard,
      dashboards: state.dashboards.map(d => 
        d.id === currentDashboard.id ? updatedDashboard : d
      )
    }));
  },

  updateWidget: (id: string, updates: Partial<Widget>) => {
    const { currentDashboard } = get();
    if (!currentDashboard) return;

    const updatedDashboard = {
      ...currentDashboard,
      widgets: currentDashboard.widgets.map(w => 
        w.id === id ? { ...w, ...updates } : w
      ),
      updatedAt: new Date()
    };

    set((state) => ({
      currentDashboard: updatedDashboard,
      dashboards: state.dashboards.map(d => 
        d.id === currentDashboard.id ? updatedDashboard : d
      )
    }));
  },

  removeWidget: (id: string) => {
    const { currentDashboard } = get();
    if (!currentDashboard) return;

    const updatedDashboard = {
      ...currentDashboard,
      widgets: currentDashboard.widgets.filter(w => w.id !== id),
      updatedAt: new Date()
    };

    set((state) => ({
      currentDashboard: updatedDashboard,
      dashboards: state.dashboards.map(d => 
        d.id === currentDashboard.id ? updatedDashboard : d
      )
    }));
  },

  deleteDashboard: (id: string) => {
    set((state) => {
      const updatedDashboards = state.dashboards.filter(d => d.id !== id);
      const newCurrentDashboard = state.currentDashboard?.id === id 
        ? (updatedDashboards.length > 0 ? updatedDashboards[0] : null)
        : state.currentDashboard;
      
      return {
        dashboards: updatedDashboards,
        currentDashboard: newCurrentDashboard
      };
    });
  },

  setDraggedWidget: (widget: Widget | null) => {
    set({ draggedWidget: widget });
  },

  addAnalyticsWidget: (widgetType: string, analysis: any, config?: any) => {
    const { currentDashboard } = get();
    if (!currentDashboard) return;

    const existingWidgets = currentDashboard.widgets;
    const gridSize = 20;
    
    // Calculate position to avoid overlaps
    let x = gridSize;
    let y = gridSize;
    
    // Find a free position
    let positionFound = false;
    while (!positionFound) {
      const defaultSize = { width: 400, height: 300 };
      const overlapping = existingWidgets.some(widget => {
        const widgetRight = widget.position.x + widget.size.width;
        const widgetBottom = widget.position.y + widget.size.height;
        const newRight = x + defaultSize.width;
        const newBottom = y + defaultSize.height;
        
        return !(x >= widgetRight || newRight <= widget.position.x || 
                y >= widgetBottom || newBottom <= widget.position.y);
      });
      
      if (!overlapping) {
        positionFound = true;
      } else {
        x += defaultSize.width + gridSize;
        if (x > 1000) {
          x = gridSize;
          y += defaultSize.height + gridSize;
        }
      }
    }

    const widget: Widget = {
      id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: widgetType as any,
      title: config?.title || `${widgetType.charAt(0).toUpperCase() + widgetType.slice(1)} Analysis`,
      position: { x, y },
      size: { width: 400, height: 300 },
      data: analysis,
      config: config,
      category: config?.category || 'analytics'
    };

    const updatedDashboard = {
      ...currentDashboard,
      widgets: [...currentDashboard.widgets, widget],
      updatedAt: new Date()
    };

    set((state) => ({
      currentDashboard: updatedDashboard,
      dashboards: state.dashboards.map(d => 
        d.id === currentDashboard.id ? updatedDashboard : d
      )
    }));
  }
}));