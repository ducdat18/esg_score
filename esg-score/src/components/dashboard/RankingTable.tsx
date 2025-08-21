import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  TrophyIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';
import type { ESGRankingItem } from '../../types/api.types';

const API_BASE_URL = 'http://localhost:5066';

const RankingTable: React.FC = () => {
  const tableRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [rankings, setRankings] = useState<ESGRankingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 20;

  useEffect(() => {
    loadRankings();
  }, [currentPage]);

  const loadRankings = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/api/esganalytics/ranking?page=${currentPage}&pageSize=${itemsPerPage}`
      );

      if (response.ok) {
        const data = await response.json();
        setRankings(data.data || []);
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages);
          setTotalItems(data.pagination.totalCount);
        }
      } else {
        console.error('Failed to load rankings');
        setRankings([]);
      }
    } catch (error) {
      console.error('Error loading rankings:', error);
      setRankings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tableRef.current && rankings.length > 0) {
      gsap.fromTo(
        tableRef.current.querySelectorAll('[data-row]'),
        { x: -50, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          delay: 0.3,
        }
      );
    }
  }, [rankings]);

  const getRankIcon = (rank: number) => {
    if (rank <= 3) {
      const colors = ['text-yellow-500', 'text-gray-400', 'text-orange-500'];
      return <TrophyIcon className={`w-5 h-5 ${colors[rank - 1]}`} />;
    }
    return (
      <div className="w-6 h-6 bg-gray-400 text-white rounded-full flex items-center justify-center text-xs font-bold">
        {rank}
      </div>
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-blue-600 bg-blue-50';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const handleRowClick = (companyId: string) => {
    navigate(`/company/${companyId}/esg-details`);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Bảng xếp hạng ESG
            </h2>
            <p className="text-gray-600">
              Danh sách các doanh nghiệp được xếp hạng theo điểm ESG tổng thể
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div ref={tableRef} className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Xếp hạng
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Doanh nghiệp
              </th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Tổng điểm
              </th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Môi trường
              </th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Xã hội
              </th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Quản trị
              </th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Năm BC
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {rankings.map((ranking) => {
              return (
                <tr
                  key={ranking.companyId}
                  data-row
                  onClick={() => handleRowClick(ranking.companyId)}
                  className="hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                >
                  {/* Rank */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center">
                      {getRankIcon(ranking.rank)}
                    </div>
                  </td>

                  {/* Company */}
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                        {ranking.companyName.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {ranking.companyName}
                          </p>
                          {ranking.isVerified && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                              ✓ Xác minh
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">
                          Báo cáo năm {ranking.reportYear}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Overall Score */}
                  <td className="px-6 py-4 text-center">
                    <div
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${getScoreColor(
                        ranking.overallScore
                      )}`}
                    >
                      {ranking.overallScore}
                    </div>
                  </td>

                  {/* Environmental Score */}
                  <td className="px-6 py-4 text-center">
                    <div className="w-12 h-2 bg-gray-200 rounded-full mx-auto mb-1">
                      <div
                        className="h-full bg-green-500 rounded-full"
                        style={{ width: `${ranking.environmentalScore}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-600">
                      {ranking.environmentalScore}
                    </span>
                  </td>

                  {/* Social Score */}
                  <td className="px-6 py-4 text-center">
                    <div className="w-12 h-2 bg-gray-200 rounded-full mx-auto mb-1">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${ranking.socialScore}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-600">
                      {ranking.socialScore}
                    </span>
                  </td>

                  {/* Governance Score */}
                  <td className="px-6 py-4 text-center">
                    <div className="w-12 h-2 bg-gray-200 rounded-full mx-auto mb-1">
                      <div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${ranking.governanceScore}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-600">
                      {ranking.governanceScore}
                    </span>
                  </td>

                  {/* Report Year */}
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm text-gray-900">
                      {ranking.reportYear}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer with Pagination */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Results Info */}
          <div className="text-sm text-gray-500">
            Hiển thị {(currentPage - 1) * itemsPerPage + 1}-
            {Math.min(currentPage * itemsPerPage, totalItems)}
            trong tổng số {totalItems} doanh nghiệp
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center space-x-2">
              {/* Previous Button */}
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`flex items-center space-x-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                  currentPage === 1
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-700 hover:text-red-600 hover:bg-red-50'
                }`}
              >
                <ChevronLeftIcon className="w-4 h-4" />
                <span>Trước</span>
              </button>

              {/* Page Numbers */}
              <div className="flex items-center space-x-1">
                {[...Array(totalPages)].map((_, index) => {
                  const pageNum = index + 1;
                  const isCurrentPage = pageNum === currentPage;

                  const shouldShow =
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1);

                  const showEllipsisBefore =
                    pageNum === currentPage - 2 && currentPage > 3;
                  const showEllipsisAfter =
                    pageNum === currentPage + 2 && currentPage < totalPages - 2;

                  return (
                    <React.Fragment key={pageNum}>
                      {showEllipsisBefore && (
                        <span className="px-2 py-1 text-gray-400">...</span>
                      )}

                      {shouldShow && (
                        <button
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 text-sm font-medium rounded-lg transition-colors duration-200 ${
                            isCurrentPage
                              ? 'bg-red-600 text-white'
                              : 'text-gray-700 hover:text-red-600 hover:bg-red-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      )}

                      {showEllipsisAfter && (
                        <span className="px-2 py-1 text-gray-400">...</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Next Button */}
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`flex items-center space-x-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                  currentPage === totalPages
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-700 hover:text-red-600 hover:bg-red-50'
                }`}
              >
                <span>Sau</span>
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RankingTable;
