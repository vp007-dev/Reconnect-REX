import { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';

const DEFAULT_PARTICLE_COUNT = 12;
const DEFAULT_SPOTLIGHT_RADIUS = 300;
const DEFAULT_GLOW_COLOR = '132, 0, 255';
const MOBILE_BREAKPOINT = 768;

const MiniChart = ({ data, color = '#8B5CF6' }) => (
    <svg width="60" height="30" viewBox="0 0 60 30" style={{ marginTop: '0.5rem' }}>
    <polyline
    fill="none"
    stroke={color}
    strokeWidth="2"
    points="0,20 15,15 30,10 45,5 60,12"
    opacity="0.8"
    />
    <circle cx="60" cy="12" r="2" fill={color} />
    </svg>
);

const StatusDot = ({ status }) => (
    <div style={{
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        backgroundColor: status === 'online' ? '#10b981' : '#ef4444',
        boxShadow: `0 0 6px ${status === 'online' ? '#10b981' : '#ef4444'}`,
        animation: 'pulse 2s infinite'
    }} />
);

const ProgressBar = ({ percentage, color = '#8B5CF6' }) => (
    <div style={{
        width: '100%',
        height: '6px',
        backgroundColor: 'rgba(255,255,255,0.1)',
                                                            borderRadius: '3px',
                                                            overflow: 'hidden',
                                                            marginTop: '0.5rem'
    }}>
    <div style={{
        width: `${percentage}%`,
        height: '100%',
        backgroundColor: color,
        borderRadius: '3px',
        transition: 'width 0.8s ease'
    }} />
    </div>
);

const cardData = [
    {
        color: '#1a1a2e',
        title: 'Profile Management',
        description: 'Complete your alumni profile',
        label: 'Profile',
        icon: '👤',
        action: 'profile',
        type: 'feature',
        content: {
            completionRate: 85,
            lastUpdated: '2 days ago',
            missingFields: ['Phone', 'LinkedIn']
        }
    },
{
    color: '#0f3460',
    title: 'OCR Document Scanner',
    description: 'Extract data from certificates',
    label: 'OCR Upload',
    icon: '📄',
    action: 'ocr',
    type: 'tool',
    content: {
        processed: 20,
        accuracy: '94.5%',
        status: 'online'
    }
},
{
    color: '#16213e',
    title: 'AI Alumni Matching',
    description: 'Find connections with AI',
    label: 'AI Matching',
    icon: '🤖',
    action: 'ai-match',
    type: 'ai',
    content: {
        matches: 12,
        pending: 3,
        compatibility: '92%'
    }
},
{
    color: '#0e4b99',
    title: 'Web Parser',
    description: 'Import alumni from LinkedIn/web',
    label: 'Web Parser',
    icon: '🌐',
    action: 'web-parser',
    type: 'parser',
    content: {
        sources: 4,
        imported: 156,
        success: '87%'
    }
},
{
    color: '#0077B5',
    title: 'LinkedIn Import',
    description: 'Manually import from LinkedIn - Real Data',
    label: 'LinkedIn',
    icon: '💼',
    action: 'linkedin-import',
    type: 'manual-import',
    content: {
        method: 'Manual',
        accuracy: '100%',
        apiKey: 'Not Required'
    }
},
{
    color: '#2e4b8b',
    title: 'Network Stats',
    description: 'View your connections & stats',
    label: 'Statistics',
    icon: '📊',
    action: 'stats',
    type: 'stats',
    content: {
        totalAlumni: 121,
        universities: 5,
        growth: '+12%'
    }
},
{
    color: '#2e8b57',
    title: 'Alumni Directory',
    description: 'Browse complete alumni list',
    label: 'Directory',
    icon: '👥',
    action: 'alumni-list',
    type: 'directory',
    content: {
        recentJoined: 5,
        verified: '78%',
        active: 234
    }
},
{
    color: '#8b5a2b',
    title: 'AI Registration',
    description: 'Join using AI-powered registration',
    label: 'AI Register',
    icon: '🚀',
    action: 'ai-registration',
    type: 'ai-feature',
    content: {
        completionRate: '3.2 min',
        aiAccuracy: '98.7%',
        methods: 4
    }
}
];

const handleCardClick = (action, onCardClick) => {
    console.log('Card clicked with action:', action);
    if (onCardClick) {
        onCardClick(action);
    }
};

const renderCardContent = (card) => {
    switch (card.type) {
        case 'feature':
            return (
                <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)' }}>Profile Complete</span>
                <span style={{ fontSize: '0.8rem', color: '#8B5CF6', fontWeight: 'bold' }}>
                {card.content.completionRate}%
                </span>
                </div>
                <ProgressBar percentage={card.content.completionRate} />
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)', marginTop: '0.5rem' }}>
                Missing: {card.content.missingFields.join(', ')}
                </div>
                </div>
            );

        case 'tool':
            return (
                <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>
                {card.content.processed}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Documents</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                <StatusDot status={card.content.status} />
                <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>
                {card.content.status}
                </span>
                </div>
                <div style={{ fontSize: '0.6rem', color: '#10b981' }}>
                {card.content.accuracy} accuracy
                </div>
                </div>
                </div>
                <MiniChart data={[10, 15, 12, 18, 16]} color="#10b981" />
                </div>
            );

        case 'ai':
            return (
                <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#8B5CF6' }}>
                {card.content.matches}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Matches</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#f59e0b' }}>
                {card.content.pending}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Pending</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#10b981' }}>
                {card.content.compatibility}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Match Rate</div>
                </div>
                </div>
                <div style={{
                    background: 'linear-gradient(90deg, #8B5CF6, #3B82F6)',
                    height: '2px',
                    borderRadius: '1px',
                    animation: 'pulse 2s infinite'
                }} />
                </div>
            );

        case 'parser':
            return (
                <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#3B82F6' }}>
                {card.content.sources}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Sources</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#10b981' }}>
                {card.content.imported}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Imported</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#f59e0b' }}>
                {card.content.success}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Success</div>
                </div>
                </div>
                </div>
            );

        case 'stats':
            return (
                <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#3B82F6' }}>
                {card.content.totalAlumni.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Total Alumni</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#10b981' }}>
                {card.content.growth}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Growth</div>
                </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)' }}>
                {card.content.universities} Universities
                </span>
                <MiniChart data={[8, 12, 15, 18, 22]} color="#3B82F6" />
                </div>
                </div>
            );

        case 'directory':
            return (
                <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#10b981' }}>
                {card.content.recentJoined}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>New Today</div>
                </div>
                <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#f59e0b' }}>
                {card.content.active}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Active</div>
                </div>
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)', marginBottom: '0.3rem' }}>
                Verification Rate
                </div>
                <ProgressBar percentage={78} color="#10b981" />
                </div>
            );

        case 'manual-import':
            return (
                <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginBottom: '0.8rem' }}>
                <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#0077B5' }}>
                {card.content.method}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Import Type</div>
                </div>
                <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#10b981' }}>
                {card.content.accuracy}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Accuracy</div>
                </div>
                </div>
                <div style={{
                    padding: '0.5rem',
                    background: 'rgba(0, 119, 181, 0.1)',
                    borderRadius: '8px',
                    border: '1px solid rgba(0, 119, 181, 0.3)',
                    fontSize: '0.65rem',
                    color: '#0077B5',
                    textAlign: 'center'
                }}>
                ✅ {card.content.apiKey}
                </div>
                </div>
            );

        case 'ai-feature':
            return (
                <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#f59e0b' }}>
                {card.content.completionRate}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>Avg. Time</div>
                </div>
                <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#8B5CF6' }}>
                {card.content.aiAccuracy}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>AI Accuracy</div>
                </div>
                </div>
                <div style={{
                    marginTop: '0.8rem',
                    padding: '0.3rem 0.6rem',
                    background: 'rgba(139, 92, 246, 0.1)',
                    borderRadius: '8px',
                    border: '1px solid rgba(139, 92, 246, 0.2)'
                }}>
                <div style={{ fontSize: '0.6rem', color: '#8B5CF6', textAlign: 'center' }}>
                🚀 {card.content.methods} Registration Methods
                </div>
                </div>
                </div>
            );

        default:
            return null;
    }
};

const createParticleElement = (x, y, color = DEFAULT_GLOW_COLOR) => {
    const el = document.createElement('div');
    el.className = 'particle';
    el.style.cssText = `
    position: absolute;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: rgba(${color}, 1);
    box-shadow: 0 0 6px rgba(${color}, 0.6);
    pointer-events: none;
    z-index: 100;
    left: ${x}px;
    top: ${y}px;
    `;
    return el;
};

const calculateSpotlightValues = radius => ({
    proximity: radius * 0.5,
    fadeDistance: radius * 0.75
});

const updateCardGlowProperties = (card, mouseX, mouseY, glow, radius) => {
    const rect = card.getBoundingClientRect();
    const relativeX = ((mouseX - rect.left) / rect.width) * 100;
    const relativeY = ((mouseY - rect.top) / rect.height) * 100;

    card.style.setProperty('--glow-x', `${relativeX}%`);
    card.style.setProperty('--glow-y', `${relativeY}%`);
    card.style.setProperty('--glow-intensity', glow.toString());
    card.style.setProperty('--glow-radius', `${radius}px`);
};

const ParticleCard = ({
    children,
    className = '',
    disableAnimations = false,
    style,
    particleCount = DEFAULT_PARTICLE_COUNT,
    glowColor = DEFAULT_GLOW_COLOR,
    enableTilt = true,
    clickEffect = false,
    enableMagnetism = false
}) => {
    const cardRef = useRef(null);
    const particlesRef = useRef([]);
    const timeoutsRef = useRef([]);
    const isHoveredRef = useRef(false);
    const memoizedParticles = useRef([]);
    const particlesInitialized = useRef(false);
    const magnetismAnimationRef = useRef(null);

    const initializeParticles = useCallback(() => {
        if (particlesInitialized.current || !cardRef.current) return;

        const { width, height } = cardRef.current.getBoundingClientRect();
        memoizedParticles.current = Array.from({ length: particleCount }, () =>
        createParticleElement(Math.random() * width, Math.random() * height, glowColor)
        );
        particlesInitialized.current = true;
    }, [particleCount, glowColor]);

    const clearAllParticles = useCallback(() => {
        timeoutsRef.current.forEach(clearTimeout);
        timeoutsRef.current = [];
        magnetismAnimationRef.current?.kill();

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
        if (!cardRef.current || !isHoveredRef.current) return;

        if (!particlesInitialized.current) {
            initializeParticles();
        }

        memoizedParticles.current.forEach((particle, index) => {
            const timeoutId = setTimeout(() => {
                if (!isHoveredRef.current || !cardRef.current) return;

                const clone = particle.cloneNode(true);
                cardRef.current.appendChild(clone);
                particlesRef.current.push(clone);

                gsap.fromTo(clone, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.7)' });

                gsap.to(clone, {
                    x: (Math.random() - 0.5) * 100,
                        y: (Math.random() - 0.5) * 100,
                        rotation: Math.random() * 360,
                        duration: 2 + Math.random() * 2,
                        ease: 'none',
                        repeat: -1,
                        yoyo: true
                });

                gsap.to(clone, {
                    opacity: 0.3,
                    duration: 1.5,
                    ease: 'power2.inOut',
                    repeat: -1,
                    yoyo: true
                });
            }, index * 100);

            timeoutsRef.current.push(timeoutId);
        });
    }, [initializeParticles]);

    useEffect(() => {
        if (disableAnimations || !cardRef.current) return;

        const element = cardRef.current;

        const handleMouseEnter = () => {
            isHoveredRef.current = true;
            animateParticles();

            if (enableTilt) {
                gsap.to(element, {
                    rotateX: 5,
                    rotateY: 5,
                    duration: 0.3,
                    ease: 'power2.out',
                    transformPerspective: 1000
                });
            }
        };

        const handleMouseLeave = () => {
            isHoveredRef.current = false;
            clearAllParticles();

            if (enableTilt) {
                gsap.to(element, {
                    rotateX: 0,
                    rotateY: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }

            if (enableMagnetism) {
                gsap.to(element, {
                    x: 0,
                    y: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        };

        const handleMouseMove = e => {
            if (!enableTilt && !enableMagnetism) return;

            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            if (enableTilt) {
                const rotateX = ((y - centerY) / centerY) * -10;
                const rotateY = ((x - centerX) / centerX) * 10;

                gsap.to(element, {
                    rotateX,
                    rotateY,
                    duration: 0.1,
                    ease: 'power2.out',
                    transformPerspective: 1000
                });
            }

            if (enableMagnetism) {
                const magnetX = (x - centerX) * 0.05;
                const magnetY = (y - centerY) * 0.05;

                magnetismAnimationRef.current = gsap.to(element, {
                    x: magnetX,
                    y: magnetY,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        };

        const handleClick = e => {
            if (!clickEffect) return;

            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const maxDistance = Math.max(
                Math.hypot(x, y),
                                         Math.hypot(x - rect.width, y),
                                         Math.hypot(x, y - rect.height),
                                         Math.hypot(x - rect.width, y - rect.height)
            );

            const ripple = document.createElement('div');
            ripple.style.cssText = `
            position: absolute;
            width: ${maxDistance * 2}px;
            height: ${maxDistance * 2}px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(${glowColor}, 0.4) 0%, rgba(${glowColor}, 0.2) 30%, transparent 70%);
            left: ${x - maxDistance}px;
            top: ${y - maxDistance}px;
            pointer-events: none;
            z-index: 1000;
            `;

            element.appendChild(ripple);

            gsap.fromTo(
                ripple,
                {
                    scale: 0,
                    opacity: 1
                },
                {
                    scale: 1,
                    opacity: 0,
                    duration: 0.8,
                    ease: 'power2.out',
                    onComplete: () => ripple.remove()
                }
            );
        };

        element.addEventListener('mouseenter', handleMouseEnter);
        element.addEventListener('mouseleave', handleMouseLeave);
        element.addEventListener('mousemove', handleMouseMove);
        element.addEventListener('click', handleClick);

        return () => {
            isHoveredRef.current = false;
            element.removeEventListener('mouseenter', handleMouseEnter);
            element.removeEventListener('mouseleave', handleMouseLeave);
            element.removeEventListener('mousemove', handleMouseMove);
            element.removeEventListener('click', handleClick);
            clearAllParticles();
        };
    }, [animateParticles, clearAllParticles, disableAnimations, enableTilt, enableMagnetism, clickEffect, glowColor]);

    return (
        <div
        ref={cardRef}
        className={`${className} relative overflow-hidden`}
        style={{ ...style, position: 'relative', overflow: 'hidden' }}
        >
        {children}
        </div>
    );
};

const GlobalSpotlight = ({
    gridRef,
    disableAnimations = false,
    enabled = true,
    spotlightRadius = DEFAULT_SPOTLIGHT_RADIUS,
    glowColor = DEFAULT_GLOW_COLOR
}) => {
    const spotlightRef = useRef(null);
    const isInsideSection = useRef(false);

    useEffect(() => {
        if (disableAnimations || !gridRef?.current || !enabled) return;

        const spotlight = document.createElement('div');
        spotlight.className = 'global-spotlight';
        spotlight.style.cssText = `
        position: fixed;
        width: 800px;
        height: 800px;
        border-radius: 50%;
        pointer-events: none;
        background: radial-gradient(circle,
                                    rgba(${glowColor}, 0.15) 0%,
                                    rgba(${glowColor}, 0.08) 15%,
                                    rgba(${glowColor}, 0.04) 25%,
                                    rgba(${glowColor}, 0.02) 40%,
                                    rgba(${glowColor}, 0.01) 65%,
                                    transparent 70%
        );
        z-index: 200;
        opacity: 0;
        transform: translate(-50%, -50%);
        mix-blend-mode: screen;
        `;
        document.body.appendChild(spotlight);
        spotlightRef.current = spotlight;

        const handleMouseMove = e => {
            if (!spotlightRef.current || !gridRef.current) return;

            const section = gridRef.current.closest('.bento-section');
            const rect = section?.getBoundingClientRect();
            const mouseInside = rect && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;

            isInsideSection.current = mouseInside || false;
            const cards = gridRef.current.querySelectorAll('.card');

            if (!mouseInside) {
                gsap.to(spotlightRef.current, {
                    opacity: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                });
                cards.forEach(card => {
                    card.style.setProperty('--glow-intensity', '0');
                });
                return;
            }

            const { proximity, fadeDistance } = calculateSpotlightValues(spotlightRadius);
            let minDistance = Infinity;

            cards.forEach(card => {
                const cardElement = card;
                const cardRect = cardElement.getBoundingClientRect();
                const centerX = cardRect.left + cardRect.width / 2;
                const centerY = cardRect.top + cardRect.height / 2;
                const distance = Math.hypot(e.clientX - centerX, e.clientY - centerY) - Math.max(cardRect.width, cardRect.height) / 2;
                const effectiveDistance = Math.max(0, distance);

                minDistance = Math.min(minDistance, effectiveDistance);

                let glowIntensity = 0;
                if (effectiveDistance <= proximity) {
                    glowIntensity = 1;
                } else if (effectiveDistance <= fadeDistance) {
                    glowIntensity = (fadeDistance - effectiveDistance) / (fadeDistance - proximity);
                }

                updateCardGlowProperties(cardElement, e.clientX, e.clientY, glowIntensity, spotlightRadius);
            });

            gsap.to(spotlightRef.current, {
                left: e.clientX,
                top: e.clientY,
                duration: 0.1,
                ease: 'power2.out'
            });

            const targetOpacity = minDistance <= proximity
            ? 0.8
            : minDistance <= fadeDistance
            ? ((fadeDistance - minDistance) / (fadeDistance - proximity)) * 0.8
            : 0;

            gsap.to(spotlightRef.current, {
                opacity: targetOpacity,
                duration: targetOpacity > 0 ? 0.2 : 0.5,
                ease: 'power2.out'
            });
        };

        const handleMouseLeave = () => {
            isInsideSection.current = false;
            gridRef.current?.querySelectorAll('.card').forEach(card => {
                card.style.setProperty('--glow-intensity', '0');
            });
            if (spotlightRef.current) {
                gsap.to(spotlightRef.current, {
                    opacity: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseleave', handleMouseLeave);
            spotlightRef.current?.parentNode?.removeChild(spotlightRef.current);
        };
    }, [gridRef, disableAnimations, enabled, spotlightRadius, glowColor]);

    return null;
};

const BentoCardGrid = ({ children, gridRef }) => {
    const [isMobile, setIsMobile] = useState(false);
    const [isTablet, setIsTablet] = useState(false);

    useEffect(() => {
        const checkScreenSize = () => {
            const width = window.innerWidth;
            setIsMobile(width <= 768);
            setIsTablet(width > 768 && width <= 1024);
        };
        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);

    return (
        <div
        className="bento-section grid gap-2 w-full select-none relative"
        style={{
            fontSize: 'clamp(0.875rem, 0.9rem + 0.5vw, 1.25rem)',
            width: isMobile ? '100%' : isTablet ? '95vw' : '100vw',
            maxWidth: isMobile ? '100%' : isTablet ? '900px' : '1600px',
            height: isMobile ? 'auto' : 'calc(100vh - 2rem)',
            minHeight: isMobile ? '100vh' : 'auto',
            paddingTop: isMobile ? '0.75rem' : isTablet ? '1rem' : '1.5rem',
            paddingRight: isMobile ? '0.75rem' : isTablet ? '1rem' : '1.5rem',
            paddingBottom: '2rem',
            paddingLeft: isMobile ? '0.75rem' : isTablet ? '1rem' : '1.5rem',
            boxSizing: 'border-box',
            overflowY: isMobile ? 'visible' : 'hidden',
            margin: '0 auto'
        }}
        ref={gridRef}
        >
        {children}
        </div>
    );
};

const useMobileDetection = () => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    return isMobile;
};

const MagicBento = ({
    textAutoHide = true,
    enableStars = true,
    enableSpotlight = true,
    enableBorderGlow = true,
    disableAnimations = false,
    spotlightRadius = DEFAULT_SPOTLIGHT_RADIUS,
    particleCount = DEFAULT_PARTICLE_COUNT,
    enableTilt = false,
    glowColor = DEFAULT_GLOW_COLOR,
    clickEffect = true,
    enableMagnetism = true,
    onCardClick
}) => {
    const gridRef = useRef(null);
    const isMobile = useMobileDetection();
    const shouldDisableAnimations = disableAnimations || isMobile;

    return (
        <>
        <style>
        {`
            .bento-section {
                --glow-x: 50%;
                --glow-y: 50%;
                --glow-intensity: 0;
                --glow-radius: 200px;
                --glow-color: ${glowColor};
                --border-color: #392e4e;
                --background-dark: #060010;
                --white: hsl(0, 0%, 100%);
                --purple-primary: rgba(132, 0, 255, 1);
                --purple-glow: rgba(132, 0, 255, 0.2);
                --purple-border: rgba(132, 0, 255, 0.8);
            }

            .card-responsive {
                grid-template-columns: 1fr;
                width: 95% !important;
                margin: 0 auto !important;
                padding: 0.5rem !important;
            }

            @media (max-width: 767px) {
                .bento-section {
                    width: 100% !important;
                    padding: 0.75rem !important;
                    max-width: 100% !important;
                }

                .card-responsive {
                    width: 100% !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    gap: 0.75rem !important;
                }

                .card-responsive .card {
                    width: 100% !important;
                    min-width: unset !important;
                    max-width: none !important;
                    margin: 0 !important;
                    min-height: 180px !important;
                    aspect-ratio: auto !important;
                }
                
                .card__content {
                    font-size: 0.875rem !important;
                }
                
                .card__title {
                    font-size: 1rem !important;
                }
                
                .card__description {
                    font-size: 0.8rem !important;
                }
            }

            @media (min-width: 768px) and (max-width: 1023px) {
                .card-responsive {
                    grid-template-columns: repeat(2, 1fr);
                    width: 100% !important;
                    gap: 1rem !important;
                }
                
                .card-responsive .card {
                    min-height: 200px !important;
                }
                
                .bento-section {
                    max-width: 900px !important;
                }
            }

            @media (min-width: 1024px) {
                .card-responsive {
                    grid-template-columns: repeat(4, 1fr);
                    width: 100% !important;
                    max-width: 1600px !important;
                    gap: 1.25rem !important;
                    margin: 0 auto !important;
                }

                .card-responsive .card:nth-child(3) {
                    grid-column: span 2;
                    grid-row: span 2;
                }

                .card-responsive .card:nth-child(4) {
                    grid-column: 1 / span 2;
                    grid-row: 2 / span 2;
                }

                .card-responsive .card:nth-child(6) {
                    grid-column: 4;
                    grid-row: 3;
                }
                
                .card-responsive .card {
                    min-height: 220px !important;
                }
            }

            @media (min-width: 600px) and (max-width: 767px) {
                .card-responsive {
                    grid-template-columns: repeat(2, 1fr);
                    gap: 0.875rem !important;
                }
            }

            .card--border-glow::after {
                content: '';
                position: absolute;
                inset: 0;
                padding: 6px;
                background: radial-gradient(var(--glow-radius) circle at var(--glow-x) var(--glow-y),
                                            rgba(${glowColor}, calc(var(--glow-intensity) * 0.8)) 0%,
                                            rgba(${glowColor}, calc(var(--glow-intensity) * 0.4)) 30%,
                                            transparent 60%);
                border-radius: inherit;
                mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
                mask-composite: subtract;
                -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
                -webkit-mask-composite: xor;
                pointer-events: none;
                transition: opacity 0.3s ease;
                z-index: 1;
            }

            .card--border-glow:hover::after {
                opacity: 1;
            }

            .card--border-glow:hover {
                box-shadow: 0 4px 20px rgba(46, 24, 78, 0.4), 0 0 30px rgba(${glowColor}, 0.2);
            }

            .particle::before {
                content: '';
                position: absolute;
                top: -2px;
                left: -2px;
                right: -2px;
                bottom: -2px;
                background: rgba(${glowColor}, 0.2);
                border-radius: 50%;
                z-index: -1;
            }

            .particle-container:hover {
                box-shadow: 0 4px 20px rgba(46, 24, 78, 0.2), 0 0 30px rgba(${glowColor}, 0.2);
            }

            .text-clamp-1 {
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 1;
                line-clamp: 1;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .text-clamp-2 {
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 2;
                line-clamp: 2;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            @media (max-width: 599px) {
                .card-responsive {
                    grid-template-columns: 1fr;
                    width: 90%;
                    margin: 0 auto;
                    padding: 0.5rem;
                }

                .card-responsive .card {
                    width: 100%;
                    min-height: 180px;
                }
            }

            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }

            .floating-icon {
                animation: float 6s ease-in-out infinite;
            }

            @keyframes float {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
            }
            `}
            </style>

            {enableSpotlight && (
                <GlobalSpotlight
                gridRef={gridRef}
                disableAnimations={shouldDisableAnimations}
                enabled={enableSpotlight}
                spotlightRadius={spotlightRadius}
                glowColor={glowColor}
                />
            )}

            <BentoCardGrid gridRef={gridRef}>
            <div className="card-responsive grid gap-2">
            {cardData.map((card, index) => {
                const baseClassName = `card flex flex-col justify-between relative aspect-[4/3] min-h-[180px] w-full max-w-full p-4 sm:p-5 rounded-[16px] sm:rounded-[20px] border border-solid font-light overflow-hidden transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] cursor-pointer ${
                    enableBorderGlow ? 'card--border-glow' : ''
                }`;

                const cardStyle = {
                    background: `linear-gradient(135deg, ${card.color}, ${card.color}dd)`,
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                          color: 'var(--white)',
                          '--glow-x': '50%',
                          '--glow-y': '50%',
                          '--glow-intensity': '0',
                          '--glow-radius': '200px',
                          backdropFilter: 'blur(10px)'
                };

                if (enableStars) {
                    return (
                        <ParticleCard
                        key={index}
                        className={baseClassName}
                        style={cardStyle}
                        disableAnimations={shouldDisableAnimations}
                        particleCount={particleCount}
                        glowColor={glowColor}
                        enableTilt={enableTilt}
                        clickEffect={clickEffect}
                        enableMagnetism={enableMagnetism}
                        onClick={() => handleCardClick(card.action, onCardClick)}
                        >
                        {/* Animated Background Pattern */}
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: '50px',
                            height: '50px',
                            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
                            borderRadius: '0 20px 0 50px'
                        }} />

                        <div className="card__header flex justify-between gap-3 relative text-white z-10">
                        <span className="card__label text-base font-bold">{card.label}</span>
                        <span
                        className="floating-icon"
                        style={{
                            fontSize: '2rem',
                            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))'
                        }}
                        >
                        {card.icon}
                        </span>
                        </div>

                        <div className="card__content flex flex-col relative text-white z-10">
                        <h3 className={`card__title font-bold text-base m-0 mb-1 ${textAutoHide ? 'text-clamp-1' : ''}`}>
                        {card.title}
                        </h3>
                        <p className={`card__description text-xs leading-5 opacity-90 ${textAutoHide ? 'text-clamp-2' : ''}`}>
                        {card.description}
                        </p>

                        {/* Enhanced Content */}
                        {renderCardContent(card)}
                        </div>

                        {/* Hover Indicator */}
                        <div style={{
                            position: 'absolute',
                            bottom: '1rem',
                            right: '1.5rem',
                            fontSize: '0.7rem',
                            color: 'rgba(255,255,255,0.5)',
                            opacity: 0,
                            transition: 'opacity 0.3s ease',
                            zIndex: 10
                        }} className="hover-indicator">
                        Click to open →
                        </div>
                        </ParticleCard>
                    );
                }

                return (
                    <div
                    key={index}
                    className={baseClassName}
                    style={cardStyle}
                    onClick={() => handleCardClick(card.action, onCardClick)}
                    ref={el => {
                        if (!el) return;

                        const handleMouseMove = e => {
                            if (shouldDisableAnimations) return;

                            const rect = el.getBoundingClientRect();
                            const x = e.clientX - rect.left;
                            const y = e.clientY - rect.top;
                            const centerX = rect.width / 2;
                            const centerY = rect.height / 2;

                            if (enableTilt) {
                                const rotateX = ((y - centerY) / centerY) * -10;
                                const rotateY = ((x - centerX) / centerX) * 10;

                                gsap.to(el, {
                                    rotateX,
                                    rotateY,
                                    duration: 0.1,
                                    ease: 'power2.out',
                                    transformPerspective: 1000
                                });
                            }

                            if (enableMagnetism) {
                                const magnetX = (x - centerX) * 0.05;
                                const magnetY = (y - centerY) * 0.05;

                                gsap.to(el, {
                                    x: magnetX,
                                    y: magnetY,
                                    duration: 0.3,
                                    ease: 'power2.out'
                                });
                            }
                        };

                        const handleMouseLeave = () => {
                            if (shouldDisableAnimations) return;

                            if (enableTilt) {
                                gsap.to(el, {
                                    rotateX: 0,
                                    rotateY: 0,
                                    duration: 0.3,
                                    ease: 'power2.out'
                                });
                            }

                            if (enableMagnetism) {
                                gsap.to(el, {
                                    x: 0,
                                    y: 0,
                                    duration: 0.3,
                                    ease: 'power2.out'
                                });
                            }
                        };

                        const handleMouseEnter = () => {
                            const hoverIndicator = el.querySelector('.hover-indicator');
                            if (hoverIndicator) {
                                hoverIndicator.style.opacity = '1';
                            }
                        };

                        const handleLeave = () => {
                            const hoverIndicator = el.querySelector('.hover-indicator');
                            if (hoverIndicator) {
                                hoverIndicator.style.opacity = '0';
                            }
                            handleMouseLeave();
                        };

                        const handleClick = e => {
                            if (!clickEffect || shouldDisableAnimations) return;

                            const rect = el.getBoundingClientRect();
                            const x = e.clientX - rect.left;
                            const y = e.clientY - rect.top;

                            const maxDistance = Math.max(
                                Math.hypot(x, y),
                                                         Math.hypot(x - rect.width, y),
                                                         Math.hypot(x, y - rect.height),
                                                         Math.hypot(x - rect.width, y - rect.height)
                            );

                            const ripple = document.createElement('div');
                            ripple.style.cssText = `
                            position: absolute;
                            width: ${maxDistance * 2}px;
                            height: ${maxDistance * 2}px;
                            border-radius: 50%;
                            background: radial-gradient(circle, rgba(${glowColor}, 0.4) 0%, rgba(${glowColor}, 0.2) 30%, transparent 70%);
                            left: ${x - maxDistance}px;
                            top: ${y - maxDistance}px;
                            pointer-events: none;
                            z-index: 1000;
                            `;

                            el.appendChild(ripple);

                            gsap.fromTo(
                                ripple,
                                {
                                    scale: 0,
                                    opacity: 1
                                },
                                {
                                    scale: 1,
                                    opacity: 0,
                                    duration: 0.8,
                                    ease: 'power2.out',
                                    onComplete: () => ripple.remove()
                                }
                            );
                        };

                        el.addEventListener('mousemove', handleMouseMove);
                        el.addEventListener('mouseenter', handleMouseEnter);
                        el.addEventListener('mouseleave', handleLeave);
                        el.addEventListener('click', handleClick);
                    }}
                    >
                    {/* Animated Background Pattern */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '50px',
                        height: '50px',
                        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
                        borderRadius: '0 20px 0 50px'
                    }} />

                    <div className="card__header flex justify-between gap-3 relative text-white z-10">
                    <span className="card__label text-base font-bold">{card.label}</span>
                    <span
                    className="floating-icon"
                    style={{
                        fontSize: '2rem',
                        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))'
                    }}
                    >
                    {card.icon}
                    </span>
                    </div>

                    <div className="card__content flex flex-col relative text-white z-10">
                    <h3 className={`card__title font-bold text-base m-0 mb-1 ${textAutoHide ? 'text-clamp-1' : ''}`}>
                    {card.title}
                    </h3>
                    <p className={`card__description text-xs leading-5 opacity-90 ${textAutoHide ? 'text-clamp-2' : ''}`}>
                    {card.description}
                    </p>

                    {/* Enhanced Content */}
                    {renderCardContent(card)}
                    </div>

                    {/* Hover Indicator */}
                    <div style={{
                        position: 'absolute',
                        bottom: '1rem',
                        right: '1.5rem',
                        fontSize: '0.7rem',
                        color: 'rgba(255,255,255,0.5)',
                        opacity: 0,
                        transition: 'opacity 0.3s ease',
                        zIndex: 10
                    }} className="hover-indicator">
                    Click to open →
                    </div>
                    </div>
                );
            })}
            </div>
            </BentoCardGrid>
            </>
    );
};

export default MagicBento;
