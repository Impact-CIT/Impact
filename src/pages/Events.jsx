import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { eventList as mockEvents, pastEventList } from "../data/mockData";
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
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [filterType, setFilterType] = useState("All");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const { data: upcomingData, error: upcomingError } = await supabase
          .from("events")
          .select("*")
          .order("created_at", { ascending: false });

        if (upcomingError) throw upcomingError;

        if (upcomingData && upcomingData.length > 0) {
          const mappedData = upcomingData.map((item) => ({
            id: item.id,
            title: item.title,
            date: item.date,
            location: item.location,
            image: item.image_url,
          }));
          setEvents(mappedData);
        } else {
          setEvents(mockEvents);
        }
        const { data: pastData, error: pastError } = await supabase
          .from("past_events")
          .select("*")
          .order("created_at", { ascending: false });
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
          setPastEvents(pastEventList);
        }
      } catch (err) {
        console.error("Error fetching events:", err.message);
        setEvents(mockEvents);
        setPastEvents(pastEventList);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);
  const allEvents = [...events, ...pastEvents];

  const months = [
    "All",
    ...new Set(
      allEvents
        .filter((event) => event.date)
        .map((event) =>
          new Date(event.date).toLocaleString("default", {
            month: "long",
          }),
        ),
    ),
  ];
  const filteredUpcomingEvents = events.filter((event) => {
    const eventDate = new Date(event.date);
    const today = new Date();

    // SEARCH

    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.location?.toLowerCase().includes(search.toLowerCase());

    // MONTH FILTER

    const matchesMonth =
      selectedMonth === "All" ||
      eventDate.toLocaleString("default", {
        month: "long",
      }) === selectedMonth;

    // BUTTON FILTERS

    let matchesType = true;

    // WEEKDAYS

    if (filterType === "Weekdays") {
      const day = eventDate.getDay();

      matchesType = day !== 0 && day !== 6;
    }

    // POPULAR

    if (filterType === "Popular") {
      matchesType = event.id <= 2;
    }

    // LATEST

    if (filterType === "Latest") {
      matchesType = eventDate >= today;
    }

    return matchesSearch && matchesMonth && matchesType;
  });
  const filteredPastEvents = pastEvents.filter((event) => {
    const matchesSearch = event.title
      .toLowerCase()
      .includes(search.toLowerCase());

    if (!event.date) return matchesSearch;

    const matchesMonth =
      selectedMonth === "All" ||
      new Date(event.date).toLocaleString("default", {
        month: "long",
      }) === selectedMonth;

    return matchesSearch && matchesMonth;
  });

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <>
      
      <div className="min-h-screen bg-[#17004d] text-white overflow-hidden">
        <section className="w-[90%] mx-auto mt-32 flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* LEFT BOX */}

          <div
            className="
        w-[425px]
        h-[108px]
        rounded-[20px]
        bg-white
        border-2
        border-[#1D275F]
        flex
        items-center
        justify-center
        shadow-xl
    "
          >
            <h1 className="text-[#1D275F] text-4xl font-bold text-center leading-[50px]">
              Upcoming Events
              <br />& Conference
            </h1>
          </div>

          {/* FILTER BUTTON CONTAINER */}

          <div className="flex items-center gap-4"
          >
            {/* BUTTON 1 */}

            <button
              onClick={() => setFilterType("Weekdays")}
      className={`
    px-6
    py-2
    rounded-full
    text-sm
    font-medium
    transition-all
    duration-300
    hover:scale-105
    ${
        filterType === "Weekdays"
            ? "bg-[#B9D9FF] text-black"
            : "bg-white text-black"
    }
`}
            >
              Weekdays            </button>

            {/* BUTTON 2 */}

            <button
              onClick={() => setFilterType("Popular")}
           className={`
    px-6
    py-2
    rounded-full
    text-sm
    font-medium
    transition-all
    duration-300
    hover:scale-105
    ${
        filterType === "Popular"
            ? "bg-[#B9D9FF] text-black"
            : "bg-white text-black"
    }
`}
            >
              Popular
            </button>

            {/* BUTTON 3 */}

            <button
              onClick={() => setFilterType("Latest")}
            className={`
    px-6
    py-2
    rounded-full
    text-sm
    font-medium
    transition-all
    duration-300
    hover:scale-105
    ${
        filterType === "Latest"
            ? "bg-[#B9D9FF] text-black"
            : "bg-white text-black"
    }
`}
            >
              Latest
            </button>
          </div>
        </section>
        <div className="p-8">
          <div className="grid-layout">
            {filteredUpcomingEvents.map((event) => (
              <div key={event.id} className="glass-card p-4">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-48 object-cover rounded-md mb-4"
                />
                <h2 className="text-xl font-semibold text-white">
                  {event.title}
                </h2>
                <p className="text-sm text-gray-400">
                  {event.date} | {event.location}
                </p>
              </div>
            ))}
          </div>
        </div>{" "}
        {/* past Events */}
        <section className="w-[90%] mx-auto mt-28 pb-24">
          <h1 className="text-5xl font-bold mb-14">Past Events</h1>
          {/* past Events Card */}
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-10">
            {filteredPastEvents.slice(0, visiblePastEvents).map((item) => (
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
                  <h2 className="text-3xl font-bold mb-4">{item.title}</h2>

                  <p className="text-gray-300 leading-7">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
          {/* view more Button */}
          {visiblePastEvents < filteredPastEvents.length && (
            <div className="flex justify-center mt-14">
              <button
                onClick={() => setVisiblePastEvents(visiblePastEvents + 3)}
                className="bg-pink-500 hover:bg-pink-600 px-10 py-4 rounded-xl font-semibold shadow-xl transition"
              >
                View More
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default Events;
