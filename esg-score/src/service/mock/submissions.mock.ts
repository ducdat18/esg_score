import type { SubmissionRecord } from "../../types/api.types";

export const mockSubmissions: SubmissionRecord[] = [
  {
    id: 'ESG-001234',
    companyName: 'Công ty TNHH Techcombank',
    contactEmail: 'sustainability@techcombank.com.vn',
    title: 'Báo cáo phát triển bền vững 2023',
    year: 2023,
    submissionDate: new Date('2024-06-10T09:30:00'),
    status: 'completed',
    fileName: 'Techcombank_Sustainability_Report_2023.pdf',
    fileSize: 15 * 1024 * 1024, // 15MB
    esgScore: {
      overall: 89,
      environmental: 87,
      social: 91,
      governance: 90,
      lastUpdated: new Date('2024-06-10T15:45:00'),
      confidence: 0.93,
    },
    processingTime: 16,
    reportUrl: '/reports/ESG-001234-analysis.pdf',
  },
  {
    id: 'ESG-001235',
    companyName: 'Công ty Cổ phần FPT',
    contactEmail: 'esg@fpt.com.vn',
    title: 'Báo cáo tác động xã hội Q3 2023',
    year: 2023,
    submissionDate: new Date('2024-06-09T14:20:00'),
    status: 'completed',
    fileName: 'FPT_Social_Impact_Q3_2023.pdf',
    fileSize: 8 * 1024 * 1024, // 8MB
    esgScore: {
      overall: 85,
      environmental: 82,
      social: 88,
      governance: 85,
      lastUpdated: new Date('2024-06-09T18:30:00'),
      confidence: 0.89,
    },
    processingTime: 12,
    reportUrl: '/reports/ESG-001235-analysis.pdf',
  },
  {
    id: 'ESG-001236',
    companyName: 'Vingroup JSC',
    contactEmail: 'sustainability@vingroup.net',
    title: 'Báo cáo phát triển bền vững 2024',
    year: 2024,
    submissionDate: new Date('2024-06-08T11:15:00'),
    status: 'processing',
    fileName: 'Vingroup_ESG_Report_2024.pdf',
    fileSize: 22 * 1024 * 1024, // 22MB
  },
  {
    id: 'ESG-001237',
    companyName: 'Ngân hàng BIDV',
    contactEmail: 'corporate@bidv.com.vn',
    title: 'Báo cáo quản trị doanh nghiệp 2023',
    year: 2023,
    submissionDate: new Date('2024-06-07T16:45:00'),
    status: 'rejected',
    fileName: 'BIDV_Corporate_Governance_2023.pdf',
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  {
    id: 'ESG-001238',
    companyName: 'Viettel Group',
    contactEmail: 'sustainability@viettel.com.vn',
    title: 'Báo cáo ESG toàn diện 2023',
    year: 2023,
    submissionDate: new Date('2024-06-06T10:30:00'),
    status: 'completed',
    fileName: 'Viettel_Comprehensive_ESG_2023.pdf',
    fileSize: 18 * 1024 * 1024, // 18MB
    esgScore: {
      overall: 77,
      environmental: 74,
      social: 79,
      governance: 78,
      lastUpdated: new Date('2024-06-06T22:15:00'),
      confidence: 0.86,
    },
    processingTime: 14,
    reportUrl: '/reports/ESG-001238-analysis.pdf',
  },
  {
    id: 'ESG-001239',
    companyName: 'Vinamilk',
    contactEmail: 'esg@vinamilk.com.vn',
    title: 'Báo cáo phát triển bền vững 2023',
    year: 2023,
    submissionDate: new Date('2024-06-05T13:20:00'),
    status: 'processing',
    fileName: 'Vinamilk_Sustainability_2023.pdf',
    fileSize: 12 * 1024 * 1024, // 12MB
  },
];

// Generate new submission ID
export const generateSubmissionId = (): string => {
  const timestamp = Date.now().toString().slice(-6);
  return `ESG-${timestamp}`;
};

export const simulateProcessingTime = (): number => {
  return Math.random() * (24 - 8) * 60 * 60 * 1000 + 8 * 60 * 60 * 1000;
};

export const generateESGScore = (_companyName: string, reportQuality: 'high' | 'medium' | 'low' = 'medium') => {
  const baseScores = {
    high: { min: 80, max: 95 },
    medium: { min: 65, max: 85 },
    low: { min: 45, max: 70 },
  };

  const { min, max } = baseScores[reportQuality];
  
  const overall = Math.floor(Math.random() * (max - min) + min);
  const variance = 5; // Allow some variance between E, S, G scores
  
  return {
    overall,
    environmental: Math.max(0, Math.min(100, overall + Math.floor(Math.random() * variance * 2 - variance))),
    social: Math.max(0, Math.min(100, overall + Math.floor(Math.random() * variance * 2 - variance))),
    governance: Math.max(0, Math.min(100, overall + Math.floor(Math.random() * variance * 2 - variance))),
    lastUpdated: new Date(),
    confidence: Math.random() * 0.3 + 0.7, // Between 0.7 and 1.0
  };
};