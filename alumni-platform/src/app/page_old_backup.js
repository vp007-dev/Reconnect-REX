"use client"
import { useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import Image from "next/image";
import MagicBento from './MagicBento'
import Particles from './Particles';

// Lazy load page components for better performance
const ProfilePage = dynamic(() => import('./components/ProfilePage'), {
  loading: () => <div className="loading-skeleton">Loading Profile...</div>
});
const OCRPage = dynamic(() => import('./components/OCRPage'), {
  loading: () => <div className="loading-skeleton">Loading OCR Scanner...</div>
});
const AIMatchPage = dynamic(() => import('./components/AIMatchPage'), {
  loading: () => <div className="loading-skeleton">Loading AI Matching...</div>
});
const WebParserPage = dynamic(() => import('./components/WebParserPage'), {
  loading: () => <div className="loading-skeleton">Loading Web Parser...</div>
});
const LinkedInImportPage = dynamic(() => import('./components/LinkedInImportPage'), {
  loading: () => <div className="loading-skeleton">Loading LinkedIn Import...</div>
});
const StatsPage = dynamic(() => import('./components/StatsPage'), {
  loading: () => <div className="loading-skeleton">Loading Statistics...</div>
});
const OverviewPage = dynamic(() => import('./components/OverviewPage'), {
  loading: () => <div className="loading-skeleton">Loading Overview...</div>
});
const AlumniListPage = dynamic(() => import('./components/AlumniListPage'), {
  loading: () => <div className="loading-skeleton">Loading Alumni List...</div>
});
const AIRegistrationPage = dynamic(() => import('./components/AIRegistrationPage'), {
  loading: () => <div className="loading-skeleton">Loading AI Registration...</div>
});


export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleCardClick = (action) => {
    console.log('Card clicked:', action);
    setCurrentPage(action);
  };

  const handleBackToDashboard = () => {
    setCurrentPage('dashboard');
  };

  // Render different pages based on currentPage state with Suspense
  if (currentPage !== 'dashboard') {
    return (
      <Suspense fallback={
        <div className="page-loading">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      }>
        {currentPage === 'profile' && <ProfilePage onBack={handleBackToDashboard} />}
        {currentPage === 'ocr' && <OCRPage onBack={handleBackToDashboard} />}
        {currentPage === 'ai-match' && <AIMatchPage onBack={handleBackToDashboard} />}
        {currentPage === 'web-parser' && <WebParserPage onBack={handleBackToDashboard} />}
        {currentPage === 'linkedin-import' && <LinkedInImportPage onBack={handleBackToDashboard} />}
        {currentPage === 'stats' && <StatsPage onBack={handleBackToDashboard} />}
        {currentPage === 'overview' && <OverviewPage onBack={handleBackToDashboard} />}
        {currentPage === 'alumni-list' && <AlumniListPage onBack={handleBackToDashboard} />}
        {currentPage === 'ai-registration' && <AIRegistrationPage onBack={handleBackToDashboard} />}
      </Suspense>
    );
  }

  // Default dashboard view
  return (
    <main className="dashboard-container" style={{
      position: 'relative',
      width: '100vw',
      minHeight: '100vh',
      margin: 0,
      padding: 0,
      overflow: isMobile ? 'auto' : 'hidden',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)'
    }}>
    {/* Full-screen particle background - lazy loaded */}
    <div className="particles-container" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 1,
      pointerEvents: 'none'
    }}>
      <Particles
        particleColors={['#ffffff', '#ffffff']}
        particleCount={isMobile ? 80 : 150} // Reduced for performance
        particleSpread={10}
        speed={0.08}
        particleBaseSize={isMobile ? 40 : 80}
        moveParticlesOnHover={true}
        alphaParticles={false}
        disableRotation={false}
      />
    </div>

    {/* Dashboard content over particles */}
    <section className="dashboard-content" style={{
      position: 'relative',
      width: '100%',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
      padding: isMobile ? '1rem 0 2rem' : '0',
      transition: 'all 0.3s ease'
    }}>
    <MagicBento
    textAutoHide={true}
    enableStars={!isMobile}
    enableSpotlight={!isMobile}
    enableBorderGlow={true}
    enableTilt={!isMobile}
    enableMagnetism={!isMobile}
    clickEffect={!isMobile}
    spotlightRadius={isMobile ? 100 : 300}
    particleCount={isMobile ? 0 : 5}
    glowColor="132, 0, 255"
    onCardClick={handleCardClick}
    />
    </section>
    </main>
  );
}
