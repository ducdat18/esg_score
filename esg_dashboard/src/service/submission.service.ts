import type { 
  ApiResponse, 
  ReportSubmission,
  CreateReportSubmissionRequest,
  UpdateReportSubmissionRequest,
  PagedResponse,
  SubmissionRequest,
  SubmissionResponse,
  SubmissionRecord
} from '../types/api.types';

const API_BASE_URL = 'http://localhost:5066';

class SubmissionsService {
  async submitReport(request: SubmissionRequest): Promise<ApiResponse<SubmissionResponse>> {
    try {
      // First, we need to find or create a company for this submission
      // For now, we'll create a basic company entry
      const companyData = {
        name: request.companyName,
        slug: this.generateSlug(request.companyName),
        industryId: '11111111-1111-1111-1111-111111111111', // Default to Banking industry
        isVerified: false,
        status: 'active',
        email: request.contactEmail,
        phone: '',
      };

      // Try to create company (in a real app, you'd search first to avoid duplicates)
      let companyId: string;
      try {
        const companyResponse = await fetch(`${API_BASE_URL}/api/company`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(companyData),
        });

        if (companyResponse.ok) {
          const company = await companyResponse.json();
          companyId = company.id;
        } else {
          // If company creation fails, generate a dummy ID for demo
          companyId = this.generateUUID();
        }
      } catch (error) {
        console.warn('Error creating company, using dummy ID:', error);
        companyId = this.generateUUID();
      }

      // Upload file to get file URL (this would typically be done to cloud storage)
      const fileUrl = await this.uploadFile(request.file);

      // Create report submission
      const submissionData: CreateReportSubmissionRequest = {
        companyId,
        title: request.title,
        year: request.year,
        fileUrl,
        fileSize: request.file.size,
        status: 'submitted',
      };

      const response = await fetch(`${API_BASE_URL}/api/reportsubmission`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reportSubmission: ReportSubmission = await response.json();

      const submissionResponse: SubmissionResponse = {
        id: reportSubmission.id,
        status: 'submitted',
        submissionDate: reportSubmission.submittedAt,
        estimatedCompletionTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
        message: 'Report submitted successfully. Processing will begin shortly.',
      };

      return {
        data: submissionResponse,
        message: 'Report submitted successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error submitting report:', error);
      throw error;
    }
  }

  async getSubmissions(page: number = 1, limit: number = 10): Promise<ApiResponse<SubmissionRecord[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reportsubmission?pageNumber=${page}&pageSize=${limit}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: PagedResponse<ReportSubmission> = await response.json();
      
      // Convert ReportSubmission to SubmissionRecord format for compatibility
      const submissionRecords: SubmissionRecord[] = data.data.map(submission => ({
        id: submission.id,
        companyName: 'Unknown Company', // We'd need to join with company data
        contactEmail: 'unknown@example.com', // We'd need company email
        title: submission.title,
        year: submission.year,
        submissionDate: submission.submittedAt,
        status: this.mapStatus(submission.status),
        fileName: this.extractFileName(submission.fileUrl),
        fileSize: submission.fileSize,
        // ESG scores would come from AI evaluation when implemented
        esgScore: undefined,
        processingTime: undefined,
        reportUrl: submission.fileUrl,
      }));

      return {
        data: submissionRecords,
        message: 'Submissions retrieved successfully',
        success: true,
        pagination: {
          currentPage: data.pageNumber,
          totalPages: data.totalPages,
          totalItems: data.totalCount,
          itemsPerPage: data.pageSize,
        },
      };
    } catch (error) {
      console.error('Error fetching submissions:', error);
      throw error;
    }
  }

  async getSubmissionById(id: string): Promise<ApiResponse<SubmissionRecord | null>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reportsubmission/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return {
            data: null,
            message: 'Submission not found',
            success: false,
          };
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const submission: ReportSubmission = await response.json();
      
      const submissionRecord: SubmissionRecord = {
        id: submission.id,
        companyName: 'Unknown Company',
        contactEmail: 'unknown@example.com',
        title: submission.title,
        year: submission.year,
        submissionDate: submission.submittedAt,
        status: this.mapStatus(submission.status),
        fileName: this.extractFileName(submission.fileUrl),
        fileSize: submission.fileSize,
        esgScore: undefined,
        processingTime: undefined,
        reportUrl: submission.fileUrl,
      };
      
      return {
        data: submissionRecord,
        message: 'Submission found',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching submission by ID:', error);
      throw error;
    }
  }

  async getSubmissionsByEmail(email: string): Promise<ApiResponse<SubmissionRecord[]>> {
    try {
      // For now, we'll get all submissions and filter client-side
      // In a real implementation, this would be a server-side filter
      const allSubmissions = await this.getSubmissions(1, 1000);
      
      if (!allSubmissions.success) {
        throw new Error('Failed to fetch submissions');
      }
      
      const filteredSubmissions = allSubmissions.data.filter(
        submission => submission.contactEmail === email
      );

      return {
        data: filteredSubmissions,
        message: 'User submissions retrieved successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching submissions by email:', error);
      throw error;
    }
  }

  async getSubmissionStats(): Promise<ApiResponse<{
    total: number;
    completed: number;
    processing: number;
    rejected: number;
    averageProcessingTime: number;
  }>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reportsubmission?pageNumber=1&pageSize=1000`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: PagedResponse<ReportSubmission> = await response.json();
      
      const submissions = data.data;
      const total = submissions.length;
      const completed = submissions.filter(s => s.status === 'completed').length;
      const processing = submissions.filter(s => s.status === 'processing').length;
      const rejected = submissions.filter(s => s.status === 'rejected').length;
      
      // Since we don't have processing time data yet, return 0
      const averageProcessingTime = 0;

      const stats = {
        total,
        completed,
        processing,
        rejected,
        averageProcessingTime,
      };

      return {
        data: stats,
        message: 'Submission statistics retrieved successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error fetching submission stats:', error);
      throw error;
    }
  }

  async updateSubmissionStatus(id: string, status: string): Promise<ApiResponse<boolean>> {
    try {
      // First get the current submission
      const currentSubmission = await this.getSubmissionById(id);
      if (!currentSubmission.success || !currentSubmission.data) {
        throw new Error('Submission not found');
      }

      const updateData: UpdateReportSubmissionRequest = {
        id,
        companyId: '', // Would need to get this from the current submission
        title: currentSubmission.data.title,
        year: currentSubmission.data.year,
        fileUrl: currentSubmission.data.reportUrl || '',
        fileSize: currentSubmission.data.fileSize,
        status,
        submittedAt: currentSubmission.data.submissionDate,
      };

      const response = await fetch(`${API_BASE_URL}/api/reportsubmission/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return {
        data: true,
        message: 'Submission status updated successfully',
        success: true,
      };
    } catch (error) {
      console.error('Error updating submission status:', error);
      throw error;
    }
  }

  // Helper methods
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  private async uploadFile(file: File): Promise<string> {
    // This is a placeholder for file upload functionality
    // In a real app, you'd upload to cloud storage (AWS S3, Cloudinary, etc.)
    // For now, we'll return a mock URL
    return `https://storage.example.com/reports/${Date.now()}-${file.name}`;
  }

  private mapStatus(backendStatus: string): 'submitted' | 'processing' | 'completed' | 'rejected' {
    switch (backendStatus.toLowerCase()) {
      case 'submitted':
        return 'submitted';
      case 'processing':
        return 'processing';
      case 'completed':
        return 'completed';
      case 'rejected':
        return 'rejected';
      default:
        return 'submitted';
    }
  }

  private extractFileName(fileUrl: string): string {
    try {
      return fileUrl.split('/').pop() || 'unknown-file.pdf';
    } catch {
      return 'unknown-file.pdf';
    }
  }
}

export const submissionsService = new SubmissionsService();