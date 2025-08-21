import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';

gsap.registerPlugin(ScrollTrigger);

const Footer: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Footer entrance animation with ScrollTrigger
    if (footerRef.current && contentRef.current) {
      gsap.fromTo(
        contentRef.current.children,
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top bottom-=100',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }
  }, []);

  const quickLinks = [
    { path: '/', label: 'Trang chủ' },
    { path: '/dashboard', label: 'Bảng xếp hạng ESG' },
    { path: '/submit-report', label: 'Nộp báo cáo' },
  ];

  const esgCategories = [
    'Environmental (Môi trường)',
    'Social (Xã hội)',
    'Governance (Quản trị)',
    'Báo cáo bền vững',
  ];

  return (
    <footer
      ref={footerRef}
      className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5">
        <div className="absolute top-10 left-10 w-32 h-32 border-2 border-red-500 rounded-full" />
        <div className="absolute bottom-20 right-20 w-24 h-24 border border-red-400 rounded-xl rotate-45" />
        <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-red-500 rounded-full blur-xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div
          ref={contentRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12"
        >
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">E</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-red-400 to-red-300 bg-clip-text text-transparent">
                  ESG Analytics
                </h3>
                <p className="text-gray-400 text-sm">Powered by Techcombank</p>
              </div>
            </div>

            <p className="text-gray-300 text-lg leading-relaxed mb-6">
              Nền tảng đánh giá và xếp hạng ESG hàng đầu Việt Nam, giúp các
              doanh nghiệp nâng cao hiệu quả phát triển bền vững thông qua công
              nghệ AI tiên tiến.
            </p>

            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-gray-300">
                <BuildingOfficeIcon className="w-5 h-5 text-red-400" />
                <span>Techcombank Tower, 191 Ba Trieu, Hanoi</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <PhoneIcon className="w-5 h-5 text-red-400" />
                <span>1900 588 822</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <EnvelopeIcon className="w-5 h-5 text-red-400" />
                <span>esg@techcombank.com.vn</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <GlobeAltIcon className="w-5 h-5 text-red-400" />
                <span>www.techcombank.com.vn</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xl font-semibold mb-6 text-white">
              Liên kết nhanh
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-300 hover:text-red-400 transition-colors duration-300 flex items-center space-x-2 group"
                  >
                    <span className="w-1 h-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ESG Categories */}
          <div>
            <h4 className="text-xl font-semibold mb-6 text-white">
              Tiêu chí ESG
            </h4>
            <ul className="space-y-3">
              {esgCategories.map((category, index) => (
                <li key={index}>
                  <span className="text-gray-300 flex items-center space-x-2 group cursor-pointer hover:text-red-400 transition-colors duration-300">
                    <span className="w-1 h-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span>{category}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-700 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-gray-400 text-center md:text-left">
              <p>&copy; 2024 Techcombank. Tất cả quyền được bảo lưu.</p>
              <p className="text-sm mt-1">
                Phát triển bởi Techcombank Digital Innovation Lab
              </p>
            </div>

            <div className="flex items-center space-x-6">
              <Link
                to="#"
                className="text-gray-400 hover:text-red-400 transition-colors duration-300 text-sm"
              >
                Chính sách bảo mật
              </Link>
              <Link
                to="#"
                className="text-gray-400 hover:text-red-400 transition-colors duration-300 text-sm"
              >
                Điều khoản sử dụng
              </Link>
              <Link
                to="#"
                className="text-gray-400 hover:text-red-400 transition-colors duration-300 text-sm"
              >
                Liên hệ
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Gradient overlay */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-red-400 to-red-500" />
    </footer>
  );
};

export default Footer;
