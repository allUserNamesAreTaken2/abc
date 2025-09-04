import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';

interface CampaignFiltersProps {
  activeFilters: {
    platforms: string[];
    category?: string;
    budgetRange?: string;
    timeline?: string;
  };
  onFilterChange: (filters: any) => void;
}

const platformOptions = ['instagram', 'youtube', 'tiktok'];
const categoryOptions = ['Beauty & Fashion', 'Fitness', 'Tech', 'Lifestyle', 'Food'];
const budgetRanges = ['$0-500', '$500-2000', '$2000-5000', '$5000+'];
const timelines = ['This Week', 'This Month', 'Next Month'];

export function CampaignFilters({ activeFilters, onFilterChange }: CampaignFiltersProps) {
  const togglePlatform = (platform: string) => {
    const platforms = activeFilters.platforms.includes(platform)
      ? activeFilters.platforms.filter(p => p !== platform)
      : [...activeFilters.platforms, platform];
    onFilterChange({ ...activeFilters, platforms });
  };

  const setCategory = (category: string) => {
    const newCategory = activeFilters.category === category ? undefined : category;
    onFilterChange({ ...activeFilters, category: newCategory });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">New Opportunities</h2>
        <Button variant="ghost" size="sm" data-testid="button-filters">
          <Filter className="w-4 h-4 mr-1" />
          Filters
        </Button>
      </div>

      <div className="flex space-x-2 overflow-x-auto pb-2">
        {platformOptions.map((platform) => (
          <Badge
            key={platform}
            variant={activeFilters.platforms.includes(platform) ? "default" : "outline"}
            className="flex-shrink-0 cursor-pointer"
            onClick={() => togglePlatform(platform)}
            data-testid={`filter-platform-${platform}`}
          >
            {platform}
          </Badge>
        ))}
        
        {categoryOptions.map((category) => (
          <Badge
            key={category}
            variant={activeFilters.category === category ? "default" : "outline"}
            className="flex-shrink-0 cursor-pointer"
            onClick={() => setCategory(category)}
            data-testid={`filter-category-${category}`}
          >
            {category}
          </Badge>
        ))}
        
        {budgetRanges.map((range) => (
          <Badge
            key={range}
            variant={activeFilters.budgetRange === range ? "default" : "outline"}
            className="flex-shrink-0 cursor-pointer"
            onClick={() => onFilterChange({ ...activeFilters, budgetRange: range === activeFilters.budgetRange ? undefined : range })}
            data-testid={`filter-budget-${range}`}
          >
            {range}
          </Badge>
        ))}
      </div>
    </div>
  );
}
