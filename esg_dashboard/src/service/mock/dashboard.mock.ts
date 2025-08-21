
import type { DashboardStats, IndustryStats } from '../../types/api.types';
import { mockCompanies } from './companies.mock';

export const mockDashboardStats: DashboardStats = {
  totalCompanies: 2847,
  averageESGScore: 73.2,
  monthlyGrowth: {
    companies: 12, // percentage
    averageScore: 2.1, // points
  },
};

export const mockIndustryStats: IndustryStats[] = [
  {
    industry: {
      id: 'banking',
      name: 'Ngân hàng',
      code: 'BANKING',
    },
    companyCount: 48,
    averageScore: 84.2,
    topCompany: mockCompanies[1], // Techcombank
  },
  {
    industry: {
      id: 'technology',
      name: 'Công nghệ',
      code: 'TECHNOLOGY',
    },
    companyCount: 156,
    averageScore: 78.5,
    topCompany: mockCompanies[3], // FPT
  },
  {
    industry: {
      id: 'real-estate',
      name: 'Bất động sản',
      code: 'REAL_ESTATE',
    },
    companyCount: 234,
    averageScore: 76.3,
    topCompany: mockCompanies[0], // Vingroup
  },
  {
    industry: {
      id: 'consumer',
      name: 'Tiêu dùng',
      code: 'CONSUMER',
    },
    companyCount: 198,
    averageScore: 71.8,
    topCompany: mockCompanies[5], // Masan
  },
];
