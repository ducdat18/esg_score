import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  ChartBarIcon,
  ShieldCheckIcon,
  CpuChipIcon,
  TrophyIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

const FeaturesSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const features = [
    {
      icon: CpuChipIcon,
      title: 'AI-Powered Analysis',
      description:
        'Phân tích báo cáo bền vững bằng công nghệ AI tiên tiến, đảm bảo độ chính xác cao và xử lý nhanh chóng.',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      features: [
        'Natural Language Processing',
        'Machine Learning Models',
        'Automated Data Extraction',
      ],
    },
    {
      icon: ChartBarIcon,
      title: 'Real-time Dashboard',
      description:
        'Bảng điều khiển trực quan với các chỉ số ESG được cập nhật theo thời gian thực và so sánh với ngành.',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      features: ['Interactive Charts', 'Industry Benchmarks', 'Trend Analysis'],
    },
    {
      icon: TrophyIcon,
      title: 'ESG Ranking',
      description:
        'Hệ thống xếp hạng ESG toàn diện theo ngành, khu vực và quy mô doanh nghiệp.',
      color: 'from-yellow-500 to-yellow-600',
      bgColor: 'bg-yellow-50',
      iconColor: 'text-yellow-600',
      features: [
        'Industry Rankings',
        'Regional Comparisons',
        'Performance Tracking',
      ],
    },
  ];

  useEffect(() => {
    // Section entrance animation
    if (headerRef.current) {
      gsap.fromTo(
        headerRef.current.children,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom-=100',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }

    // Features grid animation
    if (featuresRef.current) {
      gsap.fromTo(
        featuresRef.current.children,
        { y: 80, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: featuresRef.current,
            start: 'top bottom-=50',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }
  }, []);

  return (
    <div ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div ref={headerRef} className="text-center mb-16">
        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
          Công nghệ tiên tiến cho{' '}
          <span className="bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
            ESG Excellence
          </span>
        </h2>
        <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8">
          Nền tảng ESG Analytics kết hợp công nghệ AI tiên tiến với kinh nghiệm
          sâu rộng từ Techcombank để mang đến giải pháp toàn diện cho phát triển
          bền vững
        </p>
        <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-red-50 to-red-100 text-red-600 px-6 py-3 rounded-full text-sm font-medium">
          <CpuChipIcon className="w-4 h-4" />
          <span>Powered by Advanced AI Technology</span>
        </div>
      </div>

      {/* Features Grid */}
      <div
        ref={featuresRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 hover:border-red-200 transition-all duration-500 transform hover:-translate-y-3"
            >
              {/* Background gradient overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-all duration-500`}
              />

              {/* Icon */}
              <div
                className={`${feature.bgColor} rounded-2xl p-4 w-fit mb-6 group-hover:scale-110 transition-transform duration-300`}
              >
                <Icon className={`w-8 h-8 ${feature.iconColor}`} />
              </div>

              {/* Content */}
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-red-600 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  {feature.description}
                </p>

                {/* Feature List */}
                <ul className="space-y-2 mb-6">
                  {feature.features.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center space-x-2 text-sm text-gray-500"
                    >
                      <div
                        className={`w-1.5 h-1.5 bg-gradient-to-r ${feature.color} rounded-full`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Learn More Button */}
                <button className="group/btn inline-flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium text-sm transition-colors duration-300">
                  <span>Tìm hiểu thêm</span>
                  <ArrowRightIcon className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-300" />
                </button>
              </div>

              {/* Decorative elements */}
              <div
                className={`absolute top-6 right-6 w-3 h-3 bg-gradient-to-br ${feature.color} rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />
              <div
                className={`absolute bottom-6 left-6 w-2 h-2 bg-gradient-to-br ${feature.color} rounded-full opacity-0 group-hover:opacity-80 transition-opacity duration-500 delay-100`}
              />
            </div>
          );
        })}
      </div>

      {/* Background decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full blur-xl" />
    </div>
  );
};

export default FeaturesSection;
