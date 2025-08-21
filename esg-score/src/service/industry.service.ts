import type { ApiResponse, Industry, PagedResponse } from '../types/api.types';

const API_BASE_URL ='http://localhost:5066';

class IndustryService {
  async getAllIndustries(page: number = 1, limit: number = 100): Promise<ApiResponse<Industry[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/industry?pageNumber=${page}&pageSize=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: PagedResponse<Industry> = await response.json();
      
      return {
        data: data.data,
        message: 'Industries retrieved successfully',
        success: true,
        pagination: {
          currentPage: data.pageNumber,
          totalPages: data.totalPages,
          totalItems: data.totalCount,
          itemsPerPage: data.pageSize,
        },
      };
    } catch (error) {
      console.error('Error fetching industries:', error);
      throw error;
    }
  }

  async getIndustryById(id: string): Promise<ApiResponse<Industry | null>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/industry/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return {
            data: null,
            message: 'Industry not found',
            success: false,
          };
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const industry: Industry = await response.json();
      
      return {
        data: industry,
        message: 'Industry found',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching industry by ID:', error);
      throw error;
    }
  }

  async createIndustry(industryData: Omit<Industry, 'id'>): Promise<ApiResponse<Industry>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/industry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(industryData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const industry: Industry = await response.json();
      
      return {
        data: industry,
        message: 'Industry created successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error creating industry:', error);
      throw error;
    }
  }

  async updateIndustry(id: string, industryData: Partial<Industry>): Promise<ApiResponse<Industry>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/industry/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...industryData, id }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const industry: Industry = await response.json();
      
      return {
        data: industry,
        message: 'Industry updated successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error updating industry:', error);
      throw error;
    }
  }

  async deleteIndustry(id: string): Promise<ApiResponse<boolean>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/industry/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return {
        data: true,
        message: 'Industry deleted successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error deleting industry:', error);
      throw error;
    }
  }

  // Get all industries without pagination (useful for dropdowns)
  async getIndustriesForDropdown(): Promise<Industry[]> {
    try {
      const response = await this.getAllIndustries(1, 100);
      return response.success ? response.data : [];
    } catch (error) {
      console.error('Error fetching industries for dropdown:', error);
      return [];
    }
  }

  // Search industries by name or code
  async searchIndustries(query: string): Promise<ApiResponse<Industry[]>> {
    try {
      // Get all industries and filter client-side for now
      // In a real implementation, this would be server-side search
      const response = await this.getAllIndustries(1, 100);
      
      if (!response.success) {
        throw new Error('Failed to fetch industries');
      }
      
      const filteredIndustries = response.data.filter(industry =>
        industry.name.toLowerCase().includes(query.toLowerCase()) ||
        industry.code.toLowerCase().includes(query.toLowerCase())
      );

      return {
        data: filteredIndustries,
        message: 'Industry search completed successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error searching industries:', error);
      throw error;
    }
  }

  // Get industry statistics
  async getIndustryStats(): Promise<{
    totalIndustries: number;
    mostPopularIndustry: Industry | null;
    industriesWithMostCompanies: Industry[];
  }> {
    try {
      const response = await this.getAllIndustries(1, 100);
      
      if (!response.success) {
        return {
          totalIndustries: 0,
          mostPopularIndustry: null,
          industriesWithMostCompanies: [],
        };
      }

      // For now, return basic stats
      // This would be enhanced with actual company counts per industry
      return {
        totalIndustries: response.data.length,
        mostPopularIndustry: response.data[0] || null,
        industriesWithMostCompanies: response.data.slice(0, 5),
      };
    } catch (error) {
      console.error('Error fetching industry stats:', error);
      return {
        totalIndustries: 0,
        mostPopularIndustry: null,
        industriesWithMostCompanies: [],
      };
    }
  }
}

export const industryService = new IndustryService();