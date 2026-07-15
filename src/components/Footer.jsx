import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="relative bg-[#FAFAFA] border-t border-[#232C97]/10 pt-24 overflow-hidden flex flex-col justify-between min-h-[500px] font-body">
            
            {/* Subtle Ambient Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[400px] bg-[#232C97]/5 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 w-full flex-grow">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-16 lg:gap-8 mb-24">
                    
                    {/* --- BRAND & NEWSLETTER (Left Side) --- */}
                    <div className="md:col-span-5 flex flex-col gap-8">
                        <div>
                            <Link to="/" className="flex items-center gap-2 outline-none select-none group w-fit">
                                <span className="font-display text-3xl md:text-[38px] font-bold tracking-tight text-[#232C97] transition-opacity duration-300 group-hover:opacity-80">
                                    Impact
                                </span>
                                <span className="w-2 h-2 rounded-full bg-[#232C97] shadow-[0_0_10px_rgba(35,44,151,0.6)] transition-transform duration-300 group-hover:scale-125" />
                            </Link>
                            <p className="text-xs tracking-wide text-[#666666] leading-relaxed max-w-sm mt-4 font-medium">
                                Amplifying campus stories, industry insights, and the voices that shape tomorrow. We don't just report the culture—we build it.
                            </p>
                        </div>

                        {/* Minimalist Newsletter Input */}
                        <form className="flex flex-col gap-3 max-w-xs mt-2" onSubmit={(e) => e.preventDefault()}>
                            <label className="text-[10px] font-bold tracking-[0.2em] text-[#232C97] uppercase">
                                Join the Newsletter
                            </label>
                            <div className="relative group">
                                <input 
                                    type="email" 
                                    placeholder="Enter your email" 
                                    className="w-full bg-transparent border-b border-[#232C97]/20 py-2 text-sm text-[#1D1D1D] placeholder-[#666666]/50 focus:outline-none focus:border-[#232C97] transition-colors"
                                    required
                                />
                                <button 
                                    type="submit" 
                                    className="absolute right-0 bottom-2 text-[#232C97]/40 hover:text-[#232C97] transition-colors text-sm font-bold"
                                >
                                    ↗
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Spacer */}
                    <div className="hidden lg:block md:col-span-2"></div>

                    {/* --- NAVIGATION LINKS --- */}
                    <div className="md:col-span-2 flex flex-col gap-5">
                        <h4 className="text-[10px] font-bold tracking-[0.2em] text-[#666666] uppercase mb-2">Explore</h4>
                        <div className="flex flex-col gap-4 text-xs font-bold tracking-[0.15em] uppercase">
                            <Link to="/magazine" className="relative w-fit text-[#1D1D1D]/70 hover:text-[#232C97] transition-colors group">
                                Magazine
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#232C97] transition-all duration-300 group-hover:w-full" />
                            </Link>
                            <Link to="/podcasts" className="relative w-fit text-[#1D1D1D]/70 hover:text-[#232C97] transition-colors group">
                                Podcasts
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#232C97] transition-all duration-300 group-hover:w-full" />
                            </Link>
                            <Link to="/events" className="relative w-fit text-[#1D1D1D]/70 hover:text-[#232C97] transition-colors group">
                                Events
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#232C97] transition-all duration-300 group-hover:w-full" />
                            </Link>
                            <Link to="/about" className="relative w-fit text-[#1D1D1D]/70 hover:text-[#232C97] transition-colors group">
                                About Us
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#232C97] transition-all duration-300 group-hover:w-full" />
                            </Link>
                        </div>
                    </div>

                    {/* --- SOCIAL CONNECT --- */}
                    <div className="md:col-span-3 flex flex-col gap-5">
                        <h4 className="text-[10px] font-bold tracking-[0.2em] text-[#666666] uppercase mb-2">Connect</h4>
                        <div className="flex flex-col gap-4 text-xs font-bold tracking-[0.15em] uppercase">
                            <a href="#" className="flex items-center gap-2 w-fit text-[#1D1D1D]/70 hover:text-[#232C97] transition-colors group">
                                Instagram
                                <span className="text-[10px] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-[#232C97]">↗</span>
                            </a>
                            <a href="#" className="flex items-center gap-2 w-fit text-[#1D1D1D]/70 hover:text-[#232C97] transition-colors group">
                                Twitter
                                <span className="text-[10px] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-[#232C97]">↗</span>
                            </a>
                            <a href="#" className="flex items-center gap-2 w-fit text-[#1D1D1D]/70 hover:text-[#232C97] transition-colors group">
                                LinkedIn
                                <span className="text-[10px] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-[#232C97]">↗</span>
                            </a>
                        </div>
                    </div>
                </div>

                {/* --- BOTTOM META BAR --- */}
                <div className="flex flex-col md:flex-row justify-between items-center py-6 border-t border-[#232C97]/10 text-[10px] tracking-[0.2em] uppercase text-[#666666] font-bold relative z-20">
                    <p>&copy; {new Date().getFullYear()} Impact Organization.</p>
                    <div className="flex gap-8 mt-4 md:mt-0">
                        <a href="#" className="hover:text-[#232C97] transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-[#232C97] transition-colors">Terms of Service</a>
                    </div>
                </div>
            </div>

            {/* --- GIANT BACKGROUND TYPOGRAPHY --- */}
            <div className="absolute bottom-0 w-full overflow-hidden flex justify-center opacity-[0.03] pointer-events-none select-none z-0">
                <span className="font-display text-[18vw] font-bold leading-[0.75] tracking-tighter text-[#232C97]">
                    IMPACT
                </span>
            </div>
            
        </footer>
    );
};

export default Footer;