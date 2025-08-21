import type { Company, ESGRanking } from "../../types/api.types";

export const mockCompanies: Company[] = [
  {
    id: '1',
    name: 'Vingroup JSC',
    slug: 'vingroup',
    logo: '',
    industry: { 
      id: 'real-estate',
      name: 'Bất động sản', 
      code: 'REAL_ESTATE' 
    },
    esgScore: {
      overall: 92,
      environmental: 89,
      social: 94,
      governance: 93,
      lastUpdated: new Date('2024-06-10'),
      confidence: 0.95,
    },
    lastUpdated: new Date('2024-06-10'),
  },
  {
    id: '2',
    name: 'Techcombank',
    slug: 'techcombank',
    logo: '',
    industry: { 
      id: 'banking',
      name: 'Ngân hàng', 
      code: 'BANKING' 
    },
    esgScore: {
      overall: 89,
      environmental: 87,
      social: 91,
      governance: 90,
      lastUpdated: new Date('2024-06-08'),
      confidence: 0.93,
    },
    lastUpdated: new Date('2024-06-08'),
  },
  {
    id: '3',
    name: 'Vietcombank',
    slug: 'vietcombank',
    logo: '',
    industry: { 
      id: 'banking',
      name: 'Ngân hàng', 
      code: 'BANKING' 
    },
    esgScore: {
      overall: 87,
      environmental: 85,
      social: 88,
      governance: 89,
      lastUpdated: new Date('2024-06-07'),
      confidence: 0.91,
    },
    lastUpdated: new Date('2024-06-07'),
  },
  {
    id: '4',
    name: 'FPT Corporation',
    slug: 'fpt',
    logo: '',
    industry: { 
      id: 'technology',
      name: 'Công nghệ', 
      code: 'TECHNOLOGY' 
    },
    esgScore: {
      overall: 85,
      environmental: 82,
      social: 87,
      governance: 86,
      lastUpdated: new Date('2024-06-06'),
      confidence: 0.89,
    },
    lastUpdated: new Date('2024-06-06'),
  },
  {
    id: '5',
    name: 'Vinhomes JSC',
    slug: 'vinhomes',
    logo: '',
    industry: { 
      id: 'real-estate',
      name: 'Bất động sản', 
      code: 'REAL_ESTATE' 
    },
    esgScore: {
      overall: 83,
      environmental: 80,
      social: 85,
      governance: 84,
      lastUpdated: new Date('2024-06-05'),
      confidence: 0.87,
    },
    lastUpdated: new Date('2024-06-05'),
  },
  // Add more companies...
  {
    id: '6',
    name: 'Masan Group',
    slug: 'masan',
    logo: '',
    industry: { 
      id: 'consumer',
      name: 'Tiêu dùng', 
      code: 'CONSUMER' 
    },
    esgScore: {
      overall: 81,
      environmental: 78,
      social: 83,
      governance: 82,
      lastUpdated: new Date('2024-06-04'),
      confidence: 0.85,
    },
    lastUpdated: new Date('2024-06-04'),
  },
];

export const generateMockRankings = (): ESGRanking[] => {
  return mockCompanies.map((company, index) => ({
    rank: index + 1,
    company,
    esgScore: company.esgScore,
    industryRank: getIndustryRank(company.industry.code, index + 1),
  }));
};

const getIndustryRank = (industryCode: string, globalRank: number): number => {
  const industryRanks: Record<string, number[]> = {
    'REAL_ESTATE': [1, 2],
    'BANKING': [1, 2, 3, 4, 5, 6, 7],
    'TECHNOLOGY': [1, 2, 3, 4],
    'CONSUMER': [1, 2, 3],
  };
  
  const ranks = industryRanks[industryCode] || [1];
  const companyIndexInIndustry = mockCompanies
    .filter(c => c.industry.code === industryCode)
    .findIndex(c => c.esgScore.overall === mockCompanies[globalRank - 1]?.esgScore.overall);
  
  return ranks[companyIndexInIndustry] || 1;
};