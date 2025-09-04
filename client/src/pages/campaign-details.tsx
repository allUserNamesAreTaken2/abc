import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ArrowLeft, Calendar, DollarSign, Users, MapPin, Eye, Heart, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { CampaignApplicationModal } from '@/components/campaigns/campaign-application-modal';
import { ProtectedRoute } from '@/components/layout/protected-route';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

export default function CampaignDetails() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const { toast } = useToast();

  const { data: campaign, isLoading } = useQuery({
    queryKey: ['/api/campaigns', id],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <ProtectedRoute requiresCreatorProfile>
        <div className="min-h-screen bg-background">
          <div className="p-4">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-muted rounded w-1/2"></div>
              <div className="h-32 bg-muted rounded"></div>
              <div className="h-24 bg-muted rounded"></div>
              <div className="h-40 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!campaign) {
    return (
      <ProtectedRoute requiresCreatorProfile>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-2">Campaign Not Found</h1>
            <p className="text-muted-foreground mb-4">This campaign may have been removed or expired.</p>
            <Button onClick={() => setLocation('/campaigns')}>
              Back to Campaigns
            </Button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const deliverables = Array.isArray(campaign.deliverables) ? campaign.deliverables : [];
  const requirements = campaign.requirements || {};
  const guidelines = campaign.guidelines || {};

  const timeToDeadline = formatDistanceToNow(new Date(campaign.deadline), { addSuffix: true });

  const handleApply = () => {
    setShowApplicationModal(true);
  };

  return (
    <ProtectedRoute requiresCreatorProfile>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
          <div className="flex items-center p-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/campaigns')}
              className="mr-3"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold text-foreground truncate" data-testid="text-campaign-title">
              {campaign.title}
            </h1>
          </div>
        </header>

        <main className="pb-6">
          {/* Campaign Hero */}
          <section className="p-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4 mb-4">
                  <img 
                    src={campaign.brandLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(campaign.brandName)}&background=8b5cf6&color=fff`}
                    alt={`${campaign.brandName} logo`} 
                    className="w-16 h-16 rounded-xl object-cover"
                    data-testid="img-brand-logo"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-foreground mb-1" data-testid="text-campaign-brand">
                          {campaign.brandName}
                        </h2>
                        <p className="text-sm text-muted-foreground">{campaign.category}</p>
                      </div>
                      <Badge 
                        className={
                          campaign.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                          campaign.priority === 'high' ? 'bg-green-100 text-green-800' :
                          'bg-blue-100 text-blue-800'
                        }
                      >
                        {campaign.priority === 'urgent' ? 'Urgent' : 
                         campaign.priority === 'high' ? 'High Fit' : 'Medium Fit'}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-4 mt-3">
                      <div className="flex items-center space-x-1">
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-foreground" data-testid="text-budget">
                          {campaign.budgetMin && campaign.budgetMax 
                            ? `$${campaign.budgetMin}-${campaign.budgetMax}`
                            : 'Budget TBD'
                          }
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground" data-testid="text-deadline">
                          Due {timeToDeadline}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 mb-4">
                  {campaign.platforms.map((platform: string) => (
                    <Badge 
                      key={platform} 
                      variant="outline"
                      className={
                        platform === 'instagram' ? 'bg-pink-100 text-pink-800' :
                        platform === 'youtube' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }
                    >
                      {platform}
                    </Badge>
                  ))}
                </div>

                <Button 
                  onClick={handleApply}
                  className="w-full gradient-bg hover:opacity-90"
                  data-testid="button-apply-campaign"
                >
                  Apply to This Campaign
                </Button>
              </CardContent>
            </Card>
          </section>

          {/* Campaign Description */}
          <section className="p-4">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Brief</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground leading-relaxed" data-testid="text-campaign-description">
                  {campaign.description}
                </p>
              </CardContent>
            </Card>
          </section>

          {/* Deliverables */}
          <section className="p-4">
            <Card>
              <CardHeader>
                <CardTitle>Required Deliverables</CardTitle>
              </CardHeader>
              <CardContent>
                {deliverables.length === 0 ? (
                  <p className="text-muted-foreground">No specific deliverables listed</p>
                ) : (
                  <div className="space-y-4">
                    {deliverables.map((deliverable: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div>
                          <h4 className="font-medium text-foreground" data-testid={`text-deliverable-${index}`}>
                            {deliverable.type || `Deliverable ${index + 1}`}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {deliverable.description || 'Standard content requirements apply'}
                          </p>
                        </div>
                        {deliverable.price && (
                          <span className="font-semibold text-foreground">
                            ${deliverable.price}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          {/* Requirements */}
          {requirements && Object.keys(requirements).length > 0 && (
            <section className="p-4">
              <Card>
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {requirements.minFollowers && (
                      <div className="flex items-center space-x-3">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">
                          Minimum {requirements.minFollowers.toLocaleString()} followers
                        </span>
                      </div>
                    )}
                    {requirements.location && (
                      <div className="flex items-center space-x-3">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">
                          Based in {requirements.location}
                        </span>
                      </div>
                    )}
                    {requirements.ageRange && (
                      <div className="flex items-center space-x-3">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-foreground">
                          Age range: {requirements.ageRange}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Content Guidelines */}
          {guidelines && Object.keys(guidelines).length > 0 && (
            <section className="p-4">
              <Card>
                <CardHeader>
                  <CardTitle>Content Guidelines</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {guidelines.hashtags && (
                      <div>
                        <Label className="text-sm font-medium">Required Hashtags</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {guidelines.hashtags.map((tag: string, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {guidelines.mentions && (
                      <div>
                        <Label className="text-sm font-medium">Required Mentions</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {guidelines.mentions.map((mention: string, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              @{mention}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {guidelines.tone && (
                      <div>
                        <Label className="text-sm font-medium">Tone & Style</Label>
                        <p className="text-sm text-foreground mt-1">{guidelines.tone}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Expected Performance */}
          <section className="p-4">
            <Card>
              <CardHeader>
                <CardTitle>Expected Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="flex items-center justify-center mb-2">
                      <Eye className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <p className="text-lg font-semibold text-foreground">10K+</p>
                    <p className="text-xs text-muted-foreground">Views</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center mb-2">
                      <Heart className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <p className="text-lg font-semibold text-foreground">500+</p>
                    <p className="text-xs text-muted-foreground">Engagements</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center mb-2">
                      <Share2 className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <p className="text-lg font-semibold text-foreground">50+</p>
                    <p className="text-xs text-muted-foreground">Shares</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Timeline */}
          <section className="p-4">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-semibold text-green-800">1</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">Application Period</h4>
                      <p className="text-sm text-muted-foreground">Submit your application and wait for selection</p>
                    </div>
                    <span className="text-xs text-muted-foreground">Now</span>
                  </div>
                  
                  <div className="ml-4">
                    <div className="w-px h-8 bg-border"></div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-semibold text-blue-800">2</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">Content Creation</h4>
                      <p className="text-sm text-muted-foreground">Create and submit drafts for approval</p>
                    </div>
                    <span className="text-xs text-muted-foreground">7 days</span>
                  </div>
                  
                  <div className="ml-4">
                    <div className="w-px h-8 bg-border"></div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-semibold text-purple-800">3</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">Go Live</h4>
                      <p className="text-sm text-muted-foreground">Publish approved content</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{timeToDeadline}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Brand Information */}
          <section className="p-4">
            <Card>
              <CardHeader>
                <CardTitle>About {campaign.brandName}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4 mb-4">
                  <img 
                    src={campaign.brandLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(campaign.brandName)}&background=8b5cf6&color=fff`}
                    alt={`${campaign.brandName} logo`} 
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <h3 className="font-medium text-foreground">{campaign.brandName}</h3>
                    <p className="text-sm text-muted-foreground">{campaign.category}</p>
                  </div>
                </div>
                <p className="text-sm text-foreground leading-relaxed">
                  {campaign.brandDescription || 'A leading brand in their industry, focused on quality and innovation.'}
                </p>
              </CardContent>
            </Card>
          </section>

          {/* Application CTA */}
          <section className="p-4">
            <div className="sticky bottom-20 z-40">
              <Card className="glass-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">Ready to apply?</p>
                      <p className="text-sm text-muted-foreground">
                        Earn {campaign.budgetMin && campaign.budgetMax 
                          ? `$${campaign.budgetMin}-${campaign.budgetMax}`
                          : 'competitive rates'
                        }
                      </p>
                    </div>
                    <Button 
                      onClick={handleApply}
                      className="gradient-bg hover:opacity-90"
                      data-testid="button-apply-bottom"
                    >
                      Apply Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        </main>

        <CampaignApplicationModal
          isOpen={showApplicationModal}
          onClose={() => setShowApplicationModal(false)}
          campaign={campaign}
        />
      </div>
    </ProtectedRoute>
  );
}
