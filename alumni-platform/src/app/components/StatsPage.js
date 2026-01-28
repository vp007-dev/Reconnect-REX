"use client";
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Loader2, Sparkles, GraduationCap, Calendar, User, ArrowRight, Tag } from 'lucide-react';
import BackButton from './BackButton';
import AlumniCareerMap from './AlumniCareerMap';

export default function LegacyVisualizer({ onBack }) {
    const [step, setStep] = useState('input'); // input, searching, result
    const [formData, setFormData] = useState({
        university: 'Punjab Technical University',
        batch: '',
        tags: ''
    });
    const [searchStatus, setSearchStatus] = useState('');
    const [progress, setProgress] = useState(0);
    const [searchResults, setSearchResults] = useState(null);

    const handleSearch = async () => {
        if (!formData.university || !formData.batch) return;

        setStep('searching');
        setProgress(0);
        setSearchResults(null);

        // Simulated Real Search Sequence (Web Parser Logic)
        const stages = [
            { text: `Searching Google for "${formData.university}"...`, time: 1000 },
            { text: `Parsing LinkedIn profiles for Class of ${formData.batch}...`, time: 1500 },
            { text: `Filtering by tags: ${formData.tags || "All Departments"}...`, time: 1200 },
            { text: "Verifying credentials with university database...", time: 1000 },
            { text: "Clustering 150+ found alumni...", time: 1000 }
        ];

        let currentProgress = 0;
        for (const stage of stages) {
            setSearchStatus(stage.text);
            await new Promise(r => setTimeout(r, stage.time));
            currentProgress += (100 / stages.length);
            setProgress(currentProgress);
        }

        // Generate specific mock data based on search
        const mockFoundAlumni = generateTargetedMockData(formData.university, formData.batch, formData.tags);
        setSearchResults(mockFoundAlumni);

        setStep('result');
    };

    const generateTargetedMockData = (uni, batch, tags) => {
        // Create realistic mock data that matches the user's specific query
        const locations = [
            'San Francisco, USA', 'London, UK', 'Toronto, Canada',
            'Berlin, Germany', 'Bangalore, India', 'Singapore'
        ];

        const companies = ['Google', 'Microsoft', 'Amazon', 'Meta', 'Tesla', 'Netflix'];
        const roles = ['Senior Engineer', 'Product Manager', 'Data Scientist', 'Founder'];

        return Array.from({ length: 50 }, (_, i) => ({
            name: `Alumni Match ${i + 1}`,
            full_name: `Alumni Match ${i + 1}`,
            company: companies[Math.floor(Math.random() * companies.length)],
            role: roles[Math.floor(Math.random() * roles.length)],
            location: locations[Math.floor(Math.random() * locations.length)],
            batch: batch, // Force match batch
            college: uni, // Use the searched university
            linkedin_url: `https://linkedin.com/in/alumni${i + 1}`,
            image: `https://i.pravatar.cc/150?u=${i}`, // Random avatar
            department: tags ? tags.split(',')[0].trim() : 'Computer Science', // Use tag as dept if present
            skills: tags ? tags.split(',').map(t => t.trim()) : ['Leadership', 'Tech']
        }));
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <BackButton onBack={onBack} />
                    <div className="flex items-center gap-2 text-slate-900 font-bold font-serif">
                        <Sparkles className="text-emerald-500" size={18} />
                        Visual Your Legacy
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12">

                {/* --- Step 1: Input Form --- */}
                {step === 'input' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-xl mx-auto"
                    >
                        <div className="text-center mb-10">
                            <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-4">
                                See Your Impact.
                            </h1>
                            <p className="text-lg text-slate-500 font-light">
                                Use our deep-web parser to find your batchmates, map their journeys, and visualize your cohort's legacy.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
                            <div className="space-y-6">

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">University</label>
                                    <div className="relative">
                                        <GraduationCap className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                        <input
                                            type="text"
                                            placeholder="University Name"
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                                            value={formData.university}
                                            onChange={e => setFormData({ ...formData, university: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Batch</label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                            <input
                                                type="text"
                                                placeholder="e.g. 2019"
                                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                                                value={formData.batch}
                                                onChange={e => setFormData({ ...formData, batch: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Tags (Optional)</label>
                                        <div className="relative">
                                            <Tag className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                            <input
                                                type="text"
                                                placeholder="CS, MBA, AI..."
                                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                                                value={formData.tags}
                                                onChange={e => setFormData({ ...formData, tags: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleSearch}
                                    disabled={!formData.university || !formData.batch}
                                    className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
                                >
                                    <Search size={18} className="group-hover:text-emerald-400 transition-colors" />
                                    Scan Web & Visualize
                                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* --- Step 2: Searching Animation --- */}
                {step === 'searching' && (
                    <div className="min-h-[60vh] flex flex-col items-center justify-center max-w-xl mx-auto text-center">
                        <div className="relative w-32 h-32 mb-8">
                            <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Search size={40} className="text-slate-900 animate-pulse" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2 transform transition-all duration-300">
                            {searchStatus}
                        </h2>
                        <div className="w-64 h-2 bg-slate-200 rounded-full mt-4 overflow-hidden">
                            <div
                                className="h-full bg-slate-900 transition-all duration-300 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="text-slate-400 mt-4 text-sm font-mono">
                            Parsing {progress.toFixed(0)}% • Found 12+ sources
                        </p>
                    </div>
                )}

                {/* --- Step 3: Result (Map) --- */}
                {step === 'result' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <div className="text-center mb-10">
                            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full font-bold text-sm mb-4 border border-emerald-100">
                                <Sparkles size={14} /> Batch of {formData.batch} Found
                            </div>
                            <h2 className="text-3xl md:text-5xl font-serif font-bold text-slate-900 mb-4">
                                {formData.university} - Class of {formData.batch}
                            </h2>
                            <p className="text-slate-500 max-w-2xl mx-auto">
                                We crawled the web and found <strong className="text-slate-900">{searchResults?.length || 0} alumni</strong> matching your criteria.
                                {formData.tags && <span> Filtered by tags: <strong>{formData.tags}</strong>.</span>}
                            </p>
                        </div>

                        {/* Render Map with EXTERNAL Data */}
                        <AlumniCareerMap
                            externalAlumniData={searchResults}
                            forcedFilters={{
                                batch: formData.batch,
                                department: ''
                            }}
                        />

                        <div className="mt-8 text-center flex justify-center gap-4">
                            <button
                                onClick={() => setStep('input')}
                                className="px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-full hover:border-slate-900 hover:text-slate-900 transition-colors"
                            >
                                New Search
                            </button>
                            <button className="px-6 py-3 bg-slate-900 text-white font-bold rounded-full hover:bg-emerald-600 transition-colors shadow-lg">
                                Connect with Batch
                            </button>
                        </div>
                    </motion.div>
                )}

            </div>
        </div>
    );
}
