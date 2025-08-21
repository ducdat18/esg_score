import type { ApiResponse, Company, ESGRanking, PagedResponse, ESGRankingResponse } from '../types/api.types';

const API_BASE_URL = 'http://localhost:5000';

class CompaniesService {
  async getTopCompanies(limit: number = 5): Promise<ApiResponse<Company[]>> {
    try {
      // Sử dụng ESG ranking để lấy top companies
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ESGRankingResponse = await response.json();
      
      // Convert ESG ranking items to Company format với điểm ESG thực tế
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
        // Thêm điểm ESG từ database
        esgScore: {
          id: '',
          overallScore: item.overallScore,
          environmentalScore: item.environmentalScore,
          socialScore: item.socialScore,
          governanceScore: item.governanceScore,
          isVerified: item.isVerified,
          verifiedBy: item.verifiedBy,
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
      // Fallback to regular companies endpoint if ESG ranking fails
      return this.getTopCompaniesFallback(limit);
    }
  }

  private async getTopCompaniesFallback(limit: number): Promise<ApiResponse<Company[]>> {
    const response = await fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=${limit}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: PagedResponse<Company> = await response.json();
    
    return {
      data: data.data,
      message: 'Top companies retrieved successfully (fallback)',
      success: true,
      pagination: {
        currentPage: data.pageNumber,
        totalPages: data.totalPages,
        totalItems: data.totalCount,
        itemsPerPage: data.pageSize,
      },
    };
  }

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

  async getCompanyRankings(
    searchTerm?: string,
    page: number = 1,
    limit: number = 20
  ): Promise<ApiResponse<ESGRanking[]>> {
    try {
      // Sử dụng ESG Analytics API để lấy ranking thực tế
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=${page}&pageSize=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ESGRankingResponse = await response.json();
      
      // Convert ESGRankingItem to ESGRanking format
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
          industryName: 'Unknown', // Sẽ được cập nhật khi có thông tin ngành
        },
        esgScore: {
          id: '',
          overallScore: item.overallScore,
          environmentalScore: item.environmentalScore,
          socialScore: item.socialScore,
          governanceScore: item.governanceScore,
          isVerified: item.isVerified,
          verifiedBy: item.verifiedBy,
        },
        industryRank: 1, // Placeholder - sẽ được tính toán sau
      }));

      // Filter by search term if provided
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
      // Sử dụng ESG ranking để search với điểm ESG
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=100`);
      
      if (response.ok) {
        const data: ESGRankingResponse = await response.json();
        
        const filteredCompanies = data.data
          .filter(item =>
            item.companyName.toLowerCase().includes(query.toLowerCase())
          )
          .map(item => ({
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
              id: '',
              overallScore: item.overallScore,
              environmentalScore: item.environmentalScore,
              socialScore: item.socialScore,
              governanceScore: item.governanceScore,
              isVerified: item.isVerified,
              verifiedBy: item.verifiedBy,
            }
          }));

        return {
          data: filteredCompanies,
          message: 'Search completed successfully',
          success: true,
        };
      } else {
        // Fallback to regular company search
        return this.searchCompaniesFallback(query);
      }
    } catch (error) {
      console.error('Error searching companies:', error);
      throw error;
    }
  }

  private async searchCompaniesFallback(query: string): Promise<ApiResponse<Company[]>> {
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

  // Lấy ESG data chi tiết cho một company
  async getCompanyESGData(companyId: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/esganalytics/company/${companyId}/latest`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching company ESG data:', error);
      throw error;
    }
  }
}

export const companiesService = new CompaniesService();