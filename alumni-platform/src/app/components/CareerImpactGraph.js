"use client";
import { useEffect, useState } from 'react';
import { TrendingUp, Award, Users, MapPin, Briefcase, Building } from 'lucide-react';

export default function CareerImpactGraph({ profile }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id || !profile?.batch || !profile?.department) return;

    const fetchImpact = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/career/impact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            alumni_id: profile.id,
            batch: profile.batch,
            department: profile.department,
            linkedin_url: profile.linkedin_url
          })
        });
        const result = await res.json();
        setData(result);
      } catch (e) {
        console.error('Failed to load career impact:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchImpact();
  }, [profile]);

  if (loading) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="text-slate-500 font-medium">Loading career insights...</div>
        </div>
      </div>
    );
  }

  if (!data || !data.success) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center shadow-sm">
        <div className="text-slate-400">Unable to load career data</div>
      </div>
    );
  }

  const { metrics, insights, batch_size } = data;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xl shadow-slate-200/50">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2 flex items-center gap-2">
          <span>🧠</span> Career Impact Analysis
        </h2>
        <p className="text-slate-500">
          {profile.department} • Batch {profile.batch} • {batch_size} Alumni
        </p>
      </div>

      {/* Career Score Comparison */}
      <div className="mb-8 p-6 bg-slate-50 rounded-xl border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center md:text-left">
            <div className="text-slate-500 text-sm font-bold uppercase tracking-wide mb-1">Your Career Score</div>
            <div className="text-4xl font-serif font-bold text-emerald-600">{metrics.career_score.yours}</div>
          </div>
          <div className="text-center">
            <div className="text-slate-500 text-sm font-bold uppercase tracking-wide mb-1">Percentile</div>
            <div className="text-3xl font-bold text-slate-800">{metrics.career_score.percentile}th</div>
          </div>
          <div className="text-center md:text-right">
            <div className="text-slate-500 text-sm font-bold uppercase tracking-wide mb-1">Batch Average</div>
            <div className="text-3xl font-bold text-slate-400">{metrics.career_score.batch_average}</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-4 bg-slate-200 rounded-full overflow-hidden relative">
          <div
            className="absolute top-0 bottom-0 bg-slate-400 rounded-full opacity-50 transition-all duration-1000 ease-out"
            style={{ width: `${metrics.career_score.batch_average}%` }}
          />
          <div
            className="absolute top-0 bottom-0 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full shadow-lg shadow-emerald-500/20 transition-all duration-1000 ease-out delay-100"
            style={{ width: `${metrics.career_score.yours}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-400 font-medium">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>

      {/* LinkedIn Profile Info */}
      {metrics.linkedin_insights && (
        <div className="mb-8 p-6 bg-blue-50/50 rounded-xl border border-blue-100">
          <div className="flex items-center gap-2 mb-4">
            <Briefcase className="text-blue-600" size={20} />
            <h3 className="text-lg font-bold text-blue-900">LinkedIn Profile Insights</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-blue-500/70 text-xs font-bold uppercase mb-1">Company</div>
              <div className="text-slate-900 font-semibold">{metrics.linkedin_insights.company}</div>
            </div>
            <div>
              <div className="text-blue-500/70 text-xs font-bold uppercase mb-1">Role</div>
              <div className="text-slate-900 font-semibold">{metrics.linkedin_insights.role}</div>
            </div>
            <div>
              <div className="text-blue-500/70 text-xs font-bold uppercase mb-1">Career Level</div>
              <div className="text-slate-900 font-semibold">{metrics.linkedin_insights.career_level}</div>
            </div>
            <div>
              <div className="text-blue-500/70 text-xs font-bold uppercase mb-1">Experience</div>
              <div className="text-slate-900 font-semibold">{metrics.linkedin_insights.experience_years} years</div>
            </div>
          </div>
          {metrics.linkedin_insights.skills?.length > 0 && (
            <div className="mt-4 pt-4 border-t border-blue-100">
              <div className="text-blue-500/70 text-xs font-bold uppercase mb-2">Key Skills</div>
              <div className="flex flex-wrap gap-2">
                {metrics.linkedin_insights.skills.map((skill, i) => (
                  <span key={i} className="px-3 py-1 bg-white border border-blue-100 rounded-full text-blue-600 text-sm font-medium shadow-sm">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* AI Insights */}
      {insights && (
        <div className="mb-8 p-6 bg-emerald-50/50 rounded-xl border border-emerald-100">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="text-emerald-600" size={20} />
            <h3 className="text-lg font-bold text-emerald-900">AI Insights</h3>
          </div>
          <p className="text-slate-700 mb-6 leading-relaxed">{insights.summary}</p>
          <div>
            <div className="text-emerald-600/70 text-xs font-bold uppercase mb-2">Recommendations:</div>
            <div className="space-y-2">
              {insights.recommendations?.map((rec, i) => (
                <div key={i} className="p-3 bg-white rounded-lg border border-emerald-100 shadow-sm flex gap-3 items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm">
                    {i + 1}
                  </span>
                  <span className="text-slate-700 text-sm pt-0.5">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Industry Distribution */}
        <div>
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Building className="text-slate-400" size={18} /> Industry Distribution
          </h3>
          <div className="space-y-4">
            {metrics.industries.map((industry, i) => (
              <div key={i}>
                <div className="flex justify-between mb-1 text-sm">
                  <span className="font-medium text-slate-700">{industry.name}</span>
                  <span className="text-slate-500 font-bold">{industry.percentage}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${industry.percentage}%`,
                      background: `hsl(${210 + i * 10}, 60%, ${50 + i * 5}%)` // Distinct blues/slates
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Companies */}
        <div>
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Award className="text-slate-400" size={18} /> Popular Companies
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {metrics.top_companies.map((company, i) => (
              <div key={i} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-center hover:border-slate-300 transition-colors">
                <div className="font-bold text-slate-800 text-sm truncate">{company.name}</div>
                <div className="text-xs text-slate-500 mt-1">{company.count} alumni</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Location Map */}
      {metrics.locations && (
        <div className="mt-8 pt-8 border-t border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <MapPin className="text-slate-400" size={18} /> Global Distribution
          </h3>
          <div className="flex flex-wrap gap-2">
            {metrics.locations.slice(0, 5).map((loc, i) => (
              <div key={i} className="px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-600 text-sm font-medium shadow-sm hover:border-emerald-300 hover:text-emerald-700 transition-colors cursor-default">
                📍 {loc.name} <span className="text-slate-400 ml-1">({loc.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
