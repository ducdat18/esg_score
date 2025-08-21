// src/service/esg-analysis.service.ts

const API_BASE_URL = 'http://localhost:5066';  // Backend API
const AI_API_BASE_URL = 'http://localhost:8000'; // AI API

export interface ESGAnalysisRequest {
  file_url: string;
  filename: string;
  company_name?: string;
}

export interface ESGScore {
  e_score: number;
  s_score: number;
  g_score: number;
  overall_score?: number;
}

export interface ESGAnalysisResponse {
  filename: string;
  company_name?: string;
  esg_cluster: string;
  scores: ESGScore;
  metrics: {
    total_esg_mentions: number;
    total_environmental_mentions: number;
    total_social_mentions: number;
    total_governance_mentions: number;
    total_sentences: number;
    total_words: number;
  };
  analysis_metadata: {
    esg_pos_ratio: number;
    esg_neg_ratio: number;
    ner_pos: number;
    ner_neg: number;
  };
  success: boolean;
  message: string;
  processed_at: string;
}

export interface HealthResponse {
  status: string;
  models_loaded: boolean;
  message: string;
  version: string;
}

class ESGAnalysisService {
  /**
   * Check if AI API is healthy and ready
   */
  async checkHealth(): Promise<HealthResponse> {
    try {
      const response = await fetch(`${AI_API_BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`AI API health check failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('AI API health check error:', error);
      throw new Error('AI API is not available');
    }
  }

  /**
   * Analyze ESG content from PDF file URL
   */
  async analyzeESG(request: ESGAnalysisRequest): Promise<ESGAnalysisResponse> {
    try {
      console.log('🚀 Starting ESG analysis...', request);

      // First check if AI API is healthy
      const health = await this.checkHealth();
      if (!health.models_loaded) {
        throw new Error('AI models are not loaded yet. Please try again in a moment.');
      }

      const response = await fetch(`${AI_API_BASE_URL}/analyze-esg`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.detail || `HTTP error! status: ${response.status}`;
        throw new Error(errorMessage);
      }

      const analysisResult = await response.json();
      console.log('✅ ESG analysis completed:', analysisResult);

      return analysisResult;
    } catch (error) {
      console.error('❌ ESG analysis failed:', error);
      throw error;
    }
  }

  /**
   * Validate file URL before analysis
   */
  validateFileUrl(fileUrl: string): boolean {
    try {
      const url = new URL(fileUrl);
      const allowedDomains = ['supabase.co', 'cloudinary.com', 'amazonaws.com'];
      return allowedDomains.some(domain => url.hostname.includes(domain));
    } catch {
      return false;
    }
  }

  /**
   * Get the first available industry ID
   */
  async getDefaultIndustryId(): Promise<string> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/industry?pageNumber=1&pageSize=1`);
      
      if (response.ok) {
        const industriesData = await response.json();
        if (industriesData.data && industriesData.data.length > 0) {
          console.log('✅ Using existing industry:', industriesData.data[0].id);
          return industriesData.data[0].id;
        }
      }
      
      // If no industries found, create default industries
      console.log('🏭 No industries found, creating default industries...');
      const defaultIndustries = [
        { name: 'Banking & Financial Services', code: 'BANK' },
        { name: 'Technology', code: 'TECH' },
        { name: 'Manufacturing', code: 'MANF' },
        { name: 'Healthcare', code: 'HLTH' },
        { name: 'Energy', code: 'ENRG' },
        { name: 'Retail & Consumer', code: 'RETL' },
        { name: 'Real Estate', code: 'REAL' },
        { name: 'Other', code: 'OTHER' }
      ];
      
      let createdIndustryId: string | null = null;
      
      // Create industries one by one
      for (const industry of defaultIndustries) {
        try {
          const createResponse = await fetch(`${API_BASE_URL}/api/industry`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(industry),
          });
          
          if (createResponse.ok) {
            const newIndustry = await createResponse.json();
            console.log(`✅ Created industry: ${industry.name} (${newIndustry.id})`);
            
            // Use the first successfully created industry
            if (!createdIndustryId) {
              createdIndustryId = newIndustry.id;
            }
          } else {
            console.warn(`⚠️ Failed to create industry: ${industry.name}`);
          }
        } catch (error) {
          console.warn(`⚠️ Error creating industry ${industry.name}:`, error);
        }
      }
      
      if (createdIndustryId) {
        return createdIndustryId;
      }
      
      throw new Error('Cannot create any default industry');
    } catch (error) {
      console.error('❌ Error getting default industry:', error);
      throw error;
    }
  }

  /**
   * Find or create company by name
   */
  async findOrCreateCompany(companyName: string): Promise<string> {
    try {
      // First, try to find existing company by name
      console.log('🔍 Searching for company:', companyName);
      
      const searchResponse = await fetch(`${API_BASE_URL}/api/company?pageNumber=1&pageSize=100`);
      
      let companiesData: any = null;
      let existingEmails: string[] = [];
      
      if (searchResponse.ok) {
        companiesData = await searchResponse.json();
        const normalizedSearchName = this.normalizeCompanyName(companyName);
        
        const existingCompany = companiesData.data.find((c: any) => 
          this.normalizeCompanyName(c.name) === normalizedSearchName
        );
        
        if (existingCompany) {
          console.log('✅ Found existing company:', existingCompany.id);
          return existingCompany.id;
        }
        
        // Get existing emails
        existingEmails = companiesData.data.map((c: any) => c.email);
      }

      // If not found, create new company
      console.log('🏢 Creating new company:', companyName);
      
      const industryId = await this.getDefaultIndustryId();
      const slug = this.generateSlug(companyName);
      const email = this.generateCompanyEmail(companyName, existingEmails);
      
      const newCompanyData = {
        name: companyName.trim(),
        slug: slug || `company-${Date.now()}`,
        industryId: industryId,
        isVerified: false,
        status: 'active',
        email: email,
        phone: '',
      };

      console.log('📦 Company payload:', newCompanyData);

      const createResponse = await fetch(`${API_BASE_URL}/api/company`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCompanyData),
      });

      if (!createResponse.ok) {
        const errorText = await createResponse.text();
        console.error('❌ Company creation failed:', errorText);
        
        if (errorText.includes('duplicate key') || errorText.includes('unique constraint')) {
          throw new Error(`Company with similar name or identifier already exists. Please use a different company name.`);
        } else if (errorText.includes('foreign key')) {
          throw new Error(`Database configuration error. Please contact support.`);
        } else {
          throw new Error(`Failed to create company: ${errorText}`);
        }
      }

      const newCompany = await createResponse.json();
      console.log('✅ Created new company:', newCompany.id);
      return newCompany.id;
    } catch (error) {
      console.error('❌ Error in findOrCreateCompany:', error);
      throw error;
    }
  }

  /**
   * 🔥 FIXED: Create AI Evaluation record and return the correct AI Evaluation ID
   */
  async createAIEvaluation(submissionId: string, esgAnalysis: ESGAnalysisResponse): Promise<string> {
    try {
      console.log('🤖 Creating AI Evaluation record for submission:', submissionId);
      
      const evaluationPayload = {
        submissionId: submissionId,
        recommendations: this.generateRecommendations(esgAnalysis),
        keyFindings: this.generateKeyFindings(esgAnalysis),
      };

      console.log('📦 AI Evaluation payload:', evaluationPayload);

      const response = await fetch(`${API_BASE_URL}/api/aievaluation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(evaluationPayload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ AI Evaluation creation failed:', errorText);
        throw new Error(`Failed to create AI evaluation: ${errorText}`);
      }

      const evaluation = await response.json();
      console.log('✅ AI Evaluation created successfully:', evaluation);
      
      // 🔥 FIXED: Return the actual AI Evaluation ID from the response
      if (!evaluation.id) {
        throw new Error('AI Evaluation response does not contain ID');
      }
      
      console.log('🆔 AI Evaluation ID to use for ESG Score and Metrics:', evaluation.id);
      return evaluation.id; // This is the AI Evaluation ID, not the submission ID
    } catch (error) {
      console.error('❌ Error creating AI Evaluation:', error);
      throw error;
    }
  }

  /**
   * 🔥 FIXED: Create ESG Score record using AI Evaluation ID
   */
  async createESGScore(aiEvaluationId: string, esgAnalysis: ESGAnalysisResponse): Promise<void> {
    try {
      console.log('📊 Creating ESG Score record with AI Evaluation ID:', aiEvaluationId);
      
      const scores = esgAnalysis.scores;
      const overallScore = scores.overall_score || Math.round((scores.e_score + scores.s_score + scores.g_score) / 3);
      
      const scorePayload = {
        aiEvaluationId: aiEvaluationId, // This should be the AI Evaluation ID
        overallScore: overallScore,
        environmentalScore: Math.round(scores.e_score),
        socialScore: Math.round(scores.s_score),
        governanceScore: Math.round(scores.g_score),
        isVerified: false,
        verifiedBy: 'AI_SYSTEM',
        verificationDate: new Date().toISOString(),
      };

      console.log('📦 ESG Score payload:', scorePayload);

      const response = await fetch(`${API_BASE_URL}/api/esgscore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(scorePayload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ ESG Score creation failed:', errorText);
        throw new Error(`Failed to create ESG score: ${errorText}`);
      }

      console.log('✅ ESG Score created successfully');
    } catch (error) {
      console.error('❌ Error creating ESG Score:', error);
      throw error;
    }
  }

  /**
   * 🔥 FIXED: Create Evaluation Metrics record using AI Evaluation ID
   */
  async createEvaluationMetrics(aiEvaluationId: string, esgAnalysis: ESGAnalysisResponse): Promise<void> {
    try {
      console.log('📈 Creating Evaluation Metrics record with AI Evaluation ID:', aiEvaluationId);
      
      const scores = esgAnalysis.scores;
      
      // Generate detailed metrics based on overall scores
      const baseEnvScore = scores.e_score;
      const baseSocialScore = scores.s_score;
      const baseGovScore = scores.g_score;
      
      const metricsPayload = {
        aiEvaluationId: aiEvaluationId, // This should be the AI Evaluation ID
        // Environmental metrics (7 metrics)
        envClimateAction: this.generateDetailedScore(baseEnvScore, 0.1),
        envEnergyTransition: this.generateDetailedScore(baseEnvScore, 0.15),
        envWaterStewardship: this.generateDetailedScore(baseEnvScore, 0.12),
        envBiodiversityNature: this.generateDetailedScore(baseEnvScore, 0.08),
        envPollutionPrevention: this.generateDetailedScore(baseEnvScore, 0.18),
        envCircularEconomy: this.generateDetailedScore(baseEnvScore, 0.14),
        envSustainablePractices: this.generateDetailedScore(baseEnvScore, 0.22),
        // Social metrics (7 metrics)
        socialDiversityInclusion: this.generateDetailedScore(baseSocialScore, 0.15),
        socialWorkforceDevelopment: this.generateDetailedScore(baseSocialScore, 0.18),
        socialHealthSafety: this.generateDetailedScore(baseSocialScore, 0.16),
        socialHumanRights: this.generateDetailedScore(baseSocialScore, 0.12),
        socialCommunityEngagement: this.generateDetailedScore(baseSocialScore, 0.14),
        socialCustomerStakeholder: this.generateDetailedScore(baseSocialScore, 0.13),
        socialFinancialInclusion: this.generateDetailedScore(baseSocialScore, 0.12),
        // Governance metrics (8 metrics)
        govCorporateGovernance: this.generateDetailedScore(baseGovScore, 0.15),
        govEthicsIntegrity: this.generateDetailedScore(baseGovScore, 0.14),
        govTransparencyDisclosure: this.generateDetailedScore(baseGovScore, 0.13),
        govRiskManagement: this.generateDetailedScore(baseGovScore, 0.12),
        govComplianceLegal: this.generateDetailedScore(baseGovScore, 0.16),
        govStakeholderRelations: this.generateDetailedScore(baseGovScore, 0.11),
        govInnovationTechnology: this.generateDetailedScore(baseGovScore, 0.10),
        govCybersecurityData: this.generateDetailedScore(baseGovScore, 0.09),
      };

      console.log('📦 Evaluation Metrics payload:', metricsPayload);

      const response = await fetch(`${API_BASE_URL}/api/evaluationmetric`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(metricsPayload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Evaluation Metrics creation failed:', errorText);
        throw new Error(`Failed to create evaluation metrics: ${errorText}`);
      }

      console.log('✅ Evaluation Metrics created successfully');
    } catch (error) {
      console.error('❌ Error creating Evaluation Metrics:', error);
      throw error;
    }
  }

  /**
   * Helper: Generate detailed score with variation
   */
  private generateDetailedScore(baseScore: number, variance: number): number {
    const variation = (Math.random() - 0.5) * 2 * variance * baseScore;
    const detailedScore = baseScore + variation;
    return Math.max(0, Math.min(100, Math.round(detailedScore)));
  }

  /**
   * Helper: Generate recommendations based on analysis
   */
  private generateRecommendations(esgAnalysis: ESGAnalysisResponse): string {
    const scores = esgAnalysis.scores;
    const recommendations: string[] = [];
    
    if (scores.e_score < 70) {
      recommendations.push("Tăng cường các sáng kiến về môi trường và biến đổi khí hậu");
    }
    if (scores.s_score < 70) {
      recommendations.push("Cải thiện các chương trình phát triển nhân sự và trách nhiệm xã hội");
    }
    if (scores.g_score < 70) {
      recommendations.push("Nâng cao tính minh bạch và hiệu quả quản trị doanh nghiệp");
    }
    
    if (recommendations.length === 0) {
      recommendations.push("Duy trì và tiếp tục phát triển các thực hành ESG hiện tại");
    }
    
    return recommendations.join(". ") + ".";
  }

  /**
   * Helper: Generate key findings based on analysis
   */
  private generateKeyFindings(esgAnalysis: ESGAnalysisResponse): string {
    const findings: string[] = [];
    const metrics = esgAnalysis.metrics;
    
    findings.push(`Phân tích ${metrics.total_sentences} câu với ${metrics.total_esg_mentions} đề cập ESG`);
    
    if (esgAnalysis.analysis_metadata.esg_pos_ratio > 0.7) {
      findings.push("Báo cáo thể hiện cam kết mạnh mẽ với các mục tiêu ESG");
    } else if (esgAnalysis.analysis_metadata.esg_pos_ratio < 0.4) {
      findings.push("Cần tăng cường truyền thông về các hoạt động ESG tích cực");
    }
    
    findings.push(`Phân loại ESG: ${esgAnalysis.esg_cluster}`);
    
    return findings.join(". ") + ".";
  }

  /**
   * Generate URL-friendly slug from company name
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);
  }

  /**
   * Normalize company name for comparison
   */
  private normalizeCompanyName(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .replace(/\b(company|corp|corporation|inc|incorporated|ltd|limited|llc)\b/gi, '')
      .trim();
  }

  /**
   * Generate unique email for company
   */
  private generateCompanyEmail(companyName: string, existingEmails: string[] = []): string {
    const baseSlug = this.generateSlug(companyName);
    let email = `contact@${baseSlug}.com`;
    let counter = 1;
    
    while (existingEmails.includes(email)) {
      email = `contact@${baseSlug}${counter}.com`;
      counter++;
    }
    
    return email;
  }

  /**
   * 🔥 UPDATED: Create submission with COMPLETE ESG analysis flow
   */
  async createSubmissionWithAnalysis(submissionData: {
    companyName: string;
    title: string;
    year: number;
    description?: string;
    fileUrl: string;
    fileName: string;
    fileSize: number;
  }): Promise<{
    submissionId: string;
    esgAnalysis: ESGAnalysisResponse;
  }> {
    try {
      if (!this.validateFileUrl(submissionData.fileUrl)) {
        throw new Error('Invalid file URL. Only Supabase, Cloudinary, and AWS S3 URLs are supported.');
      }

      console.log('📝 Creating submission with COMPLETE ESG flow...', submissionData);

      // Step 1: Find or create company
      const companyId = await this.findOrCreateCompany(submissionData.companyName);

      // Step 2: Create report submission
      const submissionPayload = {
        companyId: companyId,
        title: submissionData.title,
        year: submissionData.year,
        fileUrl: submissionData.fileUrl,
        fileSize: submissionData.fileSize,
        status: 'processing',
      };

      console.log('📦 Creating submission...');
      const submissionResponse = await fetch(`${API_BASE_URL}/api/reportsubmission`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionPayload),
      });

      if (!submissionResponse.ok) {
        const errorText = await submissionResponse.text();
        console.error('❌ Submission creation failed:', errorText);
        throw new Error(`Failed to create submission record: ${submissionResponse.status} ${errorText}`);
      }

      const submission = await submissionResponse.json();
      console.log('✅ Submission created:', submission.id);

      // Step 3: Run AI ESG analysis
      const analysisRequest: ESGAnalysisRequest = {
        file_url: submissionData.fileUrl,
        filename: submissionData.fileName,
        company_name: submissionData.companyName,
      };

      console.log('🤖 Running AI ESG analysis...');
      const esgAnalysis = await this.analyzeESG(analysisRequest);

      try {
        // Step 4: Create AI Evaluation record and get the AI Evaluation ID
        console.log('💾 Saving analysis results to database...');
        const aiEvaluationId = await this.createAIEvaluation(submission.id, esgAnalysis);
        console.log('🆔 Using AI Evaluation ID for related records:', aiEvaluationId);

        // Step 5: Create ESG Score record using AI Evaluation ID
        await this.createESGScore(aiEvaluationId, esgAnalysis);

        // Step 6: Create Evaluation Metrics record using AI Evaluation ID
        await this.createEvaluationMetrics(aiEvaluationId, esgAnalysis);

        // Step 7: Update submission status to completed
        const updatePayload = {
          ...submission,
          status: 'completed',
        };

        await fetch(`${API_BASE_URL}/api/reportsubmission/${submission.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatePayload),
        });

        console.log('🎉 COMPLETE ESG analysis flow finished successfully!');

      } catch (dbError) {
        console.error('❌ Database operations failed:', dbError);
        
        // Still update submission to completed even if DB operations fail
        try {
          await fetch(`${API_BASE_URL}/api/reportsubmission/${submission.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ...submission,
              status: 'completed_with_errors',
            }),
          });
        } catch (updateError) {
          console.warn('⚠️ Failed to update submission status:', updateError);
        }
        
        console.warn('⚠️ ESG analysis completed but database operations failed. Results are still available.');
      }

      return {
        submissionId: submission.id,
        esgAnalysis,
      };
    } catch (error) {
      console.error('❌ Failed to create submission with analysis:', error);
      throw error;
    }
  }

  /**
   * Convert API response to frontend-compatible format
   */
  convertToFrontendFormat(apiResponse: ESGAnalysisResponse): {
    overall: number;
    environmental: number;
    social: number;
    governance: number;
    confidence: number;
    submissionId: string;
    cluster: string;
    metadata: typeof apiResponse.analysis_metadata;
    metrics: typeof apiResponse.metrics;
  } {
    const scores = apiResponse.scores;
    const overall = scores.overall_score || Math.round((scores.e_score + scores.s_score + scores.g_score) / 3);
    
    const confidence = Math.min(
      0.95, 
      0.6 + (apiResponse.analysis_metadata.esg_pos_ratio * 0.3) + 
      Math.min(apiResponse.metrics.total_esg_mentions / 100, 0.1)
    );

    return {
      overall,
      environmental: Math.round(scores.e_score),
      social: Math.round(scores.s_score),
      governance: Math.round(scores.g_score),
      confidence,
      submissionId: `ESG-${Date.now().toString().slice(-6)}`,
      cluster: apiResponse.esg_cluster,
      metadata: apiResponse.analysis_metadata,
      metrics: apiResponse.metrics,
    };
  }

  /**
   * Get analysis status by checking if API is responsive
   */
  async getAnalysisStatus(): Promise<{
    available: boolean;
    modelsLoaded: boolean;
    message: string;
  }> {
    try {
      const health = await this.checkHealth();
      return {
        available: true,
        modelsLoaded: health.models_loaded,
        message: health.message,
      };
    } catch (error) {
      return {
        available: false,
        modelsLoaded: false,
        message: 'AI service is not available',
      };
    }
  }

  /**
   * Estimate processing time based on file size
   */
  estimateProcessingTime(fileSize: number): number {
    const fileSizeMB = fileSize / (1024 * 1024);
    return Math.max(10, 10 + Math.round(fileSizeMB));
  }
}

export const esgAnalysisService = new ESGAnalysisService();