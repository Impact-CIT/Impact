import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="relative bg-[#050110] border-t border-white/10 pt-24 overflow-hidden flex flex-col justify-between min-h-[500px]">
            
            {/* Subtle Ambient Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[400px] bg-cyan-900/5 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 w-full flex-grow">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-16 lg:gap-8 mb-24">
                    
                    {/* --- BRAND & NEWSLETTER (Left Side) --- */}
                    <div className="md:col-span-5 flex flex-col gap-8">
                        <div>
                            <Link to="/" className="flex items-baseline outline-none select-none group w-fit">
                                <span className="text-2xl font-black tracking-[0.2em] uppercase text-white transition-colors duration-300">
                                    IMPACT
                                </span>
                                <span className="text-3xl font-black text-cyan-400 group-hover:text-purple-400 transition-colors duration-500 leading-none ml-0.5">
                                    .
                                </span>
                            </Link>
                            <p className="text-xs tracking-[0.1em] text-gray-500 leading-relaxed max-w-sm mt-4 font-medium">
                                Amplifying campus stories, industry insights, and the voices that shape tomorrow. We don't just report the culture—we build it.
                            </p>
                        </div>

                        {/* Minimalist Newsletter Input */}
                        <form className="flex flex-col gap-3 max-w-xs mt-2" onSubmit={(e) => e.preventDefault()}>
                            <label className="text-[10px] font-bold tracking-[0.2em] text-white uppercase">
                                Join the Newsletter
                            </label>
                            <div className="relative group">
                                <input 
                                    type="email" 
                                    placeholder="Enter your email" 
                                    className="w-full bg-transparent border-b border-gray-700 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-400 transition-colors"
                                    required
                                />
                                <button 
                                    type="submit" 
                                    className="absolute right-0 bottom-2 text-gray-500 hover:text-cyan-400 transition-colors text-sm font-bold"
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
                        <h4 className="text-[10px] font-bold tracking-[0.2em] text-white/50 uppercase mb-2">Explore</h4>
                        <div className="flex flex-col gap-4 text-xs font-bold tracking-[0.15em] uppercase">
                            <Link to="/magazine" className="relative w-fit text-gray-400 hover:text-white transition-colors group">
                                Magazine
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-cyan-400 transition-all duration-300 group-hover:w-full" />
                            </Link>
                            <Link to="/podcasts" className="relative w-fit text-gray-400 hover:text-white transition-colors group">
                                Podcasts
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-purple-400 transition-all duration-300 group-hover:w-full" />
                            </Link>
                            <Link to="/events" className="relative w-fit text-gray-400 hover:text-white transition-colors group">
                                Events
                                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-cyan-400 transition-all duration-300 group-hover:w-full" />
                            </Link>
                            <Link to="/about" className="relative w-fit text-gray-400 hover:text-white transition-colors group">
                                About Us
                            </Link>
                        </div>
                    </div>

                    {/* --- SOCIAL CONNECT --- */}
                    <div className="md:col-span-3 flex flex-col gap-5">
                        <h4 className="text-[10px] font-bold tracking-[0.2em] text-white/50 uppercase mb-2">Connect</h4>
                        <div className="flex flex-col gap-4 text-xs font-bold tracking-[0.15em] uppercase">
                            <a href="#" className="flex items-center gap-2 w-fit text-gray-400 hover:text-white transition-colors group">
                                Instagram
                                <span className="text-[10px] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-cyan-400">↗</span>
                            </a>
                            <a href="#" className="flex items-center gap-2 w-fit text-gray-400 hover:text-white transition-colors group">
                                Twitter
                                <span className="text-[10px] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-purple-400">↗</span>
                            </a>
                            <a href="#" className="flex items-center gap-2 w-fit text-gray-400 hover:text-white transition-colors group">
                                LinkedIn
                                <span className="text-[10px] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-cyan-400">↗</span>
                            </a>
                        </div>
                    </div>
                </div>

                {/* --- BOTTOM META BAR --- */}
                <div className="flex flex-col md:flex-row justify-between items-center py-6 border-t border-white/[0.05] text-[10px] tracking-[0.2em] uppercase text-gray-600 font-bold relative z-20">
                    <p>&copy; {new Date().getFullYear()} Impact Organization.</p>
                    <div className="flex gap-8 mt-4 md:mt-0">
                        <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-gray-300 transition-colors">Terms of Service</a>
                    </div>
                </div>
            </div>

            {/* --- GIANT BACKGROUND TYPOGRAPHY --- */}
            {/* Adjusted line-height to make it sit flush with the bottom of the container */}
            <div className="absolute bottom-0 w-full overflow-hidden flex justify-center opacity-[0.02] pointer-events-none select-none z-0">
                <span className="text-[18vw] font-black leading-[0.75] tracking-tighter text-white">
                    IMPACT
                </span>
            </div>
            
        </footer>
    );
};

export default Footer;