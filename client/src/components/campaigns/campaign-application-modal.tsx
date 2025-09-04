import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface CampaignApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: {
    id: string;
    title: string;
    brandName: string;
    deliverables: any;
    budgetMin?: string;
    budgetMax?: string;
  } | null;
}

export function CampaignApplicationModal({ isOpen, onClose, campaign }: CampaignApplicationModalProps) {
  const [selectedDeliverables, setSelectedDeliverables] = useState<string[]>([]);
  const [proposedPrice, setProposedPrice] = useState('');
  const [pitch, setPitch] = useState('');
  const { toast } = useToast();

  const applicationMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest('POST', '/api/applications', data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Application Submitted",
        description: "Your campaign application has been submitted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/applications'] });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Application Failed",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleClose = () => {
    setSelectedDeliverables([]);
    setProposedPrice('');
    setPitch('');
    onClose();
  };

  const handleSubmit = () => {
    if (!campaign || selectedDeliverables.length === 0 || !proposedPrice) {
      toast({
        title: "Missing Information",
        description: "Please select deliverables and enter your price.",
        variant: "destructive",
      });
      return;
    }

    applicationMutation.mutate({
      campaignId: campaign.id,
      selectedDeliverables: selectedDeliverables.map(id => ({ id })),
      proposedPrice: parseFloat(proposedPrice),
      pitch: pitch || null,
    });
  };

  if (!campaign) return null;

  const deliverables = Array.isArray(campaign.deliverables) ? campaign.deliverables : [];
  const suggestedMin = campaign.budgetMin ? parseInt(campaign.budgetMin) : 500;
  const suggestedMax = campaign.budgetMax ? parseInt(campaign.budgetMax) : 2000;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md mx-4" data-testid="modal-campaign-application">
        <DialogHeader>
          <DialogTitle data-testid="text-modal-title">Apply to Campaign</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-muted rounded-lg p-3">
            <h4 className="font-medium text-foreground" data-testid="text-campaign-title">{campaign.title}</h4>
            <p className="text-sm text-muted-foreground" data-testid="text-brand-name">{campaign.brandName}</p>
          </div>
          
          <div>
            <Label className="text-sm font-medium">Select Deliverables</Label>
            <div className="space-y-2 mt-2">
              {deliverables.map((deliverable: any, index: number) => (
                <div key={index} className="flex items-center space-x-3">
                  <Checkbox
                    checked={selectedDeliverables.includes(deliverable.id || index.toString())}
                    onCheckedChange={(checked) => {
                      const id = deliverable.id || index.toString();
                      if (checked) {
                        setSelectedDeliverables([...selectedDeliverables, id]);
                      } else {
                        setSelectedDeliverables(selectedDeliverables.filter(d => d !== id));
                      }
                    }}
                    data-testid={`checkbox-deliverable-${index}`}
                  />
                  <span className="text-sm text-foreground flex-1">
                    {deliverable.type || `Deliverable ${index + 1}`}
                  </span>
                  {deliverable.price && (
                    <span className="text-sm text-muted-foreground">
                      ${deliverable.price}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <Label htmlFor="price" className="text-sm font-medium">Your Price</Label>
            <div className="flex items-center space-x-2 mt-2">
              <span className="text-sm text-muted-foreground">$</span>
              <Input
                id="price"
                type="number"
                placeholder="1200"
                value={proposedPrice}
                onChange={(e) => setProposedPrice(e.target.value)}
                data-testid="input-price"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Suggested: ${suggestedMin}-${suggestedMax} based on campaign budget
            </p>
          </div>
          
          <div>
            <Label htmlFor="pitch" className="text-sm font-medium">Pitch (Optional)</Label>
            <Textarea
              id="pitch"
              placeholder="Tell the brand why you're the perfect fit for this campaign..."
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              rows={3}
              className="mt-2 resize-none"
              data-testid="textarea-pitch"
            />
          </div>
        </div>
        
        <DialogFooter className="flex space-x-3">
          <Button 
            variant="outline" 
            onClick={handleClose}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={applicationMutation.isPending}
            className="gradient-bg hover:opacity-90"
            data-testid="button-submit-application"
          >
            {applicationMutation.isPending ? 'Submitting...' : 'Submit Application'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
