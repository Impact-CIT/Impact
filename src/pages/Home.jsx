import React, { useState } from 'react';
import { magazineList, podcastList } from '../data/mockData';

// Data for Directory/Explore Cards
const EXPLORE_PAGES = [
    {
        title: 'Magazines',
        description: 'Read our flagship editorial issues featuring campus stories and industry insights.',
        gradient: 'from-[#1a1c5e] to-[#0b061c]',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
        )
    },
    {
        title: 'Podcasts',
        description: 'Tune in to unfiltered conversations with campus changemakers.',
        gradient: 'from-[#2d1b4e] to-[#0a0a14]',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" />
            </svg>
        )
    },
    {
        title: 'Events',
        description: 'Discover upcoming hackathons, summits, and workshops.',
        gradient: 'from-[#112a26] to-[#0a0a14]',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" />
            </svg>
        )
    },
    {
        title: 'About Us',
        description: 'Learn about our mission, vision, and the core team behind Impact.',
        gradient: 'from-[#3a1c22] to-[#0a0a14]',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="16" y2="12" /><line x1="12" x2="12.01" y1="8" y2="8" />
            </svg>
        )
    }
];

const Home = () => {
    // State to track which magazine is currently in the Hero Spotlight
    const [activeMag, setActiveMag] = useState(0);
    const activeMagazine = magazineList[activeMag];

    return (
        <div className="w-full min-h-screen bg-[#05020c] text-white flex flex-col font-sans selection:bg-white selection:text-black pb-24">
            
            {/* Ambient Background Noise/Texture */}
            <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-[0.05] mix-blend-overlay z-0 pointer-events-none"></div>

            <div className="w-full max-w-7xl mx-auto px-6 pt-24 flex flex-col items-stretch relative z-10">

                {/* --- HERO HEADER --- */}
                <div className="mb-16 max-w-4xl">
                    <p className="text-white/40 text-xs font-semibold tracking-[0.3em] uppercase mb-4">Chennai Institute of Technology</p>
                    <h1 className="text-5xl md:text-7xl font-light tracking-wide font-serif text-white m-0 leading-tight">
                        Welcome to <span className="font-medium text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50">Impact.</span>
                    </h1>
                    <p className="text-gray-400 text-lg md:text-xl mt-6 font-light max-w-2xl leading-relaxed">
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugiat, vitae? Enim impedit, in soluta eos consequatur illum officia fugiat
                    </p>
                </div>

                {/* --- SECTION 1: LATEST PUBLICATIONS (HERO SPOTLIGHT) --- */}
                <div className="w-full mb-10 flex items-center gap-6">
                    <h3 className="text-2xl font-light tracking-wider font-serif text-white m-0 p-0 uppercase">
                        Latest <span className="font-medium text-white/70">Publications</span>
                    </h3>
                    <div className="flex-grow h-[1px] bg-gradient-to-r from-white/10 to-transparent"></div>
                </div>

                {/* Spotlight Container */}
                <div className="relative w-full rounded-[2.5rem] bg-[#0a0514] border border-white/5 p-8 md:p-16 mb-28 overflow-hidden flex flex-col-reverse lg:flex-row items-center justify-between gap-12 lg:gap-8 shadow-2xl">
                    
                    {/* Dynamic Ambient Blur Background based on active cover */}
                    {magazineList.map((mag, idx) => (
                        <div 
                            key={`bg-${mag.id}`}
                            className={`absolute inset-0 z-0 transition-opacity duration-1000 ease-in-out pointer-events-none ${activeMag === idx ? 'opacity-100' : 'opacity-0'}`}
                        >
                            <img src={mag.coverImage} className="w-full h-full object-cover blur-[120px] opacity-[0.15] scale-150 transform translate-y-10" alt="" />
                        </div>
                    ))}

                    {/* Left Column: Details & Navigation */}
                    <div className="relative z-10 w-full lg:w-1/2 flex flex-col items-start">
                        <div className="inline-flex items-center gap-3 mb-6">
                            <span className="bg-white/10 text-white backdrop-blur-md px-3 py-1 rounded-full text-[10px] tracking-[0.2em] font-semibold uppercase border border-white/10">
                                {activeMagazine.issue || "NEW RELEASE"}
                            </span>
                        </div>
                        
                        <h2 className="text-4xl md:text-6xl font-serif font-light text-white leading-tight mb-6 drop-shadow-md">
                            {activeMagazine.title}
                        </h2>
                        
                        <p className="text-gray-400 text-base md:text-lg font-light leading-relaxed mb-10 max-w-md">
                            Experience the design patterns, exclusive student profiles, and technical writing curated completely by the media unit. Dive into our latest stories.
                        </p>
                        
                        <a 
                            href={activeMagazine.pdfLink} 
                            className="inline-flex items-center justify-center text-xs text-black bg-white px-8 py-4 rounded-full hover:bg-gray-200 hover:scale-105 transition-all duration-300 uppercase tracking-widest font-semibold shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-16"
                        >
                            Open Digital Flipbook
                        </a>

                        {/* Thumbnail Selectors */}
                        <div className="w-full">
                            <p className="text-white/40 text-[10px] font-semibold tracking-widest uppercase mb-4">Select Issue</p>
                            <div className="flex gap-4 items-center">
                                {magazineList.map((mag, idx) => (
                                    <button
                                        key={mag.id}
                                        onClick={() => setActiveMag(idx)}
                                        className={`relative rounded-lg overflow-hidden w-16 md:w-20 aspect-[3/4] transition-all duration-300 ${
                                            activeMag === idx 
                                            ? 'border border-white scale-110 shadow-[0_10px_20px_rgba(255,255,255,0.1)]' 
                                            : 'border border-white/10 opacity-40 hover:opacity-100 hover:scale-105'
                                        }`}
                                    >
                                        <img src={mag.coverImage} className="w-full h-full object-cover" alt={mag.title} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: The MASSIVE Full Display Cover */}
                    <div className="relative z-10 w-full lg:w-1/2 flex justify-center lg:justify-end perspective-[1200px]">
                        <div className="relative w-full max-w-[380px] lg:max-w-[420px] aspect-[3/4] rounded-xl shadow-[0_40px_80px_-20px_rgba(0,0,0,1)] border border-white/10 group">
                            
                            {/* All covers stacked; only active one is visible */}
                            {magazineList.map((mag, idx) => (
                                <img 
                                    key={mag.id}
                                    src={mag.coverImage}
                                    alt={mag.title}
                                    className={`absolute inset-0 w-full h-full object-cover rounded-[inherit] transition-all duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                                        activeMag === idx 
                                            ? 'opacity-100 scale-100 translate-x-0' 
                                            : 'opacity-0 scale-95 translate-x-12 pointer-events-none'
                                    }`}
                                />
                            ))}
                            
                            {/* Premium Glass/Gloss Overlay */}
                            <div className="absolute inset-0 rounded-[inherit] bg-gradient-to-tr from-white/0 via-white/5 to-white/20 pointer-events-none z-10"></div>
                        </div>
                    </div>
                </div>

                {/* --- SECTION 2: PODCAST FEED (CLEAN GRID) --- */}
                <div className="w-full mb-10 flex items-center gap-6">
                    <h3 className="text-2xl font-light tracking-wider font-serif text-white m-0 p-0 uppercase">
                        Voices & <span className="font-medium text-white/70">Podcasts</span>
                    </h3>
                    <div className="flex-grow h-[1px] bg-gradient-to-r from-white/10 to-transparent"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-28">
                    {podcastList.map((item) => (
                        <div 
                            key={item.id} 
                            className="group relative rounded-3xl overflow-hidden cursor-pointer border border-white/5 hover:border-white/20 transition-all duration-500 bg-[#090518]/60 h-[380px]"
                        >
                            <div className="absolute inset-0 overflow-hidden">
                                <img 
                                    src={item.image} 
                                    alt={item.title} 
                                    className="w-full h-full object-cover opacity-40 transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-110 group-hover:opacity-60"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#05020c] via-[#05020c]/60 to-transparent"></div>
                            </div>
                            
                            <div className="relative h-full flex flex-col justify-end p-8 z-10">
                                <span className="text-white/60 text-[10px] font-semibold tracking-widest uppercase mb-3 block">
                                    Hosted by {item.host}
                                </span>
                                <h3 className="text-2xl font-serif font-light text-white mb-2 leading-snug">
                                    {item.title}
                                </h3>
                                
                                <div className="absolute bottom-8 right-8 w-12 h-12 rounded-full border border-white/10 flex items-center justify-center bg-white/5 backdrop-blur-md transform transition-all duration-500 group-hover:bg-white group-hover:text-black">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polygon points="6 3 20 12 6 21 6 3" fill="currentColor"/>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* --- SECTION 3: EXPLORE SITE DIRECTORY (STABLE BENTO GRID) --- */}
                <div className="w-full mb-10 flex items-center gap-6">
                    <h3 className="text-2xl font-light tracking-wider font-serif text-white m-0 p-0 uppercase">
                        Explore <span className="font-medium text-white/70">Impact</span>
                    </h3>
                    <div className="flex-grow h-[1px] bg-gradient-to-r from-white/10 to-transparent"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                    {EXPLORE_PAGES.map((page, idx) => (
                        <div 
                            key={idx}
                            className="group relative rounded-3xl overflow-hidden cursor-pointer border border-white/5 bg-[#0a0514] hover:bg-[#0f071f] transition-colors duration-500 h-[280px]"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-br ${page.gradient} opacity-20 group-hover:opacity-40 transition-opacity duration-500 mix-blend-screen`}></div>
                            
                            <div className="absolute inset-0 p-8 flex flex-col justify-between z-10">
                                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 group-hover:text-white group-hover:scale-110 transition-all duration-500">
                                    {page.icon}
                                </div>

                                <div>
                                    <h2 className="text-3xl font-serif font-light text-white mb-3">
                                        {page.title}
                                    </h2>
                                    <p className="text-gray-400 text-sm font-light leading-relaxed max-w-sm">
                                        {page.description}
                                    </p>
                                </div>
                                
                                {/* Arrow indicator */}
                                <div className="absolute top-8 right-8 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 text-white/50">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                        <line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
};

export default Home;