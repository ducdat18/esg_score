import type { ApiResponse, DashboardStats, IndustryStats, Company, Industry, PagedResponse } from '../types/api.types';

const API_BASE_URL = 'http://localhost:5066';

class DashboardService {
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    try {
      // Get all companies to calculate stats
      const companiesResponse = await fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=1000`);
      
      if (!companiesResponse.ok) {
        throw new Error(`HTTP error! status: ${companiesResponse.status}`);
      }
      
      const companiesData: PagedResponse<Company> = await companiesResponse.json();
      
      // Calculate basic stats from companies data
      const totalCompanies = companiesData.totalCount;
      
      // For now, we'll return mock stats since we don't have ESG scores yet
      // This will be replaced with actual ESG analytics later
      const stats: DashboardStats = {
        totalCompanies,
        averageESGScore: 0, // Will be calculated from actual ESG scores later
        monthlyGrowth: {
          companies: 8, // This would come from comparing with previous month's data
          averageScore: 0, // Will be calculated from actual ESG scores later
        },
      };
      
      return {
        data: stats,
        message: 'Dashboard statistics retrieved successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  }

  async getIndustryStats(): Promise<ApiResponse<IndustryStats[]>> {
    try {
      // Get all industries
      const industriesResponse = await fetch(`${API_BASE_URL}/api/industry?pageNumber=1&pageSize=100`);
      
      if (!industriesResponse.ok) {
        throw new Error(`HTTP error! status: ${industriesResponse.status}`);
      }
      
      const industriesData: PagedResponse<Industry> = await industriesResponse.json();
      
      // Get companies for each industry
      const industryStats: IndustryStats[] = [];
      
      for (const industry of industriesData.data) {
        try {
          const companiesResponse = await fetch(`${API_BASE_URL}/api/company/industry/${industry.id}`);
          
          if (companiesResponse.ok) {
            const companies: Company[] = await companiesResponse.json();
            
            // For now, we'll use basic stats since we don't have ESG scores
            // This will be enhanced with actual ESG data later
            industryStats.push({
              industry,
              companyCount: companies.length,
              averageScore: 0, // Will be calculated from actual ESG scores later
              topCompany: companies[0] || {} as Company, // First company as placeholder
            });
          }
        } catch (error) {
          console.warn(`Error fetching companies for industry ${industry.name}:`, error);
        }
      }
      
      return {
        data: industryStats,
        message: 'Industry statistics retrieved successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching industry stats:', error);
      throw error;
    }
  }

  async getCompanyCount(): Promise<number> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=1`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: PagedResponse<Company> = await response.json();
      return data.totalCount;
    } catch (error) {
      console.error('Error fetching company count:', error);
      return 0;
    }
  }

  async getIndustryCount(): Promise<number> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/industry?pageNumber=1&pageSize=1`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: PagedResponse<Industry> = await response.json();
      return data.totalCount;
    } catch (error) {
      console.error('Error fetching industry count:', error);
      return 0;
    }
  }

  async getReportSubmissionCount(): Promise<number> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reportsubmission?pageNumber=1&pageSize=1`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: PagedResponse<any> = await response.json();
      return data.totalCount;
    } catch (error) {
      console.error('Error fetching report submission count:', error);
      return 0;
    }
  }

  // Method to get comprehensive dashboard data
  async getComprehensiveDashboardData(): Promise<{
    totalCompanies: number;
    totalIndustries: number;
    totalReports: number;
    recentCompanies: Company[];
  }> {
    try {
      const [
        companyCount,
        industryCount,
        reportCount,
        recentCompaniesResponse
      ] = await Promise.all([
        this.getCompanyCount(),
        this.getIndustryCount(),
        this.getReportSubmissionCount(),
        fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=5`)
      ]);

      let recentCompanies: Company[] = [];
      if (recentCompaniesResponse.ok) {
        const companiesData: PagedResponse<Company> = await recentCompaniesResponse.json();
        recentCompanies = companiesData.data;
      }

      return {
        totalCompanies: companyCount,
        totalIndustries: industryCount,
        totalReports: reportCount,
        recentCompanies,
      };
    } catch (error) {
      console.error('Error fetching comprehensive dashboard data:', error);
      throw error;
    }
  }
}

export const dashboardService = new DashboardService();