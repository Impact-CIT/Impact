import React, { useState, useEffect, useRef } from 'react';
import impactLogo from '../assets/Impact Main Logo.png';
import eventCollab from '../assets/life-at-impact/event_collaboration.png';
import btsPodcast from '../assets/life-at-impact/bts_podcast.png';
import communityMeetup from '../assets/life-at-impact/community_meetup.png';
import btsProduction from '../assets/life-at-impact/bts_production.png';
import outdoorCelebration from '../assets/life-at-impact/outdoor_celebration.png';
import brainstormSession from '../assets/life-at-impact/brainstorm_session.png';
import '../styles/life-at-impact.css';

/* ───────── gallery data ───────── */
const galleryItems = [
    {
        id: 1,
        image: eventCollab,
        title: 'Late Night Planning Sessions',
        category: 'Team Life',
        span: 'tall',
    },
    {
        id: 2,
        image: btsPodcast,
        title: 'Podcast Recording Day',
        category: 'Behind the Scenes',
        span: 'normal',
    },
    {
        id: 3,
        image: communityMeetup,
        title: 'The Crowd We Built',
        category: 'Candid',
        span: 'wide',
    },
    {
        id: 4,
        image: btsProduction,
        title: 'Setting Up the Stage',
        category: 'Behind the Scenes',
        span: 'normal',
    },
    {
        id: 5,
        image: outdoorCelebration,
        title: 'Post-Event Celebrations',
        category: 'Team Life',
        span: 'tall',
    },
    {
        id: 6,
        image: brainstormSession,
        title: 'Strategy Whiteboard Wars',
        category: 'Behind the Scenes',
        span: 'normal',
    },
];

/* ───────── values data ───────── */
const values = [
    {
        icon: (
            <svg className="lai-value-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.456-2.456L14.25 6l1.035-.259a3.375 3.375 0 002.456-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
            </svg>
        ),
        title: 'Create & Innovate',
        description: 'From professional conferences to podcasts, we build experiences that shape careers and spark industry conversations.',
    },
    {
        icon: (
            <svg className="lai-value-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
            </svg>
        ),
        title: 'Professional Growth',
        description: 'Under the Career Development Cell, we bridge the gap between academia and industry through real-world exposure.',
    },
    {
        icon: (
            <svg className="lai-value-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.58-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
            </svg>
        ),
        title: 'Push Boundaries',
        description: 'From Agile conferences to leadership summits — every event is a chance to level up and redefine what students can achieve.',
    },
    {
        icon: (
            <svg className="lai-value-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
        ),
        title: 'Have Fun',
        description: 'Work hard, celebrate harder. Behind every professional event is a team that knows how to enjoy the journey.',
    },
];

/* ───────── stats data ───────── */
const stats = [
    { number: '5+', label: 'Verticals' },
    { number: '200+', label: 'Community Members' },
    { number: '30+', label: 'Podcast Episodes' },
    { number: '∞', label: 'Memories Made' },
];

/* ───────── roles marquee data ───────── */
const roles = [
    'Content Creators', 'Podcast Hosts', 'Event Managers', 'Designers',
    'Video Editors', 'Social Media', 'PR & Outreach', 'Tech Team',
    'Magazine Writers', 'Photographers', 'Speakers', 'Strategists',
];

/* ───────── day-in-the-life timeline ───────── */
const timeline = [
    {
        time: 'Ideation',
        title: 'It all starts with a wild idea',
        description: 'Brainstorming sessions, sticky notes everywhere, and a whiteboard that never stays clean.',
        emoji: '💡',
    },
    {
        time: 'Planning',
        title: 'From chaos to blueprint',
        description: 'Task boards, role assignments, and enough Google Docs to crash a server.',
        emoji: '📋',
    },
    {
        time: 'Execution',
        title: 'Lights, camera, Impact!',
        description: 'Setting up venues, recording podcasts, designing posters — the hustle is real.',
        emoji: '🎬',
    },
    {
        time: 'Showtime',
        title: 'The moment it all comes together',
        description: 'When months of work meet an auditorium full of energy. Pure magic.',
        emoji: '🚀',
    },
    {
        time: 'After Party',
        title: 'The memories we keep',
        description: 'Post-event photos, team dinners, and reliving the best moments on loop.',
        emoji: '🎉',
    },
];

/* ───────── main component ───────── */
const LifeAtImpact = () => {
    const [activeFilter, setActiveFilter] = useState('All');
    const [lightboxImage, setLightboxImage] = useState(null);
    const [visibleItems, setVisibleItems] = useState(new Set());
    const observerRefs = useRef([]);

    useEffect(() => {
        document.title = 'Life at Impact — Behind the Scenes';
    }, []);

    /* intersection observer for scroll-reveal */
    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setVisibleItems(prev => new Set(prev).add(entry.target.dataset.idx));
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
        );
        observerRefs.current.forEach(el => el && observer.observe(el));
        return () => observer.disconnect();
    }, [activeFilter]);

    const filtered =
        activeFilter === 'All'
            ? galleryItems
            : galleryItems.filter(item => item.category === activeFilter);

    const filters = ['All', 'Behind the Scenes', 'Team Life', 'Candid'];

    return (
        <div className="lai-page">
            {/* ────── HERO SECTION ────── */}
            <section className="lai-hero">
                {/* Decorative blue shapes */}
                <div className="lai-hero-shape lai-hero-shape--1" />
                <div className="lai-hero-shape lai-hero-shape--2" />
                <div className="lai-hero-shape lai-hero-shape--3" />

                <div className="lai-hero-inner">
                    <h1 className="lai-hero-title">
                        Life at{' '}
                        <span className="lai-hero-title-accent">
                            • Impact
                        </span>
                    </h1>
                    <div className="lai-hero-title-underline" />

                    <p className="lai-hero-desc">
                        A student community under the Career Development Cell — where professional events meet creative energy, and every moment becomes a story worth telling.
                    </p>

                    {/* scroll indicator */}
                    <div className="lai-scroll-indicator">
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#232C97" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                        </svg>
                    </div>
                </div>
            </section>



            {/* ────── Blue Section Divider ────── */}
            <div className="lai-blue-divider">
                <div className="lai-blue-divider-line" />
                <div className="lai-blue-divider-diamond" />
                <div className="lai-blue-divider-line" />
            </div>

            {/* ────── GALLERY SECTION ────── */}
            <section className="lai-section">
                {/* section header */}
                <div className="lai-section-header">
                    <div>
                        <div className="lai-section-tag-row">
                            <div className="lai-section-tag-line" />
                            <span className="lai-section-tag">
                                Our Moments
                            </span>
                        </div>
                        <h2 className="lai-section-title">
                            Captured memories
                        </h2>
                        <p className="lai-section-desc">
                            The unfiltered, unscripted side of what goes into every Impact project.
                        </p>
                    </div>

                    {/* filter pills */}
                    <div className="lai-filters">
                        {filters.map(f => (
                            <button
                                key={f}
                                onClick={() => setActiveFilter(f)}
                                className={`lai-filter-pill ${activeFilter === f ? 'lai-filter-pill--active' : ''}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* masonry grid */}
                <div className="lai-gallery-grid">
                    {filtered.map((item, idx) => (
                        <div
                            key={item.id}
                            ref={el => (observerRefs.current[idx] = el)}
                            data-idx={idx}
                            className={`lai-gallery-item ${
                                item.span === 'tall' ? 'lai-gallery-item--tall' : ''
                            } ${item.span === 'wide' ? 'lai-gallery-item--wide' : ''}`}
                            style={{
                                opacity: visibleItems.has(String(idx)) ? 1 : 0,
                                transform: visibleItems.has(String(idx)) ? 'translateY(0)' : 'translateY(40px)',
                            }}
                            onClick={() => setLightboxImage(item)}
                        >
                            <img
                                src={item.image}
                                alt={item.title}
                                className="lai-gallery-img"
                            />

                            {/* overlay */}
                            <div className="lai-gallery-overlay">
                                <span className="lai-gallery-category">
                                    {item.category}
                                </span>
                                <h3 className="lai-gallery-card-title">{item.title}</h3>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ────── Blue Section Divider ────── */}
            <div className="lai-blue-divider">
                <div className="lai-blue-divider-line" />
                <div className="lai-blue-divider-diamond" />
                <div className="lai-blue-divider-line" />
            </div>

            {/* ────── VALUES SECTION ────── */}
            <section className="lai-section lai-section--blue-bg">
                <div className="lai-section-header lai-section-header--center">
                    <div className="lai-section-tag-row lai-section-tag-row--center">
                        <div className="lai-section-tag-line" />
                        <span className="lai-section-tag">
                            What Drives Us
                        </span>
                        <div className="lai-section-tag-line" />
                    </div>
                    <h2 className="lai-section-title">
                        Our DNA
                    </h2>
                </div>

                <div className="lai-values-grid">
                    {values.map((v, i) => (
                        <div key={i} className="lai-value-card">
                            <div className="lai-value-number">{String(i + 1).padStart(2, '0')}</div>
                            <div className="lai-value-icon-wrap">
                                {v.icon}
                            </div>
                            <h3 className="lai-value-title">{v.title}</h3>
                            <p className="lai-value-desc">
                                {v.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ────── Blue Section Divider ────── */}
            <div className="lai-blue-divider">
                <div className="lai-blue-divider-line" />
                <div className="lai-blue-divider-diamond" />
                <div className="lai-blue-divider-line" />
            </div>

            {/* ────── ROLES MARQUEE ────── */}
            <section className="lai-section lai-roles-section">
                <div className="lai-section-header lai-section-header--center">
                    <div className="lai-section-tag-row lai-section-tag-row--center">
                        <div className="lai-section-tag-line" />
                        <span className="lai-section-tag">
                            The People
                        </span>
                        <div className="lai-section-tag-line" />
                    </div>
                    <h2 className="lai-section-title">
                        It takes a village
                    </h2>
                    <p className="lai-section-desc" style={{ maxWidth: '520px', margin: '12px auto 0' }}>
                        Designers, editors, hosts, strategists — here's who makes Impact, Impact.
                    </p>
                </div>

                {/* scrolling row 1 */}
                <div className="lai-marquee-row" style={{ animation: 'lai-marquee-left 30s linear infinite' }}>
                    {[...roles, ...roles].map((role, i) => (
                        <div key={`a-${i}`} className="lai-marquee-pill">
                            {role}
                        </div>
                    ))}
                </div>
                {/* scrolling row 2 (reverse) */}
                <div className="lai-marquee-row" style={{ animation: 'lai-marquee-right 35s linear infinite', marginTop: '12px' }}>
                    {[...roles.slice().reverse(), ...roles.slice().reverse()].map((role, i) => (
                        <div key={`b-${i}`} className="lai-marquee-pill lai-marquee-pill--alt">
                            {role}
                        </div>
                    ))}
                </div>
            </section>

            {/* ────── Blue Section Divider ────── */}
            <div className="lai-blue-divider">
                <div className="lai-blue-divider-line" />
                <div className="lai-blue-divider-diamond" />
                <div className="lai-blue-divider-line" />
            </div>

            {/* ────── DAY IN THE LIFE TIMELINE ────── */}
            <section className="lai-section lai-timeline-section">
                <div className="lai-section-header lai-section-header--center">
                    <div className="lai-section-tag-row lai-section-tag-row--center">
                        <div className="lai-section-tag-line" />
                        <span className="lai-section-tag">
                            How It Happens
                        </span>
                        <div className="lai-section-tag-line" />
                    </div>
                    <h2 className="lai-section-title">
                        From idea to impact
                    </h2>
                </div>

                <div className="lai-timeline">
                    {/* vertical line */}
                    <div className="lai-timeline-line" />

                    {timeline.map((item, i) => (
                        <div
                            key={i}
                            className={`lai-timeline-item ${i % 2 !== 0 ? 'lai-timeline-item--reverse' : ''}`}
                        >
                            {/* dot on the line */}
                            <div className="lai-timeline-dot">
                                <span className="lai-timeline-dot-num">{i + 1}</span>
                            </div>

                            {/* content card */}
                            <div className={`lai-timeline-card ${i % 2 === 0 ? 'lai-timeline-card--left' : 'lai-timeline-card--right'}`}>
                                <div className="lai-timeline-card-header">
                                    <span className="lai-timeline-emoji">{item.emoji}</span>
                                    <span className="lai-timeline-phase">
                                        {item.time}
                                    </span>
                                </div>
                                <h3 className="lai-timeline-card-title">{item.title}</h3>
                                <p className="lai-timeline-card-desc">
                                    {item.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ────── Blue Section Divider ────── */}
            <div className="lai-blue-divider">
                <div className="lai-blue-divider-line" />
                <div className="lai-blue-divider-diamond" />
                <div className="lai-blue-divider-line" />
            </div>

            {/* ────── CTA / JOIN SECTION ────── */}
            <section className="lai-section">
                <div className="lai-cta-card">
                    {/* decorative circles */}
                    <div className="lai-cta-deco lai-cta-deco--tr" />
                    <div className="lai-cta-deco lai-cta-deco--bl" />

                    <div className="lai-cta-content">
                        <img
                            src={impactLogo}
                            alt="Impact Logo"
                            className="lai-cta-logo"
                        />
                        <h2 className="lai-cta-title">
                            Want to be part of the story?
                        </h2>
                        <p className="lai-cta-desc">
                            Join Impact under the Career Development Cell and help us organise professional events, create content, and build a community that shapes careers.
                        </p>
                        <a
                            href="https://www.instagram.com/impact_studentcommunity/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="lai-cta-btn"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                            </svg>
                            Connect with Us
                        </a>
                    </div>
                </div>
            </section>

            {/* ────── LIGHTBOX ────── */}
            {lightboxImage && (
                <div
                    className="lai-lightbox"
                    onClick={() => setLightboxImage(null)}
                >
                    <div
                        className="lai-lightbox-inner"
                        onClick={e => e.stopPropagation()}
                    >
                        <img
                            src={lightboxImage.image}
                            alt={lightboxImage.title}
                            className="lai-lightbox-img"
                        />
                        <div className="lai-lightbox-info">
                            <span className="lai-gallery-category">
                                {lightboxImage.category}
                            </span>
                            <h3 className="lai-lightbox-title">{lightboxImage.title}</h3>
                        </div>

                        {/* close button */}
                        <button
                            onClick={() => setLightboxImage(null)}
                            className="lai-lightbox-close"
                            aria-label="Close lightbox"
                        >
                            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}


        </div>
    );
};

export default LifeAtImpact;
