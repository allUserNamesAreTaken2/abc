import { db } from './db';
import { campaigns, users, creators } from '@shared/schema';

async function seedDatabase() {
  console.log('Seeding database...');

  // Create sample campaigns
  const sampleCampaigns = [
    {
      title: 'Summer Fashion Collection Launch',
      description: 'Showcase our new summer collection featuring sustainable fabrics and trending styles. Create authentic content showing how you style our pieces for different occasions.',
      brandName: 'StyleCo',
      brandLogo: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200&h=200&fit=crop&crop=center',
      category: 'Fashion',
      platforms: ['instagram', 'tiktok'],
      deliverables: [
        { type: 'Instagram Post', description: '1 feed post showcasing outfit', price: 500 },
        { type: 'Instagram Story', description: '3-5 story slides with styling tips', price: 200 },
        { type: 'TikTok Video', description: 'Outfit transition or styling video', price: 800 }
      ],
      budgetMin: '500',
      budgetMax: '1500',
      requirements: {
        minFollowers: 10000,
        location: 'United States',
        ageRange: '18-35'
      },
      guidelines: {
        hashtags: ['StyleCoSummer', 'SustainableFashion', 'OOTD'],
        mentions: ['@styleco_official'],
        tone: 'Casual, authentic, and relatable. Show real styling scenarios.'
      },
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      status: 'active',
      priority: 'high',
      eligibilityRules: {
        platforms: ['instagram', 'tiktok'],
        minEngagement: 3.5,
        categories: ['fashion', 'lifestyle']
      }
    },
    {
      title: 'Protein Smoothie Recipe Challenge',
      description: 'Create delicious and nutritious smoothie recipes using our new protein powder. Show the preparation process and taste test your creation!',
      brandName: 'FitNutrition',
      brandLogo: 'https://images.unsplash.com/photo-1594736797933-d0710ba2adf0?w=200&h=200&fit=crop&crop=center',
      category: 'Fitness & Health',
      platforms: ['instagram', 'youtube', 'tiktok'],
      deliverables: [
        { type: 'Instagram Reel', description: 'Recipe preparation and taste test', price: 600 },
        { type: 'YouTube Short', description: 'Quick recipe tutorial', price: 400 },
        { type: 'Instagram Post', description: 'Final smoothie photo with recipe', price: 300 }
      ],
      budgetMin: '300',
      budgetMax: '1300',
      requirements: {
        minFollowers: 5000,
        location: 'North America',
        ageRange: '21-45'
      },
      guidelines: {
        hashtags: ['FitNutritionChallenge', 'ProteinSmoothie', 'HealthyRecipes'],
        mentions: ['@fitnutrition'],
        tone: 'Energetic and health-focused. Emphasize taste and nutrition benefits.'
      },
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
      status: 'active',
      priority: 'medium',
      eligibilityRules: {
        platforms: ['instagram', 'youtube', 'tiktok'],
        minEngagement: 2.5,
        categories: ['fitness', 'food', 'health']
      }
    },
    {
      title: 'Tech Product Unboxing & Review',
      description: 'Unbox and review our latest wireless earbuds. Highlight key features like noise cancellation, battery life, and sound quality.',
      brandName: 'AudioTech',
      brandLogo: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200&h=200&fit=crop&crop=center',
      category: 'Tech & Gaming',
      platforms: ['youtube', 'instagram'],
      deliverables: [
        { type: 'YouTube Video', description: 'Full unboxing and review (5-10 min)', price: 1200 },
        { type: 'Instagram Reel', description: 'Quick feature highlights', price: 400 },
        { type: 'Instagram Story', description: 'Behind-the-scenes content', price: 150 }
      ],
      budgetMin: '800',
      budgetMax: '1750',
      requirements: {
        minFollowers: 15000,
        location: 'Global',
        ageRange: '16-40'
      },
      guidelines: {
        hashtags: ['AudioTechReview', 'WirelessEarbuds', 'TechReview'],
        mentions: ['@audiotech_official'],
        tone: 'Informative and honest. Focus on real-world usage scenarios.'
      },
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      status: 'active',
      priority: 'urgent',
      eligibilityRules: {
        platforms: ['youtube', 'instagram'],
        minEngagement: 4.0,
        categories: ['tech', 'lifestyle']
      }
    },
    {
      title: 'Home Decor Styling Tips',
      description: 'Style a room using our home decor products. Show before and after transformations and share your styling tips with your audience.',
      brandName: 'CozyHome',
      brandLogo: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=200&h=200&fit=crop&crop=center',
      category: 'Home & Decor',
      platforms: ['instagram', 'pinterest'],
      deliverables: [
        { type: 'Instagram Post', description: 'Before and after room transformation', price: 400 },
        { type: 'Instagram Story', description: 'Styling process and tips', price: 200 },
        { type: 'Pinterest Pin', description: 'Styled room inspiration', price: 100 }
      ],
      budgetMin: '400',
      budgetMax: '700',
      requirements: {
        minFollowers: 8000,
        location: 'United States, Canada',
        ageRange: '25-50'
      },
      guidelines: {
        hashtags: ['CozyHomeDecor', 'HomeDecorTips', 'InteriorDesign'],
        mentions: ['@cozyhome'],
        tone: 'Warm and inspirational. Focus on creating cozy, livable spaces.'
      },
      deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000), // 18 days from now
      status: 'active',
      priority: 'medium',
      eligibilityRules: {
        platforms: ['instagram', 'pinterest'],
        minEngagement: 3.0,
        categories: ['home', 'lifestyle']
      }
    },
    {
      title: 'Travel Destination Showcase',
      description: 'Showcase our travel booking platform by planning and documenting a weekend getaway. Highlight the booking process and your travel experience.',
      brandName: 'WanderBookings',
      brandLogo: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=200&h=200&fit=crop&crop=center',
      category: 'Travel',
      platforms: ['instagram', 'youtube', 'tiktok'],
      deliverables: [
        { type: 'Instagram Post', description: 'Destination highlight with booking CTA', price: 500 },
        { type: 'YouTube Video', description: 'Full travel vlog featuring the platform', price: 1000 },
        { type: 'TikTok Video', description: 'Quick travel tips or destination reveal', price: 600 }
      ],
      budgetMin: '1000',
      budgetMax: '2100',
      requirements: {
        minFollowers: 20000,
        location: 'Global',
        ageRange: '18-45'
      },
      guidelines: {
        hashtags: ['WanderBookings', 'TravelGoals', 'WeekendGetaway'],
        mentions: ['@wanderbookings'],
        tone: 'Adventurous and inspiring. Show genuine travel experiences.'
      },
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      status: 'active',
      priority: 'high',
      eligibilityRules: {
        platforms: ['instagram', 'youtube', 'tiktok'],
        minEngagement: 5.0,
        categories: ['travel', 'lifestyle']
      }
    }
  ];

  try {
    await db.insert(campaigns).values(sampleCampaigns);
    console.log('✅ Sample campaigns created successfully');
  } catch (error) {
    console.error('❌ Error creating sample campaigns:', error);
  }

  console.log('Database seeding completed');
}

// Run the seed function
seedDatabase().catch(console.error);