import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DashboardStats from '../components/dashboard/DashboardStats';
import RankingTable from '../components/dashboard/RankingTable';

gsap.registerPlugin(ScrollTrigger);

const DashboardPage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Page entrance animation
    if (pageRef.current) {
      gsap.fromTo(
        pageRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 1, ease: 'power2.out' }
      );
    }

    // Header animation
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
          delay: 0.3,
        }
      );
    }

    // Scroll-triggered animations for sections
    const sections = pageRef.current?.querySelectorAll('[data-animate]');
    sections?.forEach((section) => {
      gsap.fromTo(
        section,
        { y: 80, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom-=100',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });
  }, []);

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-white"
    >
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div ref={headerRef} className="text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Bảng xếp hạng{' '}
              <span className="bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
                ESG
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-6">
              Theo dõi và đánh giá hiệu quả phát triển bền vững của các doanh
              nghiệp hàng đầu Việt Nam thông qua hệ thống chấm điểm ESG toàn
              diện
            </p>
            <div className="inline-flex items-center space-x-2 bg-red-50 text-red-600 px-6 py-3 rounded-full text-sm font-medium">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span>Cập nhật theo thời gian thực</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <section data-animate className="mb-8">
          <DashboardStats />
        </section>

        {/* Main Ranking Table */}
        <section data-animate>
          <RankingTable />
        </section>
      </div>

      {/* Background decorative elements */}
      <div className="fixed top-0 right-0 w-96 h-96 bg-gradient-to-bl from-red-50/30 to-transparent rounded-full blur-3xl opacity-60 pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-0 w-72 h-72 bg-gradient-to-tr from-red-100/20 to-transparent rounded-full blur-2xl opacity-40 pointer-events-none -z-10" />
    </div>
  );
};

export default DashboardPage;
