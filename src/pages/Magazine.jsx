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
                        pdfLink: item.pdf_link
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
            <div className="p-8 flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-purple"></div>
            </div>
        );
    }

    return (
        <div className="p-8">
            <h1 className="text-4xl font-bold text-white mb-8">Impact Magazine</h1>
            <div className="grid-layout">
                {magazines.map((item) => (
                    <div key={item.id} className="glass-card p-4">
                        <img src={item.coverImage} alt={item.title} className="w-full h-64 object-cover rounded-md mb-4" />
                        <h2 className="text-xl font-semibold text-white">{item.title}</h2>
                        <p className="text-accent-purple">{item.issue}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Magazine;

