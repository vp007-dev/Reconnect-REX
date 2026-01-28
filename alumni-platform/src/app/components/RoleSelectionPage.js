"use client";
import BackButton from './BackButton';

export default function RoleSelectionPage({ onBack, onSelect }) {
  const roles = [
    {
      id: 'student',
      title: 'Student Register/Login',
      description: 'Create your student profile and access your dashboard',
      color: '#000000',
      bgColor: '#f1f5f9',
      icon: '🎓'
    },
    {
      id: 'university',
      title: 'University Portal Register',
      description: 'Manage alumni, verify records, and access analytics',
      color: '#000000',
      bgColor: '#f1f5f9',
      icon: '🏛️'
    },
    {
      id: 'alumni',
      title: 'Alumni Register/Login',
      description: 'AI-Assisted OCR registration for quick onboarding',
      color: '#000000',
      bgColor: '#f1f5f9',
      icon: '👥'
    }
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      <BackButton onBack={onBack} />

      <div className="max-w-5xl mx-auto px-4 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-serif font-bold text-center mb-4 text-slate-900">
          Choose Your Path
        </h1>
        <p className="text-center text-slate-500 mb-12 text-lg">
          Select your role to continue to the platform
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => (
            <div
              key={role.id}
              onClick={() => onSelect && onSelect(role.id)}
              className="group cursor-pointer p-8 rounded-2xl bg-white border border-slate-200 hover:border-slate-900 hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-300"
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-6 transition-colors"
                style={{ background: role.bgColor }}
              >
                {role.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-black transition-colors">
                {role.title}
              </h3>
              <p className="text-slate-500 group-hover:text-slate-600 transition-colors">
                {role.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}