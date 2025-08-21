import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowTopRightOnSquareIcon,
  EyeIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
} from '@heroicons/react/24/outline';

interface SubmissionRecord {
  id: string;
  companyName: string;
  contactEmail: string;
  title: string;
  year: number;
  submissionDate: Date;
  status: 'submitted' | 'processing' | 'completed' | 'rejected';
  fileName: string;
  fileSize: number;
  esgScore?: {
    overall: number;
    environmental: number;
    social: number;
    governance: number;
  };
  processingTime?: number; // in hours
}

const SubmissionHistory: React.FC = () => {
  const historyRef = useRef<HTMLDivElement>(null);

  // Mock data - in real app this would come from API based on IP or session storage
  const submissions: SubmissionRecord[] = [
    {
      id: 'ESG-001',
      companyName: 'Công ty TNHH Techcombank',
      contactEmail: 'sustainability@techcombank.com.vn',
      title: 'Báo cáo phát triển bền vững 2023',
      year: 2023,
      submissionDate: new Date('2024-01-15'),
      status: 'completed',
      fileName: 'Techcombank_Sustainability_Report_2023.pdf',
      fileSize: 15 * 1024 * 1024, // 15MB
      esgScore: {
        overall: 89,
        environmental: 87,
        social: 91,
        governance: 90,
      },
      processingTime: 16,
    },
    {
      id: 'ESG-002',
      companyName: 'Công ty Cổ phần FPT',
      contactEmail: 'esg@fpt.com.vn',
      title: 'Báo cáo tác động xã hội Q3 2023',
      year: 2023,
      submissionDate: new Date('2023-10-20'),
      status: 'completed',
      fileName: 'FPT_Social_Impact_Q3_2023.pdf',
      fileSize: 8 * 1024 * 1024, // 8MB
      esgScore: {
        overall: 85,
        environmental: 82,
        social: 88,
        governance: 85,
      },
      processingTime: 12,
    },
    {
      id: 'ESG-003',
      companyName: 'Vingroup JSC',
      contactEmail: 'sustainability@vingroup.net',
      title: 'Báo cáo phát triển bền vững 2022',
      year: 2022,
      submissionDate: new Date('2023-03-10'),
      status: 'processing',
      fileName: 'Vingroup_ESG_Report_2022.pdf',
      fileSize: 22 * 1024 * 1024, // 22MB
    },
    {
      id: 'ESG-004',
      companyName: 'Ngân hàng BIDV',
      contactEmail: 'corporate@bidv.com.vn',
      title: 'Báo cáo quản trị doanh nghiệp 2022',
      year: 2022,
      submissionDate: new Date('2023-01-05'),
      status: 'rejected',
      fileName: 'BIDV_Corporate_Governance_2022.pdf',
      fileSize: 5 * 1024 * 1024, // 5MB
    },
  ];

  useEffect(() => {
    if (historyRef.current) {
      gsap.fromTo(
        historyRef.current.children,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
        }
      );
    }
  }, []);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'completed':
        return {
          icon: CheckCircleIcon,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          label: 'Hoàn thành',
        };
      case 'processing':
        return {
          icon: ClockIcon,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          label: 'Đang xử lý',
        };
      case 'rejected':
        return {
          icon: XCircleIcon,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          label: 'Bị từ chối',
        };
      default:
        return {
          icon: ClockIcon,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          label: 'Đã gửi',
        };
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50';
    if (score >= 80) return 'text-blue-600 bg-blue-50';
    if (score >= 70) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
          Lịch sử báo cáo gần đây
        </h2>
        <p className="text-gray-600">
          Theo dõi trạng thái và kết quả của các báo cáo ESG đã được nộp trên hệ
          thống
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="text-2xl font-bold text-blue-600 mb-1">
            {submissions.length}
          </div>
          <div className="text-sm text-gray-600">Tổng báo cáo</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="text-2xl font-bold text-green-600 mb-1">
            {submissions.filter((s) => s.status === 'completed').length}
          </div>
          <div className="text-sm text-gray-600">Hoàn thành</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="text-2xl font-bold text-yellow-600 mb-1">
            {submissions.filter((s) => s.status === 'processing').length}
          </div>
          <div className="text-sm text-gray-600">Đang xử lý</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {Math.round(
              submissions
                .filter((s) => s.esgScore)
                .reduce((avg, s) => avg + (s.esgScore?.overall || 0), 0) /
                submissions.filter((s) => s.esgScore).length || 0
            )}
          </div>
          <div className="text-sm text-gray-600">Điểm TB</div>
        </div>
      </div>

      {/* Submissions List */}
      <div ref={historyRef} className="space-y-4">
        {submissions.map((submission) => {
          const statusConfig = getStatusConfig(submission.status);
          const StatusIcon = statusConfig.icon;

          return (
            <div
              key={submission.id}
              className={`bg-white rounded-2xl border ${statusConfig.borderColor} hover:shadow-lg transition-all duration-300 overflow-hidden`}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-start space-x-3">
                      <div className={`${statusConfig.bgColor} rounded-xl p-2`}>
                        <DocumentTextIcon
                          className={`w-5 h-5 ${statusConfig.color}`}
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {submission.title}
                        </h3>
                        <div className="flex items-center space-x-1 mb-2">
                          <BuildingOfficeIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-700">
                            {submission.companyName}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <CalendarDaysIcon className="w-4 h-4" />
                            <span>Năm {submission.year}</span>
                          </div>
                          <span>•</span>
                          <span>
                            Nộp ngày {formatDate(submission.submissionDate)}
                          </span>
                          <span>•</span>
                          <span>{formatFileSize(submission.fileSize)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div
                    className={`flex items-center space-x-2 px-3 py-1 rounded-full ${statusConfig.bgColor} ${statusConfig.borderColor} border`}
                  >
                    <StatusIcon className={`w-4 h-4 ${statusConfig.color}`} />
                    <span
                      className={`text-sm font-medium ${statusConfig.color}`}
                    >
                      {statusConfig.label}
                    </span>
                  </div>
                </div>

                {/* File Info */}
                <div className="bg-gray-50 rounded-xl p-3 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <DocumentTextIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600 font-mono">
                        {submission.fileName}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-400">
                        ID: {submission.id}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-400">
                        {submission.contactEmail}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ESG Scores */}
                {submission.esgScore && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">
                        Kết quả đánh giá ESG
                      </h4>
                      <div
                        className={`px-3 py-1 rounded-lg text-sm font-bold ${getScoreColor(
                          submission.esgScore.overall
                        )}`}
                      >
                        Tổng: {submission.esgScore.overall}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{
                              width: `${submission.esgScore.environmental}%`,
                            }}
                          />
                        </div>
                        <div className="text-xs text-gray-500">Môi trường</div>
                        <div className="text-sm font-medium text-gray-900">
                          {submission.esgScore.environmental}
                        </div>
                      </div>

                      <div className="text-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${submission.esgScore.social}%` }}
                          />
                        </div>
                        <div className="text-xs text-gray-500">Xã hội</div>
                        <div className="text-sm font-medium text-gray-900">
                          {submission.esgScore.social}
                        </div>
                      </div>

                      <div className="text-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full"
                            style={{
                              width: `${submission.esgScore.governance}%`,
                            }}
                          />
                        </div>
                        <div className="text-xs text-gray-500">Quản trị</div>
                        <div className="text-sm font-medium text-gray-900">
                          {submission.esgScore.governance}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Processing Time */}
                {submission.processingTime && (
                  <div className="mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <ClockIcon className="w-4 h-4" />
                      <span>
                        Thời gian xử lý: {submission.processingTime} giờ
                      </span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-3">
                    {submission.status === 'completed' && (
                      <>
                        <button className="inline-flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700 transition-colors duration-200">
                          <EyeIcon className="w-4 h-4" />
                          <span>Xem chi tiết</span>
                        </button>
                        <button className="inline-flex items-center space-x-1 text-sm text-green-600 hover:text-green-700 transition-colors duration-200">
                          <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                          <span>Tải báo cáo</span>
                        </button>
                      </>
                    )}

                    {submission.status === 'processing' && (
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                        <span className="text-sm text-blue-600">
                          Đang phân tích... Ước tính còn 8-12 giờ
                        </span>
                      </div>
                    )}

                    {submission.status === 'rejected' && (
                      <span className="text-sm text-red-600">
                        File không hợp lệ hoặc thiếu thông tin ESG
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-gray-400">
                    Cập nhật: {formatDate(submission.submissionDate)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Note */}
      <div className="mt-8 bg-blue-50 rounded-xl p-4 border border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-white text-xs">ℹ</span>
          </div>
          <div>
            <h4 className="font-medium text-blue-900 mb-1">Lưu ý</h4>
            <p className="text-sm text-blue-700">
              Đây là danh sách các báo cáo gần đây được nộp trên hệ thống. Để
              theo dõi báo cáo của bạn, vui lòng lưu lại mã báo cáo và email đã
              đăng ký.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmissionHistory;
