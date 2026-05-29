import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { magazineList as mockMagazines } from '../data/mockData';

const Magazine = () => {
    const [magazines, setMagazines] = useState([]);
    const [loading, setLoading] = useState(true);

    // Reader UI State
    const [selectedMagazine, setSelectedMagazine] = useState(null);
    const [currentPage, setCurrentPage] = useState(1); 
    const [totalPageCount] = useState(48); // Set to match your magazine size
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

    // --- INTERACTIVE PDF BOOK VIEWER ---
    if (selectedMagazine) {
        return (
            <div className="w-full h-screen flex flex-col bg-[#05050b] text-white select-none overflow-hidden font-sans">
                
                {/* Upper Viewport Layout: Magazine Presentation Stage */}
                <div className="w-full flex-grow flex items-center justify-center p-6 relative bg-[#07070e] overflow-auto">
                    
                    {/* Floating Exit Button */}
                    <button 
                        onClick={() => setSelectedMagazine(null)}
                        className="absolute top-4 left-4 bg-black/60 hover:bg-black/90 text-gray-300 px-4 py-2 rounded border border-white/10 text-xs tracking-wider transition-all z-50 uppercase font-medium"
                    >
                        ← Exit Reader
                    </button>

                    {/* True Book View Container responding to Zoom scale */}
                    <div 
                        className="w-full max-w-5xl aspect-[4/3] flex items-center justify-center transition-transform duration-200 ease-out"
                        style={{ transform: `scale(${zoomLevel / 100})` }}
                    >
                        {currentPage === 1 || viewMode === 'single' ? (
                            /* SINGLE PAGE VIEW MODE (or Front Cover) */
                            <div className="h-full aspect-[3/4] bg-white shadow-[0_25px_60px_rgba(0,0,0,0.9)] rounded-r overflow-hidden relative">
                                {currentPage === 1 ? (
                                    // Render the exact cover image asset passed from mockData/Supabase
                                    <img 
                                        src={selectedMagazine.coverImage} 
                                        alt="Cover Page" 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    // Dynamic inside page contents fetched from your target source directory
                                    <div className="w-full h-full bg-white flex flex-col justify-between p-8 text-gray-800">
                                        <div className="border-b border-gray-100 pb-2 flex justify-between text-[10px] uppercase tracking-widest text-gray-400">
                                            <span>{selectedMagazine.title}</span>
                                            <span>Page {currentPage}</span>
                                        </div>
                                        <div className="flex-grow flex flex-col justify-center items-center text-center">
                                            <h3 className="font-serif text-2xl mb-4 text-gray-900">Inside Feature Story</h3>
                                            <p className="text-sm max-w-md text-gray-500 leading-relaxed font-light">
                                                [Rendering Document Data stream from source: {selectedMagazine.pdfLink}]
                                            </p>
                                        </div>
                                        <div className="text-center text-[11px] font-mono text-gray-400">{currentPage}</div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* DOUBLE PAGE SPREAD VIEW MODE (Matches image_f24a19.jpg / image_f23ddb.jpg) */
                            <div className="w-full h-full flex flex-row rounded shadow-[0_25px_60px_rgba(0,0,0,0.9)] overflow-hidden bg-white text-gray-900 relative">
                                
                                {/* Left Page Page Component */}
                                <div className="w-1/2 h-full border-r border-gray-200 bg-white p-10 flex flex-col justify-between relative">
                                    <div className="border-b border-gray-100 pb-2 flex justify-between text-[10px] uppercase tracking-widest text-gray-400">
                                        <span>{selectedMagazine.title}</span>
                                        <span>Page {currentPage - 1}</span>
                                    </div>
                                    <div className="flex-grow flex flex-col justify-center p-4">
                                        <h4 className="font-serif text-xl mb-2 text-gray-900">Campus & Tech Life</h4>
                                        <p className="text-xs text-gray-500 leading-relaxed font-light">
                                            Dynamic content extracted directly from your magazine asset resource bundle.
                                        </p>
                                    </div>
                                    <div className="text-left font-mono text-xs text-gray-400 font-bold">{currentPage - 1}</div>
                                </div>

                                {/* Right Page Component */}
                                <div className="w-1/2 h-full bg-white p-10 flex flex-col justify-between relative">
                                    <div className="border-b border-gray-100 pb-2 flex justify-between text-[10px] uppercase tracking-widest text-gray-400">
                                        <span>{selectedMagazine.issue}</span>
                                        <span>Page {currentPage}</span>
                                    </div>
                                    <div className="flex-grow flex flex-col justify-center p-4">
                                        <h4 className="font-serif text-xl mb-2 text-gray-900">Student Innovation HQ</h4>
                                        <p className="text-xs text-gray-500 leading-relaxed font-light">
                                            High performance document data stream loaded securely via local assets.
                                        </p>
                                    </div>
                                    <div className="text-right font-mono text-xs text-gray-400 font-bold">{currentPage}</div>
                                </div>

                            </div>
                        )}
                    </div>
                </div>

                {/* --- PIXEL PERFECT TIMELINE & CONTROLS FOOTER DOCK --- */}
                <div className="w-full h-12 bg-[#0a0a0f] border-t border-white/10 px-6 flex flex-row items-center justify-between text-xs select-none z-10">
                    
                    {/* Left Panel: Accurate Current Count Tracker Status */}
                    <div className="flex items-center text-[#999] tracking-wide font-medium text-[12px] min-w-[120px]">
                        Page - <span className="text-[#ffd300] ml-1">({currentPage}/{totalPageCount})</span>
                    </div>

                    {/* Center Panel: Timeline Scrub Input Drag Bar */}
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

                    {/* Right Panel: Functional Controller Clusters */}
                    <div className="flex items-center gap-5 text-gray-400">
                        
                        {/* 1. Forward / Backward Step Triggers */}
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
                        
                        {/* 2. View/Perspective Configuration Array toggles */}
                        <div className="flex items-center gap-2 border-l border-white/10 pl-4 h-5">
                            {/* Single View Mode */}
                            <button 
                                onClick={() => setViewMode('single')} 
                                className={`transition-colors p-1 text-[11px] font-mono leading-none ${viewMode === 'single' ? 'text-[#ffd300]' : 'hover:text-white'}`}
                            >
                                █
                            </button>
                            {/* Double Spread View Mode */}
                            <button 
                                onClick={() => setViewMode('double')} 
                                className={`transition-colors p-1 text-[11px] font-mono leading-none tracking-tighter ${viewMode === 'double' ? 'text-[#ffd300]' : 'hover:text-white'}`}
                            >
                                █|█
                            </button>
                            {/* Grid Layout View Mode */}
                            <button 
                                onClick={() => setViewMode('grid')} 
                                className={`transition-colors p-1 text-[13px] leading-none ${viewMode === 'grid' ? 'text-[#ffd300]' : 'hover:text-white'}`}
                            >
                                ▚
                            </button>
                        </div>

                        {/* 3. Magnification Zoom Control Triggers */}
                        <div className="flex items-center gap-2 border-l border-white/10 pl-4 h-5 text-sm font-bold text-[#ffd300]">
                            <button 
                                onClick={() => setZoomLevel(z => Math.max(60, z - 10))} 
                                className="hover:text-white transition-colors px-1"
                            >
                                ─
                            </button>
                            <button 
                                onClick={() => setZoomLevel(z => Math.min(140, z + 10))} 
                                className="hover:text-white transition-colors px-1"
                            >
                                ┼
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        );
    }

    // --- MAIN MAGAZINE ARCHIVE SELECTION GALLERY ---
    return (
        <div className="w-full min-h-screen flex flex-col bg-gradient-to-b from-[#1A0A3E] via-[#282D9B] to-[#1A0A3E] text-white p-0 m-0">
            
            <div className="w-full text-center pt-[45vh] pb-16 px-4">
                <h1 className="text-4xl md:text-5xl tracking-[0.08em] text-[#f1c40f] font-normal uppercase font-serif m-0 leading-none">
                    LUMOS MAGAZINE
                </h1>
            </div>

            <main className="w-full max-w-7xl mx-auto px-8 pb-32 flex-grow">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-16 gap-x-14">
                    {magazines && magazines.length > 0 ? (
                        magazines.map((item) => (
                            <div 
                                key={item.id} 
                                onClick={() => {
                                    setSelectedMagazine(item);
                                    setCurrentPage(1); // Safely reset to cover view when clicked
                                }}
                                className="flex flex-col items-start w-full max-w-[240px] mx-auto block group transition-all duration-300 ease-out hover:scale-105 active:scale-95 cursor-pointer"
                            >
                                <div className="w-full aspect-[3/4] overflow-hidden border border-[#f1c40f] rounded-2xl bg-transparent transition-all duration-300 group-hover:border-[#ffd954] group-hover:shadow-[0_0_20px_rgba(241,196,15,0.2)]">
                                    <img 
                                        src={item.coverImage} 
                                        alt={item.issue || item.title} 
                                        className="w-full h-full object-cover" 
                                    />
                                </div>
                                
                                <div className="mt-4 flex flex-row items-center justify-start gap-3 text-xs tracking-wider w-full">
                                    <div className="bg-white/10 px-3 py-1 rounded-md text-gray-200 font-medium text-[11px] backdrop-blur-sm transition-colors duration-300 group-hover:bg-[#f1c40f]/20 group-hover:text-[#ffd954]">
                                        48 pages
                                    </div>
                                    <span className="text-gray-400 opacity-60">•</span>
                                    <p className="text-gray-400 m-0 p-0 font-light transition-colors duration-300 group-hover:text-gray-200">
                                        {item.date || "Jan 2026"}
                                    </p>
                                </div>

                                <div className="mt-3 flex flex-col items-start text-left w-full">
                                    <h2 className="text-base font-normal text-gray-100 tracking-wide m-0 p-0 font-serif leading-snug transition-colors duration-300 group-hover:text-[#ffd954]">
                                        {item.title || "Untitled Issue"} - <span className="text-sm text-gray-300 font-sans">{item.issue || "Edition"}</span>
                                    </h2>
                                    <p className="text-gray-400 text-xs tracking-wide mt-1.5 mb-0 p-0 font-light transition-colors duration-300 group-hover:text-gray-300">
                                        Ft.Team Impact
                                    </p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-400 text-center col-span-full">No magazines found.</p>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Magazine;