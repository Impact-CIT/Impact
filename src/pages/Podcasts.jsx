import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import HeroVisualizer from '../components/HeroVisualizer';
import '../styles/podcast.css';

const Podcasts = () => {
    const [podcasts, setPodcasts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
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

                setPodcasts((data || []).map(item => ({
                    id: item.id,
                    title: item.title,
                    host: item.host,
                    description: item.description,
                    image: item.image_url,
                    link: item.spotify_link,
                    duration: item.duration,
                    date: item.created_at && !Number.isNaN(Date.parse(item.created_at))
                        ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : null
                })));
            } catch (err) {
                console.error('Error fetching podcasts:', err.message);
                setLoadError(true);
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
            <div className="pod-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div className="pod-spinner" />
            </div>
        );
    }

    return (
        <div className="pod-page">
            {/* ────── Hero Section ────── */}
            <section className="pod-hero">
                <HeroVisualizer />
                {/* Decorative shapes */}
                <div className="pod-hero-shape pod-hero-shape--1" />
                <div className="pod-hero-shape pod-hero-shape--2" />
                <div className="pod-hero-shape pod-hero-shape--3" />

                <div className="pod-hero-content">
                    {/* Left Side */}
                    <div className="pod-hero-left">
                        <h1 className="pod-hero-title">
                            Where ideas make an
                            <span className="pod-hero-title-accent"> impact</span>

                        </h1>
                        <div className="pod-hero-title-underline" />

                        <div className="pod-hero-actions">
                            <a href="#podcast-list" className="pod-listen-btn">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: '4px' }}>
                                    <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                                Listen Now
                            </a>

                            {/* Spotify Icon */}
                            <a href="https://open.spotify.com/show/4RQebAafH7EnYFVUi6JRPW?si=82720ad7fbd1413f" target="_blank" rel="noopener noreferrer" className="pod-social-link">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.84.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.84.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.239.54-.959.72-1.56.3z" />
                                </svg>
                            </a>

                            {/* YouTube Icon */}
                            <a href="https://www.youtube.com/@Impact_StudentCommunity" target="_blank" rel="noopener noreferrer" className="pod-social-link">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Right Side - Logo Card */}
                    <div className="pod-hero-right">
                        <div className="pod-logo-card"><span className="pod-logo-img">IMPACT</span></div>
                    </div>
                </div>
            </section>

            {/* ────── Blue Section Divider ────── */}
            <div className="pod-blue-divider">
                <div className="pod-blue-divider-line" />
                <div className="pod-blue-divider-diamond" />
                <div className="pod-blue-divider-line" />
            </div>

            {/* ────── Latest Podcasts Section ────── */}
            <section id="podcast-list" className="pod-section">
                <div className="pod-list-header">
                    <div>
                        {/* Top line and earbuds row */}
                        <div className="pod-earbud-row">
                            <div className="pod-accent-line" />

                        </div>
                        <h2 className="pod-list-title">
                            Latest podcasts
                        </h2>
                    </div>

                    {/* Search Bar */}
                    <div className="pod-search-wrap">
                        <div className="pod-search-icon">
                            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search podcasts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pod-search-input"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="pod-search-clear"
                                aria-label="Clear search"
                            >
                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>

                <div className="pod-grid">
                    {filteredPodcasts.length > 0 ? (
                        filteredPodcasts.slice(0, visibleCount).map((podcast) => (
                            <a
                                key={podcast.id}
                                href={podcast.link || undefined}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="pod-card"
                            >
                                {/* Image */}
                                <div className="pod-card-img-wrap">
                                    <div className="pod-card-img-inner">
                                        {podcast.image && <img src={podcast.image} alt={podcast.title || 'Podcast cover'} className="pod-card-img" />}
                                        {/* Play overlay */}
                                        <div className="pod-card-play">
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="#5C6BC0">
                                                <polygon points="5 3 19 12 5 21 5 3" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="pod-card-content">
                                    {/* Metadata Row */}
                                    <div className="pod-card-meta">
                                        {podcast.duration && <div className="pod-card-duration">{podcast.duration}</div>}
                                        {podcast.duration && podcast.date && <span className="pod-card-dot">•</span>}
                                        {podcast.date && <span className="pod-card-date">{podcast.date}</span>}
                                    </div>

                                    <h3 className="pod-card-title">
                                        {podcast.title}
                                    </h3>

                                    {podcast.description && <p className="pod-card-description">{podcast.description}</p>}
                                    <div className="pod-card-host-wrap">
                                        <p className="pod-card-host">
                                            {podcast.host}
                                        </p>
                                    </div>
                                </div>
                            </a>
                        ))
                    ) : (
                        <div className="pod-empty">
                            <div className="pod-empty-icon">
                                <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <h3 className="pod-empty-title">{loadError ? 'Unable to load podcasts' : searchQuery ? 'No podcasts match your search' : 'No podcasts available yet'}</h3>
                            <p className="pod-empty-desc">
                                {loadError ? 'Please try again later.' : searchQuery ? 'Try another search term.' : 'Check back soon for new episodes.'}
                            </p>
                            {searchQuery && <button onClick={() => setSearchQuery('')} className="pod-empty-btn">Clear search query</button>}
                        </div>
                    )}
                </div>

                {/* Bottom Separator & Load More */}
                {filteredPodcasts.length > 0 && (
                    <div className="pod-load-more-wrap">
                        <div className="pod-separator" />
                        {visibleCount < filteredPodcasts.length && (
                            <button
                                onClick={handleLoadMore}
                                className="pod-load-more-btn"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                                <span>Load More Episodes</span>
                            </button>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Podcasts;
