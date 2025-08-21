import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  DocumentCheckIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  ClockIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';

const SubmissionGuidelines: React.FC = () => {
  const guidelinesRef = useRef<HTMLDivElement>(null);

  const requirements = [
    {
      icon: DocumentCheckIcon,
      title: 'Định dạng file',
      description: 'Chỉ chấp nhận file PDF với dung lượng tối đa 50MB',
      type: 'requirement',
    },
    {
      icon: ClockIcon,
      title: 'Năm báo cáo',
      description: 'Báo cáo phải trong vòng 3 năm gần nhất (2022-2024)',
      type: 'requirement',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Bảo mật',
      description: 'Dữ liệu được mã hóa và bảo mật theo chuẩn ngân hàng',
      type: 'info',
    },
  ];

  const tips = [
    'Đảm bảo báo cáo có đủ thông tin về E (Môi trường), S (Xã hội), G (Quản trị)',
    'File PDF nên có chất lượng tốt và có thể đọc được bằng OCR',
    'Báo cáo nên tuân thủ theo chuẩn GRI, SASB hoặc TCFD',
    'Bao gồm cả dữ liệu định lượng và định tính',
  ];

  const processSteps = [
    {
      step: 1,
      title: 'Tải lên báo cáo',
      description: 'Upload file PDF báo cáo phát triển bền vững',
      icon: '📄',
    },
    {
      step: 2,
      title: 'AI phân tích',
      description: 'Hệ thống AI tự động phân tích nội dung báo cáo',
      icon: '🤖',
    },
    {
      step: 3,
      title: 'Tính điểm ESG',
      description: 'Thuật toán tính toán điểm số E, S, G và tổng thể',
      icon: '📊',
    },
    {
      step: 4,
      title: 'Kết quả & khuyến nghị',
      description: 'Nhận kết quả đánh giá và khuyến nghị cải thiện',
      icon: '✅',
    },
  ];

  useEffect(() => {
    if (guidelinesRef.current) {
      gsap.fromTo(
        guidelinesRef.current.children,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          delay: 0.2,
        }
      );
    }
  }, []);

  return (
    <div ref={guidelinesRef} className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex items-start space-x-3 mb-4">
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
            <InformationCircleIcon className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Hướng dẫn nộp báo cáo
            </h3>
            <p className="text-gray-600">
              Tìm hiểu cách nộp báo cáo ESG để nhận được kết quả đánh giá chính
              xác nhất
            </p>
          </div>
        </div>
      </div>

      {/* Requirements */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">
          Yêu cầu kỹ thuật
        </h4>
        <div className="space-y-4">
          {requirements.map((req, index) => {
            const Icon = req.icon;
            return (
              <div
                key={index}
                className={`flex items-start space-x-3 p-3 rounded-xl ${
                  req.type === 'requirement'
                    ? 'bg-red-50 border border-red-100'
                    : 'bg-blue-50 border border-blue-100'
                }`}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                    req.type === 'requirement'
                      ? 'text-red-600'
                      : 'text-blue-600'
                  }`}
                />
                <div>
                  <h5
                    className={`font-medium ${
                      req.type === 'requirement'
                        ? 'text-red-900'
                        : 'text-blue-900'
                    }`}
                  >
                    {req.title}
                  </h5>
                  <p
                    className={`text-sm ${
                      req.type === 'requirement'
                        ? 'text-red-700'
                        : 'text-blue-700'
                    }`}
                  >
                    {req.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Process Steps */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">
          Quy trình xử lý
        </h4>
        <div className="space-y-4">
          {processSteps.map((step, index) => (
            <div key={index} className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {step.step}
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-lg">{step.icon}</span>
                  <h5 className="font-semibold text-gray-900">{step.title}</h5>
                </div>
                <p className="text-sm text-gray-600">{step.description}</p>
              </div>
              {index < processSteps.length - 1 && (
                <div className="flex-shrink-0 ml-5">
                  <div className="w-px h-6 bg-gray-200" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border border-yellow-200">
        <div className="flex items-center space-x-2 mb-4">
          <LightBulbIcon className="w-6 h-6 text-yellow-600" />
          <h4 className="text-lg font-semibold text-yellow-900">
            Mẹo để có kết quả tốt nhất
          </h4>
        </div>
        <ul className="space-y-2">
          {tips.map((tip, index) => (
            <li key={index} className="flex items-start space-x-2">
              <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full flex-shrink-0 mt-2" />
              <span className="text-sm text-yellow-800">{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Warning */}
      <div className="bg-red-50 rounded-2xl p-6 border border-red-200">
        <div className="flex items-start space-x-3">
          <ExclamationTriangleIcon className="w-6 h-6 text-red-600 flex-shrink-0" />
          <div>
            <h4 className="text-lg font-semibold text-red-900 mb-2">
              Lưu ý quan trọng
            </h4>
            <p className="text-sm text-red-700">
              Vui lòng đảm bảo báo cáo không chứa thông tin nhạy cảm hoặc bí mật
              thương mại. Hệ thống chỉ phân tích các thông tin ESG công khai.
            </p>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 text-center">
        <h4 className="text-lg font-semibold text-gray-900 mb-2">
          Cần hỗ trợ?
        </h4>
        <p className="text-gray-600 mb-4">
          Liên hệ với đội ngũ chuyên gia ESG của chúng tôi
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <a
            href="mailto:esg@techcombank.com.vn"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors duration-200"
          >
            📧 esg@techcombank.com.vn
          </a>
          <a
            href="tel:1900588822"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors duration-200"
          >
            📞 1900 588 822
          </a>
        </div>
      </div>
    </div>
  );
};

export default SubmissionGuidelines;
