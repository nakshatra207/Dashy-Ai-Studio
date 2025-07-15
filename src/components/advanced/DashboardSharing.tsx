import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Share2, Copy, Mail, Link2, Calendar as CalendarIcon, Eye, Lock, Globe } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface ShareSettings {
  isPublic: boolean;
  requirePassword: boolean;
  password?: string;
  expiresAt?: Date;
  allowComments: boolean;
  allowDownload: boolean;
}

interface DashboardSharingProps {
  dashboardId: string;
  dashboardTitle: string;
}

export const DashboardSharing: React.FC<DashboardSharingProps> = ({
  dashboardId,
  dashboardTitle
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareSettings, setShareSettings] = useState<ShareSettings>({
    isPublic: false,
    requirePassword: false,
    allowComments: true,
    allowDownload: true,
  });
  const [loading, setLoading] = useState(false);

  const generateShareToken = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const createShare = async () => {
    setLoading(true);
    try {
      const token = generateShareToken();
      const passwordHash = shareSettings.requirePassword && shareSettings.password 
        ? btoa(shareSettings.password) 
        : null;

      const { error } = await supabase
        .from('dashboard_shares')
        .insert({
          dashboard_id: dashboardId,
          share_token: token,
          expires_at: shareSettings.expiresAt?.toISOString(),
          password_hash: passwordHash,
        });

      if (error) throw error;

      setShareToken(token);
      toast({
        title: "Share Link Created",
        description: "Your dashboard can now be accessed via the share link",
      });
    } catch (error) {
      toast({
        title: "Failed to Create Share",
        description: "An error occurred while creating the share link",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to Clipboard",
        description: "Share link has been copied to your clipboard",
      });
    } catch (error) {
      toast({
        title: "Failed to Copy",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const shareUrl = shareToken 
    ? `${window.location.origin}/shared/${shareToken}`
    : '';

  const shareViaEmail = () => {
    const subject = `Dashboard: ${dashboardTitle}`;
    const body = `I've shared a dashboard with you: ${shareUrl}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="mr-2 h-4 w-4" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Share Dashboard</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="settings" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="share" disabled={!shareToken}>Share</TabsTrigger>
          </TabsList>

          <TabsContent value="settings" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Public Access</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow anyone with the link to view
                  </p>
                </div>
                <Switch
                  checked={shareSettings.isPublic}
                  onCheckedChange={(checked) => 
                    setShareSettings({ ...shareSettings, isPublic: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Password Protection</Label>
                  <p className="text-sm text-muted-foreground">
                    Require password to access
                  </p>
                </div>
                <Switch
                  checked={shareSettings.requirePassword}
                  onCheckedChange={(checked) => 
                    setShareSettings({ ...shareSettings, requirePassword: checked })
                  }
                />
              </div>

              {shareSettings.requirePassword && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={shareSettings.password || ''}
                    onChange={(e) => 
                      setShareSettings({ ...shareSettings, password: e.target.value })
                    }
                    placeholder="Enter password"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Expiration Date (Optional)</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {shareSettings.expiresAt ? (
                        format(shareSettings.expiresAt, "PPP")
                      ) : (
                        "No expiration"
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={shareSettings.expiresAt}
                      onSelect={(date) => 
                        setShareSettings({ ...shareSettings, expiresAt: date })
                      }
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Allow Downloads</Label>
                  <p className="text-sm text-muted-foreground">
                    Viewers can export data
                  </p>
                </div>
                <Switch
                  checked={shareSettings.allowDownload}
                  onCheckedChange={(checked) => 
                    setShareSettings({ ...shareSettings, allowDownload: checked })
                  }
                />
              </div>

              <Button onClick={createShare} disabled={loading} className="w-full">
                {loading ? "Creating..." : "Create Share Link"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="share" className="space-y-4">
            {shareToken && (
              <>
                <div className="space-y-2">
                  <Label>Share Link</Label>
                  <div className="flex gap-2">
                    <Input value={shareUrl} readOnly />
                    <Button 
                      size="icon" 
                      variant="outline"
                      onClick={() => copyToClipboard(shareUrl)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={shareViaEmail} className="flex-1">
                    <Mail className="mr-2 h-4 w-4" />
                    Email
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => copyToClipboard(shareUrl)}
                    className="flex-1"
                  >
                    <Link2 className="mr-2 h-4 w-4" />
                    Copy Link
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Share Settings</Label>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant={shareSettings.isPublic ? "default" : "secondary"}>
                      {shareSettings.isPublic ? (
                        <>
                          <Globe className="mr-1 h-3 w-3" />
                          Public
                        </>
                      ) : (
                        <>
                          <Eye className="mr-1 h-3 w-3" />
                          Private
                        </>
                      )}
                    </Badge>
                    {shareSettings.requirePassword && (
                      <Badge variant="outline">
                        <Lock className="mr-1 h-3 w-3" />
                        Password Protected
                      </Badge>
                    )}
                    {shareSettings.expiresAt && (
                      <Badge variant="outline">
                        Expires {format(shareSettings.expiresAt, "MMM dd")}
                      </Badge>
                    )}
                  </div>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};