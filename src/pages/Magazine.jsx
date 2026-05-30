import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { magazineList as mockMagazines } from '../data/mockData';

const Magazine = () => {
    const [magazines, setMagazines] = useState([]);
    const [loading, setLoading] = useState(true);

    // Reader UI State
    const [selectedMagazine, setSelectedMagazine] = useState(null);
    const [currentPage, setCurrentPage] = useState(1); 
    const [totalPageCount] = useState(48); 
    const [zoomLevel, setZoomLevel] = useState(100);
    const [viewMode, setViewMode] = useState('double'); // single | double | grid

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
            <div className="w-full min-h-screen flex justify-center items-center bg-[#1A0A3E]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#f1c40f]"></div>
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
                        className="absolute top-4 left-4 bg-black/60 hover:bg-black/90 text-gray-300 px-4 py-2 rounded border border-white/10 text-xs tracking-wider transition-all z-50 uppercase font-medium"
                    >
                        ← Close Reader
                    </button>

                    {/* Interactive Book Frame Container */}
                    <div 
                        className="w-full max-w-5xl aspect-[4/3] flex items-center justify-center transition-transform duration-200 ease-out"
                        style={{ transform: `scale(${zoomLevel / 100})` }}
                    >
                        {currentPage === 1 || viewMode === 'single' ? (
                            /* SINGLE PAGE LAYOUT MODE */
                            <div className="h-full aspect-[3/4] bg-white shadow-[0_25px_60px_rgba(0,0,0,0.9)] rounded-sm overflow-hidden relative">
                                {currentPage === 1 ? (
                                    <img 
                                        src={selectedMagazine.coverImage} 
                                        alt="Cover Page" 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <iframe
                                        src={`${selectedMagazine.pdfLink}#page=${currentPage}&toolbar=0&navpanes=0`}
                                        title={`${selectedMagazine.title}-single`}
                                        className="w-full h-full border-none"
                                    />
                                )}
                            </div>
                        ) : (
                            /* DOUBLE PAGE SPREAD SIDES LAYOUT MODE */
                            <div className="w-full h-full flex flex-row rounded shadow-[0_25px_60px_rgba(0,0,0,0.9)] overflow-hidden bg-white text-gray-900 relative">
                                {/* Left Side Frame Rendering Target */}
                                <div className="w-1/2 h-full border-r border-gray-200 bg-white relative overflow-hidden">
                                    <iframe
                                        src={`${selectedMagazine.pdfLink}#page=${currentPage - 1}&toolbar=0&navpanes=0`}
                                        title={`${selectedMagazine.title}-left`}
                                        className="w-full h-full border-none"
                                    />
                                </div>
                                {/* Right Side Frame Rendering Target */}
                                <div className="w-1/2 h-full bg-white relative overflow-hidden">
                                    <iframe
                                        src={`${selectedMagazine.pdfLink}#page=${currentPage}&toolbar=0&navpanes=0`}
                                        title={`${selectedMagazine.title}-right`}
                                        className="w-full h-full border-none"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* --- EXACT RECONSTRUCTED BOTTOM TOOLBAR DOCK CONTROLS --- */}
                <div className="w-full h-12 bg-[#0a0a0f] border-t border-white/10 px-6 flex flex-row items-center justify-between text-xs select-none z-10">
                    
                    {/* Left Panel Status */}
                    <div className="flex items-center text-gray-400 tracking-wide font-medium text-[12px] min-w-[120px]">
                        Page - <span className="text-[#ffd300] ml-1">({currentPage}/{totalPageCount})</span>
                    </div>

                    {/* Center Timeline Input Ranger */}
                    <div className="flex-grow max-w-xl px-4 flex items-center relative">
                        <input 
                            type="range" 
                            min="1" 
                            max={totalPageCount} 
                            value={currentPage}
                            step={viewMode === 'double' && currentPage > 1 ? 2 : 1}
                            onChange={(e) => setCurrentPage(parseInt(e.target.value))}
                            className="w-full h-1 bg-[#1a1a24] rounded-lg appearance-none cursor-pointer focus:outline-none accent-[#ffd300]"
                            style={{
                                background: `linear-gradient(to right, #ffd300 0%, #ffd300 ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #1a1a24 ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #1a1a24 100%)`
                            }}
                        />
                    </div>

                    {/* Right Panel Control Groups */}
                    <div className="flex items-center gap-5 text-gray-400">
                        {/* Step Arrows */}
                        <div className="flex items-center gap-3 text-[#ffd300]">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - (viewMode === 'double' && prev > 2 ? 2 : 1)))}
                                disabled={currentPage === 1}
                                className="hover:text-white transition-colors text-[11px] p-1 disabled:opacity-20"
                            >
                                ◀
                            </button>
                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(totalPageCount, prev + (prev === 1 ? 1 : viewMode === 'double' ? 2 : 1)))}
                                disabled={currentPage >= totalPageCount}
                                className="hover:text-white transition-colors text-[11px] p-1 disabled:opacity-20"
                            >
                                ▶
                            </button>
                        </div>
                        
                        {/* Perspective Selection Toggles */}
                        <div className="flex items-center gap-2 border-l border-white/10 pl-4 h-5">
                            <button onClick={() => setViewMode('single')} className={`transition-colors p-1 text-[11px] font-mono ${viewMode === 'single' ? 'text-[#ffd300]' : 'hover:text-white'}`}>█</button>
                            <button onClick={() => setViewMode('double')} className={`transition-colors p-1 text-[11px] font-mono tracking-tighter ${viewMode === 'double' ? 'text-[#ffd300]' : 'hover:text-white'}`}>█|█</button>
                            <button onClick={() => setViewMode('grid')} className={`transition-colors p-1 text-[13px] ${viewMode === 'grid' ? 'text-[#ffd300]' : 'hover:text-white'}`}>▚</button>
                        </div>

                        {/* Scaling Triggers */}
                        <div className="flex items-center gap-2 border-l border-white/10 pl-4 h-5 text-sm font-bold text-[#ffd300]">
                            <button onClick={() => setZoomLevel(z => Math.max(60, z - 10))} className="hover:text-white transition-colors px-1">─</button>
                            <button onClick={() => setZoomLevel(z => Math.min(140, z + 10))} className="hover:text-white transition-colors px-1">┼</button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- STANDARD ARCHIVE LANDING GALLERY VIEW ---
    return (
        <div className="w-full min-h-screen bg-[#1A0A3E] text-white flex flex-col font-sans selection:bg-[#282D9B]">
            
            {/* Main Centered Stage Wrapper */}
            <div className="w-full max-w-6xl mx-auto px-6 pt-24 pb-16 flex flex-col items-stretch">
                
                {/* 1. HERO GRADIENT DECK - ORIENTED AT 53 DEGREES FROM WEST TO EAST */}
                <div className="w-full bg-[linear-gradient(53deg,#0d0522_0%,#120e36_50%,#141754_100%)] p-10 md:p-12 rounded-2xl border border-white/5 shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-12 mb-20 items-stretch">
                    
                    {/* Left Hand: Lumos Details Block */}
                    <div className="flex flex-col justify-between items-start text-left">
                        <div>
                            <h2 className="text-3xl font-normal tracking-wider font-serif mb-1 text-white uppercase">LUMOS</h2>
                            <p className="text-xs text-gray-400 font-light uppercase tracking-widest mb-4">Chennai Institute of Technology</p>
                            <p className="text-sm text-gray-300 font-light leading-relaxed max-w-md">
                                Lorem, ipsum dolor sit amet consectetur adipisicing elit. Et fuga tempora atque, unde ex repellendus repellat quidem distinctio possimus, eveniet iure nesciunt. Temporibus officiis ipsum consectetur minima. Impedit, quis dolorum!
                            </p>
                        </div>
                        <button className="mt-8 text-xs text-white border border-white/20 px-5 py-2 rounded-md hover:bg-white/10 transition-colors uppercase tracking-wider">
                            Learn More
                        </button>
                    </div>

                    {/* Right Hand: Sections Logo Block */}
                    <div className="flex flex-col justify-between items-start text-left border-t md:border-t-0 md:border-l border-white/10 pt-8 md:pt-0 md:pl-12">
                        <div className="w-full">
                            <h2 className="text-3xl font-normal tracking-wider font-serif mb-1 text-white uppercase">SECTIONS</h2>
                            <p className="text-xs text-gray-400 font-light uppercase tracking-widest mb-4">Chennai Institute of Technology</p>
                            <div className="w-full py-8 flex items-center justify-center">
                                <span className="text-2xl font-serif text-[#ffd300] tracking-widest font-bold uppercase">Logo here</span>
                            </div>
                        </div>
                        <button className="mt-8 text-xs text-white border border-white/20 px-5 py-2 rounded-md hover:bg-white/10 transition-colors uppercase tracking-wider">
                            Learn More
                        </button>
                    </div>
                </div>

                {/* 2. EXPLORE SECTIONS HEADLINE AREA */}
                <div className="w-full mb-10 text-left">
                    <h3 className="text-3xl font-extrabold tracking-wider font-serif text-gray-200 m-0 p-0">
                        Explore our Sections
                    </h3>
                </div>

                {/* 3. MATRIX SECTIONS CONTAINER - ORIENTED AT 53 DEGREES FROM WEST TO EAST */}
                <div className="w-full bg-[linear-gradient(53deg,#0d0522_0%,#120e36_50%,#141754_100%)] p-12 md:p-16 rounded-2xl border border-white/5 shadow-2xl mb-24">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-16 gap-x-12">
                        
                        {/* TOP ROW SECTIONS */}
                        <div className="group relative flex flex-col justify-center items-center h-36 text-center cursor-pointer transition-transform duration-300 hover:-translate-y-1">
                            <span className="text-xs text-gray-500 uppercase tracking-widest absolute top-2 font-mono font-light group-hover:text-[#f1c40f]/70 transition-colors">logo</span>
                            <h4 className="text-2xl font-normal tracking-wide text-white group-hover:text-[#ffd954] transition-colors duration-300 mt-6">
                                Campus Life
                            </h4>
                        </div>

                        <div className="group relative flex flex-col justify-center items-center h-36 text-center cursor-pointer transition-transform duration-300 hover:-translate-y-1">
                            <span className="text-xs text-gray-500 uppercase tracking-widest absolute top-2 font-mono font-light group-hover:text-[#f1c40f]/70 transition-colors">logo</span>
                            <h4 className="text-2xl font-normal tracking-wide text-white group-hover:text-[#ffd954] transition-colors duration-300 mt-6">
                                Student HQ
                            </h4>
                        </div>

                        {/* BOTTOM ROW SECTIONS */}
                        <div className="group relative flex flex-col justify-center items-center h-36 text-center cursor-pointer transition-transform duration-300 hover:-translate-y-1 border-t border-white/5 pt-6 md:border-t-0 md:pt-0">
                            <span className="text-xs text-gray-500 uppercase tracking-widest absolute top-2 font-mono font-light group-hover:text-[#f1c40f]/70 transition-colors">logo</span>
                            <h4 className="text-2xl font-normal tracking-wide text-white group-hover:text-[#ffd954] transition-colors duration-300 mt-6">
                                Career
                            </h4>
                        </div>

                        <div className="group relative flex flex-col justify-center items-center h-36 text-center cursor-pointer transition-transform duration-300 hover:-translate-y-1 border-t border-white/5 pt-6 md:border-t-0 md:pt-0">
                            <span className="text-xs text-gray-500 uppercase tracking-widest absolute top-2 font-mono font-light group-hover:text-[#f1c40f]/70 transition-colors">logo</span>
                            <h4 className="text-2xl font-normal tracking-wide text-white group-hover:text-[#ffd954] transition-colors duration-300 mt-6">
                                Xplore
                            </h4>
                        </div>

                    </div>
                </div>

                {/* 4. DYNAMIC MAGAZINE GALLERY ARCHIVE */}
                <div className="w-full text-left" id="editions-archive">
                    <h3 className="text-3xl font-normal tracking-wider font-serif text-[#ffd300] mb-12 uppercase">
                        Our Editions
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-16 gap-x-12 w-full">
                        {magazines && magazines.length > 0 ? (
                            magazines.map((item) => (
                                <div 
                                    key={item.id} 
                                    onClick={() => {
                                        setSelectedMagazine(item);
                                        setCurrentPage(1); 
                                    }}
                                    className="flex flex-col items-start w-full max-w-[240px] mx-auto group transition-all duration-300 ease-out hover:scale-105 active:scale-95 cursor-pointer"
                                >
                                    {/* Cover Frame Asset Viewport */}
                                    <div className="w-full aspect-[3/4] overflow-hidden border border-[#f1c40f] rounded-2xl bg-transparent transition-all duration-300 group-hover:border-[#ffd954] group-hover:shadow-[0_0_20px_rgba(241,196,15,0.25)]">
                                        <img 
                                            src={item.coverImage} 
                                            alt={item.issue || item.title} 
                                            className="w-full h-full object-cover" 
                                            loading="lazy"
                                        />
                                    </div>
                                    
                                    {/* Row Metadata Block */}
                                    <div className="mt-4 flex flex-row items-center justify-start gap-3 text-xs tracking-wider w-full">
                                        <div className="bg-white/10 px-3 py-1 rounded-md text-gray-200 font-medium text-[11px] backdrop-blur-sm transition-colors duration-300 group-hover:bg-[#f1c40f]/20 group-hover:text-[#ffd954]">
                                            48 pages
                                        </div>
                                        <span className="text-gray-500 opacity-60">•</span>
                                        <p className="text-gray-400 m-0 p-0 font-light transition-colors duration-300 group-hover:text-gray-200">
                                            {item.date || "Jan 2026"}
                                        </p>
                                    </div>

                                    {/* Text Information Cluster */}
                                    <div className="mt-3 flex flex-col items-start text-left w-full">
                                        <h2 className="text-base font-normal text-gray-100 tracking-wide m-0 p-0 font-serif leading-snug transition-colors duration-300 group-hover:text-[#ffd954]">
                                            {item.title || "Untitled Issue"}
                                        </h2>
                                        <p className="text-gray-400 text-xs tracking-wide mt-1 mb-0 p-0 font-light transition-colors duration-300 group-hover:text-gray-300">
                                            Ft. Team Impact
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-400 text-center col-span-full py-12 font-light">No compiled publications discovered.</p>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Magazine;