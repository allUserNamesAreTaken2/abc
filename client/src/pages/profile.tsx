import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { MobileHeader } from '@/components/layout/mobile-header';
import { BottomNavigation } from '@/components/layout/bottom-navigation';
import { ProtectedRoute } from '@/components/layout/protected-route';
import { SocialConnect } from '@/components/profile/social-connect';
import { RateCard } from '@/components/profile/rate-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, AlertTriangle, Edit3, Camera, X } from 'lucide-react';
import { authAPI } from '@/lib/auth';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';

const availableNiches = [
  'Beauty & Skincare', 'Fashion', 'Fitness & Health', 'Food & Cooking', 'Travel', 
  'Tech & Gaming', 'Lifestyle', 'Parenting', 'Home & Decor', 'Business & Finance'
];

const availableLanguages = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 
  'Hindi', 'Mandarin', 'Japanese', 'Korean', 'Arabic'
];

export default function Profile() {
  const { creator, updateCreator } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    legalName: creator?.legalName || '',
    stageName: creator?.stageName || '',
    bio: creator?.bio || '',
    city: creator?.city || '',
    country: creator?.country || '',
    languages: creator?.languages || [],
    niches: creator?.niches || [],
  });

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['/api/creators/me'],
    enabled: !!creator,
  });

  const updateProfileMutation = useMutation({
    mutationFn: authAPI.updateProfile,
    onSuccess: (data) => {
      updateCreator(data);
      setIsEditing(false);
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/creators/me'] });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const addNiche = (niche: string) => {
    if (!formData.niches.includes(niche)) {
      setFormData({ ...formData, niches: [...formData.niches, niche] });
    }
  };

  const removeNiche = (niche: string) => {
    setFormData({ ...formData, niches: formData.niches.filter((n: string) => n !== niche) });
  };

  const addLanguage = (language: string) => {
    if (!formData.languages.includes(language)) {
      setFormData({ ...formData, languages: [...formData.languages, language] });
    }
  };

  const removeLanguage = (language: string) => {
    setFormData({ ...formData, languages: formData.languages.filter((l: string) => l !== language) });
  };

  const getKycStatusBadge = () => {
    switch (creator?.kycStatus) {
      case 'verified':
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Verified
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-amber-100 text-amber-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-red-100 text-red-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Not Started
          </Badge>
        );
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute requiresCreatorProfile>
        <div className="min-h-screen bg-background">
          <MobileHeader />
          <main className="pb-20 p-4">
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
          </main>
          <BottomNavigation />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiresCreatorProfile>
      <div className="min-h-screen bg-background">
        <MobileHeader />
        
        <main className="pb-20">
          <Tabs defaultValue="profile" className="w-full">
            <div className="sticky top-16 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
              <TabsList className="w-full h-12 p-1 m-4 grid grid-cols-4">
                <TabsTrigger value="profile" className="text-xs" data-testid="tab-profile">Profile</TabsTrigger>
                <TabsTrigger value="social" className="text-xs" data-testid="tab-social">Social</TabsTrigger>
                <TabsTrigger value="rates" className="text-xs" data-testid="tab-rates">Rates</TabsTrigger>
                <TabsTrigger value="settings" className="text-xs" data-testid="tab-settings">Settings</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="profile" className="p-4 space-y-4">
              {/* Profile Header */}
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="relative inline-block mb-4">
                    <Avatar className="w-24 h-24 mx-auto">
                      <AvatarImage src={creator?.profilePicture} alt="Profile" />
                      <AvatarFallback className="text-2xl">
                        {creator?.stageName?.charAt(0) || 'C'}
                      </AvatarFallback>
                    </Avatar>
                    <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center border-2 border-background">
                      <Camera className="w-4 h-4 text-primary-foreground" />
                    </button>
                  </div>
                  <h2 className="text-xl font-semibold text-foreground mb-1" data-testid="text-stage-name">
                    {creator?.stageName || 'Creator'}
                  </h2>
                  <p className="text-sm text-muted-foreground mb-4" data-testid="text-legal-name">
                    {creator?.legalName || 'Legal Name Not Set'}
                  </p>
                  <div className="flex justify-center">
                    {getKycStatusBadge()}
                  </div>
                </CardContent>
              </Card>

              {/* Profile Form */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Profile Information</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (isEditing) {
                          setFormData({
                            legalName: creator?.legalName || '',
                            stageName: creator?.stageName || '',
                            bio: creator?.bio || '',
                            city: creator?.city || '',
                            country: creator?.country || '',
                            languages: creator?.languages || [],
                            niches: creator?.niches || [],
                          });
                        }
                        setIsEditing(!isEditing);
                      }}
                      data-testid="button-edit-profile"
                    >
                      <Edit3 className="w-4 h-4 mr-1" />
                      {isEditing ? 'Cancel' : 'Edit'}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="legalName">Legal Name</Label>
                        <Input
                          id="legalName"
                          value={isEditing ? formData.legalName : creator?.legalName || 'Not set'}
                          onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                          disabled={!isEditing}
                          data-testid="input-edit-legal-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="stageName">Stage Name</Label>
                        <Input
                          id="stageName"
                          value={isEditing ? formData.stageName : creator?.stageName || 'Not set'}
                          onChange={(e) => setFormData({ ...formData, stageName: e.target.value })}
                          disabled={!isEditing}
                          data-testid="input-edit-stage-name"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={isEditing ? formData.bio : creator?.bio || 'Tell us about your content...'}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        disabled={!isEditing}
                        rows={3}
                        data-testid="textarea-edit-bio"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={isEditing ? formData.city : creator?.city || 'Not set'}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          disabled={!isEditing}
                          data-testid="input-edit-city"
                        />
                      </div>
                      <div>
                        <Label htmlFor="country">Country</Label>
                        <Input
                          id="country"
                          value={isEditing ? formData.country : creator?.country || 'Not set'}
                          onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                          disabled={!isEditing}
                          data-testid="input-edit-country"
                        />
                      </div>
                    </div>

                    {isEditing && (
                      <>
                        <div>
                          <Label>Content Niches</Label>
                          <Select onValueChange={addNiche}>
                            <SelectTrigger data-testid="select-edit-niche">
                              <SelectValue placeholder="Add a niche" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableNiches.filter(n => !formData.niches.includes(n)).map((niche) => (
                                <SelectItem key={niche} value={niche}>{niche}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {formData.niches.map((niche) => (
                              <Badge key={niche} variant="secondary" className="flex items-center gap-1">
                                {niche}
                                <X 
                                  className="w-3 h-3 cursor-pointer" 
                                  onClick={() => removeNiche(niche)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label>Languages</Label>
                          <Select onValueChange={addLanguage}>
                            <SelectTrigger data-testid="select-edit-language">
                              <SelectValue placeholder="Add a language" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableLanguages.filter(l => !formData.languages.includes(l)).map((language) => (
                                <SelectItem key={language} value={language}>{language}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {formData.languages.map((language) => (
                              <Badge key={language} variant="secondary" className="flex items-center gap-1">
                                {language}
                                <X 
                                  className="w-3 h-3 cursor-pointer" 
                                  onClick={() => removeLanguage(language)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <Button 
                          type="submit" 
                          className="w-full gradient-bg hover:opacity-90"
                          disabled={updateProfileMutation.isPending}
                          data-testid="button-save-profile"
                        >
                          {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                        </Button>
                      </>
                    )}

                    {!isEditing && (
                      <div className="space-y-3">
                        <div>
                          <Label>Content Niches</Label>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {creator?.niches?.length ? creator.niches.map((niche: string) => (
                              <Badge key={niche} variant="outline">{niche}</Badge>
                            )) : (
                              <p className="text-sm text-muted-foreground">No niches selected</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <Label>Languages</Label>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {creator?.languages?.length ? creator.languages.map((language: string) => (
                              <Badge key={language} variant="outline">{language}</Badge>
                            )) : (
                              <p className="text-sm text-muted-foreground">No languages selected</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </form>
                </CardContent>
              </Card>

              {/* KYC Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Verification Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        creator?.kycStatus === 'verified' ? 'bg-green-100' : 'bg-amber-100'
                      }`}>
                        {creator?.kycStatus === 'verified' ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-foreground">Document Verification</h3>
                        <p className="text-sm text-muted-foreground">
                          {creator?.kycStatus === 'verified' 
                            ? 'All documents verified' 
                            : 'Verification required for payments'
                          }
                        </p>
                      </div>
                    </div>
                    {getKycStatusBadge()}
                  </div>
                  {creator?.kycStatus !== 'verified' && (
                    <Button className="w-full mt-4 gradient-bg hover:opacity-90" data-testid="button-start-kyc">
                      Start Verification
                    </Button>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="social" className="p-4">
              <SocialConnect />
            </TabsContent>

            <TabsContent value="rates" className="p-4">
              <RateCard />
            </TabsContent>

            <TabsContent value="settings" className="p-4 space-y-4">
              {/* Notification Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Campaign Invitations</Label>
                        <p className="text-sm text-muted-foreground">Get notified when you receive campaign invites</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Payment Updates</Label>
                        <p className="text-sm text-muted-foreground">Get notified about payment status changes</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Campaign Deadlines</Label>
                        <p className="text-sm text-muted-foreground">Reminders for upcoming deadlines</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Account Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-change-phone">
                    Change Phone Number
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-privacy">
                    Privacy Settings
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-destructive" data-testid="button-logout">
                    Sign Out
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>

        <BottomNavigation />
      </div>
    </ProtectedRoute>
  );
}
