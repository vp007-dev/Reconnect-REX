"use client";
import { useEffect, useState } from 'react';
import BackButton from './BackButton';
import CareerImpactGraph from './CareerImpactGraph';

export default function AlumniDashboard({ onBack, profile }) {
  const alumniId = profile?.id;
  const name = profile?.name || 'Alumni';
  const email = profile?.email || '';
  const university = profile?.university || 'University';
  const batch = profile?.batch || 'N/A';
  const degree = profile?.degree || 'N/A';
  const department = profile?.department || 'N/A';

  const [stats, setStats] = useState(null);

  // Load network stats
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data.data || data);
      } catch (e) {
        console.error('Stats load error', e);
      }
    })();
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#111111' }}>
      <BackButton onBack={onBack} />

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 1rem' }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '2rem',
          padding: '2rem',
          borderRadius: '16px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0'
        }}>
          <h1 style={{
            fontSize: '2.5rem',
            marginBottom: '0.5rem',
            color: '#111111',
            fontFamily: 'var(--font-serif)'
          }}>
            Welcome, {name}
          </h1>
          <p style={{ color: '#4b5563', fontSize: '1.1rem' }}>{email}</p>
        </div>

        {/* Profile Info Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <InfoCard icon="🏛️" label="University" value={university} />
          <InfoCard icon="🎓" label="Degree" value={degree} />
          <InfoCard icon="📚" label="Department" value={department} />
          <InfoCard icon="📅" label="Batch" value={batch} />
        </div>

        {/* Network Stats */}
        {stats && (
          <div style={{
            padding: '1.5rem',
            borderRadius: '16px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            marginBottom: '2rem'
          }}>
            <h2 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>Network Overview</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem'
            }}>
              <StatCard label="Total Alumni" value={stats.total_alumni || 0} color="#10B981" />
              <StatCard label="Total Students" value={stats.total_students || 0} color="#3B82F6" />
              <StatCard label="Active Connections" value={stats.connections || 0} color="#F59E0B" />
              <StatCard label="Universities" value={stats.universities?.length || 0} color="#8B5CF6" />
            </div>
          </div>
        )}

        {/* Career Impact Graph */}
        <CareerImpactGraph profile={profile} />
      </div>
    </div>
  );
}

function InfoCard({ icon, label, value }) {
  return (
    <div style={{
      padding: '1.2rem',
      borderRadius: '12px',
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      color: '#111111'
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{icon}</div>
      <div style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '0.25rem' }}>{label}</div>
      <div style={{ fontSize: '1.2rem', fontWeight: '600' }}>{value}</div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{
      padding: '1rem',
      borderRadius: '10px',
      background: '#ffffff',
      border: `1px solid ${color}33`
    }}>
      <div style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{label}</div>
      <div style={{ fontSize: '2rem', fontWeight: '700', color }}>{value}</div>
    </div>
  );
}
