"use client"
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import BackButton from './BackButton';
import { BentoCard } from './BentoCard';

// Lazy load Particles for performance if needed, or remove if cleaner look desired
const Particles = dynamic(() => import('../Particles'), { ssr: false });

export default function ProfilePage({ onBack }) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const [profileData, setProfileData] = useState({
        name: 'John Doe',
        email: 'john.doe@example.com',
        university: 'Punjab University',
        graduation_year: 2020,
        degree: 'Computer Science',
        phone: '+91-9876543210',
        completionRate: 75,
        connections: 42,
        posts: 8,
        achievements: 12
    });

    const profileCards = [
        {
            id: 'personal-info',
            color: '#fff', // Changed to white base for light theme
            title: 'Personal Information',
            description: 'Update your basic profile details',
            label: 'Personal',
            icon: '👤',
            type: 'profile-info',
            action: 'edit',
            content: {
                completionRate: profileData.completionRate,
                status: `${6}/8 fields completed`
            }
        },
        {
            id: 'education',
            color: '#fff',
            title: 'Education Details',
            description: 'Manage your academic information',
            label: 'Education',
            icon: '🎓',
            type: 'profile-info',
            action: 'edit',
            content: {
                completionRate: 90,
                status: 'Degree verified'
            }
        },
        {
            id: 'professional',
            color: '#fff',
            title: 'Professional Info',
            description: 'Update career and work experience',
            label: 'Career',
            icon: '💼',
            type: 'profile-info',
            action: 'edit',
            content: {
                completionRate: 60,
                status: 'Add current position'
            }
        },
        {
            id: 'social',
            color: '#fff',
            title: 'Social Connections',
            description: 'Connect with fellow alumni',
            label: 'Social',
            icon: '🌐',
            type: 'stats',
            action: 'manage',
            content: {
                primary: profileData.connections,
                primaryLabel: 'Connections',
                secondary: profileData.posts,
                secondaryLabel: 'Posts',
                tertiary: profileData.achievements,
                tertiaryLabel: 'Achievements',
                showChart: false
            }
        },
        {
            id: 'privacy',
            color: '#fff',
            title: 'Privacy Settings',
            description: 'Control your profile visibility',
            label: 'Privacy',
            icon: '🔒',
            type: 'action',
            action: 'configure',
            content: {
                metric: 'Secure',
                metricLabel: 'Status',
                status: 'online',
                description: '🛡️ Your profile is protected'
            }
        },
        {
            id: 'preferences',
            color: '#fff',
            title: 'Notification Preferences',
            description: 'Customize your alerts and updates',
            label: 'Notifications',
            icon: '🔔',
            type: 'action',
            action: 'customize',
            content: {
                metric: '12 Active',
                metricLabel: 'Alerts',
                status: 'online',
                description: '📧 Email & Push notifications enabled'
            }
        }
    ];

    const handleCardClick = (card) => {
        switch (card.id) {
            case 'personal-info': alert('Opening Personal Information Editor...'); break;
            case 'education': alert('Opening Education Details Editor...'); break;
            case 'professional': alert('Opening Professional Information Editor...'); break;
            case 'social': alert('Opening Social Connections Manager...'); break;
            case 'privacy': alert('Opening Privacy Settings...'); break;
            case 'preferences': alert('Opening Notification Preferences...'); break;
            default: break;
        }
    };

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans">
            <BackButton onBack={onBack} />

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 py-16 md:py-20">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-3xl md:text-5xl font-serif font-bold text-slate-900 mb-2 flex items-center justify-center gap-3">
                        <span>👤</span> Profile Management
                    </h1>
                    <p className="text-lg text-slate-500">
                        Welcome back, {profileData.name}!
                    </p>
                </div>

                {/* Profile Summary Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 mb-12 shadow-xl shadow-slate-200/50 max-w-2xl mx-auto text-center transform hover:scale-[1.02] transition-transform duration-300">
                    <div className="w-16 h-16 bg-slate-900 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl shadow-lg ring-4 ring-slate-100">
                        👨‍🎓
                    </div>
                    <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">
                        {profileData.name}
                    </h2>
                    <p className="text-slate-500 mb-6 font-medium">
                        {profileData.degree} • {profileData.university} • Class of {profileData.graduation_year}
                    </p>

                    <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6">
                        <div className="text-center group cursor-pointer">
                            <div className="text-2xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                                {profileData.completionRate}%
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Complete</div>
                        </div>
                        <div className="text-center group cursor-pointer">
                            <div className="text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {profileData.connections}
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Connections</div>
                        </div>
                        <div className="text-center group cursor-pointer">
                            <div className="text-2xl font-bold text-slate-900 group-hover:text-amber-500 transition-colors">
                                {profileData.achievements}
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Achievements</div>
                        </div>
                    </div>
                </div>

                {/* Profile Management Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                    {profileCards.map((card) => (
                        <BentoCard
                            key={card.id}
                            card={card}
                            onClick={handleCardClick}
                            enableAnimations={!isMobile}
                            className="bg-white hover:border-slate-400"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
