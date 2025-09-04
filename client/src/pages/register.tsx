import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation } from '@tanstack/react-query';
import { authAPI } from '@/lib/auth';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { X } from 'lucide-react';

const availableNiches = [
  'Beauty & Skincare', 'Fashion', 'Fitness & Health', 'Food & Cooking', 'Travel', 
  'Tech & Gaming', 'Lifestyle', 'Parenting', 'Home & Decor', 'Business & Finance'
];

const availableLanguages = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 
  'Hindi', 'Mandarin', 'Japanese', 'Korean', 'Arabic'
];

export default function Register() {
  const [formData, setFormData] = useState({
    legalName: '',
    stageName: '',
    bio: '',
    city: '',
    country: '',
    languages: [] as string[],
    niches: [] as string[],
  });
  
  const { updateCreator } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const createProfileMutation = useMutation({
    mutationFn: authAPI.createCreatorProfile,
    onSuccess: (creator) => {
      updateCreator(creator);
      toast({
        title: "Profile Created",
        description: "Your creator profile has been set up successfully!",
      });
      setLocation('/');
    },
    onError: () => {
      toast({
        title: "Registration Failed",
        description: "Failed to create your profile. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.legalName || !formData.stageName) {
      toast({
        title: "Missing Information",
        description: "Please fill in your legal name and stage name.",
        variant: "destructive",
      });
      return;
    }
    
    createProfileMutation.mutate(formData);
  };

  const addNiche = (niche: string) => {
    if (!formData.niches.includes(niche)) {
      setFormData({ ...formData, niches: [...formData.niches, niche] });
    }
  };

  const removeNiche = (niche: string) => {
    setFormData({ ...formData, niches: formData.niches.filter(n => n !== niche) });
  };

  const addLanguage = (language: string) => {
    if (!formData.languages.includes(language)) {
      setFormData({ ...formData, languages: [...formData.languages, language] });
    }
  };

  const removeLanguage = (language: string) => {
    setFormData({ ...formData, languages: formData.languages.filter(l => l !== language) });
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl" data-testid="text-register-title">
              Complete Your Profile
            </CardTitle>
            <p className="text-muted-foreground">
              Tell us about yourself to get started with campaigns
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="legalName">Legal Name *</Label>
                  <Input
                    id="legalName"
                    value={formData.legalName}
                    onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                    data-testid="input-legal-name"
                  />
                </div>
                <div>
                  <Label htmlFor="stageName">Stage Name *</Label>
                  <Input
                    id="stageName"
                    value={formData.stageName}
                    onChange={(e) => setFormData({ ...formData, stageName: e.target.value })}
                    data-testid="input-stage-name"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell us about your content style and audience..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  data-testid="textarea-bio"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    data-testid="input-city"
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    data-testid="input-country"
                  />
                </div>
              </div>

              <div>
                <Label>Content Niches</Label>
                <Select onValueChange={addNiche}>
                  <SelectTrigger data-testid="select-niche">
                    <SelectValue placeholder="Select your niches" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableNiches.map((niche) => (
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
                  <SelectTrigger data-testid="select-language">
                    <SelectValue placeholder="Select languages you create content in" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableLanguages.map((language) => (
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
                disabled={createProfileMutation.isPending}
                data-testid="button-create-profile"
              >
                {createProfileMutation.isPending ? 'Creating Profile...' : 'Create Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
