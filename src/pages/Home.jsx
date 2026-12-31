import React, { useState, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { magazineList, podcastList, prefetchMagazineFirstPage } from '../data/mockData';
import { scheduleIdleFirstPageWarmup } from '../lib/magazineCache';
import MagazineReader from '../components/MagazineReader';

const isMagazineReleased = (mag) => Boolean(mag && (mag.pdfLink || (mag.pageImages && mag.pageImages.length > 0)) && mag.status !== 'upcoming');

// ─── Font & Style Loader ───────────────────────────────────────────────────
const FontLoader = () => (
    <>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@300;400;500;600&display=swap"
        />
        <style>{`
            .font-display { font-family: 'Cormorant Garamond', serif; }
            .font-body    { font-family: 'Inter', sans-serif; }
            body { font-family: 'Inter', sans-serif; }

            @keyframes fadeUp {
                from { opacity: 0; transform: translateY(32px); }
                to   { opacity: 1; transform: translateY(0); }
            }
            .reveal { opacity: 0; }
            .reveal.in-view { animation: fadeUp 1s cubic-bezier(0.16,1,0.3,1) forwards; }

            @keyframes pulseGlow {
                0%, 100% { opacity: 0.5; box-shadow: 0 0 0 0 rgba(35,44,151,0); }
                50%      { opacity: 1; box-shadow: 0 0 12px 2px rgba(35,44,151,0.4); }
            }
            .pulse-dot { animation: pulseGlow 2.2s ease-in-out infinite; }

            @keyframes coverFloat {
                0%, 100% { transform: translateY(0); }
                50%      { transform: translateY(-10px); }
            }
            .cover-float { animation: coverFloat 5s ease-in-out infinite; }

            @keyframes tagSlideIn {
                from { opacity: 0; transform: translateY(12px); }
                to   { opacity: 1; transform: translateY(0); }
            }
            .tag-slide-in { animation: tagSlideIn 0.5s cubic-bezier(0.16,1,0.3,1) forwards; opacity: 0; }

            @keyframes thumbSlideIn {
                from { opacity: 0; transform: translateY(10px) scale(0.95); }
                to   { opacity: 1; transform: translateY(0) scale(1); }
            }
            .thumb-slide-in { animation: thumbSlideIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards; }

            @keyframes modalBackdropIn { from { opacity: 0; } to { opacity: 1; } }
            .modal-backdrop-in { animation: modalBackdropIn 0.35s ease forwards; }

            @keyframes modalCardIn {
                from { opacity: 0; transform: scale(0.94) translateY(18px); }
                to   { opacity: 1; transform: scale(1) translateY(0); }
            }
            .modal-card-in { animation: modalCardIn 0.55s cubic-bezier(0.16,1,0.3,1) forwards; }

            @keyframes gridPan {
                0% { background-position: 0 0; }
                100% { background-position: 50px 50px; }
            }
            .bg-grid {
                background-image: linear-gradient(rgba(35,44,151,0.02) 1px, transparent 1px),
                                  linear-gradient(90deg, rgba(35,44,151,0.02) 1px, transparent 1px);
                background-size: 50px 50px;
                animation: gridPan 18s linear infinite;
            }

            .shine { position: relative; overflow: hidden; }
            .shine::after {
                content: '';
                position: absolute;
                top: 0; left: -75%;
                width: 45%; height: 100%;
                background: linear-gradient(115deg, transparent, rgba(255,255,255,0.35), transparent);
                transform: skewX(-20deg);
                transition: left 0.75s cubic-bezier(0.16,1,0.3,1);
            }
            .shine:hover::after { left: 130%; }

            .spotlight { position: relative; }
            .spotlight::after {
                content: '';
                position: absolute;
                inset: 0;
                background: radial-gradient(480px circle at var(--mx, 50%) var(--my, 50%), rgba(35,44,151,0.06), transparent 65%);
                opacity: 0;
                transition: opacity 0.5s ease;
                pointer-events: none;
            }
            .spotlight:hover::after,
            .spotlight:focus-within::after { opacity: 1; }

            .preview-scroll::-webkit-scrollbar { height: 4px; width: 4px; }
            .preview-scroll::-webkit-scrollbar-track { background: rgba(35,44,151,0.04); border-radius: 2px; }
            .preview-scroll::-webkit-scrollbar-thumb { background: rgba(35,44,151,0.18); border-radius: 2px; }
            .preview-scroll::-webkit-scrollbar-thumb:hover { background: rgba(35,44,151,0.35); }
            .preview-scroll { scrollbar-width: thin; scrollbar-color: rgba(35,44,151,0.18) transparent; }

            .focus-ring:focus-visible {
                outline: 2px solid rgba(35,44,151,0.65);
                outline-offset: 4px;
            }

            @keyframes auroraMove {
                0% { transform: translate(-10%, -10%) rotate(0deg); }
                50% { transform: translate(10%, 10%) rotate(180deg); }
                100% { transform: translate(-10%, -10%) rotate(360deg); }
            }
            .aurora-bg {
                background: conic-gradient(from 0deg, rgba(35,44,151,0.04), rgba(35,44,151,0.07), rgba(45,56,181,0.04), rgba(35,44,151,0.04));
                filter: blur(60px);
                animation: auroraMove 25s linear infinite;
            }

            @keyframes cloudDrift1 {
                0% { transform: translate(0%, 0%) scale(1); }
                50% { transform: translate(80%, 20%) scale(1.2); }
                100% { transform: translate(0%, 0%) scale(1); }
            }
            .hero-cloud-1 { animation: cloudDrift1 18s ease-in-out infinite; animation-play-state: paused; opacity: 0.15; transition: opacity 0.6s ease-in-out; }

            @keyframes cloudDrift2 {
                0% { transform: translate(0%, 0%) scale(1); }
                50% { transform: translate(-60%, -20%) scale(1.15); }
                100% { transform: translate(0%, 0%) scale(1); }
            }
            .hero-cloud-2 { animation: cloudDrift2 22s ease-in-out infinite; animation-play-state: paused; opacity: 0.1; transition: opacity 0.6s ease-in-out; }

            .group:hover .hero-cloud-1 { animation-play-state: running; opacity: 0.5; }
            .group:hover .hero-cloud-2 { animation-play-state: running; opacity: 0.4; }

            @keyframes heroFloat {
                0%, 100% { transform: translateY(0); }
                50%      { transform: translateY(-8px); }
            }
            .hero-float { animation: heroFloat 7s ease-in-out infinite; }

            @keyframes coverBreathe {
                0%, 100% { transform: scale(1.0); }
                50%      { transform: scale(1.03); }
            }
            .cover-img { animation: coverBreathe 6s ease-in-out infinite; transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
            .group:hover .cover-img { animation-play-state: paused; transform: scale(1.05); }

            @media (prefers-reduced-motion: reduce) {
                .reveal, .pulse-dot, .cover-float, .hero-float,
                .modal-backdrop-in, .modal-card-in, .bg-grid,
                .tag-slide-in, .thumb-slide-in, .hero-cloud-1, .hero-cloud-2,
                .aurora-bg, .cover-img {
                    animation: none !important;
                }
                .reveal { opacity: 1 !important; }
                .tag-slide-in, .thumb-slide-in { opacity: 1 !important; }
            }
        `}</style>
    </>
);

// ─── Reveal Hook ────────────────────────────────────────────────────────────
function useReveal(threshold = 0.15) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const node = ref.current;
        if (!node) return undefined;
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setInView(true); observer.unobserve(node); } },
            { threshold }
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [threshold]);
    return [ref, inView];
}

const Reveal = ({ children, delay = 0, className = '', as: Tag = 'div', ...props }) => {
    const [ref, inView] = useReveal();
    return (
        <Tag ref={ref} className={`reveal ${inView ? 'in-view' : ''} ${className}`} style={{ animationDelay: `${delay}ms` }} {...props}>
            {children}
        </Tag>
    );
};

// ─── TiltCard ───────────────────────────────────────────────────────────────
const TiltCard = ({ children, className = '', style = {}, tiltScale = 1.05, ...props }) => {
    const ref = useRef(null);
    const handleMove = (e) => {
        const el = ref.current; if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(1200px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-6px) scale(${tiltScale})`;
    };
    const handleLeave = () => { if (ref.current) ref.current.style.transform = ''; };
    return (
        <div ref={ref} onMouseMove={handleMove} onMouseLeave={handleLeave} className={className}
            style={{ transition: 'transform 0.5s cubic-bezier(0.16,1,0.3,1), opacity 0.5s ease, filter 0.5s ease, box-shadow 0.5s ease', transformStyle: 'preserve-3d', ...style }} {...props}>
            {children}
        </div>
    );
};

// ─── Magnetic ───────────────────────────────────────────────────────────────
const Magnetic = ({ children, strength = 16, className = '', ...props }) => {
    const ref = useRef(null);
    const handleMove = (e) => {
        const el = ref.current; if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    };
    const handleLeave = () => { if (ref.current) ref.current.style.transform = ''; };
    return (
        <div ref={ref} onMouseMove={handleMove} onMouseLeave={handleLeave} className={className}
            style={{ transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1)', display: 'inline-block' }} {...props}>
            {children}
        </div>
    );
};

const handleSpotlight = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

// ─── Helper Functions ───────────────────────────────────────────────────────
const getMagazineSummary = (mag) => {
    if (mag.summary) return mag.summary;
    const title = mag.title || 'this edition';
    const issue = mag.issue || 'this issue';
    return `Step inside ${title} — ${issue}'s flagship collection of student journalism, striking visual spreads, and untold campus narratives. Long-form features, design experiments, and voices you won't find anywhere else, all laid out by the student team.`;
};

const getMagazineTags = (mag) => {
    if (mag.tags) return mag.tags;
    const tags = ['#IMPACT', '#CIT'];
    if (mag.issue) {
        const issueTag = mag.issue.replace(/\s+/g, '').toUpperCase().slice(0, 12);
        tags.push(`#${issueTag}`);
    }
    if (mag.title) {
        const firstWord = mag.title.split(/\s+/)[0].toUpperCase().slice(0, 10);
        tags.push(`#${firstWord}`);
    }
    tags.push('#STUDENTMADE');
    return tags.slice(0, 4);
};

const getPreviewList = (allMags) => {
    return allMags || [];
};

// ─── Explore Cards Data ────────────────────────────────────────────────────
const EXPLORE_PAGES = [
    {
        title: 'Magazines',
        description: 'Read our flagship editorial issues featuring campus stories and industry insights.',
        link: '/magazine',
        gradientFrom: '#232C97',
        gradientTo: '#1a1f6e',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
        )
    },
    {
        title: 'Podcasts',
        description: 'Tune in to unfiltered conversations with campus changemakers.',
        link: '/podcasts',
        gradientFrom: '#1a237e',
        gradientTo: '#232C97',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" />
            </svg>
        )
    },
    {
        title: 'Events',
        description: 'Discover upcoming hackathons, summits, and workshops.',
        link: '/events',
        gradientFrom: '#2d38b5',
        gradientTo: '#1a1f6e',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" />
            </svg>
        )
    },
    {
        title: 'About Us',
        description: 'Learn about our mission, vision, and the core team behind Impact.',
        link: '/about',
        gradientFrom: '#232C97',
        gradientTo: '#2d38b5',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="16" y2="12" /><line x1="12" x2="12.01" y1="8" y2="8" />
            </svg>
        )
    }
];

// ─── Main Home Component ────────────────────────────────────────────────────
const Home = () => {
    const [magazines] = useState(magazineList);

    const [previewMagazine, setPreviewMagazine] = useState(null);
    const [selectedReaderMagazine, setSelectedReaderMagazine] = useState(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const handleOpenReader = useCallback((mag) => {
        if (isMagazineReleased(mag)) setSelectedReaderMagazine(mag);
    }, []);
    const handleCloseReader = useCallback(() => {
        setSelectedReaderMagazine(null);
    }, []);

    const handleOpenPreview = useCallback((mag) => {
        if (mag) {
            prefetchMagazineFirstPage(mag);
            setPreviewMagazine(mag);
        }
    }, []);
    const handleClosePreview = useCallback(() => setPreviewMagazine(null), []);
    const handleSelectPreviewEdition = useCallback((item) => {
        prefetchMagazineFirstPage(item);
        setPreviewMagazine(item);
    }, []);

    const featuredMagazine = magazines.find(isMagazineReleased) || magazines[0] || null;
    const previousMagazines = magazines.filter((mag) => !featuredMagazine || mag.id !== featuredMagazine.id).slice(0, 2);
    const previewList = previewMagazine ? getPreviewList(magazines) : [];

    // Warm page 1 of all released editions into persistent cache during idle time
    useEffect(() => scheduleIdleFirstPageWarmup(magazines), [magazines]);

    // Parallax mouse effect
    useEffect(() => {
        const handleGlobalMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY });
            const x = (e.clientX / window.innerWidth - 0.5) * 30;
            const y = (e.clientY / window.innerHeight - 0.5) * 30;
            const orbs = document.querySelectorAll('.parallax-orb');
            orbs.forEach((orb, i) => {
                const depth = (i + 1) * 0.4;
                orb.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
            });
        };
        window.addEventListener('mousemove', handleGlobalMouseMove);
        return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
    }, []);

    // Lock body scroll when preview or reader is open
    useEffect(() => {
        document.body.style.overflow = (previewMagazine || selectedReaderMagazine) ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [previewMagazine, selectedReaderMagazine]);

    // ESC to close preview
    useEffect(() => {
        if (!previewMagazine) return undefined;
        const handleKey = (e) => { if (e.key === 'Escape') setPreviewMagazine(null); };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [previewMagazine]);

    // ─── Preview Portal ──────────────────────────────────────────────────
    const previewPortal = previewMagazine ? createPortal(
        <div
            className="modal-backdrop-in"
            onClick={handleClosePreview}
            style={{
                position: 'fixed', inset: 0, zIndex: 99998,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(35,44,151,0.2)', backdropFilter: 'blur(20px)', padding: '16px',
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="modal-card-in relative w-full max-w-5xl bg-white border border-[#232C97]/10 rounded-[24px] overflow-hidden shadow-[0_50px_140px_-30px_rgba(35,44,151,0.4)] grid grid-cols-1 md:grid-cols-[1fr_1.05fr] max-h-[92vh]"
            >
                <button
                    onClick={handleClosePreview}
                    aria-label="Close preview"
                    className="focus-ring absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-[#232C97]/5 border border-[#232C97]/10 hover:bg-[#232C97]/10 flex items-center justify-center text-[#232C97]/70 hover:text-[#232C97] transition-all duration-300"
                >
                    <span style={{ fontSize: '18px', lineHeight: 1 }}>&times;</span>
                </button>

                {/* Left Column */}
                <div className="p-7 md:p-10 lg:p-12 flex flex-col justify-between order-2 md:order-1 overflow-y-auto preview-scroll min-h-0">
                    <div>
                        <div className="flex items-center gap-3 mb-5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#232C97] pulse-dot"></span>
                            <p className="text-[10px] text-[#666666] font-body font-medium uppercase tracking-[0.35em] m-0">
                                {isMagazineReleased(previewMagazine) ? 'Special Edition' : (previewMagazine.statusLabel || 'Yet to be Released')}
                            </p>
                        </div>

                        <h2 className="font-display text-[#232C97] text-3xl sm:text-4xl md:text-4xl lg:text-5xl leading-[0.95] mb-5 m-0 font-bold">
                            {previewMagazine.title || 'Untitled Issue'}
                        </h2>

                        <div className="flex items-center gap-3 mb-5">
                            <span className="text-[#666666] text-[11px] font-body font-medium tracking-[0.2em] uppercase">
                                {previewMagazine.issue || 'Print Edition'}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-[#232C97]/20"></span>
                            <span className={`text-[11px] tracking-wide ${isMagazineReleased(previewMagazine) ? 'text-[#666666] font-light' : 'text-[#232C97] font-medium'}`}>
                                {isMagazineReleased(previewMagazine) ? (previewMagazine.date || 'Published') : (previewMagazine.statusLabel || 'Yet to be Released')}
                            </span>
                        </div>

                        <p className="text-[#666666] font-light text-sm leading-relaxed mb-7 max-w-md font-body">
                            {getMagazineSummary(previewMagazine)}
                        </p>

                        {isMagazineReleased(previewMagazine) ? (
                            <Magnetic strength={10}>
                                <button
                                    onClick={() => {
                                        handleClosePreview();
                                        handleOpenReader(previewMagazine);
                                    }}
                                    className="focus-ring shine inline-flex items-center gap-2 text-xs text-white bg-[#232C97] px-7 py-3.5 rounded-[22px] hover:scale-105 active:scale-95 transition-all duration-300 uppercase tracking-widest font-body font-medium shadow-[0_15px_35px_-10px_rgba(35,44,151,0.4)] cursor-pointer"
                                >
                                    Read Issue
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                        <polyline points="12 5 19 12 12 19" />
                                    </svg>
                                </button>
                            </Magnetic>
                        ) : (
                            <div className="flex flex-col items-start gap-2.5">
                                <span className="inline-flex items-center gap-2 text-xs text-[#232C97] bg-[#232C97]/[0.07] border border-[#232C97]/20 px-6 py-3 rounded-[22px] uppercase tracking-widest font-body font-semibold cursor-default">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#232C97] pulse-dot"></span>
                                    {previewMagazine.statusLabel || 'Yet to be Released'}
                                </span>
                                {previewMagazine.statusNote && (
                                    <p className="text-[11px] text-[#666666] font-light font-body m-0">
                                        {previewMagazine.statusNote}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {previewList.length > 1 && (
                        <div className="mt-8 md:mt-10">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-[10px] tracking-[0.3em] uppercase text-[#666666] font-body font-medium m-0">
                                    Select Issue ({previewList.length})
                                </p>
                                <span className="text-[9px] text-[#232C97]/40 tracking-[0.2em] uppercase flex items-center gap-1">
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="15 18 9 12 15 6" />
                                    </svg>
                                    all editions
                                </span>
                            </div>
                            <div className="flex gap-3 overflow-x-auto preview-scroll pb-2 -mx-1 px-1">
                                {previewList.map((mag, i) => {
                                    const isSelected = mag.id === previewMagazine.id;
                                    const magReleased = isMagazineReleased(mag);
                                    const thumbNum = String(mag.editionNumber ?? i + 1).padStart(2, '0');
                                    return (
                                        <button
                                            key={mag.id}
                                            onClick={() => handleSelectPreviewEdition(mag)}
                                            className={`thumb-slide-in relative shrink-0 w-[72px] h-[96px] rounded-lg overflow-hidden border-2 transition-all duration-400 group/thumb ${
                                                isSelected
                                                    ? 'border-[#232C97] scale-105 shadow-[0_8px_24px_-4px_rgba(35,44,151,0.3)]'
                                                    : 'border-[#232C97]/10 opacity-60 hover:opacity-100 hover:border-[#232C97]/30'
                                            }`}
                                            style={{ animationDelay: `${i * 60}ms` }}
                                            aria-label={`Select ${mag.title}`}
                                        >
                                            {mag.coverImage ? (
                                                <img
                                                    src={mag.coverImage}
                                                    alt={mag.issue || mag.title}
                                                    className={`w-full h-full object-cover ${!magReleased ? 'saturate-[0.75]' : ''}`}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-[#EEF0F8] to-[#DCE1F4] flex flex-col items-center justify-center">
                                                    <span className="font-display text-xl font-bold text-[#232C97] leading-none">
                                                        {thumbNum}
                                                    </span>
                                                    <span className="text-[7px] uppercase tracking-[0.15em] text-[#232C97]/60 mt-1 font-body font-semibold">
                                                        Hold
                                                    </span>
                                                </div>
                                            )}
                                            {!magReleased && (
                                                <span className="absolute bottom-1 left-1 right-1 text-[7px] uppercase tracking-[0.12em] font-body font-semibold text-white bg-[#232C97]/85 rounded px-1 py-0.5 text-center leading-none">
                                                    Soon
                                                </span>
                                            )}
                                            {isSelected && (
                                                <div className="absolute inset-0 ring-2 ring-[#232C97]/50 rounded-lg pointer-events-none"></div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column */}
                <div className="relative flex flex-col items-center justify-center p-7 md:p-10 lg:p-12 order-1 md:order-2 bg-gradient-to-br from-[#232C97]/10 via-[#232C97]/5 to-transparent overflow-hidden min-h-[300px]">
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-72 h-72 rounded-full blur-[100px] opacity-20 transition-all duration-700" style={{ background: 'radial-gradient(circle, rgba(35,44,151,0.4), transparent 70%)' }}></div>
                    </div>
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 mix-blend-overlay pointer-events-none"></div>

                    <div className="relative z-10 cover-float">
                        <TiltCard
                            style={{ perspective: '1200px' }}
                            className="relative w-full max-w-[260px] sm:max-w-[280px] md:max-w-[300px] aspect-[3/4] rounded-xl overflow-hidden border border-[#232C97]/15 shadow-[0_40px_90px_-20px_rgba(35,44,151,0.35)] bg-gradient-to-br from-[#EEF0F8] via-[#F7F8FD] to-[#E1E5F5]"
                        >
                            {previewMagazine.coverImage ? (
                                <img
                                    src={previewMagazine.coverImage}
                                    alt={previewMagazine.issue || previewMagazine.title}
                                    className={`w-full h-full object-cover ${!isMagazineReleased(previewMagazine) ? 'saturate-[0.8]' : ''}`}
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center relative">
                                    <div
                                        className="absolute inset-0 opacity-[0.35] pointer-events-none"
                                        style={{
                                            backgroundImage: 'linear-gradient(rgba(35,44,151,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(35,44,151,0.06) 1px, transparent 1px)',
                                            backgroundSize: '26px 26px'
                                        }}
                                    ></div>
                                    <span className="relative z-10 w-14 h-14 rounded-2xl bg-white/80 border border-[#232C97]/15 flex items-center justify-center text-[#232C97]/70 mb-4">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="9" />
                                            <polyline points="12 7 12 12 15.5 14" />
                                        </svg>
                                    </span>
                                    <p className="relative z-10 font-display text-3xl font-bold text-[#232C97] m-0 mb-2">
                                        {previewMagazine.title}
                                    </p>
                                    <p className="relative z-10 text-[10px] uppercase tracking-[0.28em] text-[#232C97]/65 font-body font-semibold m-0">
                                        Cover On Hold
                                    </p>
                                </div>
                            )}
                            {!isMagazineReleased(previewMagazine) && (
                                <div className="absolute top-3 right-3 z-20">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] uppercase tracking-[0.2em] font-body font-semibold text-white bg-[#232C97]/90 backdrop-blur-md border border-white/25">
                                        <span className="w-1.5 h-1.5 rounded-full bg-white/90 pulse-dot"></span>
                                        {previewMagazine.statusLabel || 'Yet to be Released'}
                                    </span>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-tr from-[#232C97]/15 via-transparent to-white/[0.1] pointer-events-none"></div>
                        </TiltCard>
                    </div>

                    <div className="absolute bottom-5 left-0 right-0 flex flex-wrap justify-center gap-2 px-6 z-10">
                        {getMagazineTags(previewMagazine).map((tag, i) => (
                            <span
                                key={tag}
                                className="tag-slide-in text-[9px] sm:text-[10px] tracking-[0.15em] uppercase text-[#232C97]/60 border border-[#232C97]/15 px-3 py-1.5 rounded-full backdrop-blur-sm bg-[#232C97]/[0.03] font-body font-medium whitespace-nowrap"
                                style={{ animationDelay: `${300 + i * 80}ms` }}
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    ) : null;

    return (
        <>
            <FontLoader />
            {previewPortal}
            <MagazineReader magazine={selectedReaderMagazine} onClose={handleCloseReader} />

            <div className="w-full min-h-screen bg-[#FAFAFA] text-[#1D1D1D] flex flex-col font-body selection:bg-[#232C97] selection:text-white relative overflow-hidden">

                {/* Ambient grain texture */}
                <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-[0.03] mix-blend-multiply z-0 pointer-events-none"></div>

                {/* Dynamic Moving Grid */}
                <div className="fixed inset-0 bg-grid opacity-[0.4] z-0 pointer-events-none"></div>

                {/* Parallax Background Orbs */}
                <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                    <div className="parallax-orb absolute top-[8%] left-[3%] w-[420px] h-[420px] rounded-full opacity-[0.08]" style={{ background: 'radial-gradient(circle, #232C97, transparent 70%)', filter: 'blur(80px)' }}></div>
                    <div className="parallax-orb absolute bottom-[15%] right-[5%] w-[380px] h-[380px] rounded-full opacity-[0.06]" style={{ background: 'radial-gradient(circle, #2d38b5, transparent 70%)', filter: 'blur(90px)' }}></div>
                    <div className="parallax-orb absolute top-[45%] left-[40%] w-[300px] h-[300px] rounded-full opacity-[0.05]" style={{ background: 'radial-gradient(circle, #232C97, transparent 70%)', filter: 'blur(70px)' }}></div>
                </div>

                {/* Global Mouse Spotlight */}
                <div
                    className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-300"
                    style={{
                        background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(35,44,151,0.04), transparent 80%)`
                    }}
                />

                <div className="w-full max-w-7xl mx-auto px-6 pt-24 pb-24 flex flex-col items-stretch relative z-10">

                    {/* ─── HERO HEADER ─── */}
                    <Reveal className="w-full mb-20">
                        <div className="hero-float w-full">
                            <div
                                onMouseMove={handleSpotlight}
                                className="spotlight group relative w-full rounded-[2.5rem] overflow-hidden border border-[#232C97]/10 shadow-[0_40px_120px_-30px_rgba(35,44,151,0.35)]"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-white via-[#F8F8FC] to-[#EEF0F8] z-0"></div>

                                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[120%] rounded-full blur-[80px] hero-cloud-1" style={{ background: 'radial-gradient(circle, #4A5BFF, transparent 70%)' }}></div>
                                    <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[120%] rounded-full blur-[90px] hero-cloud-2" style={{ background: 'radial-gradient(circle, #2D38B5, transparent 70%)' }}></div>
                                </div>

                                <div className="absolute top-0 left-0 w-full h-full opacity-30 z-0 overflow-hidden">
                                    <div className="aurora-bg absolute -top-1/2 -left-1/2 w-[200%] h-[200%]"></div>
                                </div>

                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 mix-blend-overlay z-0"></div>
                                <div className="absolute inset-0 border border-[#232C97]/10 rounded-[2.5rem] z-10 pointer-events-none"></div>

                                <div className="relative z-20 p-8 md:p-12 lg:p-16">
                                    <div className="flex items-center gap-3 mb-8">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#232C97] pulse-dot"></span>
                                        <p className="text-[11px] text-[#666666] font-body font-medium uppercase tracking-[0.35em] m-0">
                                            Chennai Institute of Technology
                                        </p>
                                    </div>

                                    <TiltCard className="w-full inline-block" style={{ transformStyle: 'preserve-3d' }}>
                                        <h1 className="font-display font-semibold text-[#232C97] leading-[0.92] tracking-tight text-[2.5rem] sm:text-[3.25rem] md:text-[4rem] lg:text-[4.5rem] m-0 drop-shadow-[0_0_30px_rgba(35,44,151,0.15)] cursor-pointer">
                                            Welcome to{' '}
                                            <span className="font-bold">Impact.</span>
                                        </h1>
                                    </TiltCard>

                                    <div className="mt-10 md:mt-14 flex flex-col md:flex-row md:items-end justify-between gap-8">
                                        <p className="text-[#666666] text-base md:text-lg font-light leading-relaxed max-w-xl font-body">
                                            Driving change through media, events, and community. Discover the latest stories, tune into our voices, and see what we're building next.
                                        </p>

                                        <div className="flex items-center gap-6">
                                            <Magnetic strength={14}>
                                                <button
                                                    onClick={() => featuredMagazine && handleOpenPreview(featuredMagazine)}
                                                    className="focus-ring shine inline-flex items-center justify-center text-xs text-white bg-[#232C97] px-8 py-4 rounded-[22px] hover:scale-105 active:scale-95 transition-all duration-300 uppercase tracking-widest font-body font-medium shadow-[0_15px_35px_-10px_rgba(35,44,151,0.4)] whitespace-nowrap cursor-pointer"
                                                >
                                                    Read Latest Issue
                                                </button>
                                            </Magnetic>
                                            <Magnetic strength={14}>
                                                <a
                                                    href="/about"
                                                    className="focus-ring inline-flex items-center justify-center text-xs text-[#232C97] bg-transparent px-8 py-4 rounded-[22px] border border-[#232C97]/20 hover:bg-[#232C97]/5 hover:border-[#232C97]/40 transition-all duration-300 uppercase tracking-widest font-body font-medium whitespace-nowrap"
                                                >
                                                    About Us
                                                </a>
                                            </Magnetic>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Reveal>

                    {/* ─── SECTION 1: LATEST PUBLICATIONS ─── */}
                    <Reveal className="w-full" id="latest-publications">
                        <div className="w-full mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div className="flex items-center gap-6 w-full md:w-auto flex-grow">
                                <h3 className="font-display text-2xl md:text-[2.5rem] font-semibold text-[#232C97] m-0 p-0 tracking-tight whitespace-nowrap">
                                    Latest Publications
                                </h3>
                                <div className="h-[1px] bg-gradient-to-r from-[#232C97]/20 to-transparent w-full"></div>
                            </div>
                            <Link
                                to="/magazine#editions-archive"
                                className="group flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#232C97]/60 hover:text-[#232C97] transition-colors duration-300 whitespace-nowrap font-body"
                            >
                                View All {magazines.length} Editions
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:translate-x-1 transition-transform">
                                    <line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-28">
                            {featuredMagazine ? (
                                <>
                                    {/* Featured Issue - Primary Blue Card */}
                                    <div
                                        className="lg:col-span-8 relative rounded-[32px] overflow-hidden flex flex-col md:flex-row items-center group cursor-pointer bg-gradient-to-br from-[#232C97] to-[#1a1f6e] border border-white/10 shadow-[0_25px_60px_-15px_rgba(35,44,151,0.5)]"
                                        onMouseEnter={() => prefetchMagazineFirstPage(featuredMagazine)}
                                        onClick={() => handleOpenPreview(featuredMagazine)}
                                    >
                                        {/* Soft White Ambient Glow */}
                                        <div className="absolute top-0 right-0 w-[60%] h-[100%] bg-white/5 blur-[100px] rounded-full pointer-events-none"></div>
                                        <div className="absolute bottom-0 left-0 w-[40%] h-[60%] bg-[#4A5BFF]/5 blur-[80px] rounded-full pointer-events-none"></div>

                                        <div className="relative z-10 w-full md:w-5/12 p-8 md:p-10 flex items-center justify-center">
                                            <div className="w-full max-w-[260px] aspect-[3/4] rounded-xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.5)] overflow-hidden border border-white/20 transform transition-transform duration-700 group-hover:scale-[1.02]">
                                                <img src={featuredMagazine.coverImage} alt={featuredMagazine.title} className="w-full h-full object-cover cover-img" />
                                            </div>
                                        </div>

                                        <div className="relative z-10 w-full md:w-7/12 flex flex-col items-start p-8 md:p-10 md:pl-4">
                                            <span className="bg-white/10 text-white backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] tracking-[0.2em] font-semibold uppercase border border-white/20 mb-6 font-body">
                                                NEW RELEASE &bull; {featuredMagazine.issue || "Vol. 1"}
                                            </span>
                                            <h2 className="font-display text-3xl md:text-[2.5rem] font-semibold text-white leading-tight mb-4 tracking-tight">
                                                {featuredMagazine.title}
                                            </h2>
                                            <p className="text-white/70 text-sm md:text-base font-light leading-relaxed mb-8 font-body max-w-md line-clamp-3">
                                                {getMagazineSummary(featuredMagazine)}
                                            </p>
                                            <span
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleOpenPreview(featuredMagazine);
                                                }}
                                                className="inline-flex items-center gap-3 text-xs text-[#232C97] bg-white px-6 py-3 rounded-[22px] hover:bg-gray-100 hover:scale-105 transition-all duration-300 uppercase tracking-widest font-bold font-body shadow-lg cursor-pointer"
                                            >
                                                Read Issue
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>
                                                </svg>
                                            </span>
                                        </div>
                                    </div>

                                    {/* Previous Issues Column - Deep Blue Cards */}
                                    <div className="lg:col-span-4 flex flex-col gap-6">
                                        {previousMagazines.length > 0 ? (
                                            previousMagazines.map((mag) => {
                                                const released = isMagazineReleased(mag);
                                                return (
                                                    <div
                                                        key={mag.id}
                                                        onMouseEnter={() => prefetchMagazineFirstPage(mag)}
                                                        onClick={() => handleOpenPreview(mag)}
                                                        className="flex-1 rounded-[24px] bg-gradient-to-br from-[#2d38b5] to-[#1a1f6e] border border-white/10 p-6 flex items-center gap-6 shadow-[0_8px_24px_-8px_rgba(35,44,151,0.4)] hover:shadow-[0_16px_40px_-12px_rgba(35,44,151,0.6)] hover:border-white/20 transition-all duration-500 group cursor-pointer min-h-[220px]"
                                                    >
                                                        <div className="w-24 aspect-[3/4] rounded-lg overflow-hidden shadow-lg border border-white/10 flex-shrink-0 transform transition-transform duration-500 group-hover:scale-105 group-hover:rotate-1 bg-white/10 flex items-center justify-center">
                                                            {mag.coverImage ? (
                                                                <img src={mag.coverImage} alt={mag.title} className={`w-full h-full object-cover ${!released ? 'saturate-[0.8]' : ''}`} />
                                                            ) : (
                                                                <span className="font-display text-2xl font-bold text-white/80">
                                                                    {String(mag.editionNumber || '').padStart(2, '0')}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex flex-col justify-center">
                                                            <span className="text-white/50 text-[9px] tracking-widest uppercase font-semibold mb-2 block font-body">
                                                                {released ? `Archive • ${mag.issue || 'Previous'}` : `Upcoming • ${mag.issue || 'Edition'}`}
                                                            </span>
                                                            <h4 className="font-display text-xl font-semibold text-white group-hover:text-blue-200 transition-colors leading-snug mb-2">
                                                                {mag.title}
                                                            </h4>
                                                            {released ? (
                                                                <span className="text-xs text-blue-300/70 font-light group-hover:text-blue-200 transition-colors font-body">
                                                                    View Edition &rarr;
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex w-fit items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] font-semibold text-white/90 bg-white/10 border border-white/20 px-2.5 py-1 rounded-full font-body">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-white/80 pulse-dot"></span>
                                                                    {mag.statusLabel || 'Yet to be Released'}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="flex-1 rounded-[24px] bg-gradient-to-br from-[#2d38b5]/40 to-[#1a1f6e]/40 border border-white/10 p-6 flex items-center justify-center text-white/50 text-sm font-body min-h-[220px]">
                                                More editions coming soon
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="col-span-full py-20 flex flex-col items-center justify-center bg-[#232C97]/5 rounded-[24px] border border-[#232C97]/10">
                                    <p className="text-[#666666] font-light tracking-wider">No publications currently available.</p>
                                </div>
                            )}
                        </div>
                    </Reveal>

                    {/* ─── SECTION 2: LATEST PODCASTS ─── */}
                    <Reveal className="w-full">
                        <div className="w-full mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div className="flex items-center gap-6 w-full md:w-auto flex-grow">
                                <h3 className="font-display text-2xl md:text-[2.5rem] font-semibold text-[#232C97] m-0 p-0 tracking-tight whitespace-nowrap">
                                    Latest Podcasts
                                </h3>
                                <div className="h-[1px] bg-gradient-to-r from-[#232C97]/20 to-transparent w-full"></div>
                            </div>
                            <a href="/podcasts" className="group flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#232C97]/60 hover:text-[#232C97] transition-colors duration-300 whitespace-nowrap font-body">
                                View All
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:translate-x-1 transition-transform">
                                    <line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            </a>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-28">
                            {podcastList.map((item) => (
                                <a
                                    key={item.id}
                                    href={item.link}
                                    className="group relative rounded-[24px] p-4 block border border-[#232C97]/10 bg-white hover:border-[#232C97]/25 transition-all duration-500 shadow-[0_8px_24px_-8px_rgba(35,44,151,0.12)] hover:shadow-[0_20px_40px_-12px_rgba(35,44,151,0.25)] hover:-translate-y-2"
                                >
                                    <div className="relative aspect-square w-full overflow-hidden rounded-[1.5rem] mb-6 border border-[#232C97]/5">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="w-full h-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-[#232C97]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                                            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-1">
                                                    <polygon points="5 3 19 12 5 21 5 3" fill="currentColor"/>
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="px-2 pb-2">
                                        <div className="flex items-center gap-2 text-[10px] font-semibold tracking-widest uppercase text-[#666666] mb-3 font-body">
                                            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" className="text-[#232C97]">
                                                <polygon points="5 3 19 12 5 21 5 3"/>
                                            </svg>
                                            <span>{item.duration || "1hr 12m"}</span>
                                            <span>&bull;</span>
                                            <span>{item.date || "Dec 12, 2025"}</span>
                                        </div>
                                        <h3 className="font-display text-2xl font-semibold text-[#1D1D1D] mb-1 leading-snug group-hover:text-[#232C97] transition-colors">
                                            {item.title}
                                        </h3>
                                        <p className="text-[#666666] text-sm font-light font-body">
                                            Hosted by {item.host}
                                        </p>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </Reveal>

                    {/* ─── SECTION 3: EXPLORE IMPACT ─── */}
                    <Reveal className="w-full">
                        <div className="w-full mb-10 flex items-center gap-6">
                            <h3 className="font-display text-2xl md:text-[2.5rem] font-semibold text-[#232C97] m-0 p-0 tracking-tight whitespace-nowrap">
                                Explore Impact
                            </h3>
                            <div className="flex-grow h-[1px] bg-gradient-to-r from-[#232C97]/20 to-transparent"></div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                            {EXPLORE_PAGES.map((page, idx) => (
                                <a
                                    key={idx}
                                    href={page.link}
                                    className="group relative rounded-[24px] overflow-hidden block border border-white/10 hover:border-white/20 transition-all duration-500 min-h-[340px] shadow-[0_15px_30px_-10px_rgba(35,44,151,0.4)] hover:shadow-[0_25px_50px_-12px_rgba(35,44,151,0.8)] hover:-translate-y-2"
                                    style={{ background: `linear-gradient(135deg, ${page.gradientFrom}, ${page.gradientTo})` }}
                                >
                                    <div className="absolute inset-0 p-8 flex flex-col justify-between z-10">
                                        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/80 group-hover:text-white group-hover:bg-white/20 transition-all duration-500 shadow-sm group-hover:-translate-y-1">
                                            {page.icon}
                                        </div>

                                        <div>
                                            <h2 className="font-display text-2xl font-semibold text-white mb-3 tracking-wide transform transition-transform duration-500 group-hover:-translate-y-1">
                                                {page.title}
                                            </h2>
                                            <p className="text-white/60 text-sm font-light leading-relaxed font-body transform transition-all duration-500 group-hover:text-white/90 group-hover:-translate-y-1">
                                                {page.description}
                                            </p>
                                        </div>

                                        <div className="absolute top-8 right-8 w-10 h-10 rounded-full border border-white/0 flex items-center justify-center opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 group-hover:border-white/30 group-hover:bg-white/10 transition-all duration-500 text-white">
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                <line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>
                                            </svg>
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </Reveal>

                </div>
            </div>
        </>
    );
};

export default Home;