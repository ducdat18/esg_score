import type { ApiResponse, DashboardStats, IndustryStats, Company, Industry, PagedResponse, ESGRankingResponse } from '../types/api.types';

const API_BASE_URL = 'http://localhost:5000';

class DashboardService {
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    try {
      // Lấy ESG ranking để tính stats thực tế
      const [companiesResponse, esgRankingResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=1000`),
        fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=1000`)
      ]);
      
      if (!companiesResponse.ok) {
        throw new Error(`HTTP error! status: ${companiesResponse.status}`);
      }
      
      const companiesData: PagedResponse<Company> = await companiesResponse.json();
      const totalCompanies = companiesData.totalCount;
      
      let averageESGScore = 0;
      let monthlyGrowthScore = 0;

      // Nếu có dữ liệu ESG ranking, tính điểm trung bình
      if (esgRankingResponse.ok) {
        const esgData: ESGRankingResponse = await esgRankingResponse.json();
        
        if (esgData.data.length > 0) {
          const totalScore = esgData.data.reduce((sum, item) => sum + item.overallScore, 0);
          averageESGScore = Math.round((totalScore / esgData.data.length) * 10) / 10;
          
          // Tính monthly growth based on recent evaluations
          const recentEvaluations = esgData.data.filter(item => {
            const evaluatedDate = new Date(item.evaluatedAt);
            const oneMonthAgo = new Date();
            oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
            return evaluatedDate >= oneMonthAgo;
          });
          
          if (recentEvaluations.length > 0) {
            const recentAverage = recentEvaluations.reduce((sum, item) => sum + item.overallScore, 0) / recentEvaluations.length;
            monthlyGrowthScore = Math.round((recentAverage - averageESGScore) * 10) / 10;
          }
        }
      }
      
      const stats: DashboardStats = {
        totalCompanies,
        averageESGScore,
        monthlyGrowth: {
          companies: this.calculateCompanyGrowth(totalCompanies),
          averageScore: monthlyGrowthScore,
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

  private calculateCompanyGrowth(totalCompanies: number): number {
    // Giả định growth rate dựa trên số lượng công ty
    // Trong thực tế, bạn sẽ so sánh với dữ liệu tháng trước
    if (totalCompanies > 100) return 8;
    if (totalCompanies > 50) return 12;
    return 15;
  }

  async getIndustryStats(): Promise<ApiResponse<IndustryStats[]>> {
    try {
      // Get all industries
      const industriesResponse = await fetch(`${API_BASE_URL}/api/industry?pageNumber=1&pageSize=100`);
      
      if (!industriesResponse.ok) {
        throw new Error(`HTTP error! status: ${industriesResponse.status}`);
      }
      
      const industriesData: PagedResponse<Industry> = await industriesResponse.json();
      
      // Get ESG ranking data
      const esgRankingResponse = await fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=1000`);
      
      const industryStats: IndustryStats[] = [];
      
      for (const industry of industriesData.data) {
        try {
          const companiesResponse = await fetch(`${API_BASE_URL}/api/company/industry/${industry.id}`);
          
          if (companiesResponse.ok) {
            const companies: Company[] = await companiesResponse.json();
            
            let averageScore = 0;
            let topCompany = companies[0] || {} as Company;

            // Nếu có dữ liệu ESG, tính điểm trung bình cho ngành
            if (esgRankingResponse.ok) {
              const esgData: ESGRankingResponse = await esgRankingResponse.json();
              
              // Filter companies in this industry from ESG data
              const industryESGData = esgData.data.filter(item =>
                companies.some(company => company.id === item.companyId)
              );
              
              if (industryESGData.length > 0) {
                const totalScore = industryESGData.reduce((sum, item) => sum + item.overallScore, 0);
                averageScore = Math.round((totalScore / industryESGData.length) * 10) / 10;
                
                // Find top company in industry
                const topESGItem = industryESGData.reduce((max, item) =>
                  item.overallScore > max.overallScore ? item : max
                );
                
                topCompany = companies.find(c => c.id === topESGItem.companyId) || topCompany;
              }
            }
            
            industryStats.push({
              industry,
              companyCount: companies.length,
              averageScore,
              topCompany,
            });
          }
        } catch (error) {
          console.warn(`Error fetching companies for industry ${industry.name}:`, error);
        }
      }
      
      // Sort by average score descending
      industryStats.sort((a, b) => b.averageScore - a.averageScore);
      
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

  async getESGCount(): Promise<number> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=1`);
      
      if (!response.ok) {
        return 0;
      }
      
      const data: ESGRankingResponse = await response.json();
      return data.pagination.totalCount;
    } catch (error) {
      console.error('Error fetching ESG count:', error);
      return 0;
    }
  }

  // Method to get comprehensive dashboard data with ESG stats
  async getComprehensiveDashboardData(): Promise<{
    totalCompanies: number;
    totalIndustries: number;
    totalReports: number;
    totalESGEvaluations: number;
    averageESGScore: number;
    recentCompanies: Company[];
    topESGCompanies: any[];
  }> {
    try {
      const [
        companyCount,
        industryCount,
        reportCount,
        esgCount,
        recentCompaniesResponse,
        topESGResponse
      ] = await Promise.all([
        this.getCompanyCount(),
        this.getIndustryCount(),
        this.getReportSubmissionCount(),
        this.getESGCount(),
        fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=5`),
        fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=5`)
      ]);

      let recentCompanies: Company[] = [];
      if (recentCompaniesResponse.ok) {
        const companiesData: PagedResponse<Company> = await recentCompaniesResponse.json();
        recentCompanies = companiesData.data;
      }

      let topESGCompanies: any[] = [];
      let averageESGScore = 0;
      if (topESGResponse.ok) {
        const esgData: ESGRankingResponse = await topESGResponse.json();
        topESGCompanies = esgData.data;
        
        if (esgData.data.length > 0) {
          const totalScore = esgData.data.reduce((sum, item) => sum + item.overallScore, 0);
          averageESGScore = Math.round((totalScore / esgData.data.length) * 10) / 10;
        }
      }

      return {
        totalCompanies: companyCount,
        totalIndustries: industryCount,
        totalReports: reportCount,
        totalESGEvaluations: esgCount,
        averageESGScore,
        recentCompanies,
        topESGCompanies,
      };
    } catch (error) {
      console.error('Error fetching comprehensive dashboard data:', error);
      throw error;
    }
  }

  // Get trending ESG metrics
  async getTrendingESGMetrics(): Promise<{
    improvingCompanies: number;
    averageEnvironmentalScore: number;
    averageSocialScore: number;
    averageGovernanceScore: number;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=1000`);
      
      if (!response.ok) {
        return {
          improvingCompanies: 0,
          averageEnvironmentalScore: 0,
          averageSocialScore: 0,
          averageGovernanceScore: 0,
        };
      }
      
      const data: ESGRankingResponse = await response.json();
      
      if (data.data.length === 0) {
        return {
          improvingCompanies: 0,
          averageEnvironmentalScore: 0,
          averageSocialScore: 0,
          averageGovernanceScore: 0,
        };
      }

      // Calculate averages
      const totalEnv = data.data.reduce((sum, item) => sum + item.environmentalScore, 0);
      const totalSocial = data.data.reduce((sum, item) => sum + item.socialScore, 0);
      const totalGov = data.data.reduce((sum, item) => sum + item.governanceScore, 0);
      
      const count = data.data.length;
      
      // Count companies with good overall scores (>75) as "improving"
      const improvingCompanies = data.data.filter(item => item.overallScore > 75).length;

      return {
        improvingCompanies,
        averageEnvironmentalScore: Math.round((totalEnv / count) * 10) / 10,
        averageSocialScore: Math.round((totalSocial / count) * 10) / 10,
        averageGovernanceScore: Math.round((totalGov / count) * 10) / 10,
      };
    } catch (error) {
      console.error('Error fetching trending ESG metrics:', error);
      return {
        improvingCompanies: 0,
        averageEnvironmentalScore: 0,
        averageSocialScore: 0,
        averageGovernanceScore: 0,
      };
    }
  }
}

export const dashboardService = new DashboardService