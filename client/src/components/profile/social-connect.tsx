import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Instagram, Youtube, Music } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';

interface SocialAccount {
  id: string;
  platform: string;
  handle: string;
  isConnected: boolean;
  followers?: number;
}

export function SocialConnect() {
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');
  const [handle, setHandle] = useState('');
  const { toast } = useToast();

  const { data: socialAccounts, isLoading } = useQuery({
    queryKey: ['/api/creators/me'],
    select: (data: any) => data?.socialAccounts || [],
  });

  const connectAccountMutation = useMutation({
    mutationFn: async (data: { platform: string; handle: string }) => {
      const res = await apiRequest('POST', '/api/social-accounts', data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Account Connected",
        description: "Social media account connected successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/creators/me'] });
      setShowConnectModal(false);
      setHandle('');
      setSelectedPlatform('');
    },
    onError: () => {
      toast({
        title: "Connection Failed",
        description: "Failed to connect social media account.",
        variant: "destructive",
      });
    }
  });

  const platforms = [
    {
      id: 'instagram',
      name: 'Instagram',
      icon: Instagram,
      color: 'bg-pink-100 text-pink-600',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      icon: Youtube,
      color: 'bg-red-100 text-red-600',
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      icon: Music,
      color: 'bg-gray-100 text-gray-600',
    },
  ];

  const getConnectedAccount = (platformId: string) => {
    return socialAccounts?.find((account: SocialAccount) => account.platform === platformId);
  };

  const handleConnect = (platformId: string) => {
    setSelectedPlatform(platformId);
    setShowConnectModal(true);
  };

  const handleSubmitConnection = () => {
    if (!selectedPlatform || !handle) {
      toast({
        title: "Missing Information",
        description: "Please enter your account handle.",
        variant: "destructive",
      });
      return;
    }

    connectAccountMutation.mutate({
      platform: selectedPlatform,
      handle: handle.replace('@', ''), // Remove @ if user includes it
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Connected Accounts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {platforms.map((platform) => {
            const connectedAccount = getConnectedAccount(platform.id);
            const Icon = platform.icon;
            
            return (
              <div key={platform.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${platform.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground" data-testid={`text-platform-${platform.id}`}>
                      {platform.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {connectedAccount ? `@${connectedAccount.handle}` : 'Not connected'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {connectedAccount ? (
                    <>
                      <Badge className="bg-green-100 text-green-800">Connected</Badge>
                      {connectedAccount.followers && (
                        <span className="text-sm text-muted-foreground" data-testid={`text-followers-${platform.id}`}>
                          {connectedAccount.followers.toLocaleString()}
                        </span>
                      )}
                    </>
                  ) : (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleConnect(platform.id)}
                      data-testid={`button-connect-${platform.id}`}
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* OAuth Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Why Connect Your Accounts?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>• Get matched with campaigns that fit your audience</p>
            <p>• Show brands your authentic engagement rates</p>
            <p>• Auto-fill application details with your stats</p>
            <p>• Track campaign performance automatically</p>
          </div>
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <p className="text-xs text-foreground">
              <strong>Privacy:</strong> We only access basic profile information and engagement metrics. 
              We never post on your behalf or access private messages.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Connect Account Modal */}
      <Dialog open={showConnectModal} onOpenChange={setShowConnectModal}>
        <DialogContent className="max-w-md mx-4" data-testid="modal-connect-social">
          <DialogHeader>
            <DialogTitle>Connect {platforms.find(p => p.id === selectedPlatform)?.name}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter your {platforms.find(p => p.id === selectedPlatform)?.name} username or handle
            </p>
            
            <div>
              <Label htmlFor="handle">Username/Handle</Label>
              <Input
                id="handle"
                placeholder="@username"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                data-testid="input-social-handle"
              />
            </div>
            
            <div className="text-xs text-muted-foreground p-3 bg-muted rounded-lg">
              <p className="mb-2"><strong>We'll access:</strong></p>
              <p>• Basic profile information</p>
              <p>• Follower count and engagement metrics</p>
              <p>• Recent post performance data</p>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowConnectModal(false)}
              data-testid="button-cancel-connect"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitConnection}
              disabled={connectAccountMutation.isPending}
              className="gradient-bg hover:opacity-90"
              data-testid="button-confirm-connect"
            >
              {connectAccountMutation.isPending ? 'Connecting...' : 'Connect Account'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
