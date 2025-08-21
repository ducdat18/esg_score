import React, { useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { gsap } from 'gsap';
import Header from './Header';
import Footer from './Footer';

const Layout: React.FC = () => {
  const layoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (layoutRef.current) {
      gsap.fromTo(
        layoutRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: 'power2.out' }
      );
    }
  }, []);

  return (
    <div
      ref={layoutRef}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex flex-col"
    >
      <Header />

      <main className="flex-1 relative overflow-hidden">
        <Outlet />
      </main>

      <Footer />

      {/* Background decorative elements */}
      <div className="fixed top-0 right-0 w-96 h-96 bg-gradient-to-bl from-red-50 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-0 w-72 h-72 bg-gradient-to-tr from-red-100 to-transparent rounded-full blur-3xl opacity-20 pointer-events-none -z-10" />
    </div>
  );
};

export default Layout;
