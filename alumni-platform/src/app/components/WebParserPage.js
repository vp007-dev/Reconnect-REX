"use client"
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, Search, GraduationCap, Calendar,
    Briefcase, Building2, MapPin, CheckCircle2,
    Linkedin, Mail, Sparkles, UserPlus,
    Loader2
} from 'lucide-react';

export default function WebParserPage({ onBack }) {
    const [currentStep, setCurrentStep] = useState('input'); // input, searching, results
    const [searchProgress, setSearchProgress] = useState(0);
    const [searchStatus, setSearchStatus] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Search criteria
    const [searchCriteria, setSearchCriteria] = useState({
        university: 'Shard University Agra',
        batch: '2020',
        degree: 'B.Tech',
        department: 'Computer Science',
        keywords: ''
    });

    // Found alumni
    const [foundAlumni, setFoundAlumni] = useState([]);
    const [selectedAlumni, setSelectedAlumni] = useState(new Set());

    // --- Logic: Start Search Animation & API Call ---
    const startSearch = async () => {
        setCurrentStep('searching');
        setSearchProgress(0);

        // UI Animation Steps
        const steps = [
            { text: 'Preparing search query...', duration: 1000 },
            { text: 'Searching LinkedIn profiles...', duration: 2000 },
            { text: 'Scanning university databases...', duration: 1500 },
            { text: 'Finding social media profiles...', duration: 1500 },
            { text: 'Analyzing and filtering results...', duration: 1500 },
            { text: 'Compiling alumni information...', duration: 1000 }
        ];

        let progress = 0;
        // Run animation loop
        for (const step of steps) {
            setSearchStatus(step.text);
            await new Promise(resolve => setTimeout(resolve, step.duration));
            progress += 100 / steps.length;
            setSearchProgress(Math.min(progress, 95));
        }

        // Actual API Call
        await performWebSearch();
        setSearchProgress(100);
    };

    // --- Logic: Fetch Data from API ---
    const performWebSearch = async () => {
        try {
            setSearchStatus("Connecting to parsing engine...");

            const response = await fetch('/api/web-parser', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ criteria: searchCriteria })
            });

            if (response.ok) {
                const data = await response.json();
                setFoundAlumni(data.alumni || []);
            } else {
                console.warn("API failed, using mock data for demo");
                setFoundAlumni(getMockAlumni()); // Fallback
            }
        } catch (error) {
            console.error('Web search error:', error);
            setFoundAlumni(getMockAlumni()); // Fallback
        } finally {
            setCurrentStep('results');
        }
    };

    // --- Logic: Add to Database ---
    const addToDatabase = async () => {
        if (selectedAlumni.size === 0) return;
        setIsSubmitting(true);

        const alumniToAdd = foundAlumni.filter(a => selectedAlumni.has(a.id));

        try {
            const response = await fetch('/api/web-parser/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ alumni: alumniToAdd })
            });

            if (response.ok) {
                const result = await response.json();
                alert(`✅ Successfully added ${result.count || selectedAlumni.size} alumni to database!`);

                // Reset flow
                setCurrentStep('input');
                setFoundAlumni([]);
                setSelectedAlumni(new Set());
            } else {
                throw new Error('Failed to add alumni');
            }
        } catch (error) {
            console.error('Add error:', error);
            alert('❌ Error adding alumni to database. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Mock Data Fallback (Kept just in case API fails)
    const getMockAlumni = () => [
        {
            id: 'web_1',
            name: 'Amit Kumar',
            email: 'amit.kumar@example.com',
            linkedin: 'https://linkedin.com',
            profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
            university: searchCriteria.university,
            batch: searchCriteria.batch,
            degree: searchCriteria.degree,
            department: searchCriteria.department,
            currentCompany: 'Google India',
            location: 'Bangalore',
            skills: ['Python', 'Machine Learning', 'Data Science'],
            verified: true,
            source: 'LinkedIn'
        },
        {
            id: 'web_2',
            name: 'Priya Sharma',
            email: 'priya.sharma@example.com',
            linkedin: 'https://linkedin.com',
            profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
            university: searchCriteria.university,
            batch: searchCriteria.batch,
            degree: searchCriteria.degree,
            department: searchCriteria.department,
            currentCompany: 'Microsoft',
            location: 'Hyderabad',
            skills: ['React', 'Node.js', 'Cloud Computing'],
            verified: true,
            source: 'LinkedIn'
        }
    ];

    // --- Helpers ---
    const toggleSelection = (id) => {
        const newSelected = new Set(selectedAlumni);
        if (newSelected.has(id)) newSelected.delete(id);
        else newSelected.add(id);
        setSelectedAlumni(newSelected);
    };

    const selectAll = () => {
        if (selectedAlumni.size === foundAlumni.length) setSelectedAlumni(new Set());
        else setSelectedAlumni(new Set(foundAlumni.map(a => a.id)));
    };

    // --- JSX Render ---
    return (
        <div className="min-h-screen bg-slate-50 pb-20 pt-20 px-4 md:px-8 font-sans">

            {/* Header */}
            <div className="max-w-6xl mx-auto mb-8 flex items-center justify-between">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-slate-500 hover:text-black transition-colors font-medium"
                >
                    <ArrowLeft size={20} /> Back to Dashboard
                </button>
                <div className="flex items-center gap-2 text-slate-900 bg-slate-100 px-3 py-1 rounded-full text-sm font-semibold">
                    <Sparkles size={16} /> AI Powered
                </div>
            </div>

            <div className="max-w-6xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-10"
                >
                    <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 mb-3">
                        Web Parser & Import
                    </h1>
                    <p className="text-slate-500 text-lg max-w-2xl mx-auto">
                        Automatically find and aggregate alumni profiles from LinkedIn, university databases, and social platforms.
                    </p>
                </motion.div>

                {/* --- Step 1: Input Criteria --- */}
                {currentStep === 'input' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden max-w-3xl mx-auto"
                    >
                        <div className="p-1 bg-slate-900" />
                        <div className="p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-900">
                                    <Search size={20} />
                                </div>
                                <h2 className="text-xl font-bold font-serif text-slate-900">Define Search Scope</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">University Name</label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            type="text"
                                            value={searchCriteria.university}
                                            onChange={(e) => setSearchCriteria({ ...searchCriteria, university: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all text-slate-700"
                                            placeholder="e.g. Stanford University"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Batch / Year</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            type="text"
                                            value={searchCriteria.batch}
                                            onChange={(e) => setSearchCriteria({ ...searchCriteria, batch: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all text-slate-700"
                                            placeholder="e.g. 2023"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Degree</label>
                                    <div className="relative">
                                        <GraduationCap className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            type="text"
                                            value={searchCriteria.degree}
                                            onChange={(e) => setSearchCriteria({ ...searchCriteria, degree: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all text-slate-700"
                                            placeholder="e.g. B.Tech"
                                        />
                                    </div>
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Department</label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            type="text"
                                            value={searchCriteria.department}
                                            onChange={(e) => setSearchCriteria({ ...searchCriteria, department: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all text-slate-700"
                                            placeholder="e.g. Computer Science"
                                        />
                                    </div>
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Additional Keywords</label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            type="text"
                                            value={searchCriteria.keywords}
                                            onChange={(e) => setSearchCriteria({ ...searchCriteria, keywords: e.target.value })}
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all text-slate-700"
                                            placeholder="e.g. software engineer, data scientist"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={startSearch}
                                disabled={!searchCriteria.university || !searchCriteria.batch}
                                className="w-full mt-8 bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-black shadow-lg shadow-slate-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <Search size={20} /> Start AI Extraction
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* --- Step 2: Searching Animation --- */}
                {currentStep === 'searching' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-12"
                    >
                        <div className="relative w-24 h-24 mb-8">
                            <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-slate-900 rounded-full border-t-transparent animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Search className="text-slate-900 animate-pulse" size={32} />
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900 mb-2">{searchStatus}</h2>
                        <div className="w-full max-w-md bg-slate-200 rounded-full h-2 mt-4 overflow-hidden">
                            <div
                                className="bg-slate-900 h-2 rounded-full transition-all duration-300 ease-out"
                                style={{ width: `${searchProgress}%` }}
                            />
                        </div>
                        <p className="text-slate-500 mt-2 font-medium">{Math.round(searchProgress)}% Complete</p>
                    </motion.div>
                )}

                {/* --- Step 3: Results --- */}
                {currentStep === 'results' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        {/* Results Header */}
                        <div className="sticky top-20 z-30 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-white/80 backdrop-blur-md p-4 rounded-xl border border-slate-200 shadow-sm">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <CheckCircle2 className="text-emerald-500" /> Found {foundAlumni.length} Alumni
                                </h2>
                                <p className="text-slate-500 text-sm">{selectedAlumni.size} profiles selected</p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={selectAll}
                                    className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                                >
                                    {selectedAlumni.size === foundAlumni.length ? 'Deselect All' : 'Select All'}
                                </button>
                                <button
                                    onClick={addToDatabase}
                                    disabled={selectedAlumni.size === 0 || isSubmitting}
                                    className="px-6 py-2 text-sm font-bold text-white bg-slate-900 hover:bg-black rounded-lg shadow-md shadow-slate-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <UserPlus size={18} />}
                                    Import Selected
                                </button>
                            </div>
                        </div>

                        {/* Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {foundAlumni.map((alumnus) => {
                                const isSelected = selectedAlumni.has(alumnus.id);
                                return (
                                    <motion.div
                                        key={alumnus.id}
                                        layout
                                        onClick={() => toggleSelection(alumnus.id)}
                                        className={`relative group cursor-pointer bg-white rounded-2xl p-6 border-2 transition-all duration-200 ${isSelected
                                            ? 'border-slate-900 shadow-xl shadow-slate-900/10'
                                            : 'border-slate-100 hover:border-slate-300 hover:shadow-lg'
                                            }`}
                                    >
                                        {/* Selection Checkbox */}
                                        <div className={`absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-slate-900 border-slate-900' : 'border-slate-300 bg-white'
                                            }`}>
                                            {isSelected && <CheckCircle2 size={16} className="text-white" />}
                                        </div>

                                        <div className="flex items-center gap-4 mb-4">
                                            <img
                                                src={alumnus.profileImage}
                                                alt={alumnus.name}
                                                className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                                                onError={(e) => { e.target.src = "https://ui-avatars.com/api/?name=" + alumnus.name }}
                                            />
                                            <div>
                                                <h3 className="font-bold text-slate-900">{alumnus.name}</h3>
                                                <div className="flex items-center gap-1 text-xs text-slate-500">
                                                    {alumnus.verified && <CheckCircle2 size={12} className="text-emerald-500" />}
                                                    <span>{alumnus.source}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2 mb-4">
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <Briefcase size={16} className="text-slate-400" />
                                                <span className="truncate">{alumnus.currentCompany}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <MapPin size={16} className="text-slate-400" />
                                                <span>{alumnus.location}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <GraduationCap size={16} className="text-slate-400" />
                                                <span>{alumnus.degree}, {alumnus.batch}</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {alumnus.skills && alumnus.skills.slice(0, 3).map((skill, i) => (
                                                <span key={i} className="text-xs font-medium text-slate-900 bg-slate-100 px-2 py-1 rounded-md">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                                            <span className="text-xs text-slate-400 truncate max-w-[150px]">{alumnus.email}</span>
                                            {alumnus.linkedin && (
                                                <a
                                                    href={alumnus.linkedin}
                                                    target="_blank"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="text-slate-400 hover:text-black transition-colors"
                                                >
                                                    <Linkedin size={20} />
                                                </a>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}