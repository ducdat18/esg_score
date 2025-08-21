import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  RocketLaunchIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  CheckIcon,
  StarIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

const CTASection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);

  const benefits = [
    'Phân tích ESG tự động bằng AI',
    'Báo cáo chi tiết và khuyến nghị',
    'Xếp hạng và so sánh ngành',
    'Hỗ trợ 24/7 từ chuyên gia',
    'Tích hợp dễ dàng với hệ thống hiện tại',
    'Bảo mật dữ liệu cấp ngân hàng',
  ];

  const testimonials = [
    {
      name: 'Nguyễn Minh Đức',
      position: 'Giám đốc Phát triển Bền vững',
      company: 'VinFast',
      content:
        'ESG Analytics đã giúp chúng tôi tiết kiệm 60% thời gian trong việc lập báo cáo ESG và cải thiện điểm số từ 72 lên 89 chỉ trong 6 tháng.',
      rating: 5,
    },
    {
      name: 'Trần Thị Lan',
      position: 'Phó Tổng Giám đốc',
      company: 'Sacombank',
      content:
        'Nền tảng này không chỉ giúp chúng tôi đánh giá ESG mà còn đưa ra roadmap cụ thể để cải thiện. Đây chính là công cụ mà mọi doanh nghiệp cần.',
      rating: 5,
    },
    {
      name: 'Lê Văn Hùng',
      position: 'Giám đốc Chiến lược',
      company: 'Masan Group',
      content:
        'Tính năng AI phân tích báo cáo tự động rất ấn tượng. Chúng tôi đã có thể benchmark với competitor và xác định được những điểm cần cải thiện.',
      rating: 5,
    },
  ];

  const stats = [
    { label: 'Doanh nghiệp tin tưởng', value: '2,800+', icon: UserGroupIcon },
    { label: 'Báo cáo đã xử lý', value: '15,400+', icon: DocumentTextIcon },
    { label: 'Điểm ESG trung bình tăng', value: '+23%', icon: ChartBarIcon },
  ];

  useEffect(() => {
    // Main content animation
    if (contentRef.current) {
      gsap.fromTo(
        contentRef.current.children,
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

    // Testimonials animation
    if (testimonialsRef.current) {
      gsap.fromTo(
        testimonialsRef.current.children,
        { y: 40, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: testimonialsRef.current,
            start: 'top bottom-=50',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }
  }, []);

  return (
    <div
      ref={sectionRef}
      className="bg-gradient-to-br from-gray-50 to-white relative overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-red-100/50 to-transparent rounded-full blur-3xl opacity-60" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-gradient-to-tl from-red-50/50 to-transparent rounded-full blur-2xl opacity-40" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Stats Bar */}
        <div className="mb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center group">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-2">
                    {stat.value}
                  </div>
                  <div className="text-gray-600 font-medium">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main CTA Content */}
        <div ref={contentRef} className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Sẵn sàng{' '}
            <span className="bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
              chuyển đổi
            </span>{' '}
            ESG Performance?
          </h2>

          <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8">
            Tham gia cùng hàng nghìn doanh nghiệp hàng đầu Việt Nam đang sử dụng
            ESG Analytics để nâng cao hiệu quả phát triển bền vững và tạo giá
            trị dài hạn
          </p>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12 max-w-4xl mx-auto">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-300"
              >
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckIcon className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-gray-700 font-medium text-sm">
                  {benefit}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className="mb-16">
          <h3 className="text-2xl lg:text-3xl font-bold text-center text-gray-900 mb-12">
            Khách hàng nói gì về{' '}
            <span className="text-red-600">ESG Analytics</span>
          </h3>

          <div
            ref={testimonialsRef}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl border border-gray-100 hover:border-red-200 transition-all duration-300 transform hover:-translate-y-2"
              >
                {/* Rating */}
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <StarIcon
                      key={i}
                      className="w-5 h-5 text-yellow-400 fill-current"
                    />
                  ))}
                </div>

                {/* Content */}
                <p className="text-gray-600 italic mb-6 leading-relaxed">
                  "{testimonial.content}"
                </p>

                {/* Author */}
                <div className="border-t border-gray-100 pt-4">
                  <div className="font-semibold text-gray-900">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {testimonial.position}
                  </div>
                  <div className="text-sm font-medium text-red-600">
                    {testimonial.company}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-3xl p-8 lg:p-12 text-white text-center relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-2xl lg:text-3xl font-bold mb-4">
              Đừng để cơ hội phát triển bền vững trôi qua
            </h3>
            <p className="text-red-100 text-lg mb-8 max-w-2xl mx-auto">
              Hơn 2,800 doanh nghiệp đã nâng cao ESG performance với chúng tôi.
              Hãy là doanh nghiệp tiếp theo!
            </p>
            <Link
              to="/submit-report"
              className="inline-flex items-center space-x-2 bg-white text-red-600 px-8 py-4 rounded-xl font-semibold hover:bg-red-50 transition-colors duration-300 transform hover:scale-105"
            >
              <span>Bắt đầu ngay hôm nay</span>
              <ArrowRightIcon className="w-5 h-5" />
            </Link>
          </div>

          {/* Background elements */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white/20 rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default CTASection;
