import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  TrophyIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline';
import type { ESGRankingItem } from '../../types/api.types';

const API_BASE_URL = 'http://localhost:5066';

const TopCompaniesWidget: React.FC = () => {
  const widgetRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [topCompanies, setTopCompanies] = useState<ESGRankingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTopCompanies();
  }, []);

  const loadTopCompanies = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/esganalytics/ranking?page=1&pageSize=5`
      );

      if (response.ok) {
        const data = await response.json();
        setTopCompanies(data.data || []);
      } else {
        console.error('Failed to load top companies');
        setTopCompanies([]);
      }
    } catch (error) {
      console.error('Error loading top companies:', error);
      setTopCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && topCompanies.length > 0) {
      const timeline = gsap.timeline({ delay: 1 });

      timeline
        .fromTo(
          widgetRef.current,
          { y: 60, opacity: 0, scale: 0.95 },
          { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' }
        )
        .fromTo(
          headerRef.current,
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' },
          '-=0.4'
        )
        .fromTo(
          listRef.current?.children || [],
          { x: 30, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power2.out' },
          '-=0.2'
        );
    }
  }, [loading, topCompanies]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) {
      return <TrophyIcon className="w-5 h-5 text-yellow-500" />;
    }
    return (
      <div className="w-5 h-5 bg-gray-400 text-white rounded-full flex items-center justify-center text-xs font-bold">
        {rank}
      </div>
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50';
    if (score >= 80) return 'text-blue-600 bg-blue-50';
    if (score >= 70) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  if (loading) {
    return (
      <div className="bg-white/90 backdrop-blur-sm border border-gray-100 rounded-2xl shadow-xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (topCompanies.length === 0) {
    return (
      <div className="bg-white/90 backdrop-blur-sm border border-gray-100 rounded-2xl shadow-xl p-6">
        <div
          ref={headerRef}
          className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-white rounded-t-xl -m-6 mb-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <TrophyIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Top ESG Leaders</h3>
                <p className="text-red-100 text-sm">
                  Doanh nghiệp xuất sắc nhất
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-500">Chưa có dữ liệu xếp hạng ESG</p>
          <p className="text-gray-400 text-sm mt-2">
            Dữ liệu sẽ hiển thị khi có báo cáo ESG được xử lý
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={widgetRef}
      className="bg-white/90 backdrop-blur-sm border border-gray-100 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
    >
      {/* Header */}
      <div
        ref={headerRef}
        className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <TrophyIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Top ESG Leaders</h3>
              <p className="text-red-100 text-sm">Doanh nghiệp xuất sắc nhất</p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors duration-300"
          >
            <ArrowTopRightOnSquareIcon className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Companies List */}
      <div ref={listRef} className="p-6 space-y-4">
        {topCompanies.map((company) => {
          const rank = company.rank;
          return (
            <Link
              key={company.companyId}
              to={`/company/${company.companyId}/esg-details`}
              className="group block bg-gray-50 hover:bg-white rounded-xl p-4 border border-gray-100 hover:border-red-200 hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {/* Rank & Logo */}
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    {getRankIcon(rank)}
                    <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                      {company.companyName.charAt(0)}
                    </div>
                  </div>

                  {/* Company Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-gray-900 text-sm truncate">
                        {company.companyName}
                      </h4>
                      {company.isVerified && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          ✓
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      Báo cáo năm {company.reportYear}
                    </p>
                  </div>
                </div>

                {/* Score */}
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <div
                    className={`px-3 py-1 rounded-lg text-sm font-bold ${getScoreColor(
                      company.overallScore
                    )}`}
                  >
                    {company.overallScore}
                  </div>
                </div>
              </div>

              {/* Score Breakdown */}
              <div className="mt-3 flex space-x-2">
                <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all duration-500 group-hover:bg-green-400"
                    style={{ width: `${company.environmentalScore}%` }}
                  />
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-500 group-hover:bg-blue-400"
                    style={{ width: `${company.socialScore}%` }}
                  />
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-purple-500 rounded-full transition-all duration-500 group-hover:bg-purple-400"
                    style={{ width: `${company.governanceScore}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
        <Link
          to="/dashboard"
          className="block text-center text-red-600 hover:text-red-700 font-medium text-sm transition-colors duration-300"
        >
          Xem tất cả doanh nghiệp →
        </Link>
      </div>
    </div>
  );
};

export default TopCompaniesWidget;
