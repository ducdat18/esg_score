import React from 'react';
import {
  DocumentTextIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  DocumentIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';

interface FormData {
  companyName: string;
  title: string;
  year: number;
  description: string;
  fileUrl: string | null;
  fileName: string;
  fileSize: number;
}

interface SubmissionPreviewProps {
  formData: FormData;
}

const SubmissionPreview: React.FC<SubmissionPreviewProps> = ({ formData }) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Company Information */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <BuildingOfficeIcon className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Thông tin doanh nghiệp
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-500">Tên doanh nghiệp</label>
            <p className="font-medium text-gray-900">{formData.companyName}</p>
          </div>
          <div>
            <label className="text-sm text-gray-500">Năm báo cáo</label>
            <p className="font-medium text-gray-900">{formData.year}</p>
          </div>
        </div>
      </div>

      {/* Report Information */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <DocumentTextIcon className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Thông tin báo cáo
            </h3>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-500">Tiêu đề báo cáo</label>
            <p className="font-medium text-gray-900">{formData.title}</p>
          </div>

          {formData.description && (
            <div>
              <label className="text-sm text-gray-500">Mô tả</label>
              <p className="text-gray-700 leading-relaxed">
                {formData.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* File Information */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
            <DocumentIcon className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              File báo cáo
            </h3>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <DocumentIcon className="w-6 h-6 text-red-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">{formData.fileName}</h4>
              <p className="text-sm text-gray-500">
                {formatFileSize(formData.fileSize)} • PDF Document
              </p>
              <p className="text-xs text-green-600 mt-1">
                ✅ File đã được tải lên thành công
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Processing Information */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <InformationCircleIcon className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Quy trình đánh giá AI
            </h3>
            <div className="space-y-2 text-sm text-blue-700">
              <p>
                🤖 <strong>Phân tích nội dung:</strong> AI sẽ đọc và hiểu toàn
                bộ nội dung báo cáo
              </p>
              <p>
                📊 <strong>Tính toán điểm ESG:</strong> Đánh giá theo 3 tiêu chí
                E-S-G
              </p>
              <p>
                ⚡ <strong>Thời gian xử lý:</strong> Kết quả trong vòng 5-10
                giây
              </p>
              <p>
                🎯 <strong>Độ chính xác:</strong> Sử dụng mô hình AI được đào
                tạo trên hàng nghìn báo cáo ESG
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Tóm tắt thông tin
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <BuildingOfficeIcon className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Doanh nghiệp:</span>
            <span className="font-medium text-gray-900">
              {formData.companyName}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <CalendarDaysIcon className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Năm:</span>
            <span className="font-medium text-gray-900">{formData.year}</span>
          </div>
          <div className="flex items-center space-x-2">
            <DocumentIcon className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">File:</span>
            <span className="font-medium text-gray-900">
              {formatFileSize(formData.fileSize)}
            </span>
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
        <div className="flex items-start space-x-3">
          <div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-white text-xs">⚠️</span>
          </div>
          <div>
            <h4 className="font-medium text-yellow-900 mb-1">Lưu ý</h4>
            <p className="text-sm text-yellow-700">
              Kết quả đánh giá chỉ mang tính chất tham khảo. Để có đánh giá
              chính thức, vui lòng liên hệ với đội ngũ chuyên gia ESG của
              Techcombank.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmissionPreview;
