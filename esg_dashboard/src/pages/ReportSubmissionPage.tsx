import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SubmissionForm from '../components/report-submission/SubmissionForm';
import SubmissionGuidelines from '../components/report-submission/SubmissionGuidelines';
import SubmissionHistory from '../components/report-submission/SubmissionHistory';

gsap.registerPlugin(ScrollTrigger);

const ReportSubmissionPage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Page entrance animation
    if (pageRef.current && headerRef.current) {
      const timeline = gsap.timeline();

      timeline
        .fromTo(
          headerRef.current.children,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: 'power3.out' }
        )
        .fromTo(
          pageRef.current.querySelectorAll('[data-animate]'),
          { y: 80, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
          },
          '-=0.4'
        );
    }
  }, []);

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-white"
    >
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-red-500 to-red-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-2xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div ref={headerRef} className="text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">
              Nộp báo cáo phát triển bền vững
            </h1>
            <p className="text-xl lg:text-2xl text-red-100 max-w-4xl mx-auto mb-8">
              Gửi báo cáo ESG của doanh nghiệp để được đánh giá và xếp hạng bởi
              công nghệ AI tiên tiến từ Techcombank
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <div className="bg-white/20 px-4 py-2 rounded-full">
                ✓ Phân tích tự động bằng AI
              </div>
              <div className="bg-white/20 px-4 py-2 rounded-full">
                ✓ Kết quả trong 3 phút
              </div>
              <div className="bg-white/20 px-4 py-2 rounded-full">
                ✓ Hoàn toàn miễn phí
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Guidelines */}
            <div data-animate className="lg:col-span-1">
              <SubmissionGuidelines />
            </div>

            {/* Submission Form */}
            <div data-animate className="lg:col-span-2">
              <SubmissionForm />
            </div>
          </div>
        </div>
      </section>

      {/* History Section */}
      <section data-animate className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SubmissionHistory />
        </div>
      </section>
    </div>
  );
};

export default ReportSubmissionPage;
