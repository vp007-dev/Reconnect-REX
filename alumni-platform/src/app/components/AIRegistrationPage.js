"use client"
import { useState, useRef } from 'react';
import Particles from '../Particles';
import { BentoCard, BentoGrid } from './BentoCard';
import BackButton from './BackButton';

export default function AIRegistrationPage({ onBack }) {
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedMethod, setSelectedMethod] = useState(null);
    const [chatMessages, setChatMessages] = useState([
        { type: 'ai', message: "Hi! I'm your AI assistant. I'll help you create your alumni profile in just a few minutes. How would you like to get started?" }
    ]);
    const [userInput, setUserInput] = useState('');
    const [profileData, setProfileData] = useState({});
    const [isProcessing, setIsProcessing] = useState(false);
    const fileInputRef = useRef();

    const registrationMethods = [
        {
            id: 'chat',
            color: '#fff',
            title: '🤖 AI Chat Assistant',
            description: 'Have a conversation with our AI to build your profile',
            label: 'AI Chat',
            icon: '💬',
            type: 'method',
            action: 'start',
            content: {
                subtitle: 'Interactive AI',
                available: true,
                features: [
                    'Natural conversation',
                    'Smart follow-up questions',
                    'Instant profile generation'
                ]
            }
        },
        {
            id: 'document',
            color: '#fff',
            title: '📄 Document Upload',
            description: 'Upload your resume, certificate, or ID for instant profile creation',
            label: 'Document AI',
            icon: '📋',
            type: 'method',
            action: 'upload',
            content: {
                subtitle: 'OCR + AI Analysis',
                available: true,
                features: [
                    'Resume parsing',
                    'Certificate recognition',
                    '94.5% accuracy rate'
                ]
            }
        },
        {
            id: 'linkedin',
            color: '#fff',
            title: '💼 LinkedIn Import',
            description: 'Import your professional information from LinkedIn',
            label: 'LinkedIn',
            icon: '🔗',
            type: 'method',
            action: 'connect',
            content: {
                subtitle: 'Professional Data',
                available: true,
                features: [
                    'Work experience',
                    'Education history',
                    'Professional network'
                ]
            }
        },
        {
            id: 'photo',
            color: '#fff',
            title: '📸 Photo Recognition',
            description: 'Upload your photo for identity verification and auto-matching',
            label: 'Photo AI',
            icon: '📷',
            type: 'method',
            action: 'capture',
            content: {
                subtitle: 'Face Recognition',
                available: true,
                features: [
                    'Identity verification',
                    'Auto-matching with records',
                    'Secure processing'
                ]
            }
        }
    ];

    const aiFeatures = [
        {
            id: 'accuracy',
            color: '#fff',
            title: 'AI Accuracy',
            description: 'Our AI achieves 98.7% accuracy in profile generation',
            label: 'Accuracy',
            icon: '🎯',
            type: 'stats',
            content: {
                primary: '98.7',
                primaryLabel: 'Accuracy %',
                secondary: '3.2',
                secondaryLabel: 'Avg Minutes',
                tertiary: '4',
                tertiaryLabel: 'Methods',
                showChart: true
            }
        },
        {
            id: 'security',
            color: '#fff',
            title: 'Data Security',
            description: 'Your information is encrypted and processed securely',
            label: 'Security',
            icon: '🔒',
            type: 'action',
            content: {
                metric: 'Protected',
                metricLabel: 'Status',
                status: 'online',
                description: '🛡️ End-to-end encryption'
            }
        },
        {
            id: 'speed',
            color: '#fff',
            title: 'Quick Registration',
            description: 'Complete your profile in under 5 minutes',
            label: 'Speed',
            icon: '⚡',
            type: 'action',
            content: {
                metric: '< 5 min',
                metricLabel: 'Time',
                status: 'online',
                description: '🚀 Lightning fast processing'
            }
        },
        {
            id: 'support',
            color: '#fff',
            title: '24/7 AI Support',
            description: 'Get help anytime during registration',
            label: 'Support',
            icon: '🤖',
            type: 'action',
            content: {
                metric: 'Online',
                metricLabel: 'Support',
                status: 'online',
                description: '💬 Always available to help'
            }
        }
    ];

    const handleMethodSelection = (card) => {
        setSelectedMethod(card.id);
        setCurrentStep(2);

        switch (card.id) {
            case 'chat':
                setChatMessages([
                    ...chatMessages,
                    { type: 'user', message: `I want to register using AI Chat Assistant` },
                    { type: 'ai', message: "Great choice! Let's start with your basic information. What's your full name?" }
                ]);
                break;
            case 'document':
                alert('Document upload feature will open...');
                break;
            case 'linkedin':
                alert('LinkedIn integration will start...');
                break;
            case 'photo':
                alert('Photo recognition will activate...');
                break;
        }
    };

    const handleChatSubmit = (e) => {
        e.preventDefault();
        if (!userInput.trim()) return;

        const newMessages = [
            ...chatMessages,
            { type: 'user', message: userInput }
        ];

        setIsProcessing(true);
        setChatMessages(newMessages);
        setUserInput('');

        // Simulate AI processing
        setTimeout(() => {
            setChatMessages([
                ...newMessages,
                { type: 'ai', message: "Thank you! Now, which university did you graduate from?" }
            ]);
            setIsProcessing(false);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans">
            <BackButton onBack={onBack} />

            <div className="max-w-7xl mx-auto px-4 py-16 md:py-20 relative z-10">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                        🤖 AI Registration
                    </h1>
                    <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                        Join the Punjab Alumni Network using cutting-edge AI technology for a seamless onboarding experience.
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="flex justify-center mb-16">
                    {['Choose Method', 'Provide Information', 'Confirm Profile'].map((step, index) => (
                        <div key={index} className="flex items-center mx-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold mr-3 transition-colors ${currentStep > index
                                    ? 'bg-emerald-500 text-white'
                                    : currentStep === index + 1
                                        ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                                        : 'bg-slate-100 text-slate-400'
                                }`}>
                                {currentStep > index ? '✓' : index + 1}
                            </div>
                            <span className={`font-medium ${currentStep === index + 1 ? 'text-slate-900' : 'text-slate-400'
                                }`}>
                                {step}
                            </span>
                            {index < 2 && (
                                <div className={`hidden md:block w-16 h-0.5 ml-8 ${currentStep > index + 1 ? 'bg-emerald-500' : 'bg-slate-200'
                                    }`}></div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Step 1: Method Selection */}
                {currentStep === 1 && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-2xl font-serif font-bold text-center text-slate-800 mb-8">
                            Select Your Method
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
                            {registrationMethods.map((method) => (
                                <BentoCard
                                    key={method.id}
                                    card={method}
                                    onClick={handleMethodSelection}
                                    className="bg-white hover:border-slate-400 shadow-sm hover:shadow-md"
                                />
                            ))}
                        </div>

                        {/* AI Features Section */}
                        <div className="text-center mb-8">
                            <h3 className="text-xl font-serif font-bold text-emerald-600 mb-2">
                                Why Choose AI Registration?
                            </h3>
                            <p className="text-slate-500">Powered by advanced machine learning models</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {aiFeatures.map((feature) => (
                                <BentoCard
                                    key={feature.id}
                                    card={feature}
                                    onClick={() => { }}
                                    className="bg-slate-50 hover:bg-white"
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 2: AI Chat Interface */}
                {currentStep === 2 && selectedMethod === 'chat' && (
                    <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-slate-200/50 overflow-hidden animate-in fade-in scale-95 duration-300">
                        {/* Chat Header */}
                        <div className="bg-slate-50 border-b border-slate-100 p-6 text-center">
                            <h3 className="text-xl font-bold text-slate-900 flex items-center justify-center gap-2">
                                <span>🤖</span> AI Assistant
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Building your profile in real-time
                            </p>
                        </div>

                        {/* Chat Messages */}
                        <div className="h-[500px] overflow-y-auto p-6 space-y-4 bg-white">
                            {chatMessages.map((message, index) => (
                                <div
                                    key={index}
                                    className={`flex ${message.type === 'ai' ? 'justify-start' : 'justify-end'}`}
                                >
                                    <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${message.type === 'ai'
                                            ? 'bg-slate-100 text-slate-800 rounded-tl-none'
                                            : 'bg-slate-900 text-white rounded-tr-none shadow-md'
                                        }`}>
                                        {message.type === 'ai' && <span className="mr-2 font-bold">AI</span>}
                                        {message.message}
                                    </div>
                                </div>
                            ))}

                            {isProcessing && (
                                <div className="flex justify-start">
                                    <div className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-none text-slate-500 text-sm flex items-center gap-2">
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                        <span className="ml-2">Thinking...</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Chat Input */}
                        <form onSubmit={handleChatSubmit} className="p-4 bg-white border-t border-slate-100 flex gap-3">
                            <input
                                type="text"
                                value={userInput}
                                onChange={(e) => setUserInput(e.target.value)}
                                placeholder="Type your answer here..."
                                disabled={isProcessing}
                                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white outline-none transition-all placeholder:text-slate-400 text-slate-900"
                            />
                            <button
                                type="submit"
                                disabled={isProcessing || !userInput.trim()}
                                className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${isProcessing || !userInput.trim()
                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                        : 'bg-slate-900 text-white hover:bg-black hover:scale-105 active:scale-95 shadow-lg'
                                    }`}
                            >
                                {isProcessing ? 'Wait' : 'Send'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
