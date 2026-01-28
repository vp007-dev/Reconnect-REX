"use client";
import { useEffect, useState } from 'react';
import BackButton from './BackButton';
import { Upload, FileText, Check, AlertCircle, Loader2 } from 'lucide-react';

export default function AlumniRegistrationPage({ onBack, onRegistered }) {
  const [mode, setMode] = useState('ocr'); // ocr | review
  const [img, setImg] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [norm, setNorm] = useState(null);
  const [message, setMessage] = useState('');

  const heuristicClient = (raw) => {
    try {
      const text = (raw || '').replace(/\r/g, '');
      const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
      const find = (re) => { const m = text.match(re); return m ? (m[1] || m[0]) : null; };
      const university = lines.find(l => /UNIVERSITY/i.test(l)) || null;
      let name = null;
      const idxCert = lines.findIndex(l => /certify that/i.test(l));
      if (idxCert >= 0 && lines[idxCert + 1]) name = lines[idxCert + 1].replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.)\s*/i, '').trim();
      if (!name) {
        const mr = lines.find(l => /^(Mr\.|Ms\.|Mrs\.|Dr\.)/i.test(l));
        if (mr) name = mr.replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.)\s*/i, '').trim();
      }
      let degree = null;
      const degLine = lines.find(l => /(Bachelor|Master|B\.Tech|M\.Tech|BTech|MTech|BSc|MSc)/i.test(l));
      if (degLine) {
        const m = degLine.match(/(B\.\s?Tech|M\.\s?Tech|BTech|MTech|Bachelor of [A-Za-z ]+|Master of [A-Za-z ]+)/i);
        if (m) degree = m[0].replace(/\s+/g, ' ').trim();
      }
      let department = null;
      const deptLine = lines.find(l => /(Computer Science|Electronics|Mechanical|CSE|ECE)/i.test(l));
      if (deptLine) {
        const m = deptLine.match(/(Computer Science|Electronics|Mechanical|CSE|ECE)/i);
        department = (m && m[0]) || null;
        if (department === 'CSE') department = 'Computer Science';
      }
      let graduation_year = null;
      const range = find(/(20\d{2})\s*[-–]\s*(20\d{2})/);
      if (range) {
        const m = range.match(/(20\d{2})\s*[-–]\s*(20\d{2})/);
        if (m) graduation_year = Number(m[2]);
      } else {
        const years = Array.from(text.matchAll(/(19|20)\d{2}/g)).map(m => Number(m[0]));
        if (years.length) graduation_year = Math.max(...years);
      }
      return { full_name: name, email: null, university, graduation_year, degree, department };
    } catch {
      return {};
    }
  };

  const parseImage = async (file) => {
    setLoading(true);
    setMessage('');
    try {
      const Tesseract = (await import('tesseract.js')).default;
      const res = await Tesseract.recognize(file, 'eng', { logger: () => { } });
      const rawText = res?.data?.text || '';
      setText(rawText);
      let normalized = null;
      try {
        const nresp = await fetch('/api/ai/normalize', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: 'ocr', raw: rawText })
        });
        if (nresp.ok) {
          const n = await nresp.json();
          normalized = n.normalized || null;
        }
      } catch { }
      if (!normalized) normalized = heuristicClient(rawText);
      setNorm(normalized || {});
      setMode('review');
    } catch (e) {
      setMessage('Failed to parse image');
    } finally { setLoading(false); }
  };

  const createProfile = async () => {
    if (!norm) return;

    // Validate required fields
    if (!norm.full_name?.trim() || !norm.email?.trim() || !norm.university?.trim() ||
      !norm.graduation_year || !norm.degree?.trim() || !norm.department?.trim()) {
      setMessage('❌ Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const alumni = [{
        name: norm.full_name || 'Unknown',
        email: norm.email || '',
        university: norm.university || 'Unknown University',
        batch: String(norm.graduation_year || ''),
        degree: norm.degree || '',
        department: norm.department || '',
        linkedin_url: norm.linkedin_url || '',
        source: 'OCR Upload'
      }];
      const resp = await fetch('/api/web-parser/add', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alumni })
      });
      const data = await resp.json();
      setMessage('✅ Profile created via OCR');
      onRegistered && onRegistered({
        id: data?.alumni_ids?.[0],
        name: alumni[0].name,
        email: alumni[0].email,
        university: alumni[0].university,
        batch: alumni[0].batch,
        degree: alumni[0].degree,
        department: alumni[0].department,
        linkedin_url: alumni[0].linkedin_url
      });
    } catch (e) {
      setMessage('❌ Failed to create profile');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      <BackButton onBack={onBack} />

      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-slate-900 mb-4">
            AI-Assisted Registration
          </h1>
          <p className="text-slate-500 text-lg">
            Upload your degree or ID card. We'll extract the details for you.
          </p>
        </div>

        {mode === 'ocr' && (
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center hover:border-slate-900 hover:bg-slate-50 transition-all cursor-pointer relative">
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => e.target.files?.[0] && parseImage(e.target.files[0])}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-900">
              <Upload size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Click to Upload Document</h3>
            <p className="text-slate-500">Supported formats: JPG, PNG, PDF</p>
            {loading && (
              <div className="mt-8 flex items-center justify-center gap-2 text-slate-900 font-medium">
                <Loader2 className="animate-spin" size={20} /> Processing...
              </div>
            )}
          </div>
        )}

        {mode === 'review' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 h-fit">
              <h3 className="font-serif font-bold text-xl mb-4 flex items-center gap-2">
                <FileText size={20} /> Extracted Text
              </h3>
              <pre className="whitespace-pre-wrap text-xs text-slate-600 font-mono bg-white p-4 rounded-lg border border-slate-200 max-h-[400px] overflow-auto">
                {text.slice(0, 1200)}
              </pre>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-200/50">
              <h3 className="font-serif font-bold text-2xl mb-6">Review Details</h3>

              <div className="space-y-4">
                {[
                  { label: 'Full Name', key: 'full_name' },
                  { label: 'Email', key: 'email', type: 'email' },
                  { label: 'University', key: 'university' },
                  { label: 'Graduation Year', key: 'graduation_year', type: 'number' },
                  { label: 'Degree', key: 'degree' },
                  { label: 'Department', key: 'department' },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      {field.label} {(!norm?.[field.key] || String(norm[field.key]).trim() === '') && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type={field.type || 'text'}
                      required
                      value={norm?.[field.key] || ''}
                      onChange={(e) => setNorm({ ...norm, [field.key]: e.target.value })}
                      className={`w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all ${(!norm?.[field.key] || String(norm[field.key]).trim() === '')
                          ? 'border-red-300 focus:border-red-500'
                          : 'border-slate-200 focus:border-slate-900'
                        }`}
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">LinkedIn URL (Optional)</label>
                  <input
                    type="url"
                    value={norm?.linkedin_url || ''}
                    onChange={(e) => setNorm({ ...norm, linkedin_url: e.target.value })}
                    placeholder="https://linkedin.com/in/yourprofile"
                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => setMode('ocr')}
                  className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
                >
                  Back
                </button>
                <button
                  onClick={createProfile}
                  disabled={loading}
                  className="flex-[2] px-4 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
                  Create Profile
                </button>
              </div>
            </div>
          </div>
        )}

        {message && (
          <div className={`mt-6 p-4 rounded-xl flex items-center gap-3 ${message.startsWith('✅') ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
            }`}>
            {message.startsWith('✅') ? <Check size={20} /> : <AlertCircle size={20} />}
            <span className="font-medium">{message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
