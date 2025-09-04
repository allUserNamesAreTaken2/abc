import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DollarSign, Clock, MapPin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface CampaignCardProps {
  campaign: {
    id: string;
    title: string;
    brandName: string;
    brandLogo?: string;
    description: string;
    budgetMin?: string;
    budgetMax?: string;
    deadline: string;
    platforms: string[];
    category: string;
    priority: string;
  };
  onApply: (campaignId: string) => void;
}

export function CampaignCard({ campaign, onApply }: CampaignCardProps) {
  const getPriorityBadge = () => {
    switch (campaign.priority) {
      case 'urgent':
        return <Badge variant="destructive" className="text-xs">Urgent</Badge>;
      case 'high':
        return <Badge className="bg-green-100 text-green-800 text-xs">High Fit</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs">Medium Fit</Badge>;
    }
  };

  const formatBudget = () => {
    if (campaign.budgetMin && campaign.budgetMax) {
      return `$${campaign.budgetMin}-${campaign.budgetMax}`;
    }
    return 'Budget TBD';
  };

  const timeToDeadline = formatDistanceToNow(new Date(campaign.deadline), { addSuffix: true });

  return (
    <Card className="campaign-card" data-testid={`card-campaign-${campaign.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <img 
              src={campaign.brandLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(campaign.brandName)}&background=8b5cf6&color=fff`}
              alt={`${campaign.brandName} logo`} 
              className="w-12 h-12 rounded-lg object-cover"
            />
            <div>
              <h3 className="font-semibold text-foreground" data-testid={`text-campaign-title-${campaign.id}`}>
                {campaign.title}
              </h3>
              <p className="text-sm text-muted-foreground" data-testid={`text-brand-name-${campaign.id}`}>
                {campaign.brandName}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end space-y-1">
            {getPriorityBadge()}
          </div>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4" data-testid={`text-description-${campaign.id}`}>
          {campaign.description}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground" data-testid={`text-budget-${campaign.id}`}>
                {formatBudget()}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground" data-testid={`text-deadline-${campaign.id}`}>
                Due {timeToDeadline}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {campaign.platforms.map((platform) => (
              <Badge 
                key={platform} 
                variant="outline" 
                className={cn(
                  "text-xs",
                  platform === 'instagram' && "bg-pink-100 text-pink-800",
                  platform === 'youtube' && "bg-red-100 text-red-800",
                  platform === 'tiktok' && "bg-gray-100 text-gray-800"
                )}
              >
                {platform}
              </Badge>
            ))}
          </div>
          <Button 
            onClick={() => onApply(campaign.id)}
            className="gradient-bg hover:opacity-90"
            data-testid={`button-apply-${campaign.id}`}
          >
            Apply Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
