"use client"
import { useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserCircle, ScanText, Handshake, Globe,
  Linkedin, BarChart3, Users, Bot, ArrowRight,
  Sparkles, GraduationCap, ChevronRight, Menu, X, ArrowUpRight,
  ShieldCheck, Zap, Heart, CheckCircle2, MapPin
} from 'lucide-react';

// --- Lazy Load Components ---
const ProfilePage = dynamic(() => import('./components/ProfilePage'), { loading: () => <SkeletonLoader /> });
const OCRPage = dynamic(() => import('./components/OCRPage'), { loading: () => <SkeletonLoader /> });
const AIMatchPage = dynamic(() => import('./components/AIMatchPage'), { loading: () => <SkeletonLoader /> });
const WebParserPage = dynamic(() => import('./components/WebParserPage'), { loading: () => <SkeletonLoader /> });
const LinkedInImportPage = dynamic(() => import('./components/LinkedInImportPage'), { loading: () => <SkeletonLoader /> });
const StatsPage = dynamic(() => import('./components/StatsPage'), { loading: () => <SkeletonLoader /> });
const AlumniListPage = dynamic(() => import('./components/AlumniListPage'), { loading: () => <SkeletonLoader /> });
const AIRegistrationPage = dynamic(() => import('./components/AIRegistrationPage'), { loading: () => <SkeletonLoader /> });
const RoleSelectionPage = dynamic(() => import('./components/RoleSelectionPage'), { loading: () => <SkeletonLoader /> });
const StudentRegistrationPage = dynamic(() => import('./components/StudentRegistrationPage'), { loading: () => <SkeletonLoader /> });
const StudentDashboard = dynamic(() => import('./components/StudentDashboard'), { loading: () => <SkeletonLoader /> });
const AlumniRegistrationPage = dynamic(() => import('./components/AlumniRegistrationPage'), { loading: () => <SkeletonLoader /> });
const AlumniDashboard = dynamic(() => import('./components/AlumniDashboard'), { loading: () => <SkeletonLoader /> });

// --- Reusable UI Components ---
const SkeletonLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-white">
    <div className="flex flex-col items-center gap-4">
      <div className="w-8 h-8 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">Loading...</p>
    </div>
  </div>
);

const SectionHeading = ({ children, align = "center" }) => (
  <h2 className={`text-3xl md:text-5xl font-serif font-bold text-slate-900 mb-6 tracking-tight ${align === "center" ? "text-center mx-auto" : ""}`}>
    {children}
  </h2>
);

const SectionSub = ({ children, align = "center" }) => (
  <p className={`text-lg text-slate-600 font-light leading-relaxed max-w-2xl ${align === "center" ? "text-center mx-auto" : ""}`}>
    {children}
  </p>
);

const Badge = ({ children, color = "emerald" }) => (
  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-${color}-50 text-${color}-600 border border-${color}-100 mb-4`}>
    {children}
  </span>
);

export default function Home() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [routeParams, setRouteParams] = useState({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigate = (action, params = {}) => {
    window.scrollTo(0, 0);
    setRouteParams(params);
    setCurrentPage(action);
  };

  const handleBackToDashboard = () => navigate('dashboard');

  // --- Main Render Logic ---
  if (currentPage !== 'dashboard') {
    return (
      <Suspense fallback={<SkeletonLoader />}>
        {/* Pass navigate and params to all sub-components */}
        {currentPage === 'profile' && <ProfilePage onBack={handleBackToDashboard} />}
        {currentPage === 'ocr' && <OCRPage onBack={handleBackToDashboard} />}
        {currentPage === 'ai-match' && <AIMatchPage onBack={handleBackToDashboard} />}
        {currentPage === 'web-parser' && <WebParserPage onBack={handleBackToDashboard} />}
        {currentPage === 'linkedin-import' && <LinkedInImportPage onBack={handleBackToDashboard} />}
        {currentPage === 'stats' && <StatsPage onBack={handleBackToDashboard} />}
        {currentPage === 'alumni-list' && <AlumniListPage onBack={handleBackToDashboard} />}
        {currentPage === 'ai-registration' && (
          <RoleSelectionPage
            onBack={handleBackToDashboard}
            onSelect={(role) => {
              if (role === 'student') navigate('student-register');
              if (role === 'university') alert('University portal coming soon');
              if (role === 'alumni') navigate('alumni-register');
            }}
          />
        )}
        {currentPage === 'ai-registration-inner' && <AIRegistrationPage onBack={() => navigate('ai-registration')} />}
        {currentPage === 'student-register' && (
          <StudentRegistrationPage
            onBack={() => navigate('ai-registration')}
            onRegistered={(profile) => navigate('student-dashboard', { profile })}
          />
        )}
        {currentPage === 'student-dashboard' && (
          <StudentDashboard onBack={handleBackToDashboard} profile={routeParams.profile} onGoto={(dest) => navigate(dest)} />
        )}
        {currentPage === 'alumni-register' && (
          <AlumniRegistrationPage onBack={() => navigate('ai-registration')} onRegistered={(profile) => navigate('alumni-dashboard', { profile })} />
        )}
        {currentPage === 'alumni-dashboard' && (
          <AlumniDashboard onBack={handleBackToDashboard} profile={routeParams.profile} />
        )}
      </Suspense>
    );
  }

  // --- Landing Page UI ---
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">

      {/* 1. Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md border-b border-slate-100 py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => navigate('dashboard')}>
            <div className="w-10 h-10 flex items-center justify-center bg-slate-900 text-white rounded-lg shadow-lg group-hover:rotate-3 transition-all duration-300">
              <GraduationCap size={20} />
            </div>
            <span className="text-xl font-serif font-bold tracking-tight text-slate-900">
              Alumni<span className="text-emerald-600">Connect</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            {['Directory', 'Mentorship', 'Events', 'About'].map((item) => (
              <button key={item} onClick={() => navigate('alumni-list')} className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline underline-offset-4 decoration-emerald-500 transition-colors">
                {item}
              </button>
            ))}
            <div className="h-4 w-px bg-slate-200"></div>
            <button onClick={() => navigate('ai-registration')} className="text-sm font-medium text-slate-900 hover:text-emerald-600">
              Log In
            </button>
            <button
              onClick={() => navigate('ai-registration')}
              className="px-6 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-full hover:bg-emerald-600 transition-colors shadow-lg shadow-slate-900/20 hover:shadow-emerald-600/20 transform hover:-translate-y-0.5 transition-all"
            >
              Get Started
            </button>
          </div>

          <div className="md:hidden text-slate-900" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </div>
        </div>
      </nav>

      <main>
        {/* 2. Hero Section */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          {/* Background Decor */}
          <div className="absolute top-0 left-0 w-full h-[800px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100/50 via-white to-white -z-10"></div>
          <div className="absolute right-0 top-20 w-[600px] h-[600px] bg-emerald-50/50 rounded-full blur-3xl -z-10 opacity-60"></div>

          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Badge color="emerald">AI-Powered Networking</Badge>
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-serif font-bold text-slate-900 leading-[0.95] mb-8 tracking-tight">
                Forge <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600">Legacies.</span>
              </h1>
              <p className="text-xl text-slate-600 mb-8 max-w-lg leading-relaxed font-light">
                The world's first intelligent alumni platform. We use advanced OCR and graph neural networks to reconnect you with your alma mater instantly.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => navigate('ai-registration')}
                  className="px-8 py-4 bg-slate-900 text-white text-base font-bold rounded-full hover:bg-emerald-600 transition-colors shadow-xl shadow-slate-900/10 flex items-center gap-2 group"
                >
                  Join the Network <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => navigate('alumni-list')}
                  className="px-8 py-4 bg-white text-slate-900 text-base font-bold border border-slate-200 rounded-full hover:border-slate-900 transition-colors flex items-center gap-2"
                >
                  Explore Directory
                </button>
              </div>

              <div className="mt-12 flex items-center gap-4 text-sm text-slate-500 font-medium">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-400">
                      <UserCircle size={12} />
                    </div>
                  ))}
                </div>
                <p>Trusted by <span className="text-slate-900 font-bold">10,000+</span> alumni worldwide</p>
              </div>
            </motion.div>

            {/* Abstract Visual Representation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative z-10 bg-white p-2 rounded-2xl shadow-2xl shadow-slate-200 border border-slate-100 rotate-[-2deg] max-w-md mx-auto hover:rotate-0 transition-all duration-500">
                <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                        <Bot size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">AI Matchmaker</h3>
                        <p className="text-xs text-slate-500">Processing profile...</p>
                      </div>
                    </div>
                    <span className="bg-white px-2 py-1 rounded text-xs font-bold text-emerald-600 border border-emerald-100">98% Match</span>
                  </div>

                  <div className="space-y-3">
                    <div className="h-2 bg-slate-200 rounded-full w-3/4"></div>
                    <div className="h-2 bg-slate-200 rounded-full w-1/2"></div>
                    <div className="h-2 bg-slate-200 rounded-full w-full"></div>
                  </div>

                  <div className="mt-6 flex justify-between items-center">
                    <div className="text-xs text-slate-400">Recommended Mentor</div>
                    <div className="w-8 h-8 rounded-full bg-indigo-500"></div>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <div className="absolute top-1/2 -right-12 bg-white p-4 rounded-xl shadow-xl border border-slate-100 flex items-center gap-3 animate-bounce duration-[3000ms]">
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><MapPin size={20} /></div>
                <div>
                  <div className="text-xs font-bold text-slate-400">New Login</div>
                  <div className="text-sm font-bold text-slate-900">San Francisco, CA</div>
                </div>
              </div>

              <div className="absolute -bottom-8 -left-8 bg-white p-4 rounded-xl shadow-xl border border-slate-100 flex items-center gap-3 animate-pulse">
                <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><Zap size={20} /></div>
                <div>
                  <div className="text-xs font-bold text-slate-400">Status</div>
                  <div className="text-sm font-bold text-slate-900">Connected</div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. Differentiation Section */}
        <section className="py-24 bg-slate-50 border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading>Why AlumniConnect?</SectionHeading>
            <SectionSub>We've reimagined the alumni experience from the ground up, prioritizing privacy, speed, and meaningful connections.</SectionSub>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
              {[
                { icon: <ShieldCheck size={32} />, title: "Verified & Secure", desc: "Every profile is verified via university database or OCR degree scanning. No fake profiles." },
                { icon: <Zap size={32} />, title: "Zero Friction", desc: "Import your LinkedIn or upload your resume. Our AI builds your profile in seconds." },
                { icon: <Globe size={32} />, title: "Global Reach", desc: "Visualize your network on a live 3D map. Connect with alumni in 50+ countries." }
              ].map((item, i) => (
                <div key={i} className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-900 mb-6 group-hover:scale-110 transition-transform duration-300 transform group-hover:bg-emerald-50 group-hover:text-emerald-600">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-serif font-bold text-slate-900 mb-3">{item.title}</h3>
                  <p className="text-slate-500 leading-relaxed font-light">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Feature Deep Dives (Z-Pattern) */}
        <section className="py-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6">

            {/* Feature 1: AI Matchmaking */}
            <div className="flex flex-col lg:flex-row items-center gap-16 mb-32">
              <div className="lg:w-1/2">
                <Badge color="indigo">Intelligent Pairing</Badge>
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-6">Find Your Perfect Mentor</h2>
                <p className="text-lg text-slate-600 mb-8 font-light leading-relaxed">
                  Stop sending cold emails. Our vector-based matching algorithm analyzes your skills, career goals, and industry interests to pair you with alumni who can actually help.
                </p>
                <ul className="space-y-4 mb-8">
                  {['Skill-gap analysis', 'Industry trend matching', 'Time-zone aligned scheduling'].map((feat, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-800">
                      <CheckCircle2 size={20} className="text-emerald-500" /> {feat}
                    </li>
                  ))}
                </ul>
                <button onClick={() => navigate('ai-match')} className="text-indigo-600 font-bold hover:underline decoration-2 underline-offset-4 flex items-center gap-2">
                  Try AI Matchmaking <ArrowRight size={16} />
                </button>
              </div>
              <div className="lg:w-1/2 bg-slate-50 rounded-3xl p-8 border border-slate-100 relative">
                {/* Visual mockup of matching card */}
                <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-100 max-w-sm mx-auto">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-slate-200"></div>
                    <div>
                      <div className="h-4 bg-slate-800 rounded w-32 mb-2"></div>
                      <div className="h-3 bg-slate-300 rounded w-24"></div>
                    </div>
                  </div>
                  <div className="flex gap-2 mb-4">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">Tech</span>
                    <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-xs font-bold">Startup</span>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-lg text-emerald-800 text-sm font-medium border border-emerald-100">
                    ⭐ 96% Match with your profile
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2: Career Mapping */}
            <div className="flex flex-col lg:flex-row-reverse items-center gap-16 mb-32">
              <div className="lg:w-1/2">
                <Badge color="orange">Global Impact</Badge>
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-6">Visualize Your Legacy</h2>
                <p className="text-lg text-slate-600 mb-8 font-light leading-relaxed">
                  See where your classmates are today. Our interactive career map shows alumni distribution across the globe, top employers, and migration trends over the last decade.
                </p>
                <button onClick={() => navigate('stats')} className="text-orange-600 font-bold hover:underline decoration-2 underline-offset-4 flex items-center gap-2">
                  View Career Map <ArrowRight size={16} />
                </button>
              </div>
              <div className="lg:w-1/2 bg-slate-900 rounded-3xl p-8 border border-slate-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 to-slate-900"></div>
                <div className="relative z-10 grid grid-cols-2 gap-4 opacity-80">
                  {/* Abstract Map Elements */}
                  <div className="col-span-2 h-32 bg-slate-800/50 rounded-xl border border-slate-700/50"></div>
                  <div className="h-20 bg-slate-800/50 rounded-xl border border-slate-700/50"></div>
                  <div className="h-20 bg-slate-800/50 rounded-xl border border-slate-700/50"></div>
                </div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <MapPin size={48} className="text-orange-500 animate-bounce" />
                </div>
              </div>
            </div>

            {/* Feature 3: Smart OCR */}
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="lg:w-1/2">
                <Badge color="blue">Instant Verification</Badge>
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-6">Paper Credentials, Digitized</h2>
                <p className="text-lg text-slate-600 mb-8 font-light leading-relaxed">
                  Upload a photo of your degree or transcript. Our Tesseract.js powered OCR engine extracts the data, verifies your batch and major, and adds a verified badge to your profile.
                </p>
                <button onClick={() => navigate('ocr')} className="text-blue-600 font-bold hover:underline decoration-2 underline-offset-4 flex items-center gap-2">
                  Try Smart OCR <ArrowRight size={16} />
                </button>
              </div>
              <div className="lg:w-1/2 bg-blue-50 rounded-3xl p-8 border border-blue-100 relative">
                <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 max-w-sm mx-auto transform rotate-2 hover:rotate-0 transition-transform duration-500">
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-16 bg-slate-100 border border-slate-200 rounded"></div>
                    <ScanText size={24} className="text-blue-500" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-green-600 font-bold bg-green-50 p-2 rounded">
                      <CheckCircle2 size={16} /> Verified: B.Tech 2019
                    </div>
                    <div className="text-xs text-slate-400 font-mono">ID: 8829-1928-2910</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 5. Workflow/Stats Strip */}
        <section className="py-20 bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
              {[
                { num: "500+", label: "Mentorship Sessions" },
                { num: "50+", label: "Global Chapters" },
                { num: "85%", label: "Placement Rate" },
                { num: "24h", label: "Avg. Response Time" }
              ].map((stat, i) => (
                <div key={i}>
                  <div className="text-4xl md:text-5xl font-serif font-bold text-emerald-400 mb-2">{stat.num}</div>
                  <div className="text-sm font-mono text-slate-400 uppercase tracking-widest">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. CTA Section */}
        <section className="py-32 relative overflow-hidden">
          <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
            <h2 className="text-5xl md:text-7xl font-serif font-bold text-slate-900 mb-8 tracking-tight">
              Ready to <br />
              Reconnect?
            </h2>
            <p className="text-xl text-slate-600 mb-10 font-light max-w-2xl mx-auto">
              Join thousands of alumni who are already accelerating their careers and giving back to the community.
            </p>
            <button
              onClick={() => navigate('ai-registration')}
              className="px-10 py-5 bg-slate-900 text-white text-lg font-bold rounded-sm hover:bg-emerald-600 transition-colors shadow-2xl hover:shadow-emerald-600/30"
            >
              Create Your Account
            </button>
            <p className="mt-6 text-sm text-slate-500">No credit card required • Verified Community</p>
          </div>
        </section>

        {/* 7. Footer */}
        <footer className="bg-slate-50 border-t border-slate-200 pt-20 pb-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 flex items-center justify-center bg-slate-900 text-white rounded">
                  <GraduationCap size={16} />
                </div>
                <span className="text-xl font-serif font-bold text-slate-900">AlumniConnect</span>
              </div>
              <p className="text-slate-500 leading-relaxed max-w-sm">
                Building the future of professional networking for education institutions. Powered by AI, driven by community.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-6">Platform</h4>
              <ul className="space-y-4 text-slate-600 text-sm">
                <li className="hover:text-emerald-600 cursor-pointer">Directory</li>
                <li className="hover:text-emerald-600 cursor-pointer">Mentorship</li>
                <li className="hover:text-emerald-600 cursor-pointer">Jobs Board</li>
                <li className="hover:text-emerald-600 cursor-pointer">Events</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-6">Legal</h4>
              <ul className="space-y-4 text-slate-600 text-sm">
                <li className="hover:text-emerald-600 cursor-pointer">Privacy Policy</li>
                <li className="hover:text-emerald-600 cursor-pointer">Terms of Service</li>
                <li className="hover:text-emerald-600 cursor-pointer">Cookie Policy</li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-slate-200 text-center text-slate-400 text-sm font-mono">
            © 2025 PUNJAB ALUMNI PLATFORM. ALL RIGHTS RESERVED.
          </div>
        </footer>

      </main>
    </div>
  );
}