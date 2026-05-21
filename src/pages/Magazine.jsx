import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { magazineList as mockMagazines } from '../data/mockData';

const Magazine = () => {
    const [magazines, setMagazines] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMagazines = async () => {
            try {
                setLoading(true);
                const { data, error } = await supabase
                    .from('magazines')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (error) throw error;

                if (data && data.length > 0) {
                    const mappedData = data.map(item => ({
                        id: item.id,
                        title: item.title,
                        issue: item.issue_name,
                        coverImage: item.cover_image_url,
                        pdfLink: item.pdf_link,
                        date: item.publish_date || "Jan 2026"
                    }));
                    setMagazines(mappedData);
                } else {
                    setMagazines(mockMagazines);
                }
            } catch (err) {
                console.error('Error fetching magazines:', err.message);
                setMagazines(mockMagazines);
            } finally {
                setLoading(false);
            }
        };

        fetchMagazines();
    }, []);

    if (loading) {
        return (
            <div className="w-full min-h-screen flex justify-center items-center bg-[#080313]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-purple"></div>
            </div>
        );
    }

    return (
        /* Outer Wrapper: Stripped of padding classes (like p-8) so the gradient 
          spans completely from the absolute left edge to the absolute right edge.
        */
        <div className="w-full min-h-screen flex flex-col bg-gradient-to-b from-[#080313] via-[#0c0d2d] to-[#080313] text-white">
            
            {/* Title Block */}
            <div className="w-full text-center pt-8 pb-16 mb-4">
                <h1 className="text-5xl md:text-6xl tracking-[0.08em] text-[#f1c40f] font-normal uppercase font-serif">
                    LUMOS MAGAZINE
                </h1>
            </div>

            {/* Magazine Grid View Area: Internal container holds the responsive padding instead */}
            <main className="w-full max-w-7xl mx-auto px-8 pb-24 flex-grow">
                <div className="grid-layout gap-y-16 gap-x-14">
                    {magazines && magazines.length > 0 ? (
                        magazines.map((item) => (
                            <a 
                                key={item.id} 
                                href={item.pdfLink || "#"} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex flex-col items-center w-full max-w-[240px] mx-auto block group transition-all duration-300 ease-out hover:scale-105 active:scale-95"
                            >
                                {/* Cover Frame */}
                                <div className="w-full aspect-[3/4] overflow-hidden border border-[#f1c40f] rounded-sm bg-transparent transition-all duration-300 group-hover:border-[#ffd954] group-hover:shadow-[0_0_20px_rgba(241,196,15,0.2)]">
                                    <img 
                                        src={item.coverImage} 
                                        alt={item.issue || item.title} 
                                        className="w-full h-full object-cover" 
                                    />
                                </div>
                                
                                {/* Label Text Parameters */}
                                <div className="mt-4 text-center flex flex-col leading-tight">
                                    <h2 className="text-sm font-normal text-[#f1c40f] tracking-wide m-0 p-0 transition-colors duration-300 group-hover:text-[#ffd954]">
                                        {item.issue || "Edition"}
                                    </h2>
                                    <p className="text-[#f1c40f]/60 text-xs tracking-wider mt-[2.5px] mb-0 p-0 font-light transition-colors duration-300 group-hover:text-[#ffd954]/70">
                                        {item.date || "Jan 2026"}
                                    </p>
                                </div>
                            </a>
                        ))
                    ) : (
                        <p className="text-gray-400 text-center col-span-full">No magazines found.</p>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Magazine;