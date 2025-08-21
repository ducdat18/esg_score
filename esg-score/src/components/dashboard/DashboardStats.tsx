import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import {
  BuildingOfficeIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ArrowUpIcon,
} from '@heroicons/react/24/outline';

const API_BASE_URL = 'http://localhost:5066';

interface DashboardStatsData {
  totalCompanies: number;
  totalReports: number;
  averageESGScore: number;
  verifiedCompanies: number;
}

const DashboardStats: React.FC = () => {
  const statsRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [animatedStats, setAnimatedStats] = useState({
    totalCompanies: 0,
    totalReports: 0,
    averageESGScore: 0,
    verifiedCompanies: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Get companies data
      const companiesResponse = await fetch(
        `${API_BASE_URL}/api/company?pageNumber=1&pageSize=1`
      );
      let totalCompanies = 0;
      let verifiedCompanies = 0;

      if (companiesResponse.ok) {
        const companiesData = await companiesResponse.json();
        totalCompanies = companiesData.totalCount || 0;

        // Get all companies to count verified ones
        const allCompaniesResponse = await fetch(
          `${API_BASE_URL}/api/company?pageNumber=1&pageSize=1000`
        );
        if (allCompaniesResponse.ok) {
          const allCompaniesData = await allCompaniesResponse.json();
          verifiedCompanies = allCompaniesData.data.filter(
            (company: any) => company.isVerified
          ).length;
        }
      }

      // Get reports data
      const reportsResponse = await fetch(
        `${API_BASE_URL}/api/reportsubmission?pageNumber=1&pageSize=1`
      );
      let totalReports = 0;
      if (reportsResponse.ok) {
        const reportsData = await reportsResponse.json();
        totalReports = reportsData.totalCount || 0;
      }

      // Get ESG ranking to calculate average score
      const rankingResponse = await fetch(
        `${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=1000`
      );
      let averageESGScore = 0;
      if (rankingResponse.ok) {
        const rankingData = await rankingResponse.json();
        if (rankingData.data && rankingData.data.length > 0) {
          const totalScore = rankingData.data.reduce(
            (sum: number, item: any) => sum + item.overallScore,
            0
          );
          averageESGScore = Math.round(totalScore / rankingData.data.length);
        }
      }

      const statsData: DashboardStatsData = {
        totalCompanies,
        totalReports,
        averageESGScore,
        verifiedCompanies,
      };

      setStats(statsData);
      // Start animation after data is loaded
      animateCounters(statsData);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const animateCounters = (targetStats: DashboardStatsData) => {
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

    // Animate with staggered timing
    setTimeout(() => {
      animateCounter(0, targetStats.totalCompanies, 2, (value) => {
        setAnimatedStats((prev) => ({
          ...prev,
          totalCompanies: Math.floor(value),
        }));
      });
    }, 500);

    setTimeout(() => {
      animateCounter(0, targetStats.totalReports, 2.2, (value) => {
        setAnimatedStats((prev) => ({
          ...prev,
          totalReports: Math.floor(value),
        }));
      });
    }, 700);

    setTimeout(() => {
      animateCounter(0, targetStats.averageESGScore, 2.4, (value) => {
        setAnimatedStats((prev) => ({
          ...prev,
          averageESGScore: Math.round(value),
        }));
      });
    }, 900);

    setTimeout(() => {
      animateCounter(0, targetStats.verifiedCompanies, 2.6, (value) => {
        setAnimatedStats((prev) => ({
          ...prev,
          verifiedCompanies: Math.floor(value),
        }));
      });
    }, 1100);
  };

  useEffect(() => {
    // Entrance animation for stats cards
    if (statsRef.current && !loading) {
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
        }
      );
    }
  }, [loading]);

  const formatNumber = (num: number) => {
    return num.toLocaleString('vi-VN');
  };

  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
            >
              <div className="animate-pulse space-y-4">
                <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Không thể tải dữ liệu thống kê</p>
      </div>
    );
  }

  const statsData = [
    {
      icon: BuildingOfficeIcon,
      label: 'Tổng số doanh nghiệp',
      value: animatedStats.totalCompanies,
      suffix: '',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      description: 'Đã đăng ký trên hệ thống',
    },
    {
      icon: DocumentTextIcon,
      label: 'Tổng báo cáo ESG',
      value: animatedStats.totalReports,
      suffix: '',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      description: 'Đã được nộp và xử lý',
    },
    {
      icon: ChartBarIcon,
      label: 'Điểm ESG trung bình',
      value: animatedStats.averageESGScore,
      suffix: '',
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50',
      iconColor: 'text-red-600',
      description: 'Của các doanh nghiệp có báo cáo',
    },
    {
      icon: ArrowUpIcon,
      label: 'DN đã xác minh',
      value: animatedStats.verifiedCompanies,
      suffix: '',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
      description: 'Đã qua xác minh chính thức',
    },
  ];

  return (
    <div>
      {/* Section Header */}
      <div className="mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
          Tổng quan hệ thống
        </h2>
        <p className="text-gray-600">
          Thống kê tổng quan về hoạt động ESG của các doanh nghiệp trên nền tảng
        </p>
      </div>

      {/* Stats Grid */}
      <div
        ref={statsRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {statsData.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={index}
              className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl border border-gray-100 hover:border-red-200 transition-all duration-300 transform hover:-translate-y-2"
            >
              {/* Background gradient overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`}
              />

              {/* Header with icon */}
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`${stat.bgColor} rounded-xl p-3 group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>

              {/* Main Value */}
              <div className="mb-2">
                <span className="text-3xl lg:text-4xl font-bold text-gray-900">
                  {formatNumber(stat.value)}
                </span>
                <span className="text-xl font-bold text-gray-600">
                  {stat.suffix}
                </span>
              </div>

              {/* Label */}
              <h3 className="text-gray-900 font-semibold text-sm mb-1">
                {stat.label}
              </h3>

              {/* Description */}
              <p className="text-gray-500 text-xs">{stat.description}</p>

              {/* Decorative element */}
              <div
                className={`absolute top-4 right-4 w-2 h-2 bg-gradient-to-br ${stat.color} rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />
            </div>
          );
        })}
      </div>

      {/* Additional insights */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <h3 className="font-semibold mb-2">Chất lượng dữ liệu</h3>
          <p className="text-green-100 text-sm">
            {stats.averageESGScore > 0
              ? `Điểm ESG trung bình ${stats.averageESGScore} cho thấy chất lượng báo cáo tốt`
              : 'Đang chờ dữ liệu ESG từ các báo cáo đã nộp'}
          </p>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <h3 className="font-semibold mb-2">Tỷ lệ xác minh</h3>
          <p className="text-blue-100 text-sm">
            {stats.totalCompanies > 0
              ? `${Math.round(
                  (stats.verifiedCompanies / stats.totalCompanies) * 100
                )}% doanh nghiệp đã được xác minh`
              : 'Chưa có dữ liệu xác minh'}
          </p>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 text-white">
          <h3 className="font-semibold mb-2">Hoạt động báo cáo</h3>
          <p className="text-red-100 text-sm">
            {stats.totalCompanies > 0
              ? `${Math.round(
                  (stats.totalReports / stats.totalCompanies) * 100
                )}% doanh nghiệp đã nộp báo cáo`
              : 'Chưa có dữ liệu báo cáo'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
