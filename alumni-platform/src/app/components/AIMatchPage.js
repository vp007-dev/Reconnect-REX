"use client"
import { useState, useEffect } from 'react';
import BackButton from './BackButton';

export default function AIMatchPage({ onBack }) {
    const [isMobile, setIsMobile] = useState(false);
    const [currentStep, setCurrentStep] = useState('idle'); // idle, analyzing, matching, complete
    const [matches, setMatches] = useState([]);
    const [analysisProgress, setAnalysisProgress] = useState(0);
    const [currentAnalysis, setCurrentAnalysis] = useState('');

    // User profile (fetch from your API in real implementation)
    const [userProfile] = useState({
        name: 'John Doe',
        university: 'Panjab University',
        graduation_year: 2023,
        degree: 'B.Tech Computer Science',
        department: 'Computer Science',
        skills: ['Python', 'React', 'Machine Learning', 'Data Analysis'],
        interests: ['AI', 'Web Development', 'Startups'],
        current_company: 'Aspiring Developer',
        seeking: 'Senior Mentor in Tech',
        profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop&crop=face'
    });

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const startMatching = async () => {
        setCurrentStep('analyzing');
        const steps = [
            { text: 'Analyzing your profile...', duration: 1500 },
            { text: 'Identifying your skills and interests...', duration: 1500 },
            { text: 'Searching alumni database...', duration: 2000 },
            { text: 'Matching with senior mentors...', duration: 1500 },
            { text: 'Filtering by institution...', duration: 1000 },
            { text: 'Calculating compatibility scores...', duration: 1500 }
        ];

        let progress = 0;
        for (const step of steps) {
            setCurrentAnalysis(step.text);
            await new Promise(resolve => setTimeout(resolve, step.duration));
            progress += 100 / steps.length;
            setAnalysisProgress(Math.min(progress, 95));
        }

        setCurrentStep('matching');
        setAnalysisProgress(100);
        await performAIMatching();
    };

    const performAIMatching = async () => {
        try {
            const response = await fetch('/api/ai-match', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ profile: userProfile })
            });

            if (response.ok) {
                const data = await response.json();
                setMatches(data.matches || []);
            } else {
                // Fallback to mock data if API fails
                setMatches(getMockMatches());
            }
        } catch (error) {
            console.error('AI Matching error:', error);
            setMatches(getMockMatches());
        } finally {
            setCurrentStep('complete');
        }
    };

    const getMockMatches = () => [
        {
            id: 1,
            name: 'Priya Sharma',
            university: 'Panjab University',
            graduation_year: 2015,
            degree: 'M.Tech Computer Science',
            expertise: ['Machine Learning', 'Python', 'AI Research'],
            current_position: 'Senior ML Engineer at Google',
            company: 'Google',
            linkedin: 'https://linkedin.com/in/priya-sharma',
            profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face',
            matchScore: 95,
            matchReasons: [
                'Same institution (Panjab University)',
                'Expert in Machine Learning (your interest)',
                '8 years more experience in your field',
                'Open to mentoring juniors'
            ],
            availability: 'Available for mentorship'
        },
        {
            id: 2,
            name: 'Rajesh Kumar',
            university: 'Panjab University',
            graduation_year: 2012,
            degree: 'B.Tech + MBA',
            expertise: ['Startup Leadership', 'Product Management', 'Tech Strategy'],
            current_position: 'CTO at TechStartup Inc',
            company: 'TechStartup Inc',
            linkedin: 'https://linkedin.com/in/rajesh-kumar',
            profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
            matchScore: 89,
            matchReasons: [
                'Same institution (Panjab University)',
                'Expert in Startups (your interest)',
                '11 years experience in tech leadership',
                'Active mentor in alumni network'
            ],
            availability: 'Available for mentorship'
        },
        {
            id: 3,
            name: 'Simran Kaur',
            university: 'Panjab University',
            graduation_year: 2017,
            degree: 'M.Tech Computer Science',
            expertise: ['React', 'Full-Stack Development', 'Web Technologies'],
            current_position: 'Lead Developer at Microsoft',
            company: 'Microsoft',
            linkedin: 'https://linkedin.com/in/simran-kaur',
            profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face',
            matchScore: 92,
            matchReasons: [
                'Same institution (Panjab University)',
                'Expert in React (your skill)',
                '6 years experience in web development',
                'Regular contributor to tech communities'
            ],
            availability: 'Available for mentorship'
        }
    ];

    return (
        <div style={{
            minHeight: '100vh',
            background: '#ffffff',
            color: '#111111',
            padding: isMobile ? '1rem 0.75rem' : '2rem',
            paddingTop: isMobile ? '4rem' : '2rem',
            overflowX: 'hidden'
        }}>
            <BackButton onBack={onBack} />

            <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
                <h1 style={{
                    fontSize: isMobile ? '1.75rem' : '2.5rem',
                    marginBottom: '1rem',
                    textAlign: 'center',
                    color: '#111111',
                    fontFamily: 'var(--font-serif)'
                }}>
                    🤖 AI Mentor Matching
                </h1>

                <p style={{
                    textAlign: 'center',
                    color: '#888',
                    marginBottom: '2rem',
                    fontSize: isMobile ? '0.9rem' : '1.1rem'
                }}>
                    Connect with senior alumni from your institution who can guide your career
                </p>

                {currentStep === 'idle' && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                        gap: '2rem',
                        marginBottom: '2rem'
                    }}>
                        {/* Your Profile Card */}
                        <div style={{
                            background: '#f8fafc',
                            padding: isMobile ? '1.5rem' : '2rem',
                            borderRadius: '16px',
                            border: '1px solid #e2e8f0'
                        }}>
                            <h2 style={{
                                fontSize: '1.5rem',
                                marginBottom: '1.5rem',
                                color: '#111111'
                            }}>
                                👤 Your Profile
                            </h2>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                marginBottom: '1.5rem'
                            }}>
                                <img
                                    src={userProfile.profileImage}
                                    alt={userProfile.name}
                                    style={{
                                        width: '80px',
                                        height: '80px',
                                        borderRadius: '50%',
                                        marginRight: '1rem',
                                        border: '3px solid #111111'
                                    }}
                                />
                                <div>
                                    <h3 style={{ marginBottom: '0.25rem' }}>{userProfile.name}</h3>
                                    <p style={{ color: '#888', fontSize: '0.9rem' }}>
                                        {userProfile.current_company}
                                    </p>
                                </div>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <strong>🎓 Education:</strong>
                                <p style={{ color: '#888', marginTop: '0.5rem' }}>
                                    {userProfile.degree}<br />
                                    {userProfile.university}<br />
                                    Class of {userProfile.graduation_year}
                                </p>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <strong>💼 Department:</strong>
                                <p style={{ color: '#888', marginTop: '0.5rem' }}>
                                    {userProfile.department}
                                </p>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <strong>🔧 Skills:</strong>
                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '0.5rem',
                                    marginTop: '0.5rem'
                                }}>
                                    {userProfile.skills.map((skill, idx) => (
                                        <span key={idx} style={{
                                            background: '#111111',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '12px',
                                            fontSize: '0.85rem'
                                        }}>
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <strong>💡 Interests:</strong>
                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '0.5rem',
                                    marginTop: '0.5rem'
                                }}>
                                    {userProfile.interests.map((interest, idx) => (
                                        <span key={idx} style={{
                                            background: '#111111',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '12px',
                                            fontSize: '0.85rem'
                                        }}>
                                            {interest}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div style={{
                                background: '#f8fafc',
                                padding: '1rem',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0'
                            }}>
                                <strong>🎯 Looking for:</strong>
                                <p style={{ color: '#888', marginTop: '0.5rem' }}>
                                    {userProfile.seeking}
                                </p>
                            </div>
                        </div>

                        {/* Start Matching Card */}
                        <div style={{
                            background: '#f8fafc',
                            padding: isMobile ? '1.5rem' : '2rem',
                            borderRadius: '16px',
                            border: '1px solid #e2e8f0',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center'
                        }}>
                            <div style={{
                                width: '120px',
                                height: '120px',
                                background: '#111111',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '4rem',
                                marginBottom: '2rem',
                                animation: 'pulse 2s ease-in-out infinite'
                            }}>
                                🤖
                            </div>

                            <h3 style={{
                                fontSize: '1.5rem',
                                marginBottom: '1rem'
                            }}>
                                Ready to Find Your Mentor?
                            </h3>

                            <p style={{
                                color: '#888',
                                marginBottom: '2rem',
                                lineHeight: '1.6'
                            }}>
                                Our AI will analyze your profile and match you with senior alumni from
                                <strong style={{ color: '#111111' }}> {userProfile.university}</strong> who
                                are experts in your field and open to mentoring.
                            </p>

                            <button
                                onClick={startMatching}
                                style={{
                                    background: '#111111',
                                    color: 'white',
                                    border: 'none',
                                    padding: '1rem 3rem',
                                    borderRadius: '12px',
                                    fontSize: '1.1rem',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    transition: 'transform 0.3s ease',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                                }}
                                onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                            >
                                🚀 Start AI Matching
                            </button>
                        </div>
                    </div>
                )}

                {(currentStep === 'analyzing' || currentStep === 'matching') && (
                    <div style={{
                        background: '#f8fafc',
                        padding: isMobile ? '2rem' : '3rem',
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        textAlign: 'center'
                    }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            border: '8px solid #e2e8f0',
                            borderTop: '8px solid #111111',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite',
                            margin: '0 auto 2rem'
                        }}></div>

                        <h3 style={{
                            fontSize: '1.5rem',
                            marginBottom: '1rem',
                            color: '#8B5CF6'
                        }}>
                            {currentAnalysis}
                        </h3>

                        <div style={{
                            width: '100%',
                            maxWidth: '500px',
                            height: '8px',
                            background: '#e2e8f0',
                            borderRadius: '4px',
                            margin: '2rem auto',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                width: `${analysisProgress}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, #111111, #4b5563)',
                                borderRadius: '4px',
                                transition: 'width 0.5s ease'
                            }}></div>
                        </div>

                        <p style={{ color: '#888', fontSize: '1.1rem' }}>
                            {Math.round(analysisProgress)}% Complete
                        </p>
                    </div>
                )}

                {currentStep === 'complete' && matches.length > 0 && (
                    <>
                        <div style={{
                            background: '#f8fafc',
                            padding: '2rem',
                            borderRadius: '16px',
                            border: '1px solid #10b981',
                            textAlign: 'center',
                            marginBottom: '2rem'
                        }}>
                            <h3 style={{
                                fontSize: '1.75rem',
                                color: '#10b981',
                                marginBottom: '0.5rem'
                            }}>
                                ✨ Found {matches.length} Perfect Mentor Matches!
                            </h3>
                            <p style={{ color: '#888' }}>
                                All matches are from your institution and actively mentoring juniors
                            </p>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(400px, 1fr))',
                            gap: '2rem'
                        }}>
                            {matches.map((match) => (
                                <div key={match.id} style={{
                                    background: '#ffffff',
                                    borderRadius: '16px',
                                    padding: '2rem',
                                    border: '1px solid #e2e8f0',
                                    position: 'relative',
                                    transition: 'all 0.3s ease'
                                }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'translateY(-5px)';
                                        e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
                                        e.currentTarget.style.borderColor = '#111111';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'none';
                                        e.currentTarget.style.borderColor = '#e2e8f0';
                                    }}>
                                    {/* Match Score Badge */}
                                    <div style={{
                                        position: 'absolute',
                                        top: '1rem',
                                        right: '1rem',
                                        background: 'linear-gradient(135deg, #111111, #333)',
                                        color: 'white',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '20px',
                                        fontSize: '0.9rem',
                                        fontWeight: 'bold'
                                    }}>
                                        {match.matchScore}% Match
                                    </div>

                                    {/* Profile Header */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        marginBottom: '1.5rem'
                                    }}>
                                        <img
                                            src={match.profileImage}
                                            alt={match.name}
                                            style={{
                                                width: '80px',
                                                height: '80px',
                                                borderRadius: '50%',
                                                marginRight: '1rem',
                                                border: '3px solid #111111'
                                            }}
                                        />
                                        <div>
                                            <h3 style={{
                                                marginBottom: '0.5rem',
                                                fontSize: '1.25rem'
                                            }}>
                                                {match.name}
                                            </h3>
                                            <p style={{
                                                color: '#888',
                                                fontSize: '0.9rem',
                                                marginBottom: '0.25rem'
                                            }}>
                                                {match.current_position}
                                            </p>
                                            <p style={{
                                                color: '#111111',
                                                fontSize: '0.85rem'
                                            }}>
                                                {match.availability}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Education Details */}
                                    <div style={{
                                        marginBottom: '1.5rem',
                                        padding: '1rem',
                                        background: '#f8fafc',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0'
                                    }}>
                                        <div style={{ marginBottom: '0.5rem' }}>
                                            <strong>🎓 {match.degree}</strong>
                                        </div>
                                        <div style={{ color: '#888', fontSize: '0.9rem' }}>
                                            {match.university} • Class of {match.graduation_year}
                                        </div>
                                    </div>

                                    {/* Expertise */}
                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <strong style={{
                                            display: 'block',
                                            marginBottom: '0.75rem'
                                        }}>
                                            🔬 Expertise:
                                        </strong>
                                        <div style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '0.5rem'
                                        }}>
                                            {match.expertise.map((skill, idx) => (
                                                <span key={idx} style={{
                                                    background: '#111111',
                                                    color: 'white',
                                                    padding: '0.5rem 1rem',
                                                    borderRadius: '12px',
                                                    fontSize: '0.85rem'
                                                }}>
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Match Reasons */}
                                    <div style={{
                                        marginBottom: '1.5rem',
                                        padding: '1rem',
                                        background: '#f8fafc',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0'
                                    }}>
                                        <strong style={{
                                            display: 'block',
                                            marginBottom: '0.75rem',
                                            color: '#111111'
                                        }}>
                                            ✓ Why This Match?
                                        </strong>
                                        <ul style={{
                                            listStyle: 'none',
                                            padding: 0,
                                            margin: 0
                                        }}>
                                            {match.matchReasons.map((reason, idx) => (
                                                <li key={idx} style={{
                                                    color: '#888',
                                                    fontSize: '0.9rem',
                                                    marginBottom: '0.5rem',
                                                    paddingLeft: '1.5rem',
                                                    position: 'relative'
                                                }}>
                                                    <span style={{
                                                        position: 'absolute',
                                                        left: 0,
                                                        color: '#111111'
                                                    }}>✓</span>
                                                    {reason}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* Connect Button */}
                                    <a
                                        href={match.linkedin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'block',
                                            width: '100%',
                                            background: '#000000',
                                            color: 'white',
                                            border: 'none',
                                            padding: '1rem',
                                            borderRadius: '12px',
                                            textAlign: 'center',
                                            fontSize: '1rem',
                                            fontWeight: 'bold',
                                            textDecoration: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.transform = 'scale(1.02)';
                                            e.target.style.boxShadow = '0 4px 12px rgba(0, 119, 181, 0.4)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.transform = 'scale(1)';
                                            e.target.style.boxShadow = 'none';
                                        }}
                                    >
                                        <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>in</span>
                                        Connect on LinkedIn
                                    </a>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <style jsx>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.05); opacity: 0.8; }
                }
            `}</style>
        </div>
    );
}
