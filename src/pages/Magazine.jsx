import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../lib/supabase';
import { magazineList as mockMagazines } from '../data/mockData';
import HTMLFlipBook from 'react-pageflip';
import { Document, Page, pdfjs } from 'react-pdf';

// IMPORT THE PDF HERE
import mag1Pdf from '../assets/MAG1.pdf';

// Initialize PDFJS Worker for robust loading performance
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// Simple section data for horizontal cards
const SECTIONS_DATA = [
    {
        title: 'CAMPUS LIFE',
        description: 'Dive into the vibrant pulse of campus culture — from festivals that light up the night to quiet mornings in the library. Discover stories of friendship, resilience, and the everyday magic that makes CIT feel like home.',
    },
    {
        title: 'STUDENT HQ',
        description: 'The nerve center of student-led innovation. From hackathons and research breakthroughs to art exhibitions and debates — this is where ideas spark, grow, and transform into real-world impact.',
    },
    {
        title: 'CAREER',
        description: 'Navigate the roadmap from classroom to career. Industry insights, alumni spotlights, internship guides, and placement success stories — everything you need to chart your professional journey with confidence.',
    },
    {
        title: 'XPLORE',
        description: 'Step beyond the ordinary. Travel diaries, tech deep-dives, creative essays, and thought-provoking features that push the envelope. Xplore is where curiosity meets storytelling in its most unfiltered form.',
    },
];

// Forward-ref page component for the sections flipbook
const SectionPage = React.forwardRef(({ section, index, ...props }, ref) => (
    <div 
        ref={ref} 
        {...props} 
        className={`page-flip-page ${props.className || ''}`}
        style={{
            ...props.style,
            backgroundColor: '#0b061c',
            overflow: 'hidden'
        }}
    >
        {/* Inner wrapper container handles flexbox alignment safely without interfering with pageflip geometry */}
        <div style={{
            width: '100%',
            height: '100%',
            // FIXED: Replicated the exact high-end gradient from the Hero section
            background: 'linear-gradient(135deg, #120e36 0%, #0b061c 50%, #1a1c5e 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
            padding: '0 50px',
            position: 'relative'
        }}>
            {/* Ambient Stardust Graphic Layer matching your Hero Card */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: "url('https://www.transparenttextures.com/patterns/stardust.png')",
                opacity: 0.15,
                mixBlendMode: 'overlay',
                pointerEvents: 'none'
            }} />

            {/* Centered content block with bounded max-width to pull components closer together */}
            <div style={{ 
                display: 'flex', 
                width: '100%', 
                maxWidth: '680px',
                alignItems: 'center', 
                justifyContent: 'center',
                gap: '44px',
                position: 'relative',
                zIndex: 10
            }}>
                {/* Left side: Title Block & Underline Accent */}
                <div style={{ 
                    flex: '0 0 auto', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'flex-start',
                    minWidth: '200px'
                }}>
                    <h4 style={{
                        fontSize: '2.1rem',
                        fontWeight: 300,
                        letterSpacing: '0.2em', /* Tracked out serif styling */
                        color: '#ffffff',
                        margin: 0,
                        lineHeight: 1.2,
                        textTransform: 'uppercase',
                        // FIXED: Enforced matching premium Serif typography
                        fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif'
                    }}>
                        {section.title}
                    </h4>

                    {/* FIXED: Underlined accent line tracking matching the thin Lumos styling */}
                    <div style={{ 
                        // FIXED: Automatically scales size dependent on your title string length
                        width: section.title.length > 8 ? '72px' : '52px', 
                        height: '1px', 
                        backgroundColor: 'rgba(255,255,255,0.5)', 
                        marginTop: '14px'
                    }}></div>
                </div>

                {/* Right side: Paragraph Block */}
                <div style={{ flex: '1 1 0%', textAlign: 'left' }}>
                    <p style={{
                        fontSize: '0.95rem',
                        color: 'rgba(255,255,255,0.8)',
                        // FIXED: High font contrast separation (light weight variant layout vs bold/tracked titles)
                        fontWeight: 300, 
                        lineHeight: 1.65,
                        margin: 0,
                        fontFamily: 'system-ui, -apple-system, sans-serif',
                        WebkitFontSmoothing: 'antialiased'
                    }}>
                        {section.description}
                    </p>
                </div>
            </div>
        </div>
    </div>
));
SectionPage.displayName = 'SectionPage';

// Forward-ref page component for the PDF flipbook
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
            loading={<div style={{ width: '100%', height: '100%', background: '#111' }} />}
        />
    </div>
));
PdfPage.displayName = 'PdfPage';


const Magazine = () => {
    const [magazines, setMagazines] = useState([]);
    const [loading, setLoading] = useState(true);

    // Reader UI State
    const [selectedMagazine, setSelectedMagazine] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPageCount, setTotalPageCount] = useState(48);
    const [zoomLevel, setZoomLevel] = useState(100);
    const [viewMode, setViewMode] = useState('double');

    // Sections flipbook navigation state
    const [currentSectionPage, setCurrentSectionPage] = useState(0);

    // Component Instance Refs
    const flipBookRef = useRef(null);
    const sectionsFlipBookRef = useRef(null);

    // Dynamic page width for PDF based on screen size
    const [pdfPageWidth, setPdfPageWidth] = useState(540);

    // Calculate PDF page width on mount and resize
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

    const onDocumentLoadSuccess = ({ numPages }) => {
        setTotalPageCount(numPages);
    };

    const onPageFlip = (e) => {
        setCurrentPage(e.data + 1);
    };

    const handleNextPage = () => {
        if (flipBookRef.current) {
            flipBookRef.current.pageFlip().flipNext();
        }
    };

    const handlePrevPage = () => {
        if (flipBookRef.current) {
            flipBookRef.current.pageFlip().flipPrev();
        }
    };

    const handleSliderChange = (e) => {
        const pageNum = parseInt(e.target.value, 10);
        setCurrentPage(pageNum);
        if (flipBookRef.current) {
            flipBookRef.current.pageFlip().turnToPage(pageNum - 1);
        }
    };

    const handleCloseReader = useCallback(() => {
        setSelectedMagazine(null);
    }, []);

    // Sections flipbook navigation
    const handleSectionNext = () => {
        if (sectionsFlipBookRef.current) {
            sectionsFlipBookRef.current.pageFlip().flipNext();
        }
    };
    const handleSectionPrev = () => {
        if (sectionsFlipBookRef.current) {
            sectionsFlipBookRef.current.pageFlip().flipPrev();
        }
    };
    const onSectionFlip = (e) => {
        setCurrentSectionPage(e.data);
    };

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

    // Prevent body scroll when reader is open
    useEffect(() => {
        if (selectedMagazine) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [selectedMagazine]);

    if (loading) {
        return (
            <div className="w-full min-h-screen flex justify-center items-center bg-[#0d051e]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
        );
    }

    // --- FULL-SCREEN MAGAZINE VIEWER rendered via Portal ---
    const readerPortal = selectedMagazine ? createPortal(
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 99999,
                display: 'flex',
                flexDirection: 'column',
                background: '#05050b',
                color: 'white',
                userSelect: 'none',
                overflow: 'hidden',
                fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
        >
            {/* Upper Viewport Layout: Presentation Stage */}
            <div style={{
                width: '100%',
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                background: '#07070e',
                overflow: 'auto',
            }}>
                {/* Floating Close Button */}
                <button
                    onClick={handleCloseReader}
                    style={{
                        position: 'absolute',
                        top: '24px',
                        left: '24px',
                        background: 'rgba(255,255,255,0.05)',
                        backdropFilter: 'blur(12px)',
                        color: '#d1d5db',
                        padding: '10px 20px',
                        borderRadius: '9999px',
                        border: '1px solid rgba(255,255,255,0.1)',
                        fontSize: '11px',
                        letterSpacing: '0.2em',
                        textTransform: 'uppercase',
                        fontWeight: 500,
                        cursor: 'pointer',
                        zIndex: 50,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.3s',
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.background = 'rgba(255,255,255,0.15)';
                        e.target.style.color = '#ffffff';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.background = 'rgba(255,255,255,0.05)';
                        e.target.style.color = '#d1d5db';
                    }}
                >
                    <span style={{ fontSize: '18px', lineHeight: 1 }}>&times;</span> Close Reader
                </button>

                {/* Ambient Glow */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                }}>
                    <div style={{
                        width: '70%',
                        height: '70%',
                        background: '#9333ea',
                        opacity: 0.03,
                        filter: 'blur(150px)',
                        borderRadius: '50%',
                    }} />
                </div>

                <div
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform 0.3s ease-out',
                        zIndex: 10,
                        transform: `scale(${zoomLevel / 100})`,
                    }}
                >
                    <Document
                        file={selectedMagazine.pdfLink}
                        onLoadSuccess={onDocumentLoadSuccess}
                        loading={
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: 'rgba(255,255,255,0.6)' }}>
                                <div className="animate-spin" style={{ width: '40px', height: '40px', borderRadius: '50%', borderTop: '2px solid #a855f7', borderBottom: '2px solid #a855f7', borderLeft: '2px solid transparent', borderRight: '2px solid transparent' }} />
                                <p style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 300 }}>Loading Publication...</p>
                            </div>
                        }
                    >
                        <HTMLFlipBook
                            ref={flipBookRef}
                            width={pdfPageWidth}
                            height={Math.round(pdfPageWidth * 1.3)}
                            size="fixed"
                            minWidth={320}
                            maxWidth={900}
                            minHeight={400}
                            maxHeight={1400}
                            showCover={true}
                            usePortrait={viewMode === 'single'}
                            mobileScrollSupport={true}
                            onFlip={onPageFlip}
                            className="shadow-[0_30px_100px_rgba(0,0,0,0.9)] rounded-sm overflow-hidden"
                        >
                            {Array.from({ length: totalPageCount }, (_, index) => (
                                <PdfPage key={index} pageNumber={index + 1} width={pdfPageWidth} />
                            ))}
                        </HTMLFlipBook>
                    </Document>
                </div>
            </div>

            {/* --- BOTTOM TOOLBAR DOCK CONTROLS --- */}
            <div style={{
                width: '100%',
                height: '64px',
                background: '#0a0a0c',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                padding: '0 32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
                userSelect: 'none',
                zIndex: 20,
                flexShrink: 0,
            }}>
                {/* Left Panel Status */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    color: 'rgba(255,255,255,0.6)',
                    letterSpacing: '0.15em',
                    fontFamily: 'serif',
                    fontSize: '13px',
                    minWidth: '140px',
                    textTransform: 'uppercase',
                }}>
                    Page <span style={{ marginLeft: '8px', color: 'white', fontFamily: 'system-ui', letterSpacing: 'normal' }}>({currentPage} / {totalPageCount})</span>
                </div>

                {/* Center Timeline */}
                <div style={{ flex: 1, maxWidth: '42rem', padding: '0 32px', display: 'flex', alignItems: 'center', position: 'relative' }}>
                    <input
                        type="range"
                        min="1"
                        max={totalPageCount}
                        value={currentPage}
                        step={1}
                        onChange={handleSliderChange}
                        style={{
                            width: '100%',
                            height: '4px',
                            borderRadius: '8px',
                            appearance: 'none',
                            cursor: 'pointer',
                            outline: 'none',
                            background: `linear-gradient(to right, #ffffff 0%, #ffffff ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #222222 ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #222222 100%)`,
                        }}
                    />
                    <style>{`
                        input[type=range]::-webkit-slider-thumb {
                            -webkit-appearance: none;
                            height: 14px;
                            width: 14px;
                            border-radius: 50%;
                            background: #ffffff;
                            cursor: pointer;
                            box-shadow: 0 0 10px rgba(255,255,255,0.3);
                            transition: transform 0.2s;
                        }
                        input[type=range]:hover::-webkit-slider-thumb {
                            transform: scale(1.3);
                            box-shadow: 0 0 12px rgba(255,255,255,0.6);
                        }
                    `}</style>
                </div>

                {/* Right Panel Control Groups */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                    {/* Step Arrows */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'white' }}>
                        <button
                            onClick={handlePrevPage}
                            disabled={currentPage === 1}
                            style={{
                                background: 'none', border: 'none', color: 'inherit',
                                fontSize: '14px', padding: '4px', cursor: 'pointer',
                                opacity: currentPage === 1 ? 0.2 : 1,
                                transition: 'opacity 0.3s',
                            }}
                        >
                            &#9664;
                        </button>
                        <button
                            onClick={handleNextPage}
                            disabled={currentPage >= totalPageCount}
                            style={{
                                background: 'none', border: 'none', color: 'inherit',
                                fontSize: '14px', padding: '4px', cursor: 'pointer',
                                opacity: currentPage >= totalPageCount ? 0.2 : 1,
                                transition: 'opacity 0.3s',
                            }}
                        >
                            &#9654;
                        </button>
                    </div>

                    {/* View Mode Toggles */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '24px', height: '24px' }}>
                        <button
                            onClick={() => setViewMode('single')}
                            style={{ padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'none', border: 'none', opacity: viewMode === 'single' ? 1 : 0.3, transition: 'all 0.3s' }}
                            title="Single Page View"
                        >
                            <div style={{ width: '12px', height: '22px', border: '2px solid white', borderRadius: '2px' }} />
                        </button>
                        <button
                            onClick={() => setViewMode('double')}
                            style={{ padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'none', border: 'none', opacity: viewMode === 'double' ? 1 : 0.3, transition: 'all 0.3s' }}
                            title="Double Page Spread View"
                        >
                            <div style={{ display: 'flex', gap: '2px' }}>
                                <div style={{ width: '9px', height: '22px', border: '2px solid white', borderRadius: '2px' }} />
                                <div style={{ width: '9px', height: '22px', border: '2px solid white', borderRadius: '2px' }} />
                            </div>
                        </button>
                    </div>

                    {/* Scaling Triggers */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '24px', height: '24px' }}>
                        <button
                            onClick={() => setZoomLevel(z => Math.max(60, z - 10))}
                            style={{ position: 'relative', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.6, cursor: 'pointer', background: 'none', border: 'none', color: 'white', transition: 'all 0.3s' }}
                        >
                            <div style={{ width: '18px', height: '18px', border: '2px solid white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold', paddingBottom: '2px' }}>
                                -
                            </div>
                        </button>
                        <button
                            onClick={() => setZoomLevel(z => Math.min(140, z + 10))}
                            style={{ position: 'relative', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.6, cursor: 'pointer', background: 'none', border: 'none', color: 'white', transition: 'all 0.3s' }}
                        >
                            <div style={{ width: '18px', height: '18px', border: '2px solid white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold', paddingBottom: '1px' }}>
                                +
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    ) : null;

    // --- STANDARD ARCHIVE LANDING GALLERY VIEW ---
    return (
        <>
            {readerPortal}

            <div className="w-full min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2a1b54] via-[#110729] to-[#070314] text-white flex flex-col font-sans selection:bg-white selection:text-black">

                {/* Main Centered Stage Wrapper */}
                <div className="w-full max-w-6xl mx-auto px-6 pt-24 pb-24 flex flex-col items-stretch">

                    {/* 1. HERO GRADIENT DECK */}
                    <div className="relative w-full p-10 md:p-14 rounded-3xl mb-24 items-stretch overflow-hidden group">
                        {/* Animated Background Layers */}
                        <div className="absolute inset-0 bg-gradient-to-br from-[#120e36] via-[#0b061c] to-[#1a1c5e] z-0"></div>
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 mix-blend-overlay z-0"></div>
                        <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_50%)] z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>

                        {/* Glass Border Shell */}
                        <div className="absolute inset-0 border border-white/10 rounded-3xl z-10 pointer-events-none"></div>

                        <div className="relative z-20 grid grid-cols-1 md:grid-cols-2 gap-14">
                            {/* Left Hand: Lumos Details Block */}
                            <div className="flex flex-col justify-between items-start text-left">
                                <div>
                                    <h2 className="text-4xl font-light tracking-[0.25em] font-serif mb-2 text-white uppercase drop-shadow-lg">LUMOS</h2>
                                    <div className="h-[1px] w-16 bg-white/50 mb-5"></div>
                                    <p className="text-[10px] text-white/70 font-semibold uppercase tracking-[0.3em] mb-5">Chennai Institute of Technology</p>
                                    <p className="text-sm text-gray-300 font-light leading-relaxed max-w-md opacity-90">
                                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Nesciunt animi, quisquam rem officiis officia est odio praesentium laborum reprehenderit voluptate at. Modi maiores autem eaque possimus, quod sed reiciendis praesentium.lorem Lorem ipsum dolor sit amet consectetur, adipisicing elit. Fuga dolor distinctio quidem possimus velit doloribus ducimus accusamus pariatur molestias eos quam id asperiores placeat culpa aliquam, quaerat, deleniti nobis tempora.
                                    </p>
                                </div>
                                <button className="mt-10 text-xs text-white border border-white/20 px-8 py-3 rounded-full hover:bg-white hover:text-black transition-all duration-300 uppercase tracking-widest font-medium shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                                    Discover More
                                </button>
                            </div>

                            {/* Right Hand: Sections Logo Block */}
                            <div className="flex flex-col justify-between items-start text-left border-t md:border-t-0 md:border-l border-white/10 pt-10 md:pt-0 md:pl-14">
                                <div className="w-full">
                                    <h2 className="text-4xl font-light tracking-[0.25em] font-serif mb-2 text-white uppercase drop-shadow-lg">SECTIONS</h2>
                                    <div className="h-[1px] w-16 bg-white/50 mb-5"></div>
                                    <p className="text-[10px] text-white/70 font-semibold uppercase tracking-[0.3em] mb-5">The Creative Hub</p>
                                    <div className="w-full py-10 flex items-center justify-center bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm mt-4">
                                        <span className="text-2xl font-serif text-white/40 tracking-[0.3em] font-light uppercase">Logo Here</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. EXPLORE SECTIONS HEADLINE AREA */}
                    <div className="w-full mb-10 text-center md:text-left flex items-center gap-6">
                        <h3 className="text-3xl font-light tracking-wider font-serif text-white m-0 p-0">
                            Explore our <span className="font-medium text-white">Sections</span>
                        </h3>
                        <div className="hidden md:block flex-grow h-[1px] bg-gradient-to-r from-white/20 to-transparent"></div>
                    </div>

                    {/* 3. FLIPBOOK-ANIMATED SECTIONS CONTAINER — LARGE HORIZONTAL */}
                    <div className="w-full flex flex-col items-center mb-32">
                        {/* Flipbook wrapper */}
                        <div className="w-full flex justify-center items-center py-4 relative">
                            {/* Navigation arrows */}
                            <button
                                onClick={handleSectionPrev}
                                disabled={currentSectionPage === 0}
                                className="absolute left-0 md:left-4 z-30 w-12 h-12 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all duration-300 disabled:opacity-20 disabled:hover:bg-white/5 backdrop-blur-sm"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M15 18l-6-6 6-6" />
                                </svg>
                            </button>

                            {/* Main Card Viewport Wrapper */}
                            <div style={{
                                width: '100%',
                                maxWidth: '800px',
                                height: '300px',
                                overflow: 'hidden',
                                display: 'flex',
                                justifyContent: 'center',
                                borderRadius: '12px',
                                boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                            }}>
                                <HTMLFlipBook
                                    ref={sectionsFlipBookRef}
                                    width={800}
                                    height={300}
                                    size="fixed"
                                    showCover={false}
                                    usePortrait={true}
                                    mobileScrollSupport={true}
                                    onFlip={onSectionFlip}
                                    className="sections-flipbook"
                                >
                                    {SECTIONS_DATA.map((section, idx) => (
                                        <SectionPage key={idx} section={section} index={idx} />
                                    ))}
                                </HTMLFlipBook>
                            </div>

                            <button
                                onClick={handleSectionNext}
                                disabled={currentSectionPage >= SECTIONS_DATA.length - 1}
                                className="absolute right-0 md:right-4 z-30 w-12 h-12 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all duration-300 disabled:opacity-20 disabled:hover:bg-white/5 backdrop-blur-sm"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 18l6-6-6-6" />
                                </svg>
                            </button>
                        </div>

                        {/* Page indicators */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '24px' }}>
                            {SECTIONS_DATA.map((section, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        if (sectionsFlipBookRef.current) {
                                            sectionsFlipBookRef.current.pageFlip().turnToPage(idx);
                                        }
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: '4px',
                                    }}
                                >
                                    <div
                                        style={{
                                            borderRadius: '9999px',
                                            transition: 'all 0.3s',
                                            width: currentSectionPage === idx ? '28px' : '8px',
                                            height: '8px',
                                            backgroundColor: currentSectionPage === idx ? '#ffffff' : 'rgba(255,255,255,0.2)',
                                        }}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 4. DYNAMIC MAGAZINE GALLERY ARCHIVE */}
                    <div className="w-full text-left" id="editions-archive">
                        <div className="flex items-end justify-between mb-16">
                            <div>
                                <p className="text-white/60 text-xs font-semibold tracking-[0.3em] uppercase mb-3">The Archives</p>
                                <h3 className="text-4xl font-light tracking-wide font-serif text-white m-0">
                                    Our Editions
                                </h3>
                            </div>
                        </div>

                        {/* GRID SYSTEM */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-x-12 w-full">
                            {magazines && magazines.length > 0 ? (
                                magazines.map((item) => (
                                    <div
                                        key={item.id}
                                        onClick={() => {
                                            setSelectedMagazine({ ...item, pdfLink: mag1Pdf });
                                            setCurrentPage(1);
                                        }}
                                        className="flex flex-col items-center sm:items-start w-full mx-auto group cursor-pointer"
                                    >
                                        <div className="relative w-full max-w-[340px] aspect-[3/4] overflow-hidden bg-[#0a0a14] transition-all duration-500 group-hover:-translate-y-4 group-hover:shadow-[0_25px_50px_rgba(0,0,0,0.8)] border border-white/10 group-hover:border-white/40 z-10">
                                            <img
                                                src={item.coverImage}
                                                alt={item.issue || item.title}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                loading="lazy"
                                            />

                                            {/* Hover Interaction Overlay */}
                                            <div className="absolute inset-0 bg-[#0d051e]/70 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-[2px]">
                                                <span className="text-white bg-white/10 border border-white px-8 py-3 rounded-full text-xs uppercase tracking-[0.2em] font-medium transform translate-y-6 group-hover:translate-y-0 transition-transform duration-500 ease-out shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:bg-white hover:text-black">
                                                    Read Issue
                                                </span>
                                            </div>
                                        </div>

                                        {/* Row Metadata Block */}
                                        <div className="mt-6 flex flex-col items-center sm:items-start text-center sm:text-left w-full max-w-[340px] transition-transform duration-500 group-hover:-translate-y-1">
                                            <div className="flex items-center gap-3 mb-3">
                                                <span className="bg-white/10 px-3 py-1 rounded text-white/80 font-medium text-[10px] tracking-widest uppercase transition-colors duration-300 group-hover:bg-white/20 group-hover:text-white">
                                                    48 Pages
                                                </span>
                                                <span className="text-gray-400 text-[11px] font-mono tracking-wider">
                                                    {item.date || "JAN 2026"}
                                                </span>
                                            </div>

                                            <h2 className="text-2xl font-light text-white/90 tracking-wide m-0 p-0 font-serif leading-snug transition-colors duration-300 group-hover:text-white">
                                                {item.title || "Untitled Issue"}
                                            </h2>
                                            <p className="text-gray-400 text-sm tracking-wide mt-2 font-light">
                                                Ft. Team Impact
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white/5 rounded-2xl border border-white/5">
                                    <span className="text-4xl mb-4 opacity-50">📭</span>
                                    <p className="text-gray-400 font-light tracking-wider">No compiled publications discovered.</p>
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