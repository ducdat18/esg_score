import type { 
  ApiResponse, 
  Company, 
  ESGRanking, 
  PagedResponse,
  ESGRankingResponse,
  ESGRankingItem,
  CompanyESGAnalytics 
} from '../types/api.types';

const API_BASE_URL = 'http://localhost:5066';

class CompaniesService {
  async getTopCompanies(limit: number = 5): Promise<ApiResponse<Company[]>> {
    try {
      // Use ESG ranking to get top companies with actual ESG scores
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ESGRankingResponse = await response.json();
      
      // Convert ranking data to Company format
      const companies: Company[] = data.data.map(item => ({
        id: item.companyId,
        name: item.companyName,
        slug: item.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        industryId: '',
        isVerified: item.isVerified,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
        email: '',
        phone: '',
        esgScore: {
          id: item.companyId,
          overall: item.overallScore,
          environmental: item.environmentalScore,
          social: item.socialScore,
          governance: item.governanceScore,
        }
      }));
      
      return {
        data: companies,
        message: 'Top companies retrieved successfully',
        success: true,
        pagination: {
          currentPage: data.pagination.currentPage,
          totalPages: data.pagination.totalPages,
          totalItems: data.pagination.totalCount,
          itemsPerPage: data.pagination.pageSize,
        },
      };
    } catch (error) {
      console.error('Error fetching top companies:', error);
      // Fallback to regular companies endpoint if ESG data not available
      return this.getFallbackTopCompanies(limit);
    }
  }

  async getCompanyRankings(
    searchTerm?: string,
    page: number = 1,
    limit: number = 20
  ): Promise<ApiResponse<ESGRanking[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=${page}&pageSize=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ESGRankingResponse = await response.json();
      
      // Convert to ESGRanking format
      let rankings: ESGRanking[] = data.data.map(item => ({
        rank: item.rank,
        company: {
          id: item.companyId,
          name: item.companyName,
          slug: item.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          industryId: '',
          isVerified: item.isVerified,
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
          email: '',
          phone: '',
        },
        esgScore: {
          id: item.companyId,
          overallScore: item.overallScore,
          environmentalScore: item.environmentalScore,
          socialScore: item.socialScore,
          governanceScore: item.governanceScore,
          isVerified: item.isVerified,
        },
        industryRank: 1, // Would need to calculate this separately
      }));

      // Apply search filter if provided
      if (searchTerm) {
        rankings = rankings.filter(ranking =>
          ranking.company.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      return {
        data: rankings,
        message: 'Company rankings retrieved successfully',
        success: true,
        pagination: {
          currentPage: data.pagination.currentPage,
          totalPages: data.pagination.totalPages,
          totalItems: data.pagination.totalCount,
          itemsPerPage: data.pagination.pageSize,
        },
      };
    } catch (error) {
      console.error('Error fetching company rankings:', error);
      throw error;
    }
  }

  async getCompanyESGAnalytics(companyId: string): Promise<ApiResponse<CompanyESGAnalytics>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/company/${companyId}/latest`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Company ESG data not found');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: CompanyESGAnalytics = await response.json();
      
      return {
        data,
        message: 'Company ESG analytics retrieved successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching company ESG analytics:', error);
      throw error;
    }
  }

  async getCompanyBySlug(slug: string): Promise<ApiResponse<Company | null>> {
    try {
      // Since we don't have a slug endpoint, we'll need to search by name
      // This is a temporary solution - ideally the backend would have a slug endpoint
      const decodedName = slug.replace(/-/g, ' ');
      const searchResponse = await this.searchCompanies(decodedName);
      
      if (!searchResponse.success || searchResponse.data.length === 0) {
        return {
          data: null,
          message: 'Company not found',
          success: false,
        };
      }
      
      // Find exact match by slug
      const company = searchResponse.data.find(c => 
        c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug
      );
      
      return {
        data: company || null,
        message: company ? 'Company found' : 'Company not found',
        success: !!company,
      };
    } catch (error) {
      console.error('Error fetching company by slug:', error);
      throw error;
    }
  }

  // Fallback method when ESG data is not available
  private async getFallbackTopCompanies(limit: number): Promise<ApiResponse<Company[]>> {
    const response = await fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=${limit}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: PagedResponse<Company> = await response.json();
    
    return {
      data: data.data,
      message: 'Top companies retrieved successfully',
      success: true,
      pagination: {
        currentPage: data.pageNumber,
        totalPages: data.totalPages,
        totalItems: data.totalCount,
        itemsPerPage: data.pageSize,
      },
    };
  }

  // Keep existing methods for backward compatibility
  async getAllCompanies(page: number = 1, limit: number = 20): Promise<ApiResponse<Company[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/company?pageNumber=${page}&pageSize=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: PagedResponse<Company> = await response.json();
      
      return {
        data: data.data,
        message: 'Companies retrieved successfully',
        success: true,
        pagination: {
          currentPage: data.pageNumber,
          totalPages: data.totalPages,
          totalItems: data.totalCount,
          itemsPerPage: data.pageSize,
        },
      };
    } catch (error) {
      console.error('Error fetching companies:', error);
      throw error;
    }
  }

  async getCompanyById(id: string): Promise<ApiResponse<Company | null>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/company/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return {
            data: null,
            message: 'Company not found',
            success: false,
          };
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const company: Company = await response.json();
      
      return {
        data: company,
        message: 'Company found',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching company by ID:', error);
      throw error;
    }
  }

  async searchCompanies(query: string): Promise<ApiResponse<Company[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=100`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: PagedResponse<Company> = await response.json();
      
      const filteredCompanies = data.data.filter(company =>
        company.name.toLowerCase().includes(query.toLowerCase()) ||
        (company.industryName && company.industryName.toLowerCase().includes(query.toLowerCase()))
      );

      return {
        data: filteredCompanies,
        message: 'Search completed successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error searching companies:', error);
      throw error;
    }
  }

  async createCompany(companyData: Partial<Company>): Promise<ApiResponse<Company>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/company`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(companyData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const company: Company = await response.json();
      
      return {
        data: company,
        message: 'Company created successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error creating company:', error);
      throw error;
    }
  }

  async updateCompany(id: string, companyData: Partial<Company>): Promise<ApiResponse<Company>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/company/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...companyData, id }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const company: Company = await response.json();
      
      return {
        data: company,
        message: 'Company updated successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error updating company:', error);
      throw error;
    }
  }

  async deleteCompany(id: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/company/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return {
        data: true,
        message: 'Company deleted successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error deleting company:', error);
      throw error;
    }
  }

  async getCompaniesByIndustryId(industryId: string): Promise<ApiResponse<Company[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/company/industry/${industryId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const companies: Company[] = await response.json();
      
      return {
        data: companies,
        message: 'Companies retrieved successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching companies by industry:', error);
      throw error;
    }
  }
}

export const companiesService = new CompaniesService();