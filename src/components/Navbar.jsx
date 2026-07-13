import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const location = useLocation();

    const navItems = [
        { name: 'Home', path: '/' },
        { name: 'Podcasts', path: '/podcasts' },
        { name: 'Magazine', path: '/magazine' },
        { name: 'Events', path: '/events' },
        { name: 'About', path: '/about' },
        { name: 'Life at Impact', path: '/life-at-impact' }
    ];

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    }, [isOpen]);

    return (
        <nav className="fixed top-0 left-0 w-full flex justify-center z-50">
            {/* --- GLASSY CONTAINER WITH ENHANCED SHADOW --- */}
            <div className={`w-[96%] max-w-7xl rounded-b-3xl transition-all duration-500 flex justify-between items-center px-8 md:px-12 ${
                isScrolled 
                    ? 'bg-[#0b1221]/60 backdrop-blur-3xl py-5 shadow-[0_15px_40px_-10px_rgba(30,58,138,0.3)]' 
                    : 'bg-[#0f172a]/30 backdrop-blur-2xl py-6 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.4)]'
            }`}>
                
                {/* --- BRAND LOGO --- */}
                <Link 
                    to="/" 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-1.5 z-50 outline-none select-none group"
                >
                    <span className="text-xl font-black tracking-widest uppercase text-white transition-opacity duration-300 group-hover:opacity-80">
                        IMPACT
                    </span>
                    <span className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                        isScrolled ? 'bg-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.9)]' : 'bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]'
                    }`} />
                </Link>

                {/* --- DESKTOP NAVIGATION --- */}
                <div className="hidden lg:flex items-center gap-2">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`px-5 py-2.5 rounded-full text-[11px] font-bold tracking-[0.2em] uppercase transition-all duration-300 outline-none select-none ${
                                    isActive 
                                        ? 'bg-white/20 text-white shadow-[0_4px_15px_rgba(0,0,0,0.2)]' 
                                        : 'text-slate-200 hover:text-white hover:bg-white/10'
                                }`}
                            >
                                {item.name}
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
                        <span className={`block h-[2px] bg-white transition-all duration-300 ease-in-out ${isOpen ? 'w-7 rotate-45 translate-y-[8.5px]' : 'w-7'}`} />
                        <span className={`block h-[2px] bg-white transition-all duration-300 ease-in-out ${isOpen ? 'opacity-0 translate-x-4 w-7' : 'w-5 group-hover:w-7'}`} />
                        <span className={`block h-[2px] bg-white transition-all duration-300 ease-in-out ${isOpen ? 'w-7 -rotate-45 -translate-y-[8.5px]' : 'w-6 group-hover:w-7'}`} />
                    </div>
                </button>
            </div>

            {/* --- MOBILE OVERLAY PANEL --- */}
            <div
                className={`fixed inset-0 w-full h-screen bg-[#050812]/95 backdrop-blur-3xl flex flex-col justify-center items-center z-40 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
                    isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
            >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-blue-500/15 blur-[120px] rounded-full pointer-events-none" />

                <div className="flex flex-col items-center gap-8 z-10 w-full px-6">
                    {navItems.map((item, index) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsOpen(false)}
                                style={{ transitionDelay: isOpen ? `${index * 40}ms` : '0ms' }}
                                className={`text-3xl font-black tracking-[0.2em] uppercase transition-all duration-500 transform ${
                                    isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                                } ${
                                    isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;