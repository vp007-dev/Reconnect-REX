"use client"
import BackButton from './BackButton';
import { Search, Users, Database } from 'lucide-react';

export default function OverviewPage({ onBack }) {
    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans">
            <BackButton onBack={onBack} />

            <div className="max-w-7xl mx-auto px-4 py-20">
                <div className="text-center mb-16">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100">
                        <Database className="text-slate-900" size={32} />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-4 tracking-tight">
                        Alumni Directory Overview
                    </h1>
                    <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
                        Access our complete database of alumni. Search, filter, and connect with graduates from various batches and departments.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                    <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-300 transition-colors group cursor-pointer text-center">
                        <div className="mx-auto w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform">
                            <Users className="text-emerald-600" size={24} />
                        </div>
                        <h3 className="font-serif font-bold text-xl text-slate-900 mb-2">Browse All</h3>
                        <p className="text-slate-500 text-sm">View the complete list of alumni sorted by year</p>
                    </div>

                    <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-300 transition-colors group cursor-pointer text-center">
                        <div className="mx-auto w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform">
                            <Search className="text-blue-600" size={24} />
                        </div>
                        <h3 className="font-serif font-bold text-xl text-slate-900 mb-2">Advanced Search</h3>
                        <p className="text-slate-500 text-sm">Find alumni by specific criteria and filters</p>
                    </div>

                    <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-300 transition-colors group cursor-pointer text-center">
                        <div className="mx-auto w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform">
                            <Database className="text-amber-500" size={24} />
                        </div>
                        <h3 className="font-serif font-bold text-xl text-slate-900 mb-2">Statistics</h3>
                        <p className="text-slate-500 text-sm">View demographics and employment stats</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
