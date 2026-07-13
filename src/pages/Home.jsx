import React from 'react';
import { magazineList, podcastList } from '../data/mockData';

// Data for Directory/Explore Cards
const EXPLORE_PAGES = [
    {
        title: 'Magazines',
        description: 'Read our flagship editorial issues featuring campus stories and industry insights.',
        link: '/magazines',
        gradient: 'from-[#4c1d95]/40 to-transparent', 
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
        gradient: 'from-[#86198f]/40 to-transparent',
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
        gradient: 'from-[#1e3a8a]/40 to-transparent', 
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
        gradient: 'from-[#be185d]/40 to-transparent', 
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="16" y2="12" /><line x1="12" x2="12.01" y1="8" y2="8" />
            </svg>
        )
    }
];

const Home = () => {
    // Split magazines into Featured (Newest) and Previous
    const featuredMagazine = magazineList[0];
    const previousMagazines = magazineList.slice(1, 3);

    return (
        <div className="w-full min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2a1b54] via-[#110729] to-[#070314] text-white flex flex-col font-sans selection:bg-white selection:text-black pb-24">
            
            <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-[0.05] mix-blend-overlay z-0 pointer-events-none"></div>

            <div className="w-full max-w-7xl mx-auto px-6 pt-24 flex flex-col items-stretch relative z-10">

                {/* --- HERO HEADER --- */}
                <div className="mb-16 max-w-4xl">
                    <p className="text-white/50 text-xs font-semibold tracking-[0.3em] uppercase mb-4">Chennai Institute of Technology</p>
                    <h1 className="text-5xl md:text-7xl font-light tracking-wide font-serif text-white m-0 leading-tight">
                        Welcome to <span className="font-medium text-white">Impact.</span>
                    </h1>
                    <p className="text-white/70 text-lg md:text-xl mt-6 font-light max-w-2xl leading-relaxed">
                        Driving change through media, events, and community. Discover the latest stories, tune into our voices, and see what we're building next.
                    </p>
                </div>

                {/* --- SECTION 1: LATEST PUBLICATIONS (EDITORIAL BENTO GRID) --- */}
                <div className="w-full mb-10 flex items-center gap-6">
                    <h3 className="text-xl md:text-2xl font-light tracking-wider font-serif text-white m-0 p-0 uppercase">
                        Latest <span className="font-medium text-white">Publications</span>
                    </h3>
                    <div className="flex-grow h-[1px] bg-gradient-to-r from-white/20 to-transparent"></div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-28">
                    {/* Left: Main Featured Issue */}
                    <div className="lg:col-span-8 relative rounded-[2.5rem] bg-[#0b0517]/50 backdrop-blur-3xl border border-white/10 p-8 md:p-12 overflow-hidden flex flex-col md:flex-row items-center gap-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] group">
                        {/* Ambient glow behind featured cover */}
                        <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-30 transition-opacity duration-1000 mix-blend-screen pointer-events-none">
                            <img src={featuredMagazine.coverImage} className="w-full h-full object-cover blur-[80px] scale-150" alt="" />
                        </div>

                        <div className="relative z-10 w-full md:w-5/12 perspective-[1000px]">
                            <div className="w-full aspect-[3/4] rounded-xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.9)] overflow-hidden border border-white/20 transform transition-transform duration-700 group-hover:rotate-y-6 group-hover:scale-105">
                                <img src={featuredMagazine.coverImage} alt={featuredMagazine.title} className="w-full h-full object-cover" />
                            </div>
                        </div>

                        <div className="relative z-10 w-full md:w-7/12 flex flex-col items-start">
                            <span className="bg-white/10 text-white backdrop-blur-md px-3 py-1 rounded-full text-[10px] tracking-[0.2em] font-semibold uppercase border border-white/20 mb-6">
                                NEW RELEASE &bull; {featuredMagazine.issue || "Vol. 1"}
                            </span>
                            <h2 className="text-4xl md:text-5xl font-serif font-light text-white leading-tight mb-4 tracking-wide">
                                {featuredMagazine.title}
                            </h2>
                            <p className="text-white/60 text-sm md:text-base font-light leading-relaxed mb-8">
                                Experience the design patterns, exclusive student profiles, and technical writing curated completely by the media unit. Dive into our flagship editorial.
                            </p>
                            <a 
                                href={featuredMagazine.pdfLink} 
                                className="inline-flex items-center gap-3 text-xs text-black bg-white px-6 py-3 rounded-full hover:bg-gray-200 hover:scale-105 transition-all duration-300 uppercase tracking-widest font-bold"
                            >
                                Read Issue
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Right: Previous Issues Column */}
                    <div className="lg:col-span-4 flex flex-col gap-6">
                        {previousMagazines.map((mag) => (
                            <a 
                                href={mag.pdfLink}
                                key={mag.id}
                                className="flex-1 rounded-[2.5rem] bg-[#0b0517]/50 backdrop-blur-3xl border border-white/10 p-6 flex items-center gap-6 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.5)] hover:bg-[#0b0517]/80 hover:border-white/30 transition-all duration-500 group"
                            >
                                <div className="w-24 aspect-[3/4] rounded-lg overflow-hidden shadow-lg border border-white/10 flex-shrink-0 transform transition-transform duration-500 group-hover:scale-105 group-hover:rotate-2">
                                    <img src={mag.coverImage} alt={mag.title} className="w-full h-full object-cover" />
                                </div>
                                <div className="flex flex-col justify-center">
                                    <span className="text-white/40 text-[9px] tracking-widest uppercase font-semibold mb-2 block">
                                        Archive &bull; {mag.issue || "Previous"}
                                    </span>
                                    <h4 className="text-lg font-serif text-white/90 group-hover:text-white transition-colors leading-snug mb-2">
                                        {mag.title}
                                    </h4>
                                    <span className="text-xs text-purple-300/70 font-light group-hover:text-purple-300 transition-colors">
                                        View Edition &rarr;
                                    </span>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>

                {/* --- SECTION 2: LATEST PODCASTS (IMAGE-MATCHED DESIGN) --- */}
                <div className="w-full mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-6 w-full md:w-auto flex-grow">
                        <h3 className="text-xl md:text-2xl font-light tracking-wider font-serif text-white m-0 p-0 uppercase whitespace-nowrap">
                            Latest <span className="font-medium text-white">Podcasts</span>
                        </h3>
                        <div className="h-[1px] bg-gradient-to-r from-white/20 to-transparent w-full"></div>
                    </div>
                    <a href="/podcasts" className="group flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-white/60 hover:text-white transition-colors duration-300 whitespace-nowrap">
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
                            className="group relative rounded-[2rem] p-4 block border border-white/10 bg-[#0b0517]/60 backdrop-blur-xl hover:border-white/30 transition-all duration-500 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.5)] hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)] hover:-translate-y-2"
                        >
                            {/* Inset Square Image */}
                            <div className="relative aspect-square w-full overflow-hidden rounded-[1.5rem] mb-6 border border-white/5">
                                <img 
                                    src={item.image} 
                                    alt={item.title} 
                                    className="w-full h-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-105"
                                />
                                {/* Overlay Play Button on Hover */}
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-1">
                                            <polygon points="5 3 19 12 5 21 5 3" fill="currentColor"/>
                                        </svg>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Metadata & Typography exactly like the image */}
                            <div className="px-2 pb-2">
                                <div className="flex items-center gap-2 text-[10px] font-semibold tracking-widest uppercase text-white/50 mb-3">
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" className="text-white/80">
                                        <polygon points="5 3 19 12 5 21 5 3"/>
                                    </svg>
                                    <span>{item.duration || "1hr 12m"}</span>
                                    <span>&bull;</span>
                                    <span>{item.date || "Dec 12, 2025"}</span>
                                </div>
                                <h3 className="text-2xl font-serif font-light text-white mb-1 leading-snug group-hover:text-purple-200 transition-colors">
                                    {item.title}
                                </h3>
                                <p className="text-white/40 text-sm font-light">
                                    Hosted by {item.host}
                                </p>
                            </div>
                        </a>
                    ))}
                </div>

                {/* --- SECTION 3: EXPLORE IMPACT --- */}
                <div className="w-full mb-10 flex items-center gap-6">
                    <h3 className="text-xl md:text-2xl font-light tracking-wider font-serif text-white m-0 p-0 uppercase">
                        Explore <span className="font-medium text-white">Impact</span>
                    </h3>
                    <div className="flex-grow h-[1px] bg-gradient-to-r from-white/20 to-transparent"></div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {EXPLORE_PAGES.map((page, idx) => (
                        <a 
                            key={idx}
                            href={page.link}
                            className="group relative rounded-[2rem] overflow-hidden block bg-[#0b0517]/50 backdrop-blur-2xl border border-white/10 hover:border-white/30 transition-all duration-500 h-[340px] shadow-[0_15px_30px_-10px_rgba(0,0,0,0.4)] hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] hover:-translate-y-2"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-br ${page.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-in-out`}></div>
                            
                            <div className="absolute inset-0 p-8 flex flex-col justify-between z-10">
                                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/80 group-hover:text-white group-hover:bg-white/20 transition-all duration-500 shadow-sm group-hover:-translate-y-1">
                                    {page.icon}
                                </div>

                                <div>
                                    <h2 className="text-2xl font-serif font-light text-white mb-3 tracking-wide transform transition-transform duration-500 group-hover:-translate-y-1">
                                        {page.title}
                                    </h2>
                                    <p className="text-white/60 text-sm font-light leading-relaxed transform transition-all duration-500 group-hover:text-white/90 group-hover:-translate-y-1">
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

            </div>
        </div>
    );
};

export default Home;