import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  ChartBarIcon,
  BuildingOfficeIcon,
  SparklesIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeline = gsap.timeline({ delay: 0.5 });

    timeline
      .fromTo(
        titleRef.current,
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }
      )
      .fromTo(
        subtitleRef.current,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
        '-=0.5'
      )
      .fromTo(
        buttonsRef.current?.children || [],
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.2, ease: 'power2.out' },
        '-=0.3'
      )
      .fromTo(
        featuresRef.current?.children || [],
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power2.out' },
        '-=0.2'
      );
  }, []);

  const features = [
    {
      icon: ChartBarIcon,
      title: 'AI-Powered Analytics',
      description: 'Phân tích báo cáo bền vững bằng AI tiên tiến',
    },
    {
      icon: BuildingOfficeIcon,
      title: 'Enterprise Ready',
      description: 'Giải pháp toàn diện cho doanh nghiệp',
    },
    {
      icon: SparklesIcon,
      title: 'Real-time Insights',
      description: 'Thông tin ESG cập nhật theo thời gian thực',
    },
  ];

  return (
    <div ref={heroRef} className="relative">
      {/* Main Hero Content */}
      <div className="relative z-10">
        <h1
          ref={titleRef}
          className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight"
        >
          <span className="block text-gray-900">Nâng cao</span>
          <span className="block bg-gradient-to-r from-red-600 via-red-500 to-red-600 bg-clip-text text-transparent">
            ESG Performance
          </span>
          <span className="block text-gray-900">của doanh nghiệp</span>
        </h1>

        <p
          ref={subtitleRef}
          className="mt-6 text-xl lg:text-2xl text-gray-600 leading-relaxed max-w-2xl"
        >
          Nền tảng đánh giá và xếp hạng ESG hàng đầu Việt Nam, được hỗ trợ bởi
          công nghệ AI và kinh nghiệm từ{' '}
          <span className="text-red-600 font-semibold">Techcombank</span>
        </p>

        {/* CTA Buttons */}
        <div
          ref={buttonsRef}
          className="mt-8 flex flex-col sm:flex-row gap-4 sm:gap-6"
        >
          <Link
            to="/dashboard"
            className="group inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-red-500 to-red-600 rounded-2xl hover:from-red-600 hover:to-red-700 transform hover:scale-105 hover:shadow-xl transition-all duration-300"
          >
            Xem bảng xếp hạng
            <ArrowRightIcon className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>

          <Link
            to="/submit-report"
            className="group inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-red-600 bg-white border-2 border-red-200 rounded-2xl hover:bg-red-50 hover:border-red-300 transform hover:scale-105 transition-all duration-300"
          >
            Nộp báo cáo ESG
            <BuildingOfficeIcon className="ml-2 w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
          </Link>
        </div>

        {/* Feature Pills */}
        <div
          ref={featuresRef}
          className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group bg-white/80 backdrop-blur-sm border border-gray-100 rounded-xl p-4 hover:bg-white hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-10 w-20 h-20 bg-red-100 rounded-full opacity-50 animate-pulse" />
      <div className="absolute bottom-10 left-20 w-16 h-16 bg-gradient-to-br from-red-200 to-red-300 rounded-xl opacity-30 transform rotate-45" />
    </div>
  );
};

export default HeroSection;
