import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { podcastList as mockPodcasts } from '../data/mockData';
import impactLogo from '../assets/Impact Main Logo.png';
import earbud22 from '../assets/earbud 2 2.svg';
import earbud4 from '../assets/earbud 4.svg';
import component17 from '../assets/Component 17.png';

const Podcasts = () => {
    const [podcasts, setPodcasts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [visibleCount, setVisibleCount] = useState(6);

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

    if (loading) {
        return (
            <div className="p-8 flex justify-center items-center min-h-[50vh] bg-[#17135F]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen" style={{ backgroundColor: '#17135F', paddingBottom: '4rem' }}>
            {/* Hero Section */}
            <section
                className="w-full px-6 py-16 md:py-24"
                style={{ background: 'linear-gradient(135deg, #17135F 0%, #241A7A 50%, #2E238F 100%)' }}
            >
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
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
            <section className="max-w-6xl mx-auto px-6 py-12">
                <div className="mb-10">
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

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                    {podcasts.slice(0, visibleCount).map((podcast) => (
                        <a
                            key={podcast.id}
                            href={podcast.link || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col group transition-all duration-300 hover:-translate-y-2 block"
                            style={{
                                backgroundColor: '#1E1772',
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
                    ))}
                </div>

                {/* Bottom Separator & Load More */}
                <div className="mt-12">
                    <div className="w-48 h-[2px] bg-white/80 mb-6"></div>
                    {visibleCount < podcasts.length && (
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
            </section>
        </div>
    );
};

export default Podcasts;
