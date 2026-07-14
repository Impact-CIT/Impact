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
            <div className="pod-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div className="pod-spinner" />
                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@300;400;500;600&display=swap');
                    .pod-page { min-height: 100vh; background: #FAFAFA; font-family: 'Inter', sans-serif; }
                    .pod-spinner {
                        width: 48px; height: 48px; border-radius: 50%;
                        border: 3px solid rgba(35,44,151,0.15);
                        border-top-color: #232C97;
                        animation: pod-spin 0.8s linear infinite;
                    }
                    @keyframes pod-spin { to { transform: rotate(360deg); } }
                `}</style>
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
                            <img src={component17} alt="" className="pod-hero-icon" />
                        </h1>
                        <div className="pod-hero-title-underline" />

                        <div className="pod-hero-actions">
                            <button className="pod-listen-btn">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: '4px' }}>
                                    <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                                Listen Now
                            </button>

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
                        <div className="pod-logo-card">
                            <img src={impactLogo} alt="Impact Logo" className="pod-logo-img" />
                        </div>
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
            <section className="pod-section">
                <div className="pod-list-header">
                    <div>
                        {/* Top line and earbuds row */}
                        <div className="pod-earbud-row">
                            <div className="pod-accent-line" />
                            <div className="pod-earbuds">
                                <img
                                    src={earbud4}
                                    alt="Earbud Left"
                                    className="pod-earbud pod-earbud--left"
                                />
                                <img
                                    src={earbud22}
                                    alt="Earbud Right"
                                    className="pod-earbud pod-earbud--right"
                                />
                            </div>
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
                                href={podcast.link || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="pod-card"
                            >
                                {/* Image */}
                                <div className="pod-card-img-wrap">
                                    <div className="pod-card-img-inner">
                                        <img
                                            src={podcast.image}
                                            alt={podcast.title}
                                            className="pod-card-img"
                                        />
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
                                        <div className="pod-card-duration">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                <polygon points="5 3 19 12 5 21 5 3" />
                                            </svg>
                                            <span>{podcast.duration || '9 min'}</span>
                                        </div>
                                        <span className="pod-card-dot">•</span>
                                        <span className="pod-card-date">{podcast.date || 'Nov 19, 2025'}</span>
                                    </div>

                                    <h3 className="pod-card-title">
                                        {podcast.title}
                                    </h3>

                                    <div className="pod-card-host-wrap">
                                        <p className="pod-card-host">
                                            {podcast.host || 'Impact Creator'}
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
                            <h3 className="pod-empty-title">No podcasts match your search</h3>
                            <p className="pod-empty-desc">
                                We couldn't find any episodes matching "{searchQuery}". Try checking for spelling errors or search for other hosts or topics.
                            </p>
                            <button
                                onClick={() => setSearchQuery('')}
                                className="pod-empty-btn"
                            >
                                Clear search query
                            </button>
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

            {/* ────── SCOPED STYLES ────── */}
            <style>{`
                /* ── Fonts ── */
                @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@300;400;500;600&display=swap');

                /* ── Page root ── */
                .pod-page {
                    min-height: 100vh;
                    background: #FAFAFA;
                    padding-bottom: 80px;
                    font-family: 'Inter', system-ui, -apple-system, sans-serif;
                    color: #1D1D1D;
                }

                /* ── Hero ── */
                .pod-hero {
                    width: 100%;
                    background: linear-gradient(165deg, #E8EAF6 0%, #C5CAE9 30%, #D1D4F0 60%, #E8EAF6 100%);
                    padding: 80px 8% 72px;
                    position: relative;
                    overflow: hidden;
                }
                .pod-hero::before {
                    content: '';
                    position: absolute;
                    top: -100px;
                    right: -100px;
                    width: 450px;
                    height: 450px;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(35,44,151,0.15) 0%, transparent 70%);
                    pointer-events: none;
                }
                .pod-hero::after {
                    content: '';
                    position: absolute;
                    bottom: -80px;
                    left: -60px;
                    width: 350px;
                    height: 350px;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(49,65,201,0.12) 0%, transparent 70%);
                    pointer-events: none;
                }
                .pod-hero-shape {
                    position: absolute;
                    pointer-events: none;
                    border: 2px solid rgba(35,44,151,0.08);
                    border-radius: 50%;
                }
                .pod-hero-shape--1 {
                    width: 180px;
                    height: 180px;
                    top: 12%;
                    right: 5%;
                    animation: pod-float 7s ease-in-out infinite;
                }
                .pod-hero-shape--2 {
                    width: 100px;
                    height: 100px;
                    bottom: 18%;
                    left: 8%;
                    background: rgba(35,44,151,0.03);
                    border-color: rgba(49,65,201,0.1);
                    animation: pod-float 5s ease-in-out infinite reverse;
                }
                .pod-hero-shape--3 {
                    width: 50px;
                    height: 50px;
                    top: 30%;
                    left: 20%;
                    background: rgba(35,44,151,0.05);
                    border-color: rgba(35,44,151,0.1);
                    animation: pod-float 9s ease-in-out infinite;
                }
                .pod-hero-content {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 48px;
                    position: relative;
                    z-index: 2;
                }
                .pod-hero-left {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                }
                .pod-hero-title {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: clamp(36px, 5vw, 52px);
                    font-weight: 600;
                    color: #232C97;
                    line-height: 1.15;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    flex-wrap: wrap;
                    animation: pod-fadeSlideUp 0.9s ease-out;
                }
                .pod-hero-title-accent {
                    font-style: italic;
                }
                .pod-hero-icon {
                    width: 36px;
                    height: 36px;
                    object-fit: contain;
                }
                .pod-hero-title-underline {
                    width: 70px;
                    height: 4px;
                    background: linear-gradient(90deg, #232C97, #3141C9, #5C6BC0);
                    border-radius: 2px;
                    margin-bottom: 8px;
                    animation: pod-fadeSlideUp 1s ease-out;
                }
                .pod-hero-actions {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    animation: pod-fadeSlideUp 1.1s ease-out;
                }
                .pod-listen-btn {
                    padding: 12px 28px;
                    font-family: 'Inter', sans-serif;
                    font-size: 15px;
                    font-weight: 500;
                    background: #232C97;
                    color: #FFFFFF;
                    border: none;
                    border-radius: 22px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 16px rgba(35,44,151,0.25);
                }
                .pod-listen-btn:hover {
                    background: #3141C9;
                    transform: translateY(-2px);
                    box-shadow: 0 8px 24px rgba(35,44,151,0.3);
                }
                .pod-social-link {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    color: #FFFFFF;
                    background: linear-gradient(135deg, #232C97, #3141C9);
                    transition: all 0.3s ease;
                    text-decoration: none;
                    box-shadow: 0 4px 12px rgba(35,44,151,0.2);
                }
                .pod-social-link:hover {
                    background: linear-gradient(135deg, #1A237E, #232C97);
                    transform: scale(1.1);
                    box-shadow: 0 6px 20px rgba(35,44,151,0.3);
                }
                .pod-hero-right {
                    flex: 0 0 auto;
                    display: flex;
                    justify-content: flex-end;
                }
                .pod-logo-card {
                    width: 280px;
                    height: 280px;
                    border-radius: 24px;
                    overflow: hidden;
                    background: linear-gradient(135deg, #1A237E 0%, #232C97 40%, #3141C9 100%);
                    box-shadow: 0 20px 60px rgba(35,44,151,0.25);
                    animation: pod-fadeSlideUp 1s ease-out;
                    border: 2px solid rgba(255,255,255,0.1);
                    position: relative;
                }
                .pod-logo-card::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    border-radius: 24px;
                    background: linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.05) 100%);
                    pointer-events: none;
                }
                .pod-logo-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                /* ── Section ── */
                .pod-section {
                    width: 84%;
                    max-width: 1200px;
                    margin: 0 auto;
                    padding-top: 40px;
                }

                /* ── Blue Divider ── */
                .pod-blue-divider {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    padding: 40px 0 0;
                    width: 84%;
                    max-width: 1200px;
                    margin: 0 auto;
                }
                .pod-blue-divider-line {
                    height: 2px;
                    width: 60px;
                    background: linear-gradient(90deg, transparent, #232C97, transparent);
                    border-radius: 1px;
                }
                .pod-blue-divider-diamond {
                    width: 10px;
                    height: 10px;
                    background: #232C97;
                    transform: rotate(45deg);
                    border-radius: 2px;
                    box-shadow: 0 0 8px rgba(35,44,151,0.3);
                }

                /* ── List Header ── */
                .pod-list-header {
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                    margin-bottom: 40px;
                }
                @media (min-width: 768px) {
                    .pod-list-header {
                        flex-direction: row;
                        align-items: flex-end;
                        justify-content: space-between;
                    }
                }
                .pod-earbud-row {
                    display: flex;
                    align-items: center;
                    width: fit-content;
                    margin-bottom: 8px;
                }
                .pod-accent-line {
                    width: 200px;
                    height: 3px;
                    background: linear-gradient(90deg, #232C97, #3141C9);
                    border-radius: 2px;
                }
                .pod-earbuds {
                    display: flex;
                    align-items: flex-end;
                    margin-left: -4px;
                    margin-bottom: -18px;
                    gap: -12px;
                }
                .pod-earbud {
                    object-fit: contain;
                }
                .pod-earbud--left {
                    width: 56px;
                    height: 56px;
                    transform: rotate(-20deg);
                }
                .pod-earbud--right {
                    width: 40px;
                    height: 40px;
                    transform: rotate(15deg);
                    margin-top: 4px;
                    margin-left: -12px;
                }
                .pod-list-title {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 48px;
                    font-weight: 600;
                    color: #232C97;
                    letter-spacing: 0.01em;
                }

                /* ── Search ── */
                .pod-search-wrap {
                    position: relative;
                    width: 100%;
                    max-width: 380px;
                }
                .pod-search-icon {
                    position: absolute;
                    left: 16px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #232C97;
                    opacity: 0.4;
                    pointer-events: none;
                    transition: opacity 0.2s;
                }
                .pod-search-wrap:focus-within .pod-search-icon {
                    opacity: 0.8;
                }
                .pod-search-input {
                    width: 100%;
                    padding: 12px 40px 12px 44px;
                    font-family: 'Inter', sans-serif;
                    font-size: 14px;
                    color: #1D1D1D;
                    background: #FFFFFF;
                    border: 2px solid rgba(35,44,151,0.1);
                    border-radius: 16px;
                    outline: none;
                    transition: all 0.3s ease;
                    box-shadow: 0 2px 8px rgba(35,44,151,0.04);
                }
                .pod-search-input::placeholder {
                    color: #999;
                }
                .pod-search-input:focus {
                    border-color: #232C97;
                    box-shadow: 0 0 0 3px rgba(35,44,151,0.08);
                }
                .pod-search-clear {
                    position: absolute;
                    right: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #666;
                    background: none;
                    border: none;
                    cursor: pointer;
                    display: flex;
                    padding: 4px;
                    border-radius: 50%;
                    transition: all 0.2s;
                }
                .pod-search-clear:hover {
                    color: #232C97;
                    background: rgba(35,44,151,0.06);
                }

                /* ── Podcast Grid ── */
                .pod-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 25px;
                }

                /* ── Podcast Card ── */
                .pod-card {
                    display: flex;
                    flex-direction: column;
                    background: linear-gradient(180deg, #EFF1FA 0%, #E0E4F7 100%);
                    border: 1px solid rgba(121, 134, 203, 0.25);
                    border-radius: 24px;
                    overflow: hidden;
                    text-decoration: none;
                    color: inherit;
                    transition: all 0.4s ease;
                    box-shadow: 0 4px 16px rgba(121, 134, 203, 0.06);
                    border-top: 3px solid #7986CB;
                    position: relative;
                }
                .pod-card::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    right: 0;
                    width: 120px;
                    height: 120px;
                    background: radial-gradient(circle at top right, rgba(121, 134, 203, 0.06) 0%, transparent 70%);
                    pointer-events: none;
                    z-index: 1;
                }
                .pod-card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 50px rgba(121, 134, 203, 0.12);
                    border-color: rgba(121, 134, 203, 0.4);
                    background: linear-gradient(180deg, #E2E6F5 0%, #D2D7F2 100%);
                }

                /* Card Image */
                .pod-card-img-wrap {
                    padding: 16px 16px 0;
                }
                .pod-card-img-inner {
                    position: relative;
                    width: 100%;
                    aspect-ratio: 1;
                    overflow: hidden;
                    border-radius: 16px;
                }
                .pod-card-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.5s ease;
                }
                .pod-card:hover .pod-card-img {
                    transform: scale(1.06);
                }
                .pod-card-play {
                    position: absolute;
                    bottom: 12px;
                    right: 12px;
                    width: 42px;
                    height: 42px;
                    border-radius: 50%;
                    background: #FFFFFF;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 4px 16px rgba(92, 107, 192, 0.2);
                    opacity: 0;
                    transform: translateY(8px);
                    transition: all 0.3s ease;
                }
                .pod-card:hover .pod-card-play {
                    opacity: 1;
                    transform: translateY(0);
                }

                /* Card Content */
                .pod-card-content {
                    padding: 12px 20px 24px;
                    display: flex;
                    flex-direction: column;
                    flex-grow: 1;
                }
                .pod-card-meta {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 13px;
                    margin-bottom: 12px;
                }
                .pod-card-duration {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 4px 12px;
                    border-radius: 20px;
                    background: rgba(255, 255, 255, 0.65);
                    border: 1px solid rgba(121, 134, 203, 0.2);
                    color: #232C97;
                    font-weight: 500;
                    font-size: 12px;
                }
                .pod-card-dot {
                    color: rgba(121, 134, 203, 0.4);
                }
                .pod-card-date {
                    color: #5C68A6;
                    font-size: 13px;
                }
                .pod-card-title {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 22px;
                    font-weight: 600;
                    color: #232C97;
                    line-height: 1.3;
                    margin-bottom: 8px;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
                .pod-card-host-wrap {
                    margin-top: auto;
                    padding-top: 8px;
                }
                .pod-card-host {
                    font-family: 'Inter', sans-serif;
                    font-size: 13px;
                    font-weight: 600;
                    color: #3141C9;
                    letter-spacing: 0.02em;
                }

                /* ── Empty State ── */
                .pod-empty {
                    grid-column: 1 / -1;
                    padding: 64px 16px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    border-radius: 24px;
                    background: #FFFFFF;
                    border: 2px dashed rgba(35,44,151,0.12);
                }
                .pod-empty-icon {
                    width: 64px;
                    height: 64px;
                    border-radius: 50%;
                    background: rgba(35,44,151,0.08);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 16px;
                    color: #232C97;
                }
                .pod-empty-title {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 22px;
                    font-weight: 600;
                    color: #232C97;
                    margin-bottom: 8px;
                }
                .pod-empty-desc {
                    font-size: 14px;
                    color: #666666;
                    max-width: 420px;
                    margin-bottom: 24px;
                    line-height: 1.6;
                }
                .pod-empty-btn {
                    padding: 10px 24px;
                    font-family: 'Inter', sans-serif;
                    font-size: 14px;
                    font-weight: 500;
                    background: #232C97;
                    color: #FFFFFF;
                    border: none;
                    border-radius: 16px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                .pod-empty-btn:hover {
                    background: #3141C9;
                }

                /* ── Load More ── */
                .pod-load-more-wrap {
                    margin-top: 48px;
                }
                .pod-separator {
                    width: 200px;
                    height: 3px;
                    background: linear-gradient(90deg, #232C97, #3141C9);
                    border-radius: 2px;
                    margin-bottom: 24px;
                }
                .pod-load-more-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    padding: 12px 28px;
                    font-family: 'Inter', sans-serif;
                    font-size: 14px;
                    font-weight: 500;
                    background: #FFFFFF;
                    color: #232C97;
                    border: 2px solid rgba(35,44,151,0.15);
                    border-radius: 16px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 2px 8px rgba(35,44,151,0.06);
                }
                .pod-load-more-btn:hover {
                    background: #232C97;
                    color: #FFFFFF;
                    border-color: #232C97;
                    box-shadow: 0 8px 24px rgba(35,44,151,0.2);
                }

                /* ── Animations ── */
                @keyframes pod-fadeSlideUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes pod-float {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50%      { transform: translateY(-12px) rotate(2deg); }
                }

                /* ── Responsive ── */
                @media (max-width: 1024px) {
                    .pod-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }
                @media (max-width: 768px) {
                    .pod-section {
                        width: 92%;
                    }
                    .pod-hero {
                        padding: 60px 6% 56px;
                    }
                    .pod-hero-content {
                        flex-direction: column;
                        text-align: center;
                    }
                    .pod-hero-left {
                        align-items: center;
                    }
                    .pod-hero-title {
                        justify-content: center;
                    }
                    .pod-hero-actions {
                        justify-content: center;
                    }
                    .pod-hero-right {
                        justify-content: center;
                    }
                    .pod-logo-card {
                        width: 220px;
                        height: 220px;
                    }
                    .pod-grid {
                        grid-template-columns: 1fr;
                    }
                    .pod-list-title {
                        font-size: 36px;
                    }
                    .pod-search-wrap {
                        max-width: 100%;
                    }
                }
            `}</style>
        </div>
    );
};

export default Podcasts;
