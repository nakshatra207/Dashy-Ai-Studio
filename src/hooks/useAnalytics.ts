import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';

interface AnalyticsEvent {
  event_type: 'view' | 'interaction' | 'export' | 'share' | 'click' | 'scroll';
  event_data: Record<string, any>;
  dashboard_id?: string;
}

export const useAnalytics = () => {
  const { user } = useAuth();

  const trackEvent = useCallback(async (event: AnalyticsEvent) => {
    if (!user) return;

    try {
      const eventData = {
        user_id: user.id,
        event_type: event.event_type,
        event_data: event.event_data,
        dashboard_id: event.dashboard_id,
        session_id: getSessionId(),
        user_agent: navigator.userAgent,
        created_at: new Date().toISOString(),
      };

      // Track locally first for immediate response
      const localEvents = getLocalEvents();
      localEvents.push(eventData);
      localStorage.setItem('analytics_events', JSON.stringify(localEvents.slice(-100))); // Keep last 100 events

      // Send to Supabase
      await supabase.from('analytics_events').insert(eventData);
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }, [user]);

  const trackPageView = useCallback((page: string, dashboardId?: string) => {
    trackEvent({
      event_type: 'view',
      event_data: { page, timestamp: Date.now() },
      dashboard_id: dashboardId,
    });
  }, [trackEvent]);

  const trackInteraction = useCallback((element: string, action: string, dashboardId?: string) => {
    trackEvent({
      event_type: 'interaction',
      event_data: { element, action, timestamp: Date.now() },
      dashboard_id: dashboardId,
    });
  }, [trackEvent]);

  const trackExport = useCallback((format: string, dashboardId?: string) => {
    trackEvent({
      event_type: 'export',
      event_data: { format, timestamp: Date.now() },
      dashboard_id: dashboardId,
    });
  }, [trackEvent]);

  const trackShare = useCallback((method: string, dashboardId?: string) => {
    trackEvent({
      event_type: 'share',
      event_data: { method, timestamp: Date.now() },
      dashboard_id: dashboardId,
    });
  }, [trackEvent]);

  // Auto-track scroll depth
  useEffect(() => {
    let maxScrollDepth = 0;
    let scrollTimeout: NodeJS.Timeout;

    const handleScroll = () => {
      const scrollDepth = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      );
      
      if (scrollDepth > maxScrollDepth) {
        maxScrollDepth = scrollDepth;
      }

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        if (maxScrollDepth > 0) {
          trackEvent({
            event_type: 'scroll',
            event_data: { max_depth: maxScrollDepth, timestamp: Date.now() },
          });
        }
      }, 1000);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, [trackEvent]);

  return {
    trackEvent,
    trackPageView,
    trackInteraction,
    trackExport,
    trackShare,
  };
};

function getSessionId(): string {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = Math.random().toString(36).substring(2, 15);
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
}

function getLocalEvents(): any[] {
  try {
    return JSON.parse(localStorage.getItem('analytics_events') || '[]');
  } catch {
    return [];
  }
}