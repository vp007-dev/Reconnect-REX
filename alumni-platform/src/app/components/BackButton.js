"use client"
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({ onBack, style = {} }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onBack}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="back-button"
      style={{
        position: 'fixed',
        top: '1.5rem',
        left: '1.5rem',
        background: isHovered ? '#0f172a' : 'white',
        color: isHovered ? 'white' : '#0f172a',
        border: isHovered ? '1px solid #0f172a' : '1px solid #e2e8f0',
        padding: '0.6rem 1.2rem',
        borderRadius: '10px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 50,
        ...style
      }}
    >
      <ArrowLeft size={16} />
      <span className="back-button-text font-serif">Back</span>

      <style jsx>{`
        @media (max-width: 768px) {
          .back-button {
            padding: 0.5rem 1rem !important;
            fontSize: 0.85rem !important;
            top: 1rem !important;
            left: 1rem !important;
          }
        }
        
        @media (max-width: 480px) {
          .back-button-text {
            display: none;
          }
           .back-button {
            padding: 0.5rem !important;
          }
        }
      `}</style>
    </button>
  );
}
