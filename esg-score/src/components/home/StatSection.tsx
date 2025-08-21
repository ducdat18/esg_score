import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import {
  BuildingOfficeIcon,
  CheckBadgeIcon,
  ChartBarIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

const StatsSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [animatedStats, setAnimatedStats] = useState({
    companies: 0,
    verified: 0,
    avgScore: 0,
    reports: 0,
  });

  // Target values
  const targetStats = {
    companies: 2847,
    verified: 1634,
    avgScore: 76.8,
    reports: 15420,
  };

  const stats = [
    {
      icon: BuildingOfficeIcon,
      label: 'Doanh nghiệp tham gia',
      value: animatedStats.companies,
      suffix: '+',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      icon: CheckBadgeIcon,
      label: 'Đã được xác minh',
      value: animatedStats.verified,
      suffix: '+',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      icon: ChartBarIcon,
      label: 'Điểm ESG trung bình',
      value: animatedStats.avgScore,
      suffix: '',
      decimal: true,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50',
      iconColor: 'text-red-600',
    },
    {
      icon: DocumentTextIcon,
      label: 'Báo cáo đã phân tích',
      value: animatedStats.reports,
      suffix: '+',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
  ];

  useEffect(() => {
    // Counter animation function
    const animateCounter = (
      start: number,
      end: number,
      duration: number,
      onUpdate: (value: number) => void
    ) => {
      gsap.to(
        { value: start },
        {
          value: end,
          duration,
          ease: 'power2.out',
          onUpdate: function () {
            onUpdate(this.targets()[0].value);
          },
        }
      );
    };

    // Trigger animation when section comes into view
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Animate stats with staggered timing
            setTimeout(() => {
              animateCounter(0, targetStats.companies, 2, (value) => {
                setAnimatedStats((prev) => ({
                  ...prev,
                  companies: Math.floor(value),
                }));
              });
            }, 0);

            setTimeout(() => {
              animateCounter(0, targetStats.verified, 2.2, (value) => {
                setAnimatedStats((prev) => ({
                  ...prev,
                  verified: Math.floor(value),
                }));
              });
            }, 200);

            setTimeout(() => {
              animateCounter(0, targetStats.avgScore, 2.4, (value) => {
                setAnimatedStats((prev) => ({
                  ...prev,
                  avgScore: Math.round(value * 10) / 10,
                }));
              });
            }, 400);

            setTimeout(() => {
              animateCounter(0, targetStats.reports, 2.6, (value) => {
                setAnimatedStats((prev) => ({
                  ...prev,
                  reports: Math.floor(value),
                }));
              });
            }, 600);

            observer.disconnect();
          }
        });
      },
      { threshold: 0.5 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Entrance animation for the section
    if (statsRef.current) {
      gsap.fromTo(
        statsRef.current.children,
        { y: 60, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom-=100',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }
  }, []);

  const formatNumber = (num: number, decimal = false) => {
    if (decimal) {
      return num.toFixed(1);
    }
    return num.toLocaleString('vi-VN');
  };

  return (
    <div ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="text-center mb-12">
        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
          Nền tảng ESG được{' '}
          <span className="bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
            tin tưởng nhất
          </span>{' '}
          Việt Nam
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Kết nối hàng nghìn doanh nghiệp với công nghệ AI tiên tiến và kinh
          nghiệm từ Techcombank để phát triển bền vững
        </p>
      </div>

      {/* Stats Grid */}
      <div
        ref={statsRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="group relative bg-white rounded-2xl p-6 lg:p-8 shadow-lg hover:shadow-xl border border-gray-100 hover:border-red-200 transition-all duration-300 transform hover:-translate-y-2"
            >
              {/* Background gradient overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`}
              />

              {/* Icon */}
              <div
                className={`${stat.bgColor} rounded-xl p-3 w-fit mb-4 group-hover:scale-110 transition-transform duration-300`}
              >
                <Icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>

              {/* Value */}
              <div className="mb-2">
                <span className="text-3xl lg:text-4xl font-bold text-gray-900">
                  {formatNumber(stat.value, stat.decimal)}
                </span>
                <span className="text-2xl lg:text-3xl font-bold text-gray-600">
                  {stat.suffix}
                </span>
              </div>

              {/* Label */}
              <p className="text-gray-600 font-medium text-sm lg:text-base">
                {stat.label}
              </p>

              {/* Decorative element */}
              <div
                className={`absolute top-4 right-4 w-2 h-2 bg-gradient-to-br ${stat.color} rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />
            </div>
          );
        })}
      </div>

      {/* Additional Info */}
      <div className="mt-12 text-center">
        <div className="inline-flex items-center space-x-2 bg-red-50 text-red-600 px-6 py-3 rounded-full text-sm font-medium">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span>Dữ liệu được cập nhật theo thời gian thực</span>
        </div>
      </div>
    </div>
  );
};

export default StatsSection;
