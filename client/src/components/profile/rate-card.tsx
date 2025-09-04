import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { authAPI } from '@/lib/auth';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';

interface RateCardItem {
  platform: string;
  deliverable: string;
  price: number;
  currency: string;
}

const platforms = [
  { id: 'instagram', name: 'Instagram' },
  { id: 'youtube', name: 'YouTube' },
  { id: 'tiktok', name: 'TikTok' }
];
const deliverableTypes = {
  instagram: ['Post', 'Story', 'Reel', 'IGTV', 'Live Session'],
  youtube: ['Short Video', 'Long Video', 'Live Stream', 'Community Post'],
  tiktok: ['Video', 'Live Stream', 'Brand Takeover'],
};

export function RateCard() {
  const { creator, updateCreator } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [rates, setRates] = useState<RateCardItem[]>(
    creator?.rateCard || []
  );
  const [newRate, setNewRate] = useState({
    platform: '',
    deliverable: '',
    price: '',
    currency: 'USD',
  });

  const updateRatesMutation = useMutation({
    mutationFn: async (rateCard: RateCardItem[]) => {
      return authAPI.updateProfile({ rateCard });
    },
    onSuccess: (data) => {
      updateCreator(data);
      setIsEditing(false);
      toast({
        title: "Rate Card Updated",
        description: "Your rates have been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/creators/me'] });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update rate card. Please try again.",
        variant: "destructive",
      });
    }
  });

  const addRate = () => {
    if (!newRate.platform || !newRate.deliverable || !newRate.price) {
      toast({
        title: "Missing Information",
        description: "Please fill in all rate details.",
        variant: "destructive",
      });
      return;
    }

    const rateItem: RateCardItem = {
      platform: newRate.platform,
      deliverable: newRate.deliverable,
      price: parseFloat(newRate.price),
      currency: newRate.currency,
    };

    setRates([...rates, rateItem]);
    setNewRate({ platform: '', deliverable: '', price: '', currency: 'USD' });
  };

  const removeRate = (index: number) => {
    setRates(rates.filter((_, i) => i !== index));
  };

  const updateRate = (index: number, field: keyof RateCardItem, value: any) => {
    const updatedRates = rates.map((rate, i) => 
      i === index ? { ...rate, [field]: value } : rate
    );
    setRates(updatedRates);
  };

  const handleSave = () => {
    updateRatesMutation.mutate(rates);
  };

  const handleCancel = () => {
    setRates(creator?.rateCard || []);
    setIsEditing(false);
  };

  const getDeliverableOptions = () => {
    if (!newRate.platform) return [];
    return (deliverableTypes as any)[newRate.platform] || [];
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Rate Card</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
              data-testid="button-edit-rates"
            >
              <Edit3 className="w-4 h-4 mr-1" />
              {isEditing ? 'Cancel' : 'Edit'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {rates.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No rates set yet</p>
              <Button 
                onClick={() => setIsEditing(true)}
                className="gradient-bg hover:opacity-90"
              >
                Add Your First Rate
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {rates.map((rate, index) => (
                <div key={index} className="relative p-3 bg-muted rounded-lg">
                  {isEditing && (
                    <button
                      onClick={() => removeRate(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
                      data-testid={`button-remove-rate-${index}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Badge variant="outline" className="text-xs">
                        {rate.platform}
                      </Badge>
                    </div>
                    
                    {isEditing ? (
                      <div className="space-y-2">
                        <Input
                          value={rate.deliverable}
                          onChange={(e) => updateRate(index, 'deliverable', e.target.value)}
                          className="text-center"
                          data-testid={`input-deliverable-${index}`}
                        />
                        <div className="flex items-center space-x-1">
                          <span className="text-sm">$</span>
                          <Input
                            type="number"
                            value={rate.price}
                            onChange={(e) => updateRate(index, 'price', parseFloat(e.target.value) || 0)}
                            className="text-center"
                            data-testid={`input-price-${index}`}
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm text-muted-foreground" data-testid={`text-deliverable-${index}`}>
                          {rate.deliverable}
                        </p>
                        <p className="font-semibold text-foreground" data-testid={`text-price-${index}`}>
                          ${rate.price}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {isEditing && (
            <>
              {/* Add New Rate Form */}
              <div className="mt-6 p-4 border border-border rounded-lg">
                <h4 className="font-medium text-foreground mb-3">Add New Rate</h4>
                <div className="space-y-3">
                  <div>
                    <Label>Platform</Label>
                    <Select value={newRate.platform} onValueChange={(value) => setNewRate({ ...newRate, platform: value, deliverable: '' })}>
                      <SelectTrigger data-testid="select-new-platform">
                        <SelectValue placeholder="Select platform" />
                      </SelectTrigger>
                      <SelectContent>
                        {platforms.map((platform) => (
                          <SelectItem key={platform.id} value={platform.id}>
                            {platform.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Deliverable Type</Label>
                    <Select 
                      value={newRate.deliverable} 
                      onValueChange={(value) => setNewRate({ ...newRate, deliverable: value })}
                      disabled={!newRate.platform}
                    >
                      <SelectTrigger data-testid="select-new-deliverable">
                        <SelectValue placeholder="Select deliverable type" />
                      </SelectTrigger>
                      <SelectContent>
                        {getDeliverableOptions().map((type: string) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Price (USD)</Label>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-muted-foreground">$</span>
                      <Input
                        type="number"
                        placeholder="250"
                        value={newRate.price}
                        onChange={(e) => setNewRate({ ...newRate, price: e.target.value })}
                        data-testid="input-new-rate-price"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={addRate}
                    size="sm"
                    className="w-full"
                    data-testid="button-add-rate"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Rate
                  </Button>
                </div>
              </div>

              {/* Save/Cancel Actions */}
              <div className="flex space-x-3 mt-6">
                <Button 
                  variant="outline" 
                  onClick={handleCancel}
                  className="flex-1"
                  data-testid="button-cancel-rates"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave}
                  disabled={updateRatesMutation.isPending}
                  className="flex-1 gradient-bg hover:opacity-90"
                  data-testid="button-save-rates"
                >
                  {updateRatesMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Rate Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>• Set competitive rates based on your audience size and engagement</p>
            <p>• Consider additional costs for usage rights and exclusivity</p>
            <p>• You can always negotiate rates during campaign applications</p>
            <p>• Update your rates regularly based on your growth</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
