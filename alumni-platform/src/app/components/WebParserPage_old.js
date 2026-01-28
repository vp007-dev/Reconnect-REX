"use client"
export default function WebParserPage({ onBack }) {
    return (
        <div style={{ minHeight: '100vh', padding: '2rem', background: '#0a0a0a', color: 'white' }}>
        <button onClick={onBack} style={{ background: '#8B5CF6', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', marginBottom: '2rem', cursor: 'pointer' }}>
        ← Back to Dashboard
        </button>
        <h1>🌐 Web Parser</h1>
        <p>Import alumni data from LinkedIn, Excel, or web sources.</p>
        </div>
    );
}
