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

// src/types/esg-api.types.ts

// Extend existing API types with ESG-specific interfaces

export interface ESGAnalysisRequest {
  file_url: string;
  filename: string;
  company_name?: string;
}

export interface ESGScoreAPI {
  e_score: number;
  s_score: number;
  g_score: number;
  overall_score?: number;
}

export interface ESGMetrics {
  total_esg_mentions: number;
  total_environmental_mentions: number;
  total_social_mentions: number;
  total_governance_mentions: number;
  total_sentences: number;
  total_words: number;
}

export interface ESGAnalysisMetadata {
  esg_pos_ratio: number;
  esg_neg_ratio: number;
  ner_pos: number;
  ner_neg: number;
}

export interface ESGAnalysisResponseAPI {
  filename: string;
  company_name?: string;
  esg_cluster: string;
  scores: ESGScoreAPI;
  metrics: ESGMetrics;
  analysis_metadata: ESGAnalysisMetadata;
  success: boolean;
  message: string;
  processed_at: string;
}

export interface ESGHealthResponse {
  status: string;
  models_loaded: boolean;
  message: string;
  version: string;
}

// Frontend-friendly transformed result
export interface ESGResultTransformed {
  overall: number;
  environmental: number;
  social: number;
  governance: number;
  confidence: number;
  submissionId: string;
  cluster: string;
  metadata: ESGAnalysisMetadata;
  metrics: ESGMetrics;
  processingTime?: number;
}

// Error types
export interface ESGAPIError {
  detail: string;
  type?: string;
  code?: number;
}

// Status check result
export interface APIStatusResult {
  available: boolean;
  modelsLoaded: boolean;
  message: string;
  lastChecked: Date;
}

// Submission with analysis result
export interface SubmissionWithAnalysis {
  submissionId: string;
  esgAnalysis: ESGAnalysisResponseAPI;
  createdAt: Date;
  status: 'completed' | 'failed' | 'processing';
}

// Configuration for API
export interface ESGAPIConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

// Processing progress information
export interface ProcessingProgress {
  stage: 'uploading' | 'extracting' | 'analyzing' | 'scoring' | 'completed';
  percentage: number;
  message: string;
  estimatedTimeRemaining?: number;
}

// Detailed analysis breakdown
export interface DetailedESGBreakdown {
  environmental: {
    climate_action: number;
    energy_transition: number;
    water_stewardship: number;
    biodiversity_nature: number;
    pollution_prevention: number;
    circular_economy: number;
    sustainable_practices: number;
  };
  social: {
    diversity_inclusion: number;
    workforce_development: number;
    health_safety: number;
    human_rights: number;
    community_engagement: number;
    customer_stakeholder: number;
    financial_inclusion: number;
  };
  governance: {
    corporate_governance: number;
    ethics_integrity: number;
    transparency_disclosure: number;
    risk_management: number;
    compliance_legal: number;
    stakeholder_relations: number;
    innovation_technology: number;
    cybersecurity_data: number;
  };
}

// Validation result for file URL
export interface FileValidationResult {
  valid: boolean;
  reason?: string;
  fileSize?: number;
  fileType?: string;
  provider?: 'supabase' | 'cloudinary' | 'aws' | 'unknown';
}

// API response wrapper
export interface APIResponseWrapper<T> {
  data: T;
  success: boolean;
  message: string;
  timestamp: string;
  requestId?: string;
}

// Constants for ESG scoring
export const ESG_SCORE_RANGES = {
  EXCELLENT: { min: 80, label: 'Xuất sắc', color: 'green' },
  GOOD: { min: 60, label: 'Tốt', color: 'blue' },
  FAIR: { min: 40, label: 'Khá', color: 'yellow' },
  POOR: { min: 0, label: 'Cần cải thiện', color: 'red' },
} as const;

export const ESG_CLUSTERS = {
  'high_performer': 'Doanh nghiệp dẫn đầu ESG',
  'good_performer': 'Doanh nghiệp ESG tốt',
  'average_performer': 'Doanh nghiệp ESG trung bình',
  'developing_performer': 'Doanh nghiệp ESG đang phát triển',
  'early_stage': 'Doanh nghiệp ESG mới bắt đầu',
} as const;

// Utility functions
export function getScoreLabel(score: number): string {
  if (score >= ESG_SCORE_RANGES.EXCELLENT.min) return ESG_SCORE_RANGES.EXCELLENT.label;
  if (score >= ESG_SCORE_RANGES.GOOD.min) return ESG_SCORE_RANGES.GOOD.label;
  if (score >= ESG_SCORE_RANGES.FAIR.min) return ESG_SCORE_RANGES.FAIR.label;
  return ESG_SCORE_RANGES.POOR.label;
}

export function getScoreColor(score: number): string {
  if (score >= ESG_SCORE_RANGES.EXCELLENT.min) return ESG_SCORE_RANGES.EXCELLENT.color;
  if (score >= ESG_SCORE_RANGES.GOOD.min) return ESG_SCORE_RANGES.GOOD.color;
  if (score >= ESG_SCORE_RANGES.FAIR.min) return ESG_SCORE_RANGES.FAIR.color;
  return ESG_SCORE_RANGES.POOR.color;
}

export function validateFileUrl(url: string): FileValidationResult {
  try {
    const urlObj = new URL(url);
    const allowedDomains = ['supabase.co', 'cloudinary.com', 'amazonaws.com'];
    
    const provider = allowedDomains.find(domain => urlObj.hostname.includes(domain));
    
    if (!provider) {
      return {
        valid: false,
        reason: 'URL must be from Supabase, Cloudinary, or AWS S3',
      };
    }

    // Basic file type check from URL
    const isPDF = url.toLowerCase().includes('.pdf') || url.includes('pdf');
    
    return {
      valid: true,
      provider: provider.includes('supabase') ? 'supabase' : 
               provider.includes('cloudinary') ? 'cloudinary' : 'aws',
      fileType: isPDF ? 'application/pdf' : 'unknown',
    };
  } catch {
    return {
      valid: false,
      reason: 'Invalid URL format',
    };
  }
}

export function estimateProcessingTime(fileSizeBytes: number): number {
  // Base time: 10 seconds
  // Additional time: 1 second per MB
  const fileSizeMB = fileSizeBytes / (1024 * 1024);
  return Math.max(10, Math.ceil(10 + fileSizeMB));
}

export function formatProcessingTime(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} giây`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes} phút ${remainingSeconds} giây`;
}