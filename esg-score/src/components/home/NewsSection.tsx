import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  CalendarDaysIcon,
  ArrowRightIcon,
  FireIcon,
  NewspaperIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';

const NewsSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const newsRef = useRef<HTMLDivElement>(null);

  // Mock news data
  const news = [
    {
      id: 1,
      title:
        'Techcombank đạt điểm ESG 89/100, dẫn đầu ngành ngân hàng Việt Nam',
      excerpt:
        'Với cam kết mạnh mẽ về phát triển bền vững, Techcombank tiếp tục khẳng định vị thế tiên phong trong lĩnh vực ESG với nhiều sáng kiến đột phá...',
      category: 'Banking',
      date: '2024-12-15',
      views: 2547,
      trending: true,
      image:
        'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=400&fit=crop',
      readTime: 5,
    },
    {
      id: 2,
      title: 'Vingroup ra mắt chương trình Net Zero 2050 với đầu tư 2 tỷ USD',
      excerpt:
        'Tập đoàn Vingroup công bố kế hoạch đầu tư 2 tỷ USD trong 10 năm tới để đạt mục tiêu trung hòa carbon vào năm 2050, bao gồm chuyển đổi năng lượng xanh...',
      category: 'Real Estate',
      date: '2024-12-14',
      views: 1893,
      trending: true,
      image:
        'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&h=400&fit=crop',
      readTime: 7,
    },
    {
      id: 3,
      title: 'Chính phủ Việt Nam ban hành quy định mới về báo cáo ESG bắt buộc',
      excerpt:
        'Từ năm 2025, tất cả doanh nghiệp niêm yết sẽ phải công bố báo cáo phát triển bền vững theo chuẩn quốc tế, tạo động lực mạnh cho thị trường ESG...',
      category: 'Policy',
      date: '2024-12-13',
      views: 3421,
      trending: false,
      image:
        'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&h=400&fit=crop',
      readTime: 6,
    },
    {
      id: 4,
      title: 'FPT Corporation đầu tư 500 triệu USD vào công nghệ AI xanh',
      excerpt:
        'FPT công bố kế hoạch đầu tư lớn vào nghiên cứu và phát triển các giải pháp AI thân thiện với môi trường, nhằm giảm thiểu tác động carbon...',
      category: 'Technology',
      date: '2024-12-12',
      views: 1654,
      trending: false,
      image:
        'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&h=400&fit=crop',
      readTime: 4,
    },
  ];

  const categories = [
    { name: 'All', count: 24, active: true },
    { name: 'Banking', count: 8, active: false },
    { name: 'Technology', count: 6, active: false },
    { name: 'Real Estate', count: 5, active: false },
    { name: 'Policy', count: 5, active: false },
  ];

  useEffect(() => {
    // Header animation
    if (headerRef.current) {
      gsap.fromTo(
        headerRef.current.children,
        { y: 50, opacity: 0 },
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

    // News cards animation
    if (newsRef.current) {
      gsap.fromTo(
        newsRef.current.children,
        { y: 80, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: newsRef.current,
            start: 'top bottom-=50',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}k`;
    }
    return views.toString();
  };

  return (
    <div ref={sectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div ref={headerRef} className="text-center mb-12">
        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
          Tin tức &{' '}
          <span className="bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
            Cập nhật ESG
          </span>
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
          Theo dõi những xu hướng mới nhất về ESG, phát triển bền vững và các
          chính sách ảnh hưởng đến doanh nghiệp Việt Nam
        </p>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category.name}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                category.active
                  ? 'bg-red-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              {category.name}
              <span className="ml-2 text-xs opacity-75">
                ({category.count})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Featured News */}
      <div className="mb-12">
        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-2xl p-8 lg:p-12 text-white relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <FireIcon className="w-5 h-5" />
                <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                  Trending
                </span>
              </div>
              <h3 className="text-2xl lg:text-3xl font-bold mb-4 leading-tight">
                {news[0].title}
              </h3>
              <p className="text-red-100 text-lg mb-6 line-clamp-3">
                {news[0].excerpt}
              </p>
              <div className="flex items-center space-x-6 text-sm text-red-100 mb-6">
                <div className="flex items-center space-x-2">
                  <CalendarDaysIcon className="w-4 h-4" />
                  <span>{formatDate(news[0].date)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <EyeIcon className="w-4 h-4" />
                  <span>{formatViews(news[0].views)} lượt xem</span>
                </div>
                <span>{news[0].readTime} phút đọc</span>
              </div>
              <button className="inline-flex items-center space-x-2 bg-white text-red-600 px-6 py-3 rounded-xl font-semibold hover:bg-red-50 transition-colors duration-300">
                <span>Đọc thêm</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <img
                src={news[0].image}
                alt={news[0].title}
                className="w-full h-64 lg:h-80 object-cover rounded-xl shadow-2xl"
              />
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-red-600 px-3 py-1 rounded-full text-sm font-medium">
                {news[0].category}
              </div>
            </div>
          </div>

          {/* Background decorative elements */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
        </div>
      </div>

      {/* News Grid */}
      <div
        ref={newsRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        {news.slice(1).map((article) => (
          <article
            key={article.id}
            className="group bg-white rounded-2xl shadow-lg hover:shadow-xl border border-gray-100 hover:border-red-200 transition-all duration-300 transform hover:-translate-y-2 overflow-hidden"
          >
            <div className="relative">
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                {article.category}
              </div>
              {article.trending && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                  <FireIcon className="w-3 h-3" />
                  <span>Hot</span>
                </div>
              )}
            </div>

            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-red-600 transition-colors duration-300">
                {article.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
                {article.excerpt}
              </p>

              <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <CalendarDaysIcon className="w-3 h-3" />
                    <span>{formatDate(article.date)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <EyeIcon className="w-3 h-3" />
                    <span>{formatViews(article.views)}</span>
                  </div>
                </div>
                <span>{article.readTime} phút</span>
              </div>

              <button className="group/btn inline-flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium text-sm transition-colors duration-300">
                <span>Đọc thêm</span>
                <ArrowRightIcon className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform duration-300" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* View All Button */}
      <div className="mt-12 text-center">
        <button className="inline-flex items-center space-x-2 bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-600 px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105">
          <NewspaperIcon className="w-5 h-5" />
          <span>Xem tất cả tin tức</span>
          <ArrowRightIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default NewsSection;
