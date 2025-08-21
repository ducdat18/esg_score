// src/services/mock/submissions.mock.ts

export interface ESGScoreResult {
    overall: number;
    environmental: number;
    social: number;
    governance: number;
    confidence: number;
  }
  
  export type CompanyType = 'banking' | 'technology' | 'manufacturing' | 'energy' | 'consumer' | 'real_estate' | 'other';
  export type ReportQuality = 'low' | 'medium' | 'high';
  
  // Mock company ESG performance data
  const companyBaseScores: Record<string, Partial<ESGScoreResult>> = {
    // Banking sector
    'techcombank': { environmental: 87, social: 91, governance: 90 },
    'vietcombank': { environmental: 85, social: 88, governance: 89 },
    'vpbank': { environmental: 76, social: 81, governance: 80 },
    'bidv': { environmental: 74, social: 77, governance: 78 },
    'acb': { environmental: 73, social: 76, governance: 77 },
    'sacombank': { environmental: 67, social: 72, governance: 71 },
    'mb bank': { environmental: 66, social: 71, governance: 70 },
    
    // Technology sector
    'fpt': { environmental: 82, social: 87, governance: 86 },
    'vng': { environmental: 71, social: 76, governance: 75 },
    'tng': { environmental: 62, social: 67, governance: 66 },
    
    // Real Estate
    'vingroup': { environmental: 89, social: 94, governance: 93 },
    'vinhomes': { environmental: 80, social: 85, governance: 84 },
    
    // Consumer
    'masan': { environmental: 78, social: 83, governance: 82 },
    'vinamilk': { environmental: 70, social: 74, governance: 72 },
    'kinh do': { environmental: 61, social: 66, governance: 65 },
    
    // Energy
    'petrovietnam': { environmental: 65, social: 70, governance: 69 },
    
    // Manufacturing
    'thaco': { environmental: 68, social: 73, governance: 72 },
    'hoa phat': { environmental: 64, social: 69, governance: 68 },
    
    // Automotive
    'vinfast': { environmental: 63, social: 68, governance: 67 },
    
    // Airlines
    'vietnam airlines': { environmental: 70, social: 75, governance: 74 },
    'bamboo airways': { environmental: 58, social: 63, governance: 62 },
    
    // Tourism
    'vietravel': { environmental: 60, social: 65, governance: 64 },
    
    // Logistics
    'dhl vietnam': { environmental: 59, social: 64, governance: 63 },
    
    // E-commerce
    'vinecom': { environmental: 57, social: 62, governance: 61 },
  };
  
  // Industry average scores
  const industryAverages: Record<CompanyType, Partial<ESGScoreResult>> = {
    banking: { environmental: 75, social: 80, governance: 79 },
    technology: { environmental: 72, social: 77, governance: 76 },
    manufacturing: { environmental: 66, social: 71, governance: 70 },
    energy: { environmental: 65, social: 70, governance: 69 },
    consumer: { environmental: 70, social: 74, governance: 73 },
    real_estate: { environmental: 85, social: 90, governance: 89 },
    other: { environmental: 68, social: 73, governance: 72 },
  };
  
  // Quality multipliers
  const qualityMultipliers: Record<ReportQuality, number> = {
    low: 0.85,    // -15% for poor quality reports
    medium: 1.0,  // Baseline
    high: 1.15,   // +15% for high quality reports
  };
  
  function normalizeCompanyName(name: string): string {
    return name.toLowerCase()
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/corp|corporation|company|co\.|ltd|jsc|joint stock company|tnhh|limited/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  function getCompanyType(companyName: string): CompanyType {
    const name = normalizeCompanyName(companyName);
    
    if (name.includes('bank') || name.includes('ngân hàng')) return 'banking';
    if (name.includes('tech') || name.includes('fpt') || name.includes('vng') || name.includes('tng')) return 'technology';
    if (name.includes('manufacturing') || name.includes('thaco') || name.includes('hoa phat')) return 'manufacturing';
    if (name.includes('petro') || name.includes('năng lượng')) return 'energy';
    if (name.includes('vingroup') || name.includes('vinhomes') || name.includes('real estate')) return 'real_estate';
    if (name.includes('masan') || name.includes('vinamilk') || name.includes('kinh do')) return 'consumer';
    
    return 'other';
  }
  
  function addRandomVariation(score: number, maxVariation: number = 5): number {
    const variation = (Math.random() - 0.5) * 2 * maxVariation;
    return Math.max(0, Math.min(100, Math.round(score + variation)));
  }
  
  export function generateESGScore(
    companyName: string, 
    reportQuality: ReportQuality = 'medium'
  ): ESGScoreResult {
    const normalizedName = normalizeCompanyName(companyName);
    const companyType = getCompanyType(companyName);
    const qualityMultiplier = qualityMultipliers[reportQuality];
    
    // Try to get company-specific scores first
    let baseScores = companyBaseScores[normalizedName];
    
    // If not found, check partial matches
    if (!baseScores) {
      const matchingKey = Object.keys(companyBaseScores).find(key => 
        key.includes(normalizedName) || normalizedName.includes(key)
      );
      if (matchingKey) {
        baseScores = companyBaseScores[matchingKey];
      }
    }
    
    // If still not found, use industry averages
    if (!baseScores) {
      baseScores = industryAverages[companyType];
    }
    
    // Calculate individual scores with quality adjustment and random variation
    const environmental = addRandomVariation(
      (baseScores.environmental || 70) * qualityMultiplier, 
      3
    );
    const social = addRandomVariation(
      (baseScores.social || 75) * qualityMultiplier, 
      3
    );
    const governance = addRandomVariation(
      (baseScores.governance || 74) * qualityMultiplier, 
      3
    );
    
    // Calculate overall score (weighted average)
    const overall = Math.round(
      environmental * 0.35 + 
      social * 0.35 + 
      governance * 0.30
    );
    
    // Calculate confidence based on report quality and company recognition
    let confidence = 0.75; // Base confidence
    
    if (companyBaseScores[normalizedName]) {
      confidence += 0.15; // Higher confidence for known companies
    }
    
    switch (reportQuality) {
      case 'high':
        confidence += 0.10;
        break;
      case 'low':
        confidence -= 0.15;
        break;
    }
    
    // Add small random factor
    confidence += (Math.random() - 0.5) * 0.1;
    confidence = Math.max(0.5, Math.min(0.95, confidence));
    
    return {
      overall,
      environmental,
      social,
      governance,
      confidence: Math.round(confidence * 100) / 100,
    };
  }
  
  // Helper function to simulate processing time based on file size
  export function getEstimatedProcessingTime(fileSizeBytes: number): number {
    const fileSizeMB = fileSizeBytes / (1024 * 1024);
    
    // Base time: 30 seconds + 10 seconds per MB
    const baseTime = 30 + (fileSizeMB * 10);
    
    // Add random variation (±20%)
    const variation = baseTime * 0.2 * (Math.random() - 0.5);
    
    return Math.max(15, Math.round(baseTime + variation)); // Minimum 15 seconds
  }
  
  // Mock function to simulate report analysis insights
  export function generateReportInsights(esgScore: ESGScoreResult): string[] {
    const insights: string[] = [];
    
    if (esgScore.environmental >= 85) {
      insights.push("Doanh nghiệp có cam kết mạnh mẽ về bảo vệ môi trường với các sáng kiến xanh đáng chú ý.");
    } else if (esgScore.environmental < 65) {
      insights.push("Cần tăng cường các hoạt động bảo vệ môi trường và giảm thiểu tác động carbon.");
    }
    
    if (esgScore.social >= 85) {
      insights.push("Chính sách xã hội và phúc lợi nhân viên được đánh giá cao, thể hiện cam kết với cộng đồng.");
    } else if (esgScore.social < 65) {
      insights.push("Nên cải thiện các chương trình phúc lợi xã hội và đầu tư vào phát triển nhân lực.");
    }
    
    if (esgScore.governance >= 85) {
      insights.push("Hệ thống quản trị doanh nghiệp minh bạch và hiệu quả, tuân thủ tốt các quy định.");
    } else if (esgScore.governance < 65) {
      insights.push("Cần tăng cường tính minh bạch trong quản trị và tuân thủ các tiêu chuẩn quốc tế.");
    }
    
    if (esgScore.overall >= 90) {
      insights.push("Doanh nghiệp đạt chuẩn ESG xuất sắc, có thể trở thành điển hình trong ngành.");
    } else if (esgScore.overall >= 80) {
      insights.push("Hiệu suất ESG tốt, tiếp tục duy trì và cải thiện để đạt mức xuất sắc.");
    } else if (esgScore.overall < 70) {
      insights.push("Cần có chiến lược phát triển bền vững toàn diện để cải thiện điểm ESG.");
    }
    
    return insights;
  }