import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../lib/supabase';
import { magazineList as mockMagazines } from '../data/mockData';
import HTMLFlipBook from 'react-pageflip';
import { Document, Page, pdfjs } from 'react-pdf';

// ASSET IMPORTS
import mag1Pdf from '../assets/MAG1.pdf';
import lumosLogo from '../assets/lumos_white.png';

// Initialize PDFJS Worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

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
            .font-accent  { font-family: 'Cormorant Garamond', serif; }
            .font-body    { font-family: 'Inter', sans-serif; }
            body { font-family: 'Inter', sans-serif; }

            @keyframes fadeUp {
                from { opacity: 0; transform: translateY(32px); }
                to   { opacity: 1; transform: translateY(0); }
            }
            .reveal { opacity: 0; }
            .reveal.in-view { animation: fadeUp 1s cubic-bezier(0.16,1,0.3,1) forwards; }

            @keyframes marquee {
                from { transform: translateX(0); }
                to   { transform: translateX(-50%); }
            }
            .marquee-track { animation: marquee 26s linear infinite; }
            .marquee-wrap:hover .marquee-track { animation-play-state: paused; }

            @keyframes floaty {
                0%, 100% { transform: translateY(0); }
                50%      { transform: translateY(-7px); }
            }
            .float-icon { animation: floaty 4.5s ease-in-out infinite; }

            .hero-float { animation: floaty 8s ease-in-out infinite; }

            @keyframes logoFloat {
                0%, 100% { transform: translateY(0) rotate(0deg); }
                50%      { transform: translateY(-8px) rotate(-5deg); }
            }
            .logo-float { animation: logoFloat 5s ease-in-out infinite; }

            /* Cloud Drift Animations for Hero Card */
            @keyframes cloudDrift1 {
                0% { transform: translate(0%, 0%) scale(1); }
                50% { transform: translate(80%, 20%) scale(1.2); }
                100% { transform: translate(0%, 0%) scale(1); }
            }
            .hero-cloud-1 {
                animation: cloudDrift1 18s ease-in-out infinite;
                animation-play-state: paused;
                opacity: 0.15;
                transition: opacity 0.6s ease-in-out;
            }

            @keyframes cloudDrift2 {
                0% { transform: translate(0%, 0%) scale(1); }
                50% { transform: translate(-60%, -20%) scale(1.15); }
                100% { transform: translate(0%, 0%) scale(1); }
            }
            .hero-cloud-2 {
                animation: cloudDrift2 22s ease-in-out infinite;
                animation-play-state: paused;
                opacity: 0.1;
                transition: opacity 0.6s ease-in-out;
            }

            .group:hover .hero-cloud-1 {
                animation-play-state: running;
                opacity: 0.5;
            }
            .group:hover .hero-cloud-2 {
                animation-play-state: running;
                opacity: 0.4;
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

            @keyframes pulseGlow {
                0%, 100% { opacity: 0.5; box-shadow: 0 0 0 0 rgba(35,44,151,0); }
                50%      { opacity: 1; box-shadow: 0 0 12px 2px rgba(35,44,151,0.4); }
            }
            .pulse-dot { animation: pulseGlow 2.2s ease-in-out infinite; }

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

            @keyframes modalBackdropIn { from { opacity: 0; } to { opacity: 1; } }
            .modal-backdrop-in { animation: modalBackdropIn 0.35s ease forwards; }

            @keyframes modalCardIn {
                from { opacity: 0; transform: scale(0.94) translateY(18px); }
                to   { opacity: 1; transform: scale(1) translateY(0); }
            }
            .modal-card-in { animation: modalCardIn 0.55s cubic-bezier(0.16,1,0.3,1) forwards; }

            .focus-ring:focus-visible {
                outline: 2px solid rgba(35,44,151,0.65);
                outline-offset: 4px;
            }

            @keyframes gridPan {
                0% { background-position: 0 0; }
                100% { background-position: 50px 50px; }
            }
            .bg-grid {
                background-image: linear-gradient(rgba(35,44,151,0.025) 1px, transparent 1px),
                                  linear-gradient(90deg, rgba(35,44,151,0.025) 1px, transparent 1px);
                background-size: 50px 50px;
                animation: gridPan 18s linear infinite;
            }
            .parallax-orb {
                transition: transform 1.5s cubic-bezier(0.16, 1, 0.3, 1);
                will-change: transform;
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

            @keyframes panelSweep {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
            .panel-sweep {
                position: absolute;
                top: 0; left: 0; width: 100%; height: 100%;
                background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.06) 50%, transparent 60%);
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.5s;
            }
            .is-active .panel-sweep {
                opacity: 1;
                animation: panelSweep 4s ease-in-out infinite;
            }

            @keyframes coverBreathe {
                0%, 100% { transform: scale(1.0); }
                50%      { transform: scale(1.03); }
            }
            .cover-img {
                animation: coverBreathe 6s ease-in-out infinite;
                transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), filter 0.5s ease;
            }
            .group:hover .cover-img,
            .group\/img:hover .cover-img {
                animation-play-state: paused;
                transform: scale(1.08);
            }

            .preview-scroll::-webkit-scrollbar { height: 4px; width: 4px; }
            .preview-scroll::-webkit-scrollbar-track { background: rgba(35,44,151,0.04); border-radius: 2px; }
            .preview-scroll::-webkit-scrollbar-thumb { background: rgba(35,44,151,0.18); border-radius: 2px; }
            .preview-scroll::-webkit-scrollbar-thumb:hover { background: rgba(35,44,151,0.35); }
            .preview-scroll { scrollbar-width: thin; scrollbar-color: rgba(35,44,151,0.18) transparent; }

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

            @keyframes coverFloat {
                0%, 100% { transform: translateY(0); }
                50%      { transform: translateY(-10px); }
            }
            .cover-float { animation: coverFloat 5s ease-in-out infinite; }

            @media (prefers-reduced-motion: reduce) {
                .reveal, .float-icon, .marquee-track, .pulse-dot,
                .modal-backdrop-in, .modal-card-in, .bg-grid,
                .aurora-bg, .panel-sweep, .cover-img,
                .cover-float, .tag-slide-in, .thumb-slide-in, .hero-float, .logo-float,
                .hero-cloud-1, .hero-cloud-2 {
                    animation: none !important;
                }
                .reveal { opacity: 1 !important; }
                .tag-slide-in, .thumb-slide-in { opacity: 1 !important; }
                .parallax-orb { transform: none !important; }
            }
        `}</style>
    </>
);

function useReveal(threshold = 0.15) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return undefined;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.unobserve(node);
                }
            },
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
        <Tag
            ref={ref}
            className={`reveal ${inView ? 'in-view' : ''} ${className}`}
            style={{ animationDelay: `${delay}ms` }}
            {...props}
        >
            {children}
        </Tag>
    );
};

const TiltCard = ({ children, className = '', style = {}, onMouseLeave, tiltScale = 1.05, ...props }) => {
    const ref = useRef(null);

    const handleMove = (e) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(1200px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-6px) scale(${tiltScale})`;
    };

    const handleLeave = (e) => {
        if (ref.current) ref.current.style.transform = '';
        if (onMouseLeave) onMouseLeave(e);
    };

    return (
        <div
            ref={ref}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            className={className}
            style={{
                transition: 'transform 0.5s cubic-bezier(0.16,1,0.3,1), opacity 0.5s ease, filter 0.5s ease, box-shadow 0.5s ease',
                transformStyle: 'preserve-3d',
                ...style
            }}
            {...props}
        >
            {children}
        </div>
    );
};

const Magnetic = ({ children, strength = 16, className = '', ...props }) => {
    const ref = useRef(null);

    const handleMove = (e) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    };

    const handleLeave = () => {
        if (ref.current) ref.current.style.transform = '';
    };

    return (
        <div
            ref={ref}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            className={className}
            style={{ transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1)', display: 'inline-block' }}
            {...props}
        >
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

const generateImages = (seed) => Array.from({ length: 5 }, (_, i) => `https://picsum.photos/seed/${seed}${i+1}/400/300`);

const SECTIONS_DATA = [
    {
        title: 'Media & Literacy',
        tag: 'Media',
        description: 'Everyday moments, traditions and the small stories that quietly define life on campus.',
        gradient: 'from-[#232C97] to-[#1a1f6e]',
        images: generateImages('campus'),
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 11h.01M15 11h.01M9 15h.01M15 15h.01" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        title: 'Student HQ',
        tag: 'Community',
        description: 'Clubs, councils and the people quietly driving initiatives from the ground up.',
        gradient: 'from-[#1a237e] to-[#232C97]',
        images: generateImages('student'),
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        title: 'Career',
        tag: 'Growth',
        description: 'Placement wins, internship diaries and honest advice from seniors who made it.',
        gradient: 'from-[#2d38b5] to-[#1a1f6e]',
        images: generateImages('career'),
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
        ),
    },
    {
        title: 'Xplore',
        tag: 'Discover',
        description: 'Hackathons, research and the small experiments happening across every department.',
        gradient: 'from-[#232C97] to-[#2d38b5]',
        images: generateImages('xplore'),
        icon: (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
        ),
    },
];

const PdfPage = React.forwardRef(({ pageNumber, width, ...props }, ref) => (
    <div
        ref={ref}
        {...props}
        className={`pdf-page-container ${props.className || ''}`}
        style={{
            ...props.style,
            backgroundColor: 'white',
            position: 'relative',
            overflow: 'hidden',
        }}
    >
        <Page
            pageNumber={pageNumber}
            width={width}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            loading={<div style={{ width: '100%', height: '100%', background: '#FAFAFA' }} />}
        />
    </div>
));
PdfPage.displayName = 'PdfPage';

const getMagazineSummary = (mag) => {
    if (mag.summary) return mag.summary;
    const title = mag.title || 'this edition';
    const issue = mag.issue || 'this issue';
    return `Step inside ${title} — ${issue}'s flagship collection of student journalism, striking visual spreads, and untold campus narratives. Long-form features, design experiments, and voices you won't find anywhere else, all laid out by the student team.`;
};

const getMagazineTags = (mag) => {
    if (mag.tags) return mag.tags;
    const tags = ['#LUMOS', '#CIT'];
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

const getPreviewList = (allMags, currentMag) => {
    if (!allMags || allMags.length <= 1) return allMags || [];
    const idx = allMags.findIndex(m => m.id === currentMag.id);
    if (idx === -1) return allMags;

    const start = Math.max(0, idx - 2);
    const end = Math.min(allMags.length, idx + 3);
    return allMags.slice(start, end);
};

const Magazine = () => {
    const [magazines, setMagazines] = useState([]);
    const [loading, setLoading] = useState(true);

    const [selectedMagazine, setSelectedMagazine] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPageCount, setTotalPageCount] = useState(48);
    const [zoomLevel, setZoomLevel] = useState(100);
    const [viewMode, setViewMode] = useState('double');

    const [previewMagazine, setPreviewMagazine] = useState(null);
    const [activeSection, setActiveSection] = useState(0);
    const [hoveredImg, setHoveredImg] = useState({ sec: null, img: null });
    const [activeGrid, setActiveGrid] = useState(null);

    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const flipBookRef = useRef(null);
    const [pdfPageWidth, setPdfPageWidth] = useState(540);

    useEffect(() => {
        const updateWidth = () => {
            const screenW = window.innerWidth;
            if (screenW >= 1400) setPdfPageWidth(680);
            else if (screenW >= 1200) setPdfPageWidth(600);
            else if (screenW >= 900) setPdfPageWidth(520);
            else if (screenW >= 600) setPdfPageWidth(420);
            else setPdfPageWidth(340);
        };
        updateWidth();
        window.addEventListener('resize', updateWidth);
        return () => window.removeEventListener('resize', updateWidth);
    }, []);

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

    const onDocumentLoadSuccess = ({ numPages }) => setTotalPageCount(numPages);
    const onPageFlip = (e) => setCurrentPage(e.data + 1);

    const handleNextPage = () => flipBookRef.current?.pageFlip().flipNext();
    const handlePrevPage = () => flipBookRef.current?.pageFlip().flipPrev();

    const handleSliderChange = (e) => {
        const pageNum = parseInt(e.target.value, 10);
        setCurrentPage(pageNum);
        flipBookRef.current?.pageFlip().turnToPage(pageNum - 1);
    };

    const handleCloseReader = useCallback(() => setSelectedMagazine(null), []);
    const handleOpenPreview = useCallback((item) => setPreviewMagazine({ ...item, pdfLink: mag1Pdf }), []);
    const handleClosePreview = useCallback(() => setPreviewMagazine(null), []);

    const handleSelectPreviewEdition = useCallback((item) => {
        setPreviewMagazine({ ...item, pdfLink: mag1Pdf });
    }, []);

    const handleOpenReader = useCallback(() => {
        if (!previewMagazine) return;
        setSelectedMagazine(previewMagazine);
        setCurrentPage(1);
        setPreviewMagazine(null);
    }, [previewMagazine]);

    useEffect(() => {
        const fetchMagazines = async () => {
            try {
                setLoading(true);
                const { data, error } = await supabase
                    .from('magazines')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (error) throw error;

                if (data && data.length > 0) {
                    const mappedData = data.map(item => ({
                        id: item.id,
                        title: item.title,
                        issue: item.issue_name,
                        coverImage: item.cover_image_url,
                        pdfLink: item.pdf_link,
                        date: item.publish_date || "Jan 2026"
                    }));
                    setMagazines(mappedData);
                } else {
                    setMagazines(mockMagazines);
                }
            } catch (err) {
                console.error('Error fetching magazines:', err.message);
                setMagazines(mockMagazines);
            } finally {
                setLoading(false);
            }
        };

        fetchMagazines();
    }, []);

    useEffect(() => {
        document.body.style.overflow = (selectedMagazine || previewMagazine) ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [selectedMagazine, previewMagazine]);

    useEffect(() => {
        if (!previewMagazine) return undefined;
        const handleKey = (e) => {
            if (e.key === 'Escape') setPreviewMagazine(null);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [previewMagazine]);

    if (loading) {
        return (
            <div className="w-full min-h-screen flex justify-center items-center bg-[#FAFAFA]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#232C97]"></div>
            </div>
        );
    }

    const readerPortal = selectedMagazine ? createPortal(
        <div
            style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999,
                display: 'flex', flexDirection: 'column', background: '#FAFAFA', color: '#1D1D1D',
                userSelect: 'none', overflow: 'hidden', fontFamily: 'Inter, system-ui, sans-serif',
            }}
        >
            <div style={{ width: '100%', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: '#FFFFFF', overflow: 'auto' }}>
                <button
                    onClick={handleCloseReader}
                    style={{
                        position: 'absolute', top: '24px', left: '24px',
                        background: 'rgba(35,44,151,0.05)', backdropFilter: 'blur(12px)',
                        color: '#232C97', padding: '10px 20px', borderRadius: '9999px',
                        border: '1px solid rgba(35,44,151,0.15)', fontSize: '11px',
                        letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 500,
                        cursor: 'pointer', zIndex: 50, display: 'flex', alignItems: 'center',
                        gap: '8px', transition: 'all 0.3s',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(35,44,151,0.1)'; e.currentTarget.style.color = '#1a1f6e'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(35,44,151,0.05)'; e.currentTarget.style.color = '#232C97'; }}
                >
                    <span style={{ fontSize: '18px', lineHeight: 1 }}>&times;</span> Close Reader
                </button>

                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                    <div style={{ width: '70%', height: '70%', background: '#232C97', opacity: 0.03, filter: 'blur(150px)', borderRadius: '50%' }} />
                </div>

                <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.3s ease-out', zIndex: 10, transform: `scale(${zoomLevel / 100})` }}>
                    <Document
                        file={selectedMagazine.pdfLink}
                        onLoadSuccess={onDocumentLoadSuccess}
                        loading={
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: 'rgba(35,44,151,0.6)' }}>
                                <div className="animate-spin" style={{ width: '40px', height: '40px', borderRadius: '50%', borderTop: '2px solid #232C97', borderBottom: '2px solid #232C97', borderLeft: '2px solid transparent', borderRight: '2px solid transparent' }} />
                                <p style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 300 }}>Loading Publication...</p>
                            </div>
                        }
                    >
                        <HTMLFlipBook
                            key={viewMode}
                            ref={flipBookRef}
                            width={pdfPageWidth}
                            height={Math.round(pdfPageWidth * 1.3)}
                            size="fixed"
                            minWidth={320}
                            maxWidth={900}
                            minHeight={400}
                            maxHeight={1400}
                            showCover={viewMode === 'double'}
                            usePortrait={viewMode === 'single'}
                            startPage={currentPage - 1}
                            mobileScrollSupport={true}
                            onFlip={onPageFlip}
                            className="shadow-[0_30px_100px_rgba(35,44,151,0.15)] rounded-sm overflow-hidden"
                        >
                            {Array.from({ length: totalPageCount }, (_, index) => (
                                <PdfPage key={index} pageNumber={index + 1} width={pdfPageWidth} />
                            ))}
                        </HTMLFlipBook>
                    </Document>
                </div>
            </div>

            <div style={{ width: '100%', height: '64px', background: '#FFFFFF', borderTop: '1px solid rgba(35,44,151,0.1)', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', userSelect: 'none', zIndex: 20, flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', color: '#666666', letterSpacing: '0.15em', fontFamily: 'Inter, sans-serif', fontSize: '13px', minWidth: '140px', textTransform: 'uppercase' }}>
                    Page <span style={{ marginLeft: '8px', color: '#232C97', fontFamily: 'Inter, sans-serif', letterSpacing: 'normal' }}>({currentPage} / {totalPageCount})</span>
                </div>
                <div style={{ flex: 1, maxWidth: '42rem', padding: '0 32px', display: 'flex', alignItems: 'center', position: 'relative' }}>
                    <input
                        type="range" min="1" max={totalPageCount} value={currentPage} step="1"
                        onChange={handleSliderChange}
                        style={{ width: '100%', height: '4px', borderRadius: '8px', appearance: 'none', cursor: 'pointer', outline: 'none', background: `linear-gradient(to right, #232C97 0%, #232C97 ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #E0E0E0 ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #E0E0E0 100%)` }}
                    />
                    <style>{`
                        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; height: 14px; width: 14px; border-radius: 50%; background: #232C97; cursor: pointer; box-shadow: 0 0 10px rgba(35,44,151,0.3); transition: transform 0.2s; }
                        input[type=range]:hover::-webkit-slider-thumb { transform: scale(1.3); box-shadow: 0 0 12px rgba(35,44,151,0.6); }
                    `}</style>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#232C97' }}>
                        <button onClick={handlePrevPage} disabled={currentPage === 1} style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '14px', padding: '4px', cursor: 'pointer', opacity: currentPage === 1 ? 0.2 : 1, transition: 'opacity 0.3s' }}>&#9664;</button>
                        <button onClick={handleNextPage} disabled={currentPage >= totalPageCount} style={{ background: 'none', border: 'none', color: 'inherit', fontSize: '14px', padding: '4px', cursor: 'pointer', opacity: currentPage >= totalPageCount ? 0.2 : 1, transition: 'opacity 0.3s' }}>&#9654;</button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '1px solid rgba(35,44,151,0.1)', paddingLeft: '24px', height: '24px' }}>
                        <button onClick={() => setViewMode('single')} style={{ padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'none', border: 'none', opacity: viewMode === 'single' ? 1 : 0.3, transition: 'all 0.3s' }} title="Single Page View">
                            <div style={{ width: '12px', height: '22px', border: '2px solid #232C97', borderRadius: '2px' }} />
                        </button>
                        <button onClick={() => setViewMode('double')} style={{ padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'none', border: 'none', opacity: viewMode === 'double' ? 1 : 0.3, transition: 'all 0.3s' }} title="Double Page Spread View">
                            <div style={{ display: 'flex', gap: '2px' }}>
                                <div style={{ width: '9px', height: '22px', border: '2px solid #232C97', borderRadius: '2px' }} />
                                <div style={{ width: '9px', height: '22px', border: '2px solid #232C97', borderRadius: '2px' }} />
                            </div>
                        </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '1px solid rgba(35,44,151,0.1)', paddingLeft: '24px', height: '24px' }}>
                        <button onClick={() => setZoomLevel(z => Math.max(60, z - 10))} style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.6, cursor: 'pointer', background: 'none', border: 'none', color: '#232C97', transition: 'all 0.3s' }}>
                            <div style={{ width: '18px', height: '18px', border: '2px solid #232C97', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold', paddingBottom: '2px' }}>-</div>
                        </button>
                        <button onClick={() => setZoomLevel(z => Math.min(140, z + 10))} style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.6, cursor: 'pointer', background: 'none', border: 'none', color: '#232C97', transition: 'all 0.3s' }}>
                            <div style={{ width: '18px', height: '18px', border: '2px solid #232C97', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold', paddingBottom: '1px' }}>+</div>
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    ) : null;

    const previewList = previewMagazine ? getPreviewList(magazines, previewMagazine) : [];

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
                                Special Edition
                            </p>
                        </div>

                        <h2 className="font-accent text-[#232C97] text-3xl sm:text-4xl md:text-4xl lg:text-5xl leading-[0.95] mb-5 m-0 font-bold">
                            {previewMagazine.title || 'Untitled Issue'}
                        </h2>

                        <div className="flex items-center gap-3 mb-5">
                            <span className="text-[#666666] text-[11px] font-body font-medium tracking-[0.2em] uppercase">
                                {previewMagazine.issue || 'Print Edition'}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-[#232C97]/20"></span>
                            <span className="text-[#666666] text-[11px] font-light tracking-wide">
                                {previewMagazine.date || 'Jan 2026'}
                            </span>
                        </div>

                        <p className="text-[#666666] font-light text-sm leading-relaxed mb-7 max-w-md">
                            {getMagazineSummary(previewMagazine)}
                        </p>

                        <Magnetic strength={10}>
                            <button
                                onClick={handleOpenReader}
                                className="focus-ring shine inline-flex items-center gap-2 text-xs text-white bg-[#232C97] px-7 py-3.5 rounded-[22px] hover:scale-105 active:scale-95 transition-all duration-300 uppercase tracking-widest font-body font-medium shadow-[0_15px_35px_-10px_rgba(35,44,151,0.4)]"
                            >
                                Open Digital Flipbook
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                            </button>
                        </Magnetic>
                    </div>

                    {previewList.length > 1 && (
                        <div className="mt-8 md:mt-10">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-[10px] tracking-[0.3em] uppercase text-[#666666] font-body font-medium m-0">
                                    Select Issue
                                </p>
                                <span className="text-[9px] text-[#232C97]/40 tracking-[0.2em] uppercase flex items-center gap-1">
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="15 18 9 12 15 6" />
                                    </svg>
                                    more editions
                                </span>
                            </div>
                            <div className="flex gap-3 overflow-x-auto preview-scroll pb-2 -mx-1 px-1">
                                {previewList.map((mag, i) => {
                                    const isSelected = mag.id === previewMagazine.id;
                                    return (
                                        <button
                                            key={mag.id}
                                            onClick={() => handleSelectPreviewEdition(mag)}
                                            className={`thumb-slide-in relative shrink-0 w-[72px] h-[96px] rounded-lg overflow-hidden border-2 transition-all duration-400 group/thumb ${
                                                isSelected
                                                    ? 'border-[#232C97] scale-105 shadow-[0_8px_24px_-4px_rgba(35,44,151,0.3)]'
                                                    : 'border-[#232C97]/10 opacity-50 hover:opacity-100 hover:border-[#232C97]/30 hover:scale-102'
                                            }`}
                                            style={{ animationDelay: `${i * 60}ms` }}
                                            aria-label={`Select ${mag.title}`}
                                        >
                                            <img
                                                src={mag.coverImage}
                                                alt={mag.issue || mag.title}
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                            />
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
                            className="relative w-full max-w-[260px] sm:max-w-[280px] md:max-w-[300px] aspect-[3/4] rounded-xl overflow-hidden border border-[#232C97]/15 shadow-[0_40px_90px_-20px_rgba(35,44,151,0.35)]"
                        >
                            <img
                                src={previewMagazine.coverImage}
                                alt={previewMagazine.issue || previewMagazine.title}
                                className="w-full h-full object-cover"
                            />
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

    const collageStyles = [
        { top: '0%', left: '0%', width: '45%', height: '65%', transform: 'rotate(-4deg)' },
        { top: '5%', left: '35%', width: '35%', height: '55%', transform: 'rotate(3deg)' },
        { top: '0%', left: '65%', width: '35%', height: '50%', transform: 'rotate(-2deg)' },
        { top: '45%', left: '5%', width: '30%', height: '55%', transform: 'rotate(5deg)' },
        { top: '40%', left: '35%', width: '40%', height: '60%', transform: 'rotate(-3deg)' }
    ];

    return (
        <>
            <FontLoader />
            {readerPortal}
            {previewPortal}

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

                {/* Global Mouse Spotlight Background Effect */}
                <div
                    className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-300"
                    style={{
                        background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(35,44,151,0.04), transparent 80%)`
                    }}
                />

                <div className="w-full max-w-6xl mx-auto px-6 pt-24 pb-24 flex flex-col items-stretch relative z-10">

                    {/* 1. ENHANCED HERO */}
                    <Reveal className="w-full mb-14">
                        <div className="hero-float w-full">
                            <div
                                onMouseMove={handleSpotlight}
                                className="spotlight group relative w-full rounded-[2.5rem] overflow-hidden border border-[#232C97]/10 shadow-[0_40px_120px_-30px_rgba(35,44,151,0.35)]"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-white via-[#F8F8FC] to-[#EEF0F8] z-0"></div>

                                {/* Animated Cloud Drift Overlays - Activates on Hover */}
                                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[120%] rounded-full blur-[80px] hero-cloud-1" style={{ background: 'radial-gradient(circle, #4A5BFF, transparent 70%)' }}></div>
                                    <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[120%] rounded-full blur-[90px] hero-cloud-2" style={{ background: 'radial-gradient(circle, #2D38B5, transparent 70%)' }}></div>
                                </div>

                                {/* Animated Aurora Overlay */}
                                <div className="absolute top-0 left-0 w-full h-full opacity-30 z-0 overflow-hidden">
                                    <div className="aurora-bg absolute -top-1/2 -left-1/2 w-[200%] h-[200%]"></div>
                                </div>

                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 mix-blend-overlay z-0"></div>
                                <div className="absolute inset-0 border border-[#232C97]/10 rounded-[2.5rem] z-10 pointer-events-none"></div>

                                <div className="relative z-20 p-8 md:p-12 lg:p-16">
                                    <div className="flex items-center gap-3 mb-8">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#232C97] pulse-dot"></span>
                                        <p className="text-[11px] text-[#666666] font-body font-medium uppercase tracking-[0.35em] m-0">
                                            Chennai Institute of Technology — Print &amp; Digital
                                        </p>
                                    </div>

                                    <TiltCard className="w-full inline-block" style={{ transformStyle: 'preserve-3d' }}>
                                        <h1 className="font-display font-bold text-[#232C97] leading-[0.92] tracking-tight text-[2.5rem] sm:text-[3.25rem] md:text-[4rem] lg:text-[5.5rem] m-0 drop-shadow-[0_0_30px_rgba(35,44,151,0.15)] cursor-pointer">
                                            Pages built
                                            <br />
                                            <span className="inline-flex items-center gap-4 md:gap-5 align-middle">
                                                <span className="w-4 h-4 md:w-6 md:h-6 rounded-full bg-[#232C97] inline-block shrink-0 shadow-[0_0_15px_rgba(35,44,151,0.5)]"></span>
                                                to outlast
                                            </span>
                                            <br />
                                            the scroll.
                                        </h1>
                                    </TiltCard>

                                    <div className="mt-12 md:mt-16 flex flex-col md:flex-row md:items-end justify-between gap-10">
                                        <p className="text-[#666666] text-base md:text-lg font-light leading-relaxed max-w-md">
                                            Every issue of Impact is written, shot and designed entirely by students — a slower, sharper alternative to the feed.
                                        </p>

                                        <div className="flex items-center gap-8">
                                            <Magnetic strength={14}>
                                                <a
                                                    href="#editions-archive"
                                                    className="focus-ring inline-flex items-center justify-center text-xs text-white bg-[#232C97] px-8 py-4 rounded-[22px] hover:scale-105 active:scale-95 transition-all duration-300 uppercase tracking-widest font-body font-medium shadow-[0_15px_35px_-10px_rgba(35,44,151,0.4)] whitespace-nowrap"
                                                >
                                                    Read Latest Issue
                                                </a>
                                            </Magnetic>
                                            <img
                                                src={lumosLogo}
                                                alt="Lumos Logo"
                                                className="logo-float h-9 md:h-11 w-auto object-contain opacity-70 transition-opacity duration-500 group-hover:opacity-90"
                                                style={{ filter: 'brightness(0) saturate(100%) invert(15%) sepia(86%) saturate(2448%) hue-rotate(229deg) brightness(86%) contrast(91%)' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Reveal>

                    {/* Marquee ticker strip */}
                    <div className="marquee-wrap w-full overflow-hidden border-y border-[#232C97]/10 py-4 mb-24">
                        <div className="flex whitespace-nowrap marquee-track w-max">
                            {[0, 1].map((group) => (
                                <div key={group} className="flex items-center gap-8 pr-8 font-body font-medium text-sm uppercase tracking-[0.3em] text-[#232C97]/30">
                                    <span>Impact Magazine</span><span className="text-[#232C97]/15">✦</span>
                                    <span>Student Voices</span><span className="text-[#232C97]/15">✦</span>
                                    <span>Campus Stories</span><span className="text-[#232C97]/15">✦</span>
                                    <span>Print &amp; Digital</span><span className="text-[#232C97]/15">✦</span>
                                    <span>Made By Students</span><span className="text-[#232C97]/15">✦</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 2. EXPLORE SECTIONS - Image Grid Reveal */}
                    <Reveal className="w-full mb-10 flex items-center justify-between gap-6 flex-wrap" as="div">
                        <h3 className="text-[48px] font-accent font-bold text-[#232C97] m-0 p-0 leading-tight">
                            Explore our Sections
                        </h3>
                        <span className="hidden md:inline-flex items-center gap-2 text-[#666666] text-[12px] font-body font-medium uppercase tracking-[0.25em]">
                            Hover to explore
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </span>
                    </Reveal>

                    <div className="flex flex-col lg:flex-row w-full gap-4 lg:h-[500px]">
                        {SECTIONS_DATA.map((sec, idx) => {
                            const active = activeSection === idx;
                            const gradientClass = `absolute inset-0 bg-gradient-to-br ${sec.gradient} transition-opacity duration-700 ${active ? 'opacity-100' : 'opacity-0'}`;

                            return (
                                <div
                                    key={sec.title}
                                    role="button"
                                    tabIndex={0}
                                    aria-expanded={active}
                                    onMouseEnter={() => setActiveSection(idx)}
                                    onMouseMove={handleSpotlight}
                                    onClick={() => setActiveSection(idx)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            setActiveSection(idx);
                                        }
                                    }}
                                    style={{ flexGrow: active ? 5 : 1, flexBasis: 0 }}
                                    className={`spotlight focus-ring group relative overflow-hidden rounded-[24px] border transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] min-h-[250px] lg:min-h-0 ${active ? 'is-active border-transparent bg-[#232C97] shadow-[0_30px_80px_-20px_rgba(35,44,151,0.6)]' : 'border-transparent bg-[#1a1f6e] shadow-[0_15px_45px_-15px_rgba(35,44,151,0.4)] hover:bg-[#20266c]'}`}
                                >
                                    {/* Background layer */}
                                    <div className="absolute inset-0 overflow-hidden rounded-[24px] z-0 pointer-events-none">
                                        <div className={gradientClass}></div>
                                        <div className="panel-sweep"></div>
                                        <span
                                            className="absolute -top-4 -right-2 font-accent font-bold text-white/[0.05] leading-none transition-all duration-700"
                                            style={{ fontSize: '8rem', opacity: active ? 1 : 0.5 }}
                                        >
                                            0{idx + 1}
                                        </span>
                                    </div>

                                    {/* Content layer */}
                                    <Reveal delay={idx * 100} className="relative z-10 h-full w-full">
                                        <div className="h-full w-full flex flex-row lg:flex-col justify-between gap-6 p-[45px]">
                                            {/* Top Content: Icon + Tag */}
                                            <div className="flex flex-row lg:flex-col items-center lg:items-start gap-4 lg:gap-6 shrink-0 pointer-events-none">
                                                <div className={`float-icon w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center transition-all duration-500 shrink-0 ${active ? 'text-white scale-110 -rotate-6 shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'text-white/60'}`} style={{ animationDelay: `${idx * 300}ms` }}>
                                                    {sec.icon}
                                                </div>
                                                <span className="text-[12px] tracking-[0.3em] uppercase text-white/40 font-body font-medium whitespace-nowrap">
                                                    {sec.tag}
                                                </span>
                                            </div>

                                            {/* Bottom Content: Title + Desc + Images */}
                                            <div className="flex-1 flex flex-col justify-end min-w-0 pointer-events-none">
                                                {/* Removed truncate to ensure 100% visibility. Applied safe fade colors. */}
                                                <h3 className={`font-accent leading-tight mb-3 transition-all duration-500 font-bold ${active ? 'text-[30px] lg:text-4xl text-white' : 'text-xl lg:text-2xl text-white/70'}`}>
                                                    {sec.title}
                                                </h3>
                                                <p className={`font-body text-[16px] font-normal leading-relaxed transition-all duration-500 overflow-hidden ${active ? 'max-h-24 opacity-100 translate-y-0 mb-4 text-white/80' : 'max-h-0 opacity-0 translate-y-2 text-white/80'}`}>
                                                    {sec.description}
                                                </p>

                                                {/* Image Collage Area */}
                                                <div
                                                    className={`flex-1 relative w-full min-h-[100px] transition-opacity duration-500 ${active ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                                                    onMouseEnter={() => setActiveGrid(idx)}
                                                    onMouseLeave={() => { setActiveGrid(null); setHoveredImg({ sec: null, img: null }); }}
                                                >
                                                    <div className="relative w-full h-full">
                                                        {sec.images.map((imgSrc, imgIdx) => {
                                                            const isImgHovered = hoveredImg.sec === idx && hoveredImg.img === imgIdx;
                                                            const isGridActive = activeGrid === idx;

                                                            const wrapperClass = `absolute transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${isImgHovered ? 'z-50' : 'z-10'}`;
                                                            const wrapperStyle = {
                                                                top: collageStyles[imgIdx].top,
                                                                left: collageStyles[imgIdx].left,
                                                                width: collageStyles[imgIdx].width,
                                                                height: collageStyles[imgIdx].height,
                                                                pointerEvents: 'none'
                                                            };

                                                            if (isGridActive) {
                                                                wrapperStyle.pointerEvents = 'auto';
                                                            }

                                                            const innerClass = `relative w-full h-full overflow-hidden rounded-md shadow-lg transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]`;
                                                            const innerStyle = {
                                                                transform: `${collageStyles[imgIdx].transform} scale(${isImgHovered ? 1.8 : 1})`,
                                                                opacity: isImgHovered ? 1 : 0.1,
                                                                filter: isImgHovered ? 'blur(0px)' : 'blur(6px)',
                                                                boxShadow: isImgHovered ? '0 25px 50px -12px rgba(0, 0, 0, 0.8)' : 'none',
                                                                border: isImgHovered ? '1px solid rgba(255,255,255,0.3)' : 'none'
                                                            };

                                                            return (
                                                                <TiltCard
                                                                    key={imgIdx}
                                                                    className={wrapperClass}
                                                                    style={wrapperStyle}
                                                                    tiltScale={1}
                                                                    onMouseEnter={() => setHoveredImg({ sec: idx, img: imgIdx })}
                                                                    onMouseLeave={() => setHoveredImg({ sec: null, img: null })}
                                                                >
                                                                    <div className={innerClass} style={innerStyle}>
                                                                        <img
                                                                            src={imgSrc}
                                                                            className="cover-img w-full h-full object-cover"
                                                                            loading="lazy"
                                                                            alt=""
                                                                        />
                                                                    </div>
                                                                </TiltCard>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Reveal>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-center gap-3 mt-7 mb-28">
                        {SECTIONS_DATA.map((sec, idx) => (
                            <button
                                key={sec.title}
                                onClick={() => setActiveSection(idx)}
                                aria-label={`Show ${sec.title}`}
                                className={`focus-ring h-1.5 rounded-full transition-all duration-500 ${activeSection === idx ? 'w-8 bg-[#232C97] shadow-[0_0_10px_rgba(35,44,151,0.3)]' : 'w-1.5 bg-[#232C97]/20 hover:bg-[#232C97]/40'}`}
                            />
                        ))}
                    </div>

                    {/* 3. DYNAMIC MAGAZINE GALLERY ARCHIVE */}
                    <div className="w-full text-left" id="editions-archive">
                        <Reveal className="flex items-end justify-between mb-16 flex-wrap gap-6" as="div">
                            <div>
                                <p className="text-[#666666] text-[14px] font-body font-medium tracking-[0.3em] uppercase mb-3">The Archives</p>
                                <h3 className="text-[48px] font-accent font-bold text-[#232C97] m-0">Our Editions</h3>
                            </div>
                            <p className="text-[#666666] text-[16px] font-light max-w-xs text-right hidden md:block">
                                Every issue — written, shot and laid out entirely by students.
                            </p>
                        </Reveal>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-x-10 w-full">
                            {magazines && magazines.length > 0 ? (
                                magazines.map((item, idx) => (
                                    <Reveal key={item.id} delay={(idx % 3) * 120}>
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => handleOpenPreview(item)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    handleOpenPreview(item);
                                                }
                                            }}
                                            className="focus-ring flex flex-col items-center sm:items-start w-full mx-auto group cursor-pointer"
                                        >
                                            <TiltCard
                                                style={{ perspective: '1200px' }}
                                                className="relative w-full max-w-[340px] aspect-[3/4] overflow-hidden bg-gradient-to-br from-white to-[#F0F2FA] border border-[#232C97]/10 group-hover:border-[#232C97]/30 shadow-[0_25px_70px_-20px_rgba(35,44,151,0.3)] group-hover:shadow-[0_45px_100px_-20px_rgba(35,44,151,0.5)] transition-all duration-500 group"
                                            >
                                                {/* Book Spine Effect */}
                                                <div className="absolute inset-y-0 left-0 w-[8px] bg-gradient-to-r from-black/40 via-black/10 to-transparent z-20 pointer-events-none"></div>
                                                <div className="absolute inset-y-0 left-[8px] w-[1px] bg-white/20 z-20 pointer-events-none"></div>

                                                <div className="absolute inset-0 w-full h-full overflow-hidden">
                                                    <img
                                                        src={item.coverImage}
                                                        alt={item.issue || item.title}
                                                        className="cover-img w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                        loading="lazy"
                                                    />
                                                    {/* Glossy Sweep on Hover */}
                                                    <div className="absolute top-0 left-0 w-full h-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                                        <div className="absolute top-0 left-[-150%] w-[50%] h-full bg-gradient-to-r from-transparent via-white/30 to-transparent transform skew-x-[-20deg] group-hover:left-[250%] transition-all duration-1000 ease-out"></div>
                                                    </div>
                                                </div>

                                                <div className="absolute inset-0 bg-gradient-to-tr from-[#232C97]/20 via-transparent to-white/[0.06] pointer-events-none"></div>
                                                <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#232C97]/95 via-[#232C97]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                                                    <span className="shine inline-flex items-center gap-2 text-white border border-white/70 px-8 py-3.5 rounded-full text-[13px] uppercase tracking-[0.25em] font-body font-medium backdrop-blur-md bg-white/10 translate-y-4 group-hover:translate-y-0 transition-transform duration-500 hover:bg-white hover:text-[#232C97] shadow-lg">
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                                                            <circle cx="12" cy="12" r="3" />
                                                        </svg>
                                                        Preview Issue
                                                    </span>
                                                </div>
                                            </TiltCard>

                                            <div className="mt-6 flex flex-col items-center sm:items-start text-center sm:text-left w-full max-w-[340px] transition-transform duration-500 group-hover:-translate-y-1">
                                                <div className="flex items-center gap-3 mb-3">
                                                    <span className="text-[#666666] text-[12px] font-body tracking-[0.2em] uppercase">
                                                        {item.issue || 'Print Edition'}
                                                    </span>
                                                    <span className="w-1 h-1 rounded-full bg-[#232C97]/20"></span>
                                                    <span className="text-[#666666] text-[12px] font-light tracking-wide">
                                                        {item.date || 'Jan 2026'}
                                                    </span>
                                                </div>
                                                <h2 className="text-[30px] font-accent font-bold text-[#232C97] m-0 p-0 leading-snug group-hover:text-[#1a1f6e] transition-colors duration-300">
                                                    {item.title || 'Untitled Issue'}
                                                </h2>
                                                <p className="text-[#666666] text-[16px] tracking-wide mt-2 font-light">
                                                    Ft. Team Impact
                                                </p>
                                            </div>
                                        </div>
                                    </Reveal>
                                ))
                            ) : (
                                <div className="col-span-full py-20 flex flex-col items-center justify-center bg-[#232C97]/5 rounded-[24px] border border-[#232C97]/10 shadow-[0_15px_45px_-15px_rgba(35,44,151,0.15)]">
                                    <span className="text-4xl mb-4 opacity-50">📭</span>
                                    <p className="text-[#666666] font-light tracking-wider">No compiled publications discovered.</p>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
};

export default Magazine;