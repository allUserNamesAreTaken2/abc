import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MobileHeader } from '@/components/layout/mobile-header';
import { BottomNavigation } from '@/components/layout/bottom-navigation';
import { ProtectedRoute } from '@/components/layout/protected-route';
import { CampaignCard } from '@/components/campaigns/campaign-card';
import { CampaignApplicationModal } from '@/components/campaigns/campaign-application-modal';
import { CampaignFilters } from '@/components/campaigns/campaign-filters';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';

export default function Campaigns() {
  const [selectedCampaign, setSelectedCampaign] = useState<any>(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [filters, setFilters] = useState({
    platforms: [],
    category: undefined,
    budgetRange: undefined,
    timeline: undefined,
  });

  const { data: campaigns, isLoading } = useQuery({
    queryKey: ['/api/campaigns', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.platforms.length > 0) params.append('platforms', filters.platforms.join(','));
      
      const response = await fetch(`/api/campaigns?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      return response.json();
    },
  });

  const handleApplyCampaign = (campaignId: string) => {
    const campaign = campaigns?.find((c: any) => c.id === campaignId);
    if (campaign) {
      setSelectedCampaign(campaign);
      setShowApplicationModal(true);
    }
  };

  const renderSkeletonCards = () => (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-start space-x-3 mb-3">
            <Skeleton className="w-12 h-12 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="w-16 h-6 rounded-full" />
          </div>
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3 mb-4" />
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <Skeleton className="w-16 h-6 rounded" />
              <Skeleton className="w-20 h-6 rounded" />
            </div>
            <Skeleton className="w-20 h-8 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <ProtectedRoute requiresCreatorProfile>
      <div className="min-h-screen bg-background">
        <MobileHeader />
        
        <main className="pb-20">
          <section className="p-4 space-y-4">
            <CampaignFilters 
              activeFilters={filters}
              onFilterChange={setFilters}
            />

            {isLoading ? renderSkeletonCards() : (
              <>
                {campaigns?.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No campaigns found</h3>
                    <p className="text-muted-foreground mb-4">
                      Try adjusting your filters or check back later for new opportunities.
                    </p>
                    <Button 
                      onClick={() => setFilters({ platforms: [], category: undefined, budgetRange: undefined, timeline: undefined })}
                      data-testid="button-clear-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {campaigns?.map((campaign: any) => (
                      <CampaignCard
                        key={campaign.id}
                        campaign={campaign}
                        onApply={handleApplyCampaign}
                      />
                    ))}
                    
                    <div className="text-center pt-4">
                      <Button 
                        variant="outline"
                        data-testid="button-load-more"
                      >
                        Load More Campaigns
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </main>

        <BottomNavigation />
        
        <CampaignApplicationModal
          isOpen={showApplicationModal}
          onClose={() => setShowApplicationModal(false)}
          campaign={selectedCampaign}
        />
      </div>
    </ProtectedRoute>
  );
}
