import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  HomeIcon,
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

const NotFoundPage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const suggestions = [
    {
      title: 'Trang chủ',
      description: 'Khám phá các tính năng của ESG Analytics',
      path: '/',
      icon: HomeIcon,
    },
    {
      title: 'Bảng xếp hạng ESG',
      description: 'Xem danh sách các doanh nghiệp hàng đầu',
      path: '/dashboard',
      icon: MagnifyingGlassIcon,
    },
    {
      title: 'Nộp báo cáo',
      description: 'Gửi báo cáo ESG để được đánh giá',
      path: '/submit-report',
      icon: ExclamationTriangleIcon,
    },
  ];

  useEffect(() => {
    // Page entrance animation
    const timeline = gsap.timeline();

    timeline
      .fromTo(
        pageRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: 'power2.out' }
      )
      .fromTo(
        contentRef.current?.children || [],
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: 'power3.out' },
        '-=0.3'
      );

    // 404 number animation
    gsap.fromTo(
      '.error-number',
      { scale: 0.8, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: 'elastic.out(1, 0.5)',
        delay: 0.5,
      }
    );

    // Floating animation for decorative elements
    gsap.to('.floating-element', {
      y: -20,
      duration: 2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      stagger: 0.3,
    });
  }, []);

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-white relative overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-red-100/30 to-transparent rounded-full blur-3xl opacity-60 floating-element" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-red-50/30 to-transparent rounded-full blur-2xl opacity-40 floating-element" />
      <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-red-200/20 rounded-full blur-xl floating-element" />

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div ref={contentRef} className="text-center max-w-2xl">
          {/* 404 Number */}
          <div className="error-number mb-8">
            <h1 className="text-9xl lg:text-[12rem] font-bold bg-gradient-to-r from-red-500 via-red-600 to-red-500 bg-clip-text text-transparent leading-none">
              404
            </h1>
          </div>

          {/* Error message */}
          <div className="mb-8">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Trang không tồn tại
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed">
              Xin lỗi, chúng tôi không thể tìm thấy trang bạn đang tìm kiếm. Có
              thể trang đã bị xóa hoặc đường dẫn không chính xác.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-300 transform hover:scale-105"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              <span>Quay lại</span>
            </button>

            <Link
              to="/"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              <HomeIcon className="w-5 h-5" />
              <span>Về trang chủ</span>
            </Link>
          </div>

          {/* Suggestions */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Có thể bạn đang tìm kiếm
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {suggestions.map((suggestion, index) => {
                const Icon = suggestion.icon;
                return (
                  <Link
                    key={index}
                    to={suggestion.path}
                    className="group p-6 border border-gray-200 rounded-xl hover:border-red-200 hover:bg-red-50 transition-all duration-300 transform hover:-translate-y-1"
                  >
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-200 transition-colors duration-300">
                      <Icon className="w-6 h-6 text-red-600" />
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2 group-hover:text-red-600 transition-colors duration-300">
                      {suggestion.title}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {suggestion.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Contact info */}
          <div className="mt-8">
            <p className="text-gray-600">
              Vẫn cần hỗ trợ?{' '}
              <a
                href="mailto:support@esg-analytics.com"
                className="font-medium text-red-600 hover:text-red-700 underline"
              >
                Liên hệ với chúng tôi
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Additional floating elements */}
      <div className="absolute top-20 left-10 w-4 h-4 bg-red-300 rounded-full opacity-30 floating-element" />
      <div className="absolute bottom-32 right-20 w-6 h-6 bg-red-400 rounded-full opacity-20 floating-element" />
      <div className="absolute top-1/3 right-10 w-3 h-3 bg-red-500 rounded-full opacity-40 floating-element" />

      {/* Footer logo */}
      <div className="absolute bottom-8 left-8">
        <div className="flex items-center space-x-2 opacity-50">
          <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">E</span>
          </div>
          <div className="text-sm text-gray-600">
            <div className="font-semibold">ESG Analytics</div>
            <div className="text-xs">Powered by Techcombank</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
