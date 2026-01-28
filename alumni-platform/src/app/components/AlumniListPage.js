"use client"
import { useState, useEffect } from 'react';
import Particles from '../Particles';
import BackButton from './BackButton';
import { Search, Filter, SortAsc, User, Mail, Phone, GraduationCap, Building, Smartphone, X } from 'lucide-react';

export default function AlumniListPage({ onBack }) {
    const [alumni, setAlumni] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredAlumni, setFilteredAlumni] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [sortBy, setSortBy] = useState('name');
    const [filterBySource, setFilterBySource] = useState('all');
    const [selectedAlumnus, setSelectedAlumnus] = useState(null);
    const [error, setError] = useState(null);
    const itemsPerPage = 12;

    useEffect(() => {
        fetchAlumniData();
        fetchStats();
    }, []);

    useEffect(() => {
        filterAndSortAlumni();
    }, [alumni, searchTerm, sortBy, filterBySource]);

    const fetchAlumniData = async () => {
        try {
            const response = await fetch('/api/database?limit=100&offset=0');
            const result = await response.json();

            if (result.success) {
                setAlumni(result.data.alumni || []);
                setFilteredAlumni(result.data.alumni || []);
            } else {
                setError('Failed to fetch alumni data');
            }
        } catch (error) {
            console.error('Failed to fetch alumni:', error);
            setError('Network error while fetching alumni');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/stats');
            if (!response.ok) throw new Error(`Stats API returned ${response.status}`);
            const statsData = await response.json();
            if (statsData.success) {
                setStats(statsData.data);
            } else {
                createFallbackStats();
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
            createFallbackStats();
        }
    };

    const createFallbackStats = () => {
        if (alumni.length > 0) {
            const ocrCount = alumni.filter(a => a.source === 'ocr').length;
            const manualCount = alumni.filter(a => a.source === 'manual').length;
            const universities = [...new Set(alumni.map(a => a.university_name).filter(u => u))];
            const years = [...new Set(alumni.map(a => a.graduation_year).filter(y => y))];

            setStats({
                total_alumni: alumni.length,
                ocr_alumni: ocrCount,
                manual_alumni: manualCount,
                by_university: Object.fromEntries(universities.map(u => [u, alumni.filter(a => a.university_name === u).length])),
                by_year: Object.fromEntries(years.map(y => [y, alumni.filter(a => a.graduation_year === y).length]))
            });
        }
    };

    const filterAndSortAlumni = () => {
        let filtered = alumni.filter(alumnus => {
            const matchesSearch = (alumnus.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (alumnus.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (alumnus.degree || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (alumnus.university_name || '').toLowerCase().includes(searchTerm.toLowerCase());

            const matchesSource = filterBySource === 'all' || alumnus.source === filterBySource;
            return matchesSearch && matchesSource;
        });

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'name': return (a.full_name || '').localeCompare(b.full_name || '');
                case 'year': return (b.graduation_year || 0) - (a.graduation_year || 0);
                case 'university': return (a.university_name || '').localeCompare(b.university_name || '');
                case 'recent': return new Date(b.created_at || 0) - new Date(a.created_at || 0);
                default: return 0;
            }
        });

        setFilteredAlumni(filtered);
        setCurrentPage(1);
    };

    const paginatedAlumni = filteredAlumni.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const totalPages = Math.ceil(filteredAlumni.length / itemsPerPage);

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center text-slate-900">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto mb-6"></div>
                    <h1 className="text-2xl font-serif font-bold">Loading directory...</h1>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center text-slate-900">
                <div className="text-center p-8 border border-slate-200 rounded-2xl shadow-xl max-w-md">
                    <h2 className="text-2xl font-serif font-bold text-red-600 mb-4">Connection Failed</h2>
                    <p className="text-slate-600 mb-6">{error}</p>
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => { setError(null); setLoading(true); fetchAlumniData(); fetchStats(); }}
                            className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-black transition-colors">
                            Retry
                        </button>
                        <button onClick={onBack}
                            className="bg-white border border-slate-200 text-slate-700 px-6 py-2 rounded-lg font-bold hover:bg-slate-50 transition-colors">
                            Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans">
            <BackButton onBack={onBack} />

            <div className="max-w-7xl mx-auto px-4 py-16 md:py-20">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-6xl font-serif font-bold text-slate-900 mb-4">
                        Alumni Directory
                    </h1>
                    <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                        Connect with {filteredAlumni.length} alumni from across the globe.
                    </p>
                </div>

                {/* Stats Grid */}
                {stats && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                        <StatCard number={stats.total_alumni || alumni.length} label="Total Alumni" />
                        <StatCard number={stats.ocr_alumni || alumni.filter(a => a.source === 'ocr').length} label="OCR Verified" />
                        <StatCard number={Object.keys(stats.by_university || {}).length || 1} label="Universities" />
                        <StatCard number={Object.keys(stats.by_year || {}).length || 1} label="Graduating Classes" />
                    </div>
                )}

                {/* Controls */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-12 shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="relative">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Name, company, or degree..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all placeholder:text-slate-400"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sort By</label>
                            <div className="relative">
                                <SortAsc className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="name">Name (A-Z)</option>
                                    <option value="year">Graduation Year</option>
                                    <option value="university">University</option>
                                    <option value="recent">Recently Added</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Source</label>
                            <div className="relative">
                                <Filter className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                <select
                                    value={filterBySource}
                                    onChange={(e) => setFilterBySource(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="all">All Sources</option>
                                    <option value="ocr">OCR Imported</option>
                                    <option value="manual">Manual Entry</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
                    {paginatedAlumni.map((alumnus) => (
                        <div
                            key={alumnus.id}
                            onClick={() => setSelectedAlumnus(alumnus)}
                            className="group bg-white border border-slate-200 rounded-xl p-6 hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-300 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-4">
                                <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${(alumnus.source || 'manual') === 'ocr' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                    {(alumnus.source || 'manual') === 'ocr' ? 'Verified' : 'Manual'}
                                </span>
                            </div>

                            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-300">
                                <span className="opacity-50">🎓</span>
                            </div>

                            <h3 className="font-serif font-bold text-xl text-slate-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">
                                {alumnus.full_name || 'Unknown Alumnus'}
                            </h3>
                            <p className="text-sm text-slate-500 mb-4 line-clamp-1">
                                {alumnus.degree || 'Alumnus'} • {alumnus.graduation_year || 'N/A'}
                            </p>

                            <div className="space-y-2 text-sm text-slate-600">
                                <div className="flex items-center gap-2">
                                    <Building size={14} className="text-slate-400" />
                                    <span className="line-clamp-1">{alumnus.university_name || 'University not listed'}</span>
                                </div>
                                {alumnus.email && (
                                    <div className="flex items-center gap-2">
                                        <Mail size={14} className="text-slate-400" />
                                        <span className="line-clamp-1 opacity-75">{alumnus.email}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center gap-2">
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            const page = i + 1; // Simplified pagination for demo
                            return (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`w-10 h-10 rounded-lg font-bold transition-all ${currentPage === page
                                            ? 'bg-slate-900 text-white'
                                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                >
                                    {page}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Empty State */}
                {filteredAlumni.length === 0 && (
                    <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <div className="text-4xl mb-4">🔍</div>
                        <h3 className="font-serif font-bold text-xl text-slate-900">No alumni found</h3>
                        <p className="text-slate-500">Try adjusting your filters or search terms.</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {selectedAlumnus && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm" onClick={() => setSelectedAlumnus(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                            <div>
                                <h2 className="font-serif font-bold text-2xl text-slate-900">{selectedAlumnus.full_name}</h2>
                                <p className="text-slate-500">{selectedAlumnus.degree} • Class of {selectedAlumnus.graduation_year}</p>
                            </div>
                            <button onClick={() => setSelectedAlumnus(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <X size={20} className="text-slate-400" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <DetailRow icon={Building} label="University" value={selectedAlumnus.university_name} />
                            <DetailRow icon={GraduationCap} label="Department" value={selectedAlumnus.department} />
                            <DetailRow icon={Mail} label="Email" value={selectedAlumnus.email} />
                            <DetailRow icon={Phone} label="Phone" value={selectedAlumnus.phone} />
                            <DetailRow icon={User} label="Source" value={(selectedAlumnus.source || 'manual') === 'ocr' ? 'Verified OCR Import' : 'Manual Entry'} />

                            {selectedAlumnus.notes && (
                                <div className="mt-4 p-4 bg-slate-50 rounded-xl text-sm text-slate-600 italic">
                                    "{selectedAlumnus.notes}"
                                </div>
                            )}
                        </div>
                        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                            <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">
                                Added {new Date(selectedAlumnus.created_at).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const StatCard = ({ number, label }) => (
    <div className="bg-white border border-slate-200 p-6 rounded-2xl text-center hover:border-slate-300 transition-colors">
        <div className="text-3xl md:text-4xl font-bold text-slate-900 mb-1">{number}</div>
        <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{label}</div>
    </div>
);

const DetailRow = ({ icon: Icon, label, value }) => {
    if (!value) return null;
    return (
        <div className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                <Icon size={18} />
            </div>
            <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</div>
                <div className="font-medium text-slate-900">{value}</div>
            </div>
        </div>
    );
};
