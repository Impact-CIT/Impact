import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { podcastList as mockPodcasts } from '../data/mockData';
import impactLogo from '../assets/Impact Main Logo.png';
import earbud22 from '../assets/earbud 2 2.svg';
import earbud4 from '../assets/earbud 4.svg';
import component17 from '../assets/Component 17.png';
import HeroVisualizer from '../components/HeroVisualizer';

const Podcasts = () => {
    const [podcasts, setPodcasts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [visibleCount, setVisibleCount] = useState(6);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        document.title = "Latest Podcasts - Impact";

        const fetchPodcasts = async () => {
            try {
                setLoading(true);
                const { data, error } = await supabase
                    .from('podcasts')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (error) throw error;

                if (data && data.length > 0) {
                    const mappedData = data.map(item => {
                        let formattedDate = 'Nov 19, 2025';
                        if (item.created_at) {
                            try {
                                formattedDate = new Date(item.created_at).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                });
                            } catch (e) {
                                // Fallback
                            }
                        }
                        return {
                            id: item.id,
                            title: item.title,
                            host: item.host,
                            description: item.description || '',
                            image: item.image_url,
                            link: item.audio_link,
                            duration: item.duration,
                            date: formattedDate
                        };
                    });
                    setPodcasts(mappedData);
                } else {
                    // Fallback if table is empty
                    setPodcasts(mockPodcasts);
                }
            } catch (err) {
                console.error('Error fetching podcasts:', err.message);
                setPodcasts(mockPodcasts);
            } finally {
                setLoading(false);
            }
        };

        fetchPodcasts();
    }, []);

    const handleLoadMore = () => {
        setVisibleCount(prev => prev + 6);
    };

    useEffect(() => {
        setVisibleCount(6);
    }, [searchQuery]);

    const filteredPodcasts = podcasts.filter(podcast => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        return (
            (podcast.title && podcast.title.toLowerCase().includes(query)) ||
            (podcast.host && podcast.host.toLowerCase().includes(query)) ||
            (podcast.description && podcast.description.toLowerCase().includes(query))
        );
    });

    if (loading) {
        return (
            <div className="p-8 flex justify-center items-center min-h-[50vh] bg-bg-dark">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen" style={{ background: 'linear-gradient(to bottom, #1A0A3E 0%, #282D9B 50%, #1A0A3E 100%)', paddingBottom: '4rem' }}>
            {/* Hero Section */}
            <section
                className="w-full px-6 py-16 md:py-24 bg-transparent relative overflow-hidden"
            >
                {/* Animated Music Visualizer Background */}
                <HeroVisualizer />

                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
                    {/* Left Side */}
                    <div className="flex-1 space-y-6">
                        <h1 className="text-4xl md:text-5xl font-serif italic font-normal tracking-wide flex items-center gap-2 flex-wrap" style={{ color: 'rgba(255, 255, 255, 0.55)' }} >
                            Where ideas make an impact
                            <img src={component17} alt="" className="w-8 h-8 md:w-10 md:h-10 object-contain inline-block" />
                        </h1>

                        <div className="flex items-center gap-4 pt-4">
                            <button
                                className="px-6 py-3 font-medium transition-all hover:bg-white/30 backdrop-blur-md"
                                style={{
                                    backgroundColor: 'rgba(255,255,255,0.25)',
                                    color: '#FFFFFF',
                                    borderRadius: '20px'
                                }}
                            >
                                Listen Now
                            </button>

                            {/* Spotify Icon */}
                            <a href="https://open.spotify.com/show/4RQebAafH7EnYFVUi6JRPW?si=82720ad7fbd1413f" target="_blank" rel="noopener noreferrer" className="p-3 rounded-full hover:bg-white/10 transition-colors">
                                <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.84.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.84.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.239.54-.959.72-1.56.3z" />
                                </svg>
                            </a>

                            {/* YouTube Icon */}
                            <a href="https://www.youtube.com/@Impact_StudentCommunity" target="_blank" rel="noopener noreferrer" className="p-3 rounded-full hover:bg-white/10 transition-colors">
                                <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Right Side - Logo Card */}
                    <div className="flex-1 w-full max-w-md flex justify-center md:justify-end">
                        <div
                            className="w-full aspect-square flex flex-col items-center justify-center shadow-2xl overflow-hidden"
                            style={{
                                backgroundColor: '#3141C9',
                                borderRadius: '18px',
                                maxWidth: '300px',
                                maxHeight: '300px'
                            }}
                        >
                            <img src={impactLogo} alt="Impact Logo" className="w-full h-full object-cover" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Latest Podcasts Section */}
            <section className="max-w-7xl mx-auto px-0 py-12">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
                    <div>
                        {/* Top line and earbuds row */}
                        <div className="flex items-center mb-2" style={{ width: 'fit-content' }}>
                            <div className="h-[2px] bg-white/85" style={{ width: '220px' }}></div>
                            <div className="flex items-end -space-x-3 relative" style={{ marginLeft: '-4px', marginBottom: '-18px' }}>
                                <img
                                    src={earbud4}
                                    alt="Earbud Left"
                                    className="w-14 h-14 object-contain"
                                    style={{ transform: 'rotate(-20deg)' }}
                                />
                                <img
                                    src={earbud22}
                                    alt="Earbud Right"
                                    className="w-10 h-10 object-contain"
                                    style={{ transform: 'rotate(15deg)', marginTop: '4px' }}
                                />
                            </div>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-serif font-normal text-white tracking-wide">
                            Latest podcasts
                        </h2>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full md:w-80 lg:w-96 group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-white/50 group-focus-within:text-white/80 transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search podcasts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-11 pr-10 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/30 backdrop-blur-md transition-all duration-300 hover:bg-white/10 text-sm"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/45 hover:text-white/80 transition-colors duration-200"
                                aria-label="Clear search"
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                    {filteredPodcasts.length > 0 ? (
                        filteredPodcasts.slice(0, visibleCount).map((podcast) => (
                            <a
                                key={podcast.id}
                                href={podcast.link || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex flex-col group transition-all duration-300 hover:-translate-y-2 block"
                                style={{
                                    backgroundColor: 'rgba(99, 91, 190, 0.35)',
                                    backdropFilter: 'blur(16px)',
                                    border: '1px solid rgba(255, 255, 255, 0.12)',
                                    borderRadius: '16px',
                                    overflow: 'hidden',
                                    boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.4)'
                                }}
                            >
                                {/* Image */}
                                <div className="p-4">
                                    <div className="w-full aspect-square overflow-hidden rounded-xl">
                                        <img
                                            src={podcast.image}
                                            alt={podcast.title}
                                            className="w-full h-full object-cover rounded-xl transition-transform duration-300 group-hover:scale-105"
                                        />
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="px-5 pb-6 pt-1 flex flex-col flex-grow">
                                    {/* Metadata Row */}
                                    <div className="flex items-center gap-2.5 text-xs md:text-sm mb-4">
                                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/5 text-white/90 font-medium">
                                            <svg className="w-3 h-3 text-white fill-none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                <polygon points="5 3 19 12 5 21 5 3"></polygon>
                                            </svg>
                                            <span>{podcast.duration || '9 min'}</span>
                                        </div>
                                        <span className="text-white/30">•</span>
                                        <span className="text-white/50">{podcast.date || 'Nov 19, 2025'}</span>
                                    </div>

                                    <h3 className="text-xl font-serif font-semibold leading-snug text-white mb-2 line-clamp-2">
                                        {podcast.title}
                                    </h3>

                                    <div className="mt-auto pt-2">
                                        <p className="text-sm font-medium tracking-wide text-[#CDBC9A]">
                                            {podcast.host || 'Impact Creator'}
                                        </p>
                                    </div>
                                </div>
                            </a>
                        ))
                    ) : (
                        <div className="col-span-full py-16 px-4 flex flex-col items-center justify-center text-center rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md">
                            <div className="p-4 rounded-full bg-white/10 mb-4 animate-pulse">
                                <svg className="w-12 h-12 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-serif font-semibold text-white mb-2">No podcasts match your search</h3>
                            <p className="text-white/60 text-sm max-w-md mb-6">
                                We couldn't find any episodes matching "{searchQuery}". Try checking for spelling errors or search for other hosts or topics.
                            </p>
                            <button
                                onClick={() => setSearchQuery('')}
                                className="px-6 py-2.5 bg-white/15 hover:bg-white/25 text-white font-medium rounded-xl border border-white/5 transition-all duration-200 text-sm"
                            >
                                Clear search query
                            </button>
                        </div>
                    )}
                </div>

                {/* Bottom Separator & Load More */}
                {filteredPodcasts.length > 0 && (
                    <div className="mt-12">
                        <div className="w-48 h-[2px] bg-white/80 mb-6"></div>
                        {visibleCount < filteredPodcasts.length && (
                            <div className="flex justify-start">
                                <button
                                    onClick={handleLoadMore}
                                    className="flex items-center gap-2 px-6 py-3 font-medium transition-all duration-200 bg-white/10 hover:bg-white/20 border border-white/5 text-white rounded-xl"
                                >
                                    <svg className="w-3.5 h-3.5 text-white fill-none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                                    </svg>
                                    <span>Load More Episodes</span>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Podcasts;
