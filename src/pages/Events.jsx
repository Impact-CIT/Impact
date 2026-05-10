import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { eventList as mockEvents, pastEventList, } from '../data/mockData';
import {
    Search,
    CalendarDays,
    Bookmark,
    ChevronDown,
    MapPin,
} from "lucide-react";
const Events = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pastEvents, setPastEvents] = useState([]);
    const [visiblePastEvents, setVisiblePastEvents] = useState(3);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setLoading(true);
                const { data: upcomingData, error: upcomingError } = await supabase
                    .from('events')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (upcomingError) throw upcomingError;

                if (data && data.length > 0) {
                    const mappedData = upcomingData.map(item => ({
                        id: item.id,
                        title: item.title,
                        date: item.date,
                        location: item.location,
                        image: item.image_url
                    }));
                    setEvents(mappedData);
                } else {
                    setEvents(mockEvents);
                }
                const {
                    data: pastData,
                    error: pastError,
                } = await supabase
                    .from('past_events')
                    .select('*')
                    .order('created_at', { ascending: false });
                if (pastError) throw pastError;

                if (pastData && pastData.length > 0) {
                    const mappedPastData = pastData.map((item) => ({
                        id: item.id,
                        title: item.title,
                        description: item.description,
                        image: item.image_url,
                    }));

                    setPastEvents(mappedPastData);
                } else {
                    setPastEvents(mockPastEvents);
                }
            } catch (err) {
                console.error('Error fetching events:', err.message);
                setEvents(mockEvents);
                setPastEvents(mockPastEvents);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    if (loading) {
        return (
            <div className="p-8 flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#17004d] text-white overflow-hidden">
            <div className="p-8">
                <h1 className="text-4xl font-bold text-white mb-8">Upcoming Events and</h1>
                <div className="grid-layout">
                    {events.map((event) => (
                        <div key={event.id} className="glass-card p-4">
                            <img src={event.image} alt={event.title} className="w-full h-48 object-cover rounded-md mb-4" />
                            <h2 className="text-xl font-semibold text-white">{event.title}</h2>
                            <p className="text-sm text-gray-400">{event.date} | {event.location}</p>
                        </div>
                    ))}
                </div>
            </div>* {/* past Events */}
            <section className="w-[90%] mx-auto mt-28 pb-24">

                <h1 className="text-5xl font-bold mb-14">
                    Past Events
                </h1>
                {/* past Events Card */}
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-10">

                    {pastEventList
                        .slice(0, visiblePastEvents)
                        .map((item) => (
                            <div
                                key={item.id}
                                className="bg-[#24104d] rounded-[26px] overflow-hidden border border-white/10 shadow-xl"
                            >

                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-[260px] object-cover"
                                />

                                <div className="p-8">

                                    <h2 className="text-3xl font-bold mb-4">
                                        {item.title}
                                    </h2>

                                    <p className="text-gray-300 leading-7">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                </div>
                {/* view more Button */}
                {visiblePastEvents < pastEventList.length && (
                    <div className="flex justify-center mt-14">

                        <button
                            onClick={() =>
                                setVisiblePastEvents(
                                    visiblePastEvents + 3
                                )
                            }
                            className="bg-pink-500 hover:bg-pink-600 px-10 py-4 rounded-xl font-semibold shadow-xl transition"
                        >
                            View More
                        </button>
                    </div>
                )}
            </section>

        </div>

    );
};

export default Events;


