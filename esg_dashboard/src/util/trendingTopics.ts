import type { Company, ReportSubmission } from "../types/api.types";

export interface TrendingTopic {
  topic: string;
  mentions: number;
  trend: 'up' | 'down' | 'stable';
  growth: number; // percentage change
}

// ESG-related keywords and their weights
const ESG_KEYWORDS = {
  // Environmental keywords
  'Net Zero': 3,
  'Carbon Neutral': 3,
  'Renewable Energy': 2.5,
  'Sustainability': 2,
  'Green Finance': 2,
  'Climate Change': 2,
  'Carbon Footprint': 1.5,
  'Clean Energy': 1.5,
  'Environmental Impact': 1,
  
  // Social keywords
  'Social Impact': 2.5,
  'Community Investment': 2,
  'Employee Wellbeing': 2,
  'Diversity & Inclusion': 2,
  'Human Rights': 1.5,
  'Supply Chain Ethics': 1.5,
  'Stakeholder Engagement': 1,
  
  // Governance keywords
  'ESG Compliance': 3,
  'Corporate Governance': 2.5,
  'Risk Management': 2,
  'Transparency': 2,
  'Board Diversity': 1.5,
  'Ethics & Integrity': 1.5,
  'Data Security': 1,
};

// Industry-specific topic multipliers
const INDUSTRY_MULTIPLIERS = {
  'BANK': {
    'Green Finance': 2,
    'ESG Compliance': 1.5,
    'Risk Management': 1.5,
  },
  'TECH': {
    'Data Security': 2,
    'Clean Energy': 1.5,
    'Employee Wellbeing': 1.5,
  },
  'REAL': {
    'Sustainability': 2,
    'Environmental Impact': 1.5,
    'Community Investment': 1.5,
  },
  'RETL': {
    'Supply Chain Ethics': 2,
    'Social Impact': 1.5,
    'Sustainability': 1.5,
  },
};

export function generateTrendingTopics(
  companies: Company[],
  submissions?: ReportSubmission[]
): TrendingTopic[] {
  const topicCounts: Record<string, { count: number; industries: string[] }> = {};

  // Initialize topic counts
  Object.keys(ESG_KEYWORDS).forEach(topic => {
    topicCounts[topic] = { count: 0, industries: [] };
  });

  // Calculate mentions based on companies
  companies.forEach(company => {
    const industryCode = company.industryCode || 'GENERAL';
    const companyWeight = getCompanyWeight(company);

    Object.entries(ESG_KEYWORDS).forEach(([topic, baseWeight]) => {
      // Calculate industry-specific multiplier
      const industryMultiplier = 
        INDUSTRY_MULTIPLIERS[industryCode as keyof typeof INDUSTRY_MULTIPLIERS]?.[topic] || 1;
      
      // Since we don't have ESG scores yet, use a base weight
      const baseInfluence = 0.5;
      
      // Calculate final weight
      const finalWeight = baseWeight * industryMultiplier * baseInfluence * companyWeight;
      
      topicCounts[topic].count += finalWeight;
      if (!topicCounts[topic].industries.includes(industryCode)) {
        topicCounts[topic].industries.push(industryCode);
      }
    });
  });

  // Add submission-based trends if available
  if (submissions) {
    submissions
      .filter(s => s.status === 'completed')
      .forEach(submission => {
        // Recent submissions get higher weight for trending
        const daysSinceSubmission = 
          (Date.now() - new Date(submission.submittedAt).getTime()) / (1000 * 60 * 60 * 24);
        const recencyMultiplier = Math.max(0.1, 1 - daysSinceSubmission / 30); // Decay over 30 days

        Object.keys(ESG_KEYWORDS).forEach(topic => {
          const typedTopic = topic as keyof typeof ESG_KEYWORDS;
          topicCounts[typedTopic].count += ESG_KEYWORDS[typedTopic] * recencyMultiplier * 0.5;
        });
      });
  }

  // Convert to trending topics array
  const trendingTopics: TrendingTopic[] = Object.entries(topicCounts)
    .map(([topic, data]) => ({
      topic,
      mentions: Math.round(data.count),
      trend: calculateTrend(topic, data.count),
      growth: calculateGrowth(topic, data.count),
    }))
    .filter(topic => topic.mentions > 0)
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, 10); // Top 10 trending topics

  return trendingTopics;
}

function getCompanyWeight(company: Company): number {
  // Base weight for all companies
  const baseWeight = 1;
  
  // Verified companies get bonus weight
  const verificationBonus = company.isVerified ? 0.5 : 0;
  
  // Recent companies get bonus weight (if updated recently)
  const now = new Date();
  const updatedAt = new Date(company.updatedAt);
  const diffInDays = (now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60 * 24);
  const recentUpdateBonus = diffInDays <= 30 ? 0.3 : 0;
  
  return baseWeight + verificationBonus + recentUpdateBonus;
}

function calculateTrend(topic: string, currentCount: number): 'up' | 'down' | 'stable' {
  // Simulate trend calculation based on topic type and current popularity
  const trendSeed = hashString(topic) % 100;
  
  if (currentCount > 100) {
    return trendSeed > 70 ? 'up' : trendSeed < 20 ? 'down' : 'stable';
  } else if (currentCount > 50) {
    return trendSeed > 60 ? 'up' : trendSeed < 30 ? 'down' : 'stable';
  } else {
    return trendSeed > 50 ? 'up' : 'stable';
  }
}

function calculateGrowth(topic: string, currentCount: number): number {
  // Simulate growth percentage based on trending status
  const growthSeed = hashString(topic + 'growth') % 100;
  
  if (currentCount > 100) {
    return growthSeed > 50 ? 5 + (growthSeed % 20) : -(growthSeed % 10);
  } else if (currentCount > 50) {
    return growthSeed > 40 ? 10 + (growthSeed % 30) : -(growthSeed % 15);
  } else {
    return growthSeed > 30 ? 15 + (growthSeed % 40) : 0;
  }
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

// Format trending topics for display
export function formatTrendingTopics(topics: TrendingTopic[]): string[] {
  return topics
    .slice(0, 6) // Top 6 for display
    .map(topic => {
      const trendIcon = topic.trend === 'up' ? '📈' : topic.trend === 'down' ? '📉' : '📊';
      return `${trendIcon} ${topic.topic}`;
    });
}

// Get trending topics by category
export function getTrendingByCategory(topics: TrendingTopic[]): {
  environmental: TrendingTopic[];
  social: TrendingTopic[];
  governance: TrendingTopic[];
} {
  const environmental = topics.filter(t => 
    ['Net Zero', 'Carbon Neutral', 'Renewable Energy', 'Sustainability', 'Green Finance', 'Climate Change'].includes(t.topic)
  );
  
  const social = topics.filter(t => 
    ['Social Impact', 'Community Investment', 'Employee Wellbeing', 'Diversity & Inclusion', 'Human Rights'].includes(t.topic)
  );
  
  const governance = topics.filter(t => 
    ['ESG Compliance', 'Corporate Governance', 'Risk Management', 'Transparency', 'Board Diversity'].includes(t.topic)
  );

  return { environmental, social, governance };
}

// Create default trending topics when no data is available
export function getDefaultTrendingTopics(): TrendingTopic[] {
  const defaultTopics = [
    'Net Zero', 'Sustainability', 'ESG Compliance', 'Social Impact', 
    'Green Finance', 'Corporate Governance', 'Risk Management', 
    'Diversity & Inclusion', 'Climate Change', 'Transparency'
  ];

  return defaultTopics.map((topic, index) => ({
    topic,
    mentions: Math.floor(Math.random() * 50) + 10, // Random mentions between 10-60
    trend: index % 3 === 0 ? 'up' : index % 3 === 1 ? 'down' : 'stable',
    growth: index % 3 === 0 ? Math.floor(Math.random() * 20) + 5 : 
            index % 3 === 1 ? -(Math.floor(Math.random() * 10) + 1) : 0,
  }));
}