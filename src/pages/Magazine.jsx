import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { magazineList as mockMagazines } from '../data/mockData';

// IMPORT THE PDF HERE
import mag1Pdf from '../assets/MAG1.pdf';

const Magazine = () => {
    const [magazines, setMagazines] = useState([]);
    const [loading, setLoading] = useState(true);

    // Reader UI State
    const [selectedMagazine, setSelectedMagazine] = useState(null);
    const [currentPage, setCurrentPage] = useState(1); 
    const [totalPageCount] = useState(48); 
    const [zoomLevel, setZoomLevel] = useState(100);
    const [viewMode, setViewMode] = useState('double'); // single | double | grid

    // Helper to generate sanitized PDF parameters safely
    const getPdfPageUrl = (baseLink, pageNum) => {
        return `${baseLink}#page=${pageNum}&toolbar=0&navpanes=0`;
    };

    // Unified page step navigation handlers
    const handleNextPage = () => {
        setCurrentPage(prev => {
            if (prev >= totalPageCount) return prev;
            const step = (prev === 1 || viewMode === 'single') ? 1 : 2;
            return Math.min(totalPageCount, prev + step);
        });
    };

    const handlePrevPage = () => {
        setCurrentPage(prev => {
            if (prev <= 1) return prev;
            const step = (prev === 2 || viewMode === 'single') ? 1 : 2;
            return Math.max(1, prev - step);
        });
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

    if (loading) {
        return (
            <div className="w-full min-h-screen flex justify-center items-center bg-[#0d051e]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
        );
    }

    // --- FULL-SCREEN HANDHELD BOOK VIEW CUSTOM PDF READER ---
    if (selectedMagazine) {
        return (
            <div className="w-full h-screen flex flex-col bg-[#05050b] text-white select-none overflow-hidden font-sans">
                
                {/* Upper Viewport Layout: Presentation Stage */}
                <div className="w-full flex-grow flex items-center justify-center p-6 relative bg-[#07070e] overflow-auto">
                    
                    {/* Floating Close Button */}
                    <button 
                        onClick={() => setSelectedMagazine(null)}
                        className="absolute top-6 left-6 bg-white/5 hover:bg-white/15 backdrop-blur-md text-gray-300 hover:text-white px-5 py-2.5 rounded-full border border-white/10 text-xs tracking-[0.2em] transition-all duration-300 z-50 uppercase font-medium flex items-center gap-2"
                    >
                        <span className="text-lg leading-none mb-[2px]">&times;</span> Close Reader
                    </button>

                    {/* Interactive Book Frame Container with Ambient Glow */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                         <div className="w-[60%] h-[60%] bg-white opacity-[0.02] blur-[120px] rounded-full"></div>
                    </div>

                    <div 
                        className="w-full max-w-5xl aspect-[4/3] flex items-center justify-center transition-transform duration-300 ease-out z-10"
                        style={{ transform: `scale(${zoomLevel / 100})` }}
                    >
                        {currentPage === 1 || viewMode === 'single' ? (
                            /* SINGLE PAGE LAYOUT MODE */
                            <div className="h-full aspect-[3/4] bg-white shadow-[0_30px_80px_rgba(0,0,0,1)] rounded-sm overflow-hidden relative border border-white/5">
                                {currentPage === 1 ? (
                                    <img 
                                        src={selectedMagazine.coverImage} 
                                        alt="Cover Page" 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <iframe
                                        src={getPdfPageUrl(selectedMagazine.pdfLink, currentPage)}
                                        title={`${selectedMagazine.title}-single`}
                                        className="w-full h-full border-none"
                                    />
                                )}
                            </div>
                        ) : (
                            /* DOUBLE PAGE SPREAD SIDES LAYOUT MODE */
                            <div className="w-full h-full flex flex-row rounded shadow-[0_30px_80px_rgba(0,0,0,1)] overflow-hidden bg-white text-gray-900 relative border border-white/5">
                                {/* Left Side Frame Rendering Target */}
                                <div className="w-1/2 h-full border-r border-gray-300/50 bg-white relative overflow-hidden">
                                    <iframe
                                        src={getPdfPageUrl(selectedMagazine.pdfLink, currentPage - 1)}
                                        title={`${selectedMagazine.title}-left`}
                                        className="w-full h-full border-none"
                                    />
                                </div>
                                {/* Right Side Frame Rendering Target */}
                                <div className="w-1/2 h-full bg-white relative overflow-hidden">
                                    <iframe
                                        src={getPdfPageUrl(selectedMagazine.pdfLink, currentPage)}
                                        title={`${selectedMagazine.title}-right`}
                                        className="w-full h-full border-none"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* --- EXACT RECONSTRUCTED BOTTOM TOOLBAR DOCK CONTROLS --- */}
                <div className="w-full h-16 bg-[#0a0a0c] border-t border-white/5 px-8 flex flex-row items-center justify-between text-xs select-none z-20">
                    
                    {/* Left Panel Status */}
                    <div className="flex items-center text-white/60 tracking-widest font-serif text-[13px] min-w-[140px] uppercase">
                        Page <span className="ml-2 text-white font-sans tracking-normal">({currentPage} / {totalPageCount})</span>
                    </div>

                    {/* Center Timeline Input Ranger */}
                    <div className="flex-grow max-w-2xl px-8 flex items-center relative group">
                        <input 
                            type="range" 
                            min="1" 
                            max={totalPageCount} 
                            value={currentPage}
                            step={viewMode === 'double' && currentPage > 1 ? 2 : 1}
                            onChange={(e) => setCurrentPage(parseInt(e.target.value))}
                            className="w-full h-[4px] bg-[#222222] rounded-lg appearance-none cursor-pointer focus:outline-none accent-white transition-all duration-300 group-hover:h-[6px]"
                            style={{
                                background: `linear-gradient(to right, #ffffff 0%, #ffffff ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #222222 ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #222222 100%)`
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
                    <div className="flex items-center gap-8">
                        
                        {/* Step Arrows */}
                        <div className="flex items-center gap-4 text-white">
                            <button 
                                onClick={handlePrevPage}
                                disabled={currentPage === 1}
                                className="hover:text-white/70 transition-colors text-[14px] p-1 disabled:opacity-20"
                            >
                                &#9664;
                            </button>
                            <button 
                                onClick={handleNextPage}
                                disabled={currentPage >= totalPageCount}
                                className="hover:text-white/70 transition-colors text-[14px] p-1 disabled:opacity-20"
                            >
                                &#9654;
                            </button>
                        </div>
                        
                        {/* Perspective Selection Toggles */}
                        <div className="flex items-center gap-4 border-l border-white/10 pl-6 h-6">
                            {/* 1 Rectangle View Icon */}
                            <button 
                                onClick={() => setViewMode('single')} 
                                className="p-1 flex items-center justify-center transition-all duration-300 hover:scale-110"
                                style={{ opacity: viewMode === 'single' ? 1 : 0.3 }}
                            >
                                <div className="w-[12px] h-[22px] border-2 border-white rounded-[2px]" />
                            </button>

                            {/* 2 Rectangles Split View Icon */}
                            <button 
                                onClick={() => setViewMode('double')} 
                                className="p-1 flex items-center justify-center transition-all duration-300 hover:scale-110"
                                style={{ opacity: viewMode === 'double' ? 1 : 0.3 }}
                            >
                                <div className="flex gap-[2px]">
                                    <div className="w-[9px] h-[22px] border-2 border-white rounded-[2px]" />
                                    <div className="w-[9px] h-[22px] border-2 border-white rounded-[2px]" />
                                </div>
                            </button>

                            {/* 4 Rectangles Grid View Icon */}
                            <button 
                                onClick={() => setViewMode('grid')} 
                                className="p-1 flex items-center justify-center transition-all duration-300 hover:scale-110"
                                style={{ opacity: viewMode === 'grid' ? 1 : 0.3 }}
                            >
                                <div className="grid grid-cols-2 gap-[2px] w-[22px] h-[22px]">
                                    <div className="border-[1.5px] border-white rounded-[1px]" />
                                    <div className="border-[1.5px] border-white rounded-[1px]" />
                                    <div className="border-[1.5px] border-white rounded-[1px]" />
                                    <div className="border-[1.5px] border-white rounded-[1px]" />
                                </div>
                            </button>
                        </div>

                        {/* Scaling Triggers (Magnifying Glasses) */}
                        <div className="flex items-center gap-4 border-l border-white/10 pl-6 h-6">
                            {/* Zoom Out (-) */}
                            <button 
                                onClick={() => setZoomLevel(z => Math.max(60, z - 10))} 
                                className="relative w-6 h-6 flex items-center justify-center opacity-60 hover:opacity-100 hover:scale-110 transition-all duration-300"
                            >
                                <div className="w-[18px] h-[18px] border-2 border-white rounded-full flex items-center justify-center text-[16px] text-white font-bold pb-[2px] select-none">
                                    -
                                </div>
                                <div className="absolute w-[2px] h-[7px] bg-white bottom-[1px] right-[1px] transform rotate-[-45deg]" />
                            </button>

                            {/* Zoom In (+) */}
                            <button 
                                onClick={() => setZoomLevel(z => Math.min(140, z + 10))} 
                                className="relative w-6 h-6 flex items-center justify-center opacity-60 hover:opacity-100 hover:scale-110 transition-all duration-300"
                            >
                                <div className="w-[18px] h-[18px] border-2 border-white rounded-full flex items-center justify-center text-[14px] text-white font-bold pb-[1px] select-none">
                                    +
                                </div>
                                <div className="absolute w-[2px] h-[7px] bg-white bottom-[1px] right-[1px] transform rotate-[-45deg]" />
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        );
    }

    // --- STANDARD ARCHIVE LANDING GALLERY VIEW ---
    return (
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
                <div className="w-full mb-12 text-center md:text-left flex items-center gap-6">
                    <h3 className="text-3xl font-light tracking-wider font-serif text-white m-0 p-0">
                        Explore our <span className="font-medium text-white">Sections</span>
                    </h3>
                    <div className="hidden md:block flex-grow h-[1px] bg-gradient-to-r from-white/20 to-transparent"></div>
                </div>

                {/* 3. MODERN MATRIX SECTIONS CONTAINER */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-32">
                    {['Campus Life', 'Student HQ', 'Career', 'Xplore'].map((title, idx) => (
                        <div key={idx} className="group relative flex flex-col justify-center items-center h-40 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md cursor-pointer transition-all duration-500 hover:-translate-y-2 hover:bg-white/[0.06] hover:border-white/30 hover:shadow-[0_15px_30px_rgba(255,255,255,0.05)] overflow-hidden">
                            {/* Inner Glow Hover */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            
                            <h4 className="text-xl font-light tracking-wider text-gray-300 transition-all duration-300 group-hover:text-white group-hover:scale-105 group-hover:font-medium">
                                {title}
                            </h4>
                        </div>
                    ))}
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
                                        // OVERRIDING PDF LINK TO USE THE IMPORTED ASSET
                                        setSelectedMagazine({ ...item, pdfLink: mag1Pdf });
                                        setCurrentPage(1); 
                                    }}
                                    className="flex flex-col items-center sm:items-start w-full mx-auto group cursor-pointer"
                                >
                                    {/* REMOVED rounded-xl FROM THIS CONTAINER FOR SHARP EDGES */}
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
    );
};

export default Magazine;
