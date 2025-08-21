// src/types/api.types.ts

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

// Updated to match CompanyDTO from backend
export interface Company {
  id: string;
  name: string;
  slug: string;
  industryId: string;
  isVerified: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  email: string;
  phone: string;
  // Industry details from join
  industryName?: string;
  industryCode?: string;
}

// Industry interface to match IndustryDTO
export interface Industry {
  id: string;
  name: string;
  code: string;
}

// ESG Score interface (for when AI evaluation is implemented)
export interface ESGScore {
  id: string;
  overallScore: number;
  environmentalScore: number;
  socialScore: number;
  governanceScore: number;
  isVerified: boolean;
  verifiedBy?: string;
  verificationDate?: Date;
}

// EvaluationMetric interface (for detailed AI analysis)
export interface EvaluationMetric {
  id: string;
  // Environmental metrics (7)
  envClimateAction: number;
  envEnergyTransition: number;
  envWaterStewardship: number;
  envBiodiversityNature: number;
  envPollutionPrevention: number;
  envCircularEconomy: number;
  envSustainablePractices: number;
  // Social metrics (7)
  socialDiversityInclusion: number;
  socialWorkforceDevelopment: number;
  socialHealthSafety: number;
  socialHumanRights: number;
  socialCommunityEngagement: number;
  socialCustomerStakeholder: number;
  socialFinancialInclusion: number;
  // Governance metrics (8)
  govCorporateGovernance: number;
  govEthicsIntegrity: number;
  govTransparencyDisclosure: number;
  govRiskManagement: number;
  govComplianceLegal: number;
  govStakeholderRelations: number;
  govInnovationTechnology: number;
  govCybersecurityData: number;
}

// AIEvaluation interface (for when AI is implemented)
export interface AIEvaluation {
  id: string;
  submissionId: string;
  recommendations?: string;
  keyFindings?: string;
  evaluatedAt: Date;
  evaluationMetric?: EvaluationMetric;
  esgScore?: ESGScore;
}

// ReportSubmission interface to match backend
export interface ReportSubmission {
  id: string;
  companyId: string;
  title: string;
  year: number;
  fileUrl: string;
  fileSize: number;
  status: string;
  submittedAt: Date;
  aiEvaluation?: AIEvaluation;
}

// DTOs for API requests
export interface CreateReportSubmissionRequest {
  companyId: string;
  title: string;
  year: number;
  fileUrl: string;
  fileSize: number;
  status?: string;
}

export interface UpdateReportSubmissionRequest {
  id: string;
  companyId: string;
  title: string;
  year: number;
  fileUrl: string;
  fileSize: number;
  status: string;
  submittedAt: Date;
}

export interface CreateCompanyRequest {
  name: string;
  slug: string;
  industryId: string;
  isVerified?: boolean;
  status?: string;
  email: string;
  phone?: string;
}

export interface UpdateCompanyRequest {
  id: string;
  name: string;
  slug: string;
  industryId: string;
  isVerified: boolean;
  status: string;
  email: string;
  phone: string;
}

export interface CreateIndustryRequest {
  name: string;
  code: string;
}

export interface UpdateIndustryRequest {
  id: string;
  name: string;
  code: string;
}

// AI Evaluation DTOs (for when AI is implemented)
export interface CreateAIEvaluationRequest {
  submissionId: string;
  recommendations?: string;
  keyFindings?: string;
}

export interface CreateESGScoreRequest {
  aiEvaluationId: string;
  overallScore: number;
  environmentalScore: number;
  socialScore: number;
  governanceScore: number;
  isVerified?: boolean;
  verifiedBy?: string;
  verificationDate?: Date;
}

export interface CreateEvaluationMetricRequest {
  aiEvaluationId: string;
  // Environmental metrics
  envClimateAction: number;
  envEnergyTransition: number;
  envWaterStewardship: number;
  envBiodiversityNature: number;
  envPollutionPrevention: number;
  envCircularEconomy: number;
  envSustainablePractices: number;
  // Social metrics
  socialDiversityInclusion: number;
  socialWorkforceDevelopment: number;
  socialHealthSafety: number;
  socialHumanRights: number;
  socialCommunityEngagement: number;
  socialCustomerStakeholder: number;
  socialFinancialInclusion: number;
  // Governance metrics
  govCorporateGovernance: number;
  govEthicsIntegrity: number;
  govTransparencyDisclosure: number;
  govRiskManagement: number;
  govComplianceLegal: number;
  govStakeholderRelations: number;
  govInnovationTechnology: number;
  govCybersecurityData: number;
}

// Legacy interfaces for backward compatibility with existing frontend code
export interface SubmissionRequest {
  companyName: string;
  contactEmail: string;
  title: string;
  year: number;
  description?: string;
  file: File;
}

export interface SubmissionResponse {
  id: string;
  status: 'submitted' | 'processing' | 'completed' | 'rejected';
  submissionDate: Date;
  estimatedCompletionTime?: Date;
  message: string;
}

export interface SubmissionRecord {
  id: string;
  companyName: string;
  contactEmail: string;
  title: string;
  year: number;
  submissionDate: Date;
  status: 'submitted' | 'processing' | 'completed' | 'rejected';
  fileName: string;
  fileSize: number;
  esgScore?: ESGScore;
  processingTime?: number;
  reportUrl?: string;
}

export interface ESGRanking {
  rank: number;
  company: Company;
  esgScore: ESGScore;
  industryRank: number;
}

export interface DashboardStats {
  totalCompanies: number;
  averageESGScore: number;
  monthlyGrowth: {
    companies: number;
    averageScore: number;
  };
}

export interface IndustryStats {
  industry: Industry;
  companyCount: number;
  averageScore: number;
  topCompany: Company;
}

// Pagination parameters for API requests
export interface PaginationParameters {
  pageNumber?: number;
  pageSize?: number;
}

// Paged response from backend
export interface PagedResponse<T> {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
  data: T[];
}

// ESG Analytics specific response from ESGAnalyticsController (for future use)
export interface CompanyESGAnalytics {
  company: {
    id: string;
    name: string;
    email: string;
    status: string;
    isVerified: boolean;
    industryName?: string;
    industryCode?: string;
  };
  latestReport: {
    id: string;
    title: string;
    year: number;
    status: string;
    submittedAt: Date;
  };
  aiEvaluation: {
    id: string;
    recommendations?: string;
    keyFindings?: string;
    evaluatedAt: Date;
  };
  esgScore?: {
    id: string;
    overallScore: number;
    environmentalScore: number;
    socialScore: number;
    governanceScore: number;
    isVerified: boolean;
    verifiedBy?: string;
    verificationDate?: Date;
  };
  evaluationMetrics?: {
    id: string;
    environmental: {
      envClimateAction: number;
      envEnergyTransition: number;
      envWaterStewardship: number;
      envBiodiversityNature: number;
      envPollutionPrevention: number;
      envCircularEconomy: number;
      envSustainablePractices: number;
    };
    social: {
      socialDiversityInclusion: number;
      socialWorkforceDevelopment: number;
      socialHealthSafety: number;
      socialHumanRights: number;
      socialCommunityEngagement: number;
      socialCustomerStakeholder: number;
      socialFinancialInclusion: number;
    };
    governance: {
      govCorporateGovernance: number;
      govEthicsIntegrity: number;
      govTransparencyDisclosure: number;
      govRiskManagement: number;
      govComplianceLegal: number;
      govStakeholderRelations: number;
      govInnovationTechnology: number;
      govCybersecurityData: number;
    };
  };
}

// ESG Ranking response from ESGAnalyticsController (for future use)
export interface ESGRankingItem {
  rank: number;
  companyId: string;
  companyName: string;
  overallScore: number;
  environmentalScore: number;
  socialScore: number;
  governanceScore: number;
  isVerified: boolean;
  verifiedBy?: string;
  evaluatedAt: Date;
  reportYear: number;
}

export interface ESGRankingResponse {
  data: ESGRankingItem[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// Common error interface
export interface ApiError {
  message: string;
  status: number;
  details?: any;
}

// Environment configuration
export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
}