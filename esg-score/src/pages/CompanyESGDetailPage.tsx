import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  ArrowLeftIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import type { CompanyESGAnalytics } from '../types/api.types';

const API_BASE_URL = 'http://localhost:5066';

const CompanyESGDetailPage: React.FC = () => {
  const { companyId } = useParams<{ companyId: string }>();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<CompanyESGAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (companyId) {
      loadCompanyESGData();
    }
  }, [companyId]);

  const loadCompanyESGData = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/api/esganalytics/company/${companyId}/latest`
      );

      if (response.ok) {
        const responseData = await response.json();
        setData(responseData);
      } else {
        setError('Không thể tải dữ liệu ESG của công ty');
      }
    } catch (error) {
      console.error('Error loading company ESG data:', error);
      setError('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pageRef.current && data) {
      gsap.fromTo(
        pageRef.current.children,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
        }
      );
    }
  }, [data]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Xuất sắc';
    if (score >= 60) return 'Tốt';
    if (score >= 40) return 'Khá';
    return 'Cần cải thiện';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
              ))}
            </div>
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-200 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Không thể tải dữ liệu ESG
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors duration-200"
          >
            Quay lại Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      <div
        ref={pageRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-red-600 mb-6 transition-colors duration-200"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span className="font-medium">Quay lại Dashboard</span>
          </button>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                  {data.company.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <h1 className="text-3xl font-bold text-gray-900">
                      {data.company.name}
                    </h1>
                    {data.company.isVerified && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        <CheckCircleIcon className="w-4 h-4 mr-1" />
                        Đã xác minh
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <BuildingOfficeIcon className="w-4 h-4" />
                      <span>{data.company.industryName}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <DocumentTextIcon className="w-4 h-4" />
                      <span>{data.latestReport.title}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <CalendarDaysIcon className="w-4 h-4" />
                      <span>Năm {data.latestReport.year}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ESG Scores Overview */}
        {data.esgScore && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Điểm số ESG tổng quan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Overall Score */}
              <div
                className={`border-2 rounded-2xl p-6 text-center ${getScoreColor(
                  data.esgScore.overallScore
                )}`}
              >
                <ChartBarIcon className="w-8 h-8 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Tổng điểm ESG</h3>
                <div className="text-4xl font-bold mb-2">
                  {data.esgScore.overallScore}
                </div>
                <div className="text-sm font-medium">
                  {getScoreLabel(data.esgScore.overallScore)}
                </div>
              </div>

              {/* Environmental */}
              <div className="border border-green-200 bg-green-50 rounded-2xl p-6 text-center">
                <div className="w-8 h-8 bg-green-500 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-sm font-bold">
                  E
                </div>
                <h3 className="font-semibold text-green-800 mb-2">
                  Môi trường
                </h3>
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {data.esgScore.environmentalScore}
                </div>
                <div className="w-full bg-green-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${data.esgScore.environmentalScore}%` }}
                  />
                </div>
              </div>

              {/* Social */}
              <div className="border border-blue-200 bg-blue-50 rounded-2xl p-6 text-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-sm font-bold">
                  S
                </div>
                <h3 className="font-semibold text-blue-800 mb-2">Xã hội</h3>
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {data.esgScore.socialScore}
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${data.esgScore.socialScore}%` }}
                  />
                </div>
              </div>

              {/* Governance */}
              <div className="border border-purple-200 bg-purple-50 rounded-2xl p-6 text-center">
                <div className="w-8 h-8 bg-purple-500 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-sm font-bold">
                  G
                </div>
                <h3 className="font-semibold text-purple-800 mb-2">Quản trị</h3>
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {data.esgScore.governanceScore}
                </div>
                <div className="w-full bg-purple-200 rounded-full h-2">
                  <div
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ width: `${data.esgScore.governanceScore}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Metrics */}
        {data.evaluationMetrics && (
          <div className="space-y-8">
            {/* Environmental Metrics */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-6 h-6 bg-green-500 rounded-full mr-3 flex items-center justify-center text-white text-sm font-bold">
                  E
                </div>
                Chỉ số Môi trường (Environmental)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Hành động khí hậu
                    </span>
                    <span className="text-sm font-bold text-green-600">
                      {data.evaluationMetrics.environmental.envClimateAction}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.environmental.envClimateAction}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Chuyển đổi năng lượng
                    </span>
                    <span className="text-sm font-bold text-green-600">
                      {data.evaluationMetrics.environmental.envEnergyTransition}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.environmental.envEnergyTransition}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Quản lý nước
                    </span>
                    <span className="text-sm font-bold text-green-600">
                      {data.evaluationMetrics.environmental.envWaterStewardship}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.environmental.envWaterStewardship}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Đa dạng sinh học
                    </span>
                    <span className="text-sm font-bold text-green-600">
                      {
                        data.evaluationMetrics.environmental
                          .envBiodiversityNature
                      }
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.environmental.envBiodiversityNature}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Phòng chống ô nhiễm
                    </span>
                    <span className="text-sm font-bold text-green-600">
                      {
                        data.evaluationMetrics.environmental
                          .envPollutionPrevention
                      }
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.environmental.envPollutionPrevention}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Kinh tế tuần hoàn
                    </span>
                    <span className="text-sm font-bold text-green-600">
                      {data.evaluationMetrics.environmental.envCircularEconomy}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.environmental.envCircularEconomy}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Thực hành bền vững
                    </span>
                    <span className="text-sm font-bold text-green-600">
                      {
                        data.evaluationMetrics.environmental
                          .envSustainablePractices
                      }
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.environmental.envSustainablePractices}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Social Metrics */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-6 h-6 bg-blue-500 rounded-full mr-3 flex items-center justify-center text-white text-sm font-bold">
                  S
                </div>
                Chỉ số Xã hội (Social)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Đa dạng & Hòa nhập
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {data.evaluationMetrics.social.socialDiversityInclusion}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.social.socialDiversityInclusion}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Phát triển nhân lực
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {data.evaluationMetrics.social.socialWorkforceDevelopment}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.social.socialWorkforceDevelopment}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Sức khỏe & An toàn
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {data.evaluationMetrics.social.socialHealthSafety}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.social.socialHealthSafety}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Quyền con người
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {data.evaluationMetrics.social.socialHumanRights}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.social.socialHumanRights}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Tham gia cộng đồng
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {data.evaluationMetrics.social.socialCommunityEngagement}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.social.socialCommunityEngagement}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Quan hệ khách hàng
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {data.evaluationMetrics.social.socialCustomerStakeholder}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.social.socialCustomerStakeholder}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Hòa nhập tài chính
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {data.evaluationMetrics.social.socialFinancialInclusion}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.social.socialFinancialInclusion}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Governance Metrics */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-6 h-6 bg-purple-500 rounded-full mr-3 flex items-center justify-center text-white text-sm font-bold">
                  G
                </div>
                Chỉ số Quản trị (Governance)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Quản trị doanh nghiệp
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {data.evaluationMetrics.governance.govCorporateGovernance}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.governance.govCorporateGovernance}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Đạo đức & Liêm chính
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {data.evaluationMetrics.governance.govEthicsIntegrity}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.governance.govEthicsIntegrity}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Minh bạch & Công bố
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {
                        data.evaluationMetrics.governance
                          .govTransparencyDisclosure
                      }
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.governance.govTransparencyDisclosure}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Quản lý rủi ro
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {data.evaluationMetrics.governance.govRiskManagement}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.governance.govRiskManagement}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Tuân thủ pháp luật
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {data.evaluationMetrics.governance.govComplianceLegal}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.governance.govComplianceLegal}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Quan hệ bên liên quan
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {
                        data.evaluationMetrics.governance
                          .govStakeholderRelations
                      }
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.governance.govStakeholderRelations}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Đổi mới & Công nghệ
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {
                        data.evaluationMetrics.governance
                          .govInnovationTechnology
                      }
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.governance.govInnovationTechnology}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      An ninh mạng & Dữ liệu
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {data.evaluationMetrics.governance.govCybersecurityData}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${data.evaluationMetrics.governance.govCybersecurityData}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Evaluation Info */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <ShieldCheckIcon className="w-6 h-6 text-blue-600 mr-3" />
            Thông tin đánh giá
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Ngày đánh giá</h4>
              <p className="text-gray-600">
                {new Date(data.aiEvaluation.evaluatedAt).toLocaleString(
                  'vi-VN'
                )}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                Trạng thái xác minh
              </h4>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  data.esgScore?.isVerified
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {data.esgScore?.isVerified ? 'Đã xác minh' : 'Chưa xác minh'}
              </span>
            </div>
            {data.aiEvaluation.keyFindings && (
              <div className="md:col-span-2">
                <h4 className="font-medium text-gray-900 mb-2">
                  Phát hiện chính
                </h4>
                <p className="text-gray-600">{data.aiEvaluation.keyFindings}</p>
              </div>
            )}
            {data.aiEvaluation.recommendations && (
              <div className="md:col-span-2">
                <h4 className="font-medium text-gray-900 mb-2">Khuyến nghị</h4>
                <p className="text-gray-600">
                  {data.aiEvaluation.recommendations}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyESGDetailPage;
