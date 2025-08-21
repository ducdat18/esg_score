import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CTASection from '../components/home/CTASection';
import FeaturesSection from '../components/home/FeatureSection';
import NewsSection from '../components/home/NewsSection';
import StatsSection from '../components/home/StatSection';
import TopCompaniesWidget from '../components/home/TopCompanyWidget';
import HeroSection from '../components/home/HeroSection';

gsap.registerPlugin(ScrollTrigger);

const HomePage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Page entrance animation
    if (pageRef.current) {
      gsap.fromTo(
        pageRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 1, ease: 'power2.out' }
      );
    }

    // Scroll-triggered animations for sections
    const sections = pageRef.current?.querySelectorAll('[data-animate]');
    sections?.forEach((section) => {
      gsap.fromTo(
        section,
        { y: 60, opacity: 0 },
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
    <div ref={pageRef} className="min-h-screen">
      {/* Hero Section with Top Companies Widget */}
      <section className="relative bg-gradient-to-br from-white via-red-50/30 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
            {/* Hero Content */}
            <div className="lg:col-span-2">
              <HeroSection />
            </div>

            {/* Top Companies Widget */}
            <div className="lg:col-span-1">
              <TopCompaniesWidget />
            </div>
          </div>
        </div>

        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-red-100/50 to-transparent rounded-full blur-3xl opacity-40 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-gradient-to-tr from-red-50/50 to-transparent rounded-full blur-2xl opacity-30 pointer-events-none" />
      </section>

      {/* Stats Section */}
      <section data-animate className="py-16 lg:py-20 bg-white">
        <StatsSection />
      </section>

      {/* Features Section */}
      <section
        data-animate
        className="py-16 lg:py-20 bg-gradient-to-br from-gray-50 to-white"
      >
        <FeaturesSection />
      </section>

      {/* News Section */}
      <section data-animate className="py-16 lg:py-20 bg-white">
        <NewsSection />
      </section>

      {/* CTA Section */}
      <section data-animate className="py-16 lg:py-20">
        <CTASection />
      </section>
    </div>
  );
};

export default HomePage;
