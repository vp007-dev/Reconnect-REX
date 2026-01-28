"use client"
import { useState, useEffect } from 'react';
import BackButton from './BackButton';

export default function LinkedInImportPage({ onBack }) {
    const [isMobile, setIsMobile] = useState(false);
    const [step, setStep] = useState('search'); // search, paste, review

    // Search criteria
    const [searchCriteria, setSearchCriteria] = useState({
        university: 'Sharda University Agra',
        batch: '2024',
        degree: 'B.Tech',
        department: 'CSE'
    });

    // LinkedIn URLs
    const [linkedinUrls, setLinkedinUrls] = useState('');
    const [parsedProfiles, setParsedProfiles] = useState([]);
    const [selectedProfiles, setSelectedProfiles] = useState(new Set());

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const generateLinkedInSearchUrl = () => {
        const baseUrl = 'https://www.linkedin.com/search/results/people/';
        const params = new URLSearchParams({
            keywords: `${searchCriteria.university} ${searchCriteria.batch} ${searchCriteria.degree} ${searchCriteria.department}`,
            origin: 'GLOBAL_SEARCH_HEADER'
        });
        return `${baseUrl}?${params.toString()}`;
    };

    const openLinkedInSearch = () => {
        const url = generateLinkedInSearchUrl();
        window.open(url, '_blank');
        setStep('paste');
    };

    const parseLinkedInUrls = () => {
        const urls = linkedinUrls
            .split('\n')
            .map(url => url.trim())
            .filter(url => url.includes('linkedin.com/in/'));

        if (urls.length === 0) {
            alert('Please paste at least one LinkedIn profile URL');
            return;
        }

        // Extract profile info from URLs
        const profiles = urls.map((url, idx) => {
            // Extract username from URL
            const match = url.match(/linkedin\.com\/in\/([^/?]+)/);
            const username = match ? match[1] : `profile-${idx}`;

            // Generate name from username (capitalize and replace dashes)
            const name = username
                .split('-')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');

            return {
                id: `linkedin_${Date.now()}_${idx}`,
                name,
                email: `${username}@alumni.${searchCriteria.university.toLowerCase().replace(/\s+/g, '')}.edu`,
                linkedin: url,
                profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=150&background=111111&color=fff`,
                university: searchCriteria.university,
                batch: searchCriteria.batch,
                degree: searchCriteria.degree,
                department: searchCriteria.department,
                currentCompany: 'To be updated',
                location: 'India',
                skills: ['LinkedIn Profile'],
                verified: true,
                source: 'LinkedIn Manual Import'
            };
        });

        setParsedProfiles(profiles);
        setSelectedProfiles(new Set(profiles.map(p => p.id)));
        setStep('review');
    };

    const toggleSelection = (id) => {
        const newSelected = new Set(selectedProfiles);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedProfiles(newSelected);
    };

    const addToDatabase = async () => {
        const alumniToAdd = parsedProfiles.filter(p => selectedProfiles.has(p.id));

        try {
            const response = await fetch('/api/web-parser/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ alumni: alumniToAdd })
            });

            if (response.ok) {
                const result = await response.json();
                alert(`✅ Successfully added ${result.count || selectedProfiles.size} alumni to database!`);
                // Reset
                setStep('search');
                setLinkedinUrls('');
                setParsedProfiles([]);
                setSelectedProfiles(new Set());
            } else {
                throw new Error('Failed to add alumni');
            }
        } catch (error) {
            console.error('Add error:', error);
            alert('❌ Error adding alumni to database. Please try again.');
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: '#ffffff',
            color: '#111111',
            padding: isMobile ? '1rem 0.75rem' : '2rem',
            paddingTop: isMobile ? '4rem' : '2rem'
        }}>
            <BackButton onBack={onBack} />

            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <h1 style={{
                    fontSize: isMobile ? '1.75rem' : '2.5rem',
                    marginBottom: '1rem',
                    textAlign: 'center',
                    color: '#111111',
                    fontFamily: 'var(--font-serif)',
                }}>
                    💼 LinkedIn Manual Import
                </h1>

                <p style={{
                    textAlign: 'center',
                    color: '#888',
                    marginBottom: '2rem',
                    fontSize: isMobile ? '0.9rem' : '1.1rem'
                }}>
                    Find alumni on LinkedIn and import their profiles - No API needed!
                </p>

                {/* Step 1: Search */}
                {step === 'search' && (
                    <div style={{
                        background: '#f8fafc',
                        padding: isMobile ? '1.5rem' : '2rem',
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0'
                    }}>
                        <div style={{
                            background: '#f8fafc',
                            padding: '1rem',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            marginBottom: '2rem'
                        }}>
                            <h3 style={{ margin: '0 0 0.5rem 0', color: '#111111' }}>
                                📋 How it works:
                            </h3>
                            <ol style={{
                                margin: 0,
                                paddingLeft: '1.5rem',
                                color: '#aaa',
                                lineHeight: '1.8'
                            }}>
                                <li>Enter your search criteria below</li>
                                <li>Click "Search on LinkedIn" to open LinkedIn</li>
                                <li>Manually find and copy profile URLs</li>
                                <li>Paste URLs here and import to database</li>
                            </ol>
                        </div>

                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: '#111111' }}>
                            🔍 Search Criteria
                        </h2>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: 'bold'
                            }}>
                                🏛️ University Name
                            </label>
                            <input
                                type="text"
                                value={searchCriteria.university}
                                onChange={(e) => setSearchCriteria({
                                    ...searchCriteria,
                                    university: e.target.value
                                })}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#ffffff',
                                    color: '#111111',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
                            gap: '1rem',
                            marginBottom: '2rem'
                        }}>
                            <div>
                                <label style={{
                                    display: 'block',
                                    marginBottom: '0.5rem',
                                    fontWeight: 'bold'
                                }}>
                                    📅 Batch
                                </label>
                                <input
                                    type="text"
                                    value={searchCriteria.batch}
                                    onChange={(e) => setSearchCriteria({
                                        ...searchCriteria,
                                        batch: e.target.value
                                    })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        background: '#ffffff',
                                        color: '#111111',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontSize: '1rem'
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{
                                    display: 'block',
                                    marginBottom: '0.5rem',
                                    fontWeight: 'bold'
                                }}>
                                    🎓 Degree
                                </label>
                                <input
                                    type="text"
                                    value={searchCriteria.degree}
                                    onChange={(e) => setSearchCriteria({
                                        ...searchCriteria,
                                        degree: e.target.value
                                    })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        background: '#ffffff',
                                        color: '#111111',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontSize: '1rem'
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{
                                    display: 'block',
                                    marginBottom: '0.5rem',
                                    fontWeight: 'bold'
                                }}>
                                    💼 Department
                                </label>
                                <input
                                    type="text"
                                    value={searchCriteria.department}
                                    onChange={(e) => setSearchCriteria({
                                        ...searchCriteria,
                                        department: e.target.value
                                    })}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        background: '#ffffff',
                                        color: '#111111',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontSize: '1rem'
                                    }}
                                />
                            </div>
                        </div>

                        <button
                            onClick={openLinkedInSearch}
                            style={{
                                width: '100%',
                                background: '#111111',
                                color: 'white',
                                border: 'none',
                                padding: '1rem',
                                borderRadius: '12px',
                                fontSize: '1.1rem',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                            }}
                            onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
                            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                        >
                            🔗 Search on LinkedIn
                        </button>

                        <div style={{
                            marginTop: '1.5rem',
                            padding: '1rem',
                            background: '#fefce8',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            fontSize: '0.9rem',
                            color: '#111111'
                        }}>
                            <strong>💡 Tip:</strong> On LinkedIn, click on profiles, copy their URLs from the address bar, and paste them in the next step.
                        </div>
                    </div>
                )}

                {/* Step 2: Paste URLs */}
                {step === 'paste' && (
                    <div style={{
                        background: '#f8fafc',
                        padding: isMobile ? '1.5rem' : '2rem',
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0'
                    }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#111111' }}>
                            📝 Paste LinkedIn Profile URLs
                        </h2>

                        <p style={{ color: '#888', marginBottom: '1rem' }}>
                            Copy profile URLs from LinkedIn and paste them below (one per line):
                        </p>

                        <textarea
                            value={linkedinUrls}
                            onChange={(e) => setLinkedinUrls(e.target.value)}
                            placeholder="https://www.linkedin.com/in/john-doe&#10;https://www.linkedin.com/in/jane-smith&#10;https://www.linkedin.com/in/alumni-name"
                            style={{
                                width: '100%',
                                minHeight: '300px',
                                padding: '1rem',
                                background: '#ffffff',
                                color: '#111111',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                fontSize: '0.95rem',
                                fontFamily: 'monospace',
                                marginBottom: '1.5rem',
                                resize: 'vertical'
                            }}
                        />

                        <div style={{
                            display: 'flex',
                            gap: '1rem',
                            flexWrap: 'wrap'
                        }}>
                            <button
                                onClick={() => setStep('search')}
                                style={{
                                    flex: isMobile ? '1 1 100%' : '0',
                                    background: '#ffffff',
                                    color: '#111111',
                                    border: '1px solid #e2e8f0',
                                    padding: '1rem 2rem',
                                    borderRadius: '12px',
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold'
                                }}
                            >
                                ← Back
                            </button>
                            <button
                                onClick={parseLinkedInUrls}
                                disabled={!linkedinUrls.trim()}
                                style={{
                                    flex: '1',
                                    background: linkedinUrls.trim()
                                        ? '#111111'
                                        : '#e2e8f0',
                                    color: 'white',
                                    border: 'none',
                                    padding: '1rem 2rem',
                                    borderRadius: '12px',
                                    cursor: linkedinUrls.trim() ? 'pointer' : 'not-allowed',
                                    fontSize: '1rem',
                                    fontWeight: 'bold'
                                }}
                            >
                                ✅ Parse & Review ({linkedinUrls.split('\n').filter(u => u.includes('linkedin.com/in/')).length})
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Review */}
                {step === 'review' && (
                    <>
                        <div style={{
                            background: '#f8fafc',
                            padding: '1.5rem',
                            borderRadius: '16px',
                            border: '1px solid #e2e8f0',
                            marginBottom: '2rem'
                        }}>
                            <h3 style={{ fontSize: '1.5rem', color: '#111111', marginBottom: '0.5rem' }}>
                                ✨ Found {parsedProfiles.length} Profiles
                            </h3>
                            <p style={{ color: '#888', margin: 0 }}>
                                {selectedProfiles.size} selected • Review and add to database
                            </p>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(300px, 1fr))',
                            gap: '1.5rem',
                            marginBottom: '2rem'
                        }}>
                            {parsedProfiles.map((profile) => {
                                const isSelected = selectedProfiles.has(profile.id);
                                return (
                                    <div
                                        key={profile.id}
                                        onClick={() => toggleSelection(profile.id)}
                                        style={{
                                            background: isSelected
                                                ? '#f1f5f9'
                                                : '#ffffff',
                                            border: isSelected ? '2px solid #111111' : '1px solid #e2e8f0',
                                            borderRadius: '12px',
                                            padding: '1.5rem',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            position: 'relative'
                                        }}
                                    >
                                        <div style={{
                                            position: 'absolute',
                                            top: '1rem',
                                            right: '1rem',
                                            width: '30px',
                                            height: '30px',
                                            borderRadius: '50%',
                                            background: isSelected ? '#111111' : '#e2e8f0',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {isSelected ? '✓' : '○'}
                                        </div>

                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            marginBottom: '1rem'
                                        }}>
                                            <img
                                                src={profile.profileImage}
                                                alt={profile.name}
                                                style={{
                                                    width: '60px',
                                                    height: '60px',
                                                    borderRadius: '50%',
                                                    marginRight: '1rem'
                                                }}
                                            />
                                            <div>
                                                <h3 style={{ marginBottom: '0.25rem' }}>{profile.name}</h3>
                                                <p style={{ color: '#888', fontSize: '0.85rem', margin: 0 }}>
                                                    {profile.university}
                                                </p>
                                            </div>
                                        </div>

                                        <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '1rem' }}>
                                            <div>🎓 {profile.degree} - {profile.department}</div>
                                            <div>📅 Class of {profile.batch}</div>
                                        </div>

                                        <a
                                            href={profile.linkedin}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(e) => e.stopPropagation()}
                                            style={{
                                                color: '#111111',
                                                fontSize: '0.85rem',
                                                textDecoration: 'none',
                                                fontWeight: 'bold'
                                            }}
                                        >
                                            View LinkedIn →
                                        </a>
                                    </div>
                                );
                            })}
                        </div>

                        <div style={{
                            display: 'flex',
                            gap: '1rem',
                            justifyContent: 'center',
                            flexWrap: 'wrap'
                        }}>
                            <button
                                onClick={() => setStep('paste')}
                                style={{
                                    flex: isMobile ? '1 1 100%' : '0',
                                    background: '#ffffff',
                                    color: '#111111',
                                    border: '1px solid #e2e8f0',
                                    padding: '1rem 2rem',
                                    borderRadius: '12px',
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold'
                                }}
                            >
                                ← Back
                            </button>
                            <button
                                onClick={addToDatabase}
                                disabled={selectedProfiles.size === 0}
                                style={{
                                    flex: isMobile ? '1 1 100%' : '1',
                                    background: selectedProfiles.size > 0
                                        ? '#111111'
                                        : '#e2e8f0',
                                    color: 'white',
                                    border: 'none',
                                    padding: '1rem 2rem',
                                    borderRadius: '12px',
                                    cursor: selectedProfiles.size > 0 ? 'pointer' : 'not-allowed',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    boxShadow: selectedProfiles.size > 0 ? '0 4px 12px rgba(0, 0, 0, 0.1)' : 'none'
                                }}
                            >
                                ✅ Add {selectedProfiles.size} to Database
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
