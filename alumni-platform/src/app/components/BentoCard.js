"use client"
import { useRef, useEffect, useCallback } from 'react';
import { gsap } from 'gsap';

const MiniChart = ({ data, color = '#111' }) => (
    <svg width="50" height="25" viewBox="0 0 50 25" style={{ marginTop: '0.5rem' }}>
        <polyline
            fill="none"
            stroke={color}
            strokeWidth="2"
            points="0,18 12,12 25,8 37,4 50,10"
            opacity="0.8"
        />
        <circle cx="50" cy="10" r="2" fill={color} />
    </svg>
);

const StatusDot = ({ status }) => (
    <div style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: status === 'online' ? '#10b981' : status === 'warning' ? '#f59e0b' : '#ef4444',
        boxShadow: `0 0 4px ${status === 'online' ? '#10b981' : status === 'warning' ? '#f59e0b' : '#ef4444'}`,
        animation: 'pulse 2s infinite'
    }} />
);

const ProgressBar = ({ percentage, color = '#111' }) => (
    <div style={{
        width: '100%',
        height: '4px',
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: '2px',
        overflow: 'hidden',
        marginTop: '0.4rem'
    }}>
        <div style={{
            width: `${percentage}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: '2px',
            transition: 'width 0.8s ease'
        }} />
    </div>
);

export const BentoCard = ({
    card,
    onClick,
    enableAnimations = true,
    className = '',
    style = {}
}) => {
    const cardRef = useRef(null);
    const particlesRef = useRef([]);
    const timeoutsRef = useRef([]);
    const isHoveredRef = useRef(false);

    const clearAllParticles = useCallback(() => {
        timeoutsRef.current.forEach(clearTimeout);
        timeoutsRef.current = [];

        particlesRef.current.forEach(particle => {
            gsap.to(particle, {
                scale: 0,
                opacity: 0,
                duration: 0.3,
                ease: 'back.in(1.7)',
                onComplete: () => {
                    particle.parentNode?.removeChild(particle);
                }
            });
        });
        particlesRef.current = [];
    }, []);

    const animateParticles = useCallback(() => {
        if (!cardRef.current || !isHoveredRef.current || !enableAnimations) return;

        Array.from({ length: 3 }, (_, index) => {
            const timeoutId = setTimeout(() => {
                if (!isHoveredRef.current || !cardRef.current) return;

                const particle = document.createElement('div');
                particle.style.cssText = `
                position: absolute;
                width: 3px;
                height: 3px;
                border-radius: 50%;
                background: #111;
                opacity: 0.2;
                pointer-events: none;
                z-index: 100;
                left: ${Math.random() * cardRef.current.offsetWidth}px;
                top: ${Math.random() * cardRef.current.offsetHeight}px;
                `;

                cardRef.current.appendChild(particle);
                particlesRef.current.push(particle);

                gsap.fromTo(particle,
                    { scale: 0, opacity: 0 },
                    { scale: 1, opacity: 0.2, duration: 0.3, ease: 'back.out(1.7)' }
                );

                gsap.to(particle, {
                    x: (Math.random() - 0.5) * 40,
                    y: (Math.random() - 0.5) * 40,
                    rotation: Math.random() * 360,
                    duration: 1.5 + Math.random() * 1.5,
                    ease: 'none',
                    repeat: -1,
                    yoyo: true
                });
            }, index * 200);

            timeoutsRef.current.push(timeoutId);
        });
    }, [enableAnimations]);

    useEffect(() => {
        if (!cardRef.current || !enableAnimations) return;

        const element = cardRef.current;

        const handleMouseEnter = () => {
            isHoveredRef.current = true;
            animateParticles();

            gsap.to(element, {
                y: -5,
                boxShadow: '0 20px 40px -5px rgba(0, 0, 0, 0.1)',
                duration: 0.3,
                ease: 'power2.out'
            });
        };

        const handleMouseLeave = () => {
            isHoveredRef.current = false;
            clearAllParticles();

            gsap.to(element, {
                y: 0,
                boxShadow: 'none',
                duration: 0.3,
                ease: 'power2.out'
            });
        };

        element.addEventListener('mouseenter', handleMouseEnter);
        element.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            isHoveredRef.current = false;
            element.removeEventListener('mouseenter', handleMouseEnter);
            element.removeEventListener('mouseleave', handleMouseLeave);
            clearAllParticles();
        };
    }, [animateParticles, clearAllParticles, enableAnimations]);

    const renderCardContent = () => {
        switch (card.type) {
            case 'profile-info':
                return (
                    <div style={{ marginTop: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                            <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Profile Complete</span>
                            <span style={{ fontSize: '0.75rem', color: '#111', fontWeight: 'bold' }}>
                                {card.content?.completionRate || 0}%
                            </span>
                        </div>
                        <ProgressBar percentage={card.content?.completionRate || 0} color="#111" />
                        <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '0.4rem' }}>
                            {card.content?.status || 'Status unknown'}
                        </div>
                    </div>
                );

            case 'stats':
                return (
                    <div style={{ marginTop: '0.8rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.4rem' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#111' }}>
                                    {card.content?.primary || 0}
                                </div>
                                <div style={{ fontSize: '0.6rem', color: '#64748b' }}>
                                    {card.content?.primaryLabel || 'Primary'}
                                </div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#10b981' }}>
                                    {card.content?.secondary || 0}
                                </div>
                                <div style={{ fontSize: '0.6rem', color: '#64748b' }}>
                                    {card.content?.secondaryLabel || 'Secondary'}
                                </div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#f59e0b' }}>
                                    {card.content?.tertiary || 0}
                                </div>
                                <div style={{ fontSize: '0.6rem', color: '#64748b' }}>
                                    {card.content?.tertiaryLabel || 'Tertiary'}
                                </div>
                            </div>
                        </div>
                        {card.content?.showChart && <MiniChart data={[8, 12, 15, 18, 22]} color="#111" />}
                    </div>
                );

            case 'action':
                return (
                    <div style={{ marginTop: '0.8rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#10b981' }}>
                                    {card.content?.metric || 'Ready'}
                                </div>
                                <div style={{ fontSize: '0.65rem', color: '#64748b' }}>
                                    {card.content?.metricLabel || 'Status'}
                                </div>
                            </div>
                            <StatusDot status={card.content?.status || 'online'} />
                        </div>
                        {card.content?.description && (
                            <div style={{
                                marginTop: '0.6rem',
                                padding: '0.4rem',
                                background: '#f8fafc',
                                borderRadius: '6px',
                                border: '1px solid #e2e8f0'
                            }}>
                                <div style={{ fontSize: '0.65rem', color: '#475569' }}>
                                    {card.content.description}
                                </div>
                            </div>
                        )}
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div
            ref={cardRef}
            className={`relative overflow-hidden cursor-pointer ${className}`}
            style={{
                background: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '1.25rem',
                color: '#0f172a',
                minHeight: '140px',
                maxHeight: '180px',
                transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                ...style
            }}
            onClick={() => onClick && onClick(card)}
        >
            {/* Compact Background Pattern */}
            <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '40px',
                height: '40px',
                background: 'radial-gradient(circle, rgba(0,0,0,0.03) 0%, transparent 70%)',
                borderRadius: '0 16px 0 40px'
            }} />

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.8rem',
                position: 'relative',
                zIndex: 2
            }}>
                <span style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    fontWeight: '600',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase'
                }}>
                    {card.label}
                </span>
                <span
                    style={{
                        fontSize: '1.4rem',
                        animation: 'float 6s ease-in-out infinite',
                        filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.05))'
                    }}
                >
                    {card.icon}
                </span>
            </div>

            <div style={{ position: 'relative', zIndex: 2 }}>
                <h3 style={{
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    color: '#0f172a',
                    margin: '0 0 0.25rem 0',
                    lineHeight: '1.2',
                    fontFamily: '"Playfair Display", serif'
                }}>
                    {card.title}
                </h3>
                <p style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    margin: '0',
                    lineHeight: '1.4',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                }}>
                    {card.description}
                </p>

                {/* Dynamic Content */}
                {renderCardContent()}
            </div>

            {/* Compact Hover Indicator */}
            <div style={{
                position: 'absolute',
                bottom: '0.8rem',
                right: '1rem',
                fontSize: '0.7rem',
                color: '#94a3b8',
                opacity: 0,
                transition: 'opacity 0.3s ease',
                zIndex: 10,
                fontWeight: '500'
            }} className="hover-indicator">
                Edit →
            </div>

            <style jsx>{`
            @keyframes float {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-4px); }
            }

            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }

            .hover-indicator {
                opacity: 0;
            }

            div:hover > .hover-indicator {
                opacity: 1 !important;
            }
            `}</style>
        </div>
    );
};

export const BentoGrid = ({ children, className = '' }) => {
    return (
        <div
            className={`grid gap-4 ${className}`}
            style={{
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                maxWidth: '1200px',
                margin: '0 auto',
                padding: '1rem'
            }}
        >
            {children}
        </div>
    );
};
