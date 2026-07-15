import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const location = useLocation();

    const navItems = [
        { name: 'Home', path: '/' },
        { name: 'Magazine', path: '/magazine' },
        { name: 'Podcasts', path: '/podcasts' },
        { name: 'Events', path: '/events' },
        { name: 'Life at Impact', path: '/life-at-impact' },
        { name: 'About', path: '/about' }
    ];

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 30);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    }, [isOpen]);

    return (
        <>
            {/* Inject Fonts & Styles locally for Navbar */}
            <style>{`
                .nav-font-display { font-family: 'Cormorant Garamond', serif; }
                .nav-font-body { font-family: 'Inter', sans-serif; }
                
                @keyframes navSlideIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .nav-item-enter { animation: navSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

                .nav-underline {
                    position: absolute;
                    bottom: -2px;
                    left: 0;
                    width: 100%;
                    height: 1.5px;
                    background: #232C97;
                    transform: scaleX(0);
                    transform-origin: right;
                    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .group:hover .nav-underline {
                    transform: scaleX(1);
                    transform-origin: left;
                }
            `}</style>

            <nav className="fixed top-0 left-0 w-full flex justify-center z-50 nav-font-body">
                {/* --- 30% BLUISH GLASSY CONTAINER --- */}
                <div className={`w-[96%] max-w-7xl rounded-b-2xl transition-all duration-700 flex justify-between items-center px-6 md:px-12 ${
                    isScrolled 
                        ? 'bg-[#B5BDEF]/75 backdrop-blur-3xl py-4 shadow-[0_10px_40px_-15px_rgba(35,44,151,0.35)] border-b border-white/50 ring-1 ring-white/40' 
                        : 'bg-[#B5BDEF]/40 backdrop-blur-2xl py-6 shadow-[0_4px_20px_-10px_rgba(35,44,151,0.2)] border-b border-white/30'
                }`}>
                    
                    {/* --- BRAND LOGO --- */}
                    <Link 
                        to="/" 
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 z-50 outline-none select-none group"
                    >
                        <span className="nav-font-display text-3xl md:text-[38px] font-bold tracking-tight text-[#232C97] transition-opacity duration-300 group-hover:opacity-80">
                            Impact
                        </span>
                        <span className="w-2 h-2 rounded-full bg-[#232C97] shadow-[0_0_10px_rgba(35,44,151,0.6)] transition-transform duration-300 group-hover:scale-125" />
                    </Link>

                    {/* --- DESKTOP NAVIGATION --- */}
                    <div className="hidden lg:flex items-center gap-2">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`relative px-5 py-2 rounded-full text-[15px] font-medium tracking-wide transition-all duration-300 outline-none select-none group ${
                                        isActive 
                                            ? 'text-[#232C97] bg-white/50 shadow-sm' 
                                            : 'text-[#1D1D1D]/70 hover:text-[#232C97] hover:bg-white/30'
                                    }`}
                                >
                                    {item.name}
                                    {isActive && <span className="nav-underline" style={{ transform: 'scaleX(1)', transformOrigin: 'left' }}></span>}
                                    {!isActive && <span className="nav-underline"></span>}
                                </Link>
                            );
                        })}
                    </div>

                    {/* --- MOBILE HAMBURGER TOGGLE --- */}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="lg:hidden relative z-50 w-9 h-9 flex flex-col justify-center items-end group focus:outline-none"
                        aria-label="Toggle Menu"
                    >
                        <div className="flex flex-col items-end gap-1.5">
                            <span className={`block h-[2px] bg-[#232C97] transition-all duration-300 ease-in-out ${isOpen ? 'w-7 rotate-45 translate-y-[8.5px]' : 'w-7'}`} />
                            <span className={`block h-[2px] bg-[#232C97] transition-all duration-300 ease-in-out ${isOpen ? 'opacity-0 translate-x-4 w-7' : 'w-5 group-hover:w-7'}`} />
                            <span className={`block h-[2px] bg-[#232C97] transition-all duration-300 ease-in-out ${isOpen ? 'w-7 -rotate-45 -translate-y-[8.5px]' : 'w-6 group-hover:w-7'}`} />
                        </div>
                    </button>
                </div>

                {/* --- MOBILE OVERLAY PANEL --- */}
                <div
                    className={`fixed inset-0 w-full h-screen bg-[#B5BDEF]/90 backdrop-blur-3xl flex flex-col justify-center items-center z-40 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
                        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                >
                    {/* Decorative Blue Orb */}
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#232C97]/25 blur-[150px] rounded-full pointer-events-none" />

                    <div className="flex flex-col items-center gap-6 z-10 w-full px-6">
                        {navItems.map((item, index) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setIsOpen(false)}
                                    style={{ transitionDelay: isOpen ? `${index * 60}ms` : '0ms' }}
                                    className={`nav-font-display text-4xl font-semibold tracking-tight transition-all duration-500 transform ${
                                        isOpen ? 'opacity-100 translate-y-0 nav-item-enter' : 'opacity-0 translate-y-8'
                                    } ${
                                        isActive ? 'text-[#232C97]' : 'text-[#1D1D1D]/40 hover:text-[#232C97]'
                                    }`}
                                >
                                    {item.name}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </nav>
        </>
    );
};

export default Navbar;