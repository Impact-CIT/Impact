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

import Footer from "../components/Footer";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pastEvents, setPastEvents] = useState([]);
  const [visiblePastEvents, setVisiblePastEvents] = useState(2);
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [filterType, setFilterType] = useState("All");

  const rollingCards = [
    {
      id: 1,
      title: "Paalam",
      image:
        "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=800&auto=format&fit=crop",
      text:
        "Paalam enables students to network with industry professionals, gaining a clear understanding of the skills and knowledge required to excel in their careers.",
    },
    {
      id: 2,
      title: "X-Clusiv",
      image:
        "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=800&auto=format&fit=crop",
      text:
        "This live interview series features expertly crafted questions to address students' queries about various industries, providing insights from esteemed industry experts.",
    },
    {
      id: 3,
      title: "Re-connect",
      image:
        "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=800&auto=format&fit=crop",
      text:
        "Reconnect allows students to connect with alumni of Chennai Institute of Technology, learning from their career paths and preparing themselves for diverse industries.",
    },
  ];

  const [activeCard, setActiveCard] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCard((prev) => (prev + 1) % rollingCards.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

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
          })
        )
    ),
  ];

  const filteredUpcomingEvents = events.filter((event) => {
    const eventDate = new Date(event.date);
    const today = new Date();

    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.location?.toLowerCase().includes(search.toLowerCase());

    const matchesMonth =
      selectedMonth === "All" ||
      eventDate.toLocaleString("default", {
        month: "long",
      }) === selectedMonth;

    let matchesType = true;

    if (filterType === "Weekdays") {
      const day = eventDate.getDay();
      matchesType = day !== 0 && day !== 6;
    }

    if (filterType === "Popular") {
      matchesType = event.id <= 2;
    }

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
    <div 
      className="min-h-screen w-full text-white overflow-x-hidden"
      style={{ background: "linear-gradient(180deg, #1A0A3E 0%, #282D9B 50%, #1A0A3E 100%)" }}
    >
      <div className="w-full flex justify-center mt-24 mb-10">
        <h1 className="font-['IBM_Plex_Serif']  text-5xl">
          Impact Initiatives
        </h1>
      </div>

      <section className="w-full flex justify-center mt-24 px-6">
        <div
          className="
            relative
            w-[1100px]
            h-[500px]
            rounded-[70px]
            overflow-hidden
            mx-auto
            transition-all
            duration-500
            hover:scale-[1.01]
          "
          style={{
            boxShadow: "0px 4px 4px 4px #19569c93",
          }}
        >
          <div 
            className="w-full h-full rounded-[65px] overflow-hidden"
            style={{
              background: "linear-gradient(71.86deg, rgba(0, 0, 0, 0.8) 13.23%, rgba(84, 32, 180, 0) 98.65%)"
            }}
          >
            <div
              className="flex h-full transition-transform duration-1000 ease-in-out"
              style={{
                width: `${rollingCards.length * 100}%`,
                transform: `translateX(-${
                  activeCard * (100 / rollingCards.length)
                }%)`,
              }}
            >
              {rollingCards.map((card) => (
                <div
                  key={card.id}
                  className="
                    w-full
                    h-full
                    shrink-0
                    flex
                    items-center
                    justify-between
                    px-12
                    py-8
                    gap-8
                  "
                  style={{
                    width: `${100 / rollingCards.length}%`,
                  }}
                >
                  <div className="w-1/2 h-full flex items-center justify-center">
                    <div
                      className="
                        relative
                        w-[400px]
                        h-[400px]
                        rounded-[42px]
                        overflow-hidden
                        border border-white/15
                        bg-white/5
                        backdrop-blur-xl
                        shadow-[0_18px_40px_rgba(0,0,0,0.25)]
                      "
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent z-10" />

                      <img
                        src={card.image}
                        alt={card.title}
                        className="
                          w-full
                          h-full
                          object-cover
                          transition-transform
                          duration-500
                          hover:scale-105
                        "
                      />
                    </div>
                  </div>

                  <div className="w-1/2 h-full flex flex-col justify-center -mt-10">
                    <h2
                      className="
                        text-white
                        text-[60px]
                        leading-[42px]
                        font-black
                        tracking-[-0.03em]
                        font-['IBM_Plex_Serif']
                    "
                    >
                      {card.title}
                    </h2>

                    <p
                      className="
                        mt-10
                        text-white/90
                        text-[24px]
                        leading-[44px]
                        font-normal
                        font-['Artifika']
                        max-w-[700px]
                      "
                    >
                      {card.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-3">
              {rollingCards.map((_, index) => (
                <div
                  key={index}
                  className={`
                    rounded-full
                    transition-all
                    duration-300
                    ${
                      activeCard === index
                        ? "w-8 h-2.5 bg-white"
                        : "w-2.5 h-2.5 bg-white/40"
                    }
                  `}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="w-[90%] mx-auto mt-32 flex flex-col lg:flex-row items-center justify-between gap-8">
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
          <h1 className="text-[#1D275F] text-4xl font-bold text-center leading-[50px] font-['IBM_Plex_Serif']">
            Upcoming Events
            <br />& Conference
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {["Weekdays", "Popular", "Latest"].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`
                px-6
                py-2
                rounded-full
                text-sm
                transition-all
                duration-300
                hover:scale-105
                font-['Artifika']
                ${
                  filterType === type
                    ? "bg-[#B9D9FF] text-black"
                    : "bg-white text-black"
                }
              `}
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      <div className="w-[90%] mx-auto mt-10 flex justify-center">
        <div
          className="
            w-full
            max-w-[700px]
            h-[60px]
            bg-white
            rounded-full
            flex
            items-center
            px-6
            shadow-2xl
            border
            border-white/20
          "
        >
          <Search className="text-gray-500 mr-4" size={24} />

          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
              w-full
              bg-transparent
              outline-none
              text-black
              placeholder:text-gray-500
              text-lg
              font-['Artifika']
            "
          />
        </div>
      </div>

      <div
        className="
          w-[90%]
          mx-auto
          mt-14
          grid
          grid-cols-1
          sm:grid-cols-2
          lg:grid-cols-3
          gap-12
          pb-20
        "
      >
        {filteredUpcomingEvents.map((event) => (
          <div
            key={event.id}
            className="
              relative
              w-[350px]
              h-[550px]
              bg-white
              rounded-[22px]
              overflow-hidden
              shadow-2xl
              transition-all
              duration-300
              hover:scale-105
              mx-auto
            "
          >
            <div className="relative">
              <img
                src={event.image}
                alt={event.title}
                className="
                  w-full
                  h-[300px]
                  object-cover
                "
              />
            </div>

            <div className="p-4">
              <p className="text-[#4A3AFF] text-[20px] mb-1 font-['Artifika']">
                {new Date(event.date).toLocaleString("default", {
                  month: "short",
                })}
              </p>

              <div className="flex gap-4">
                <div>
                  <h1 className="text-4xl text-black leading-none font-['IBM_Plex_Serif']">
                    {new Date(event.date).getDate()}
                  </h1>
                </div>

                <div className="flex-1">
                  <h2 className="text-[16px] text-black leading-5 font-['IBM_Plex_Serif']">
                    {event.title}
                  </h2>

                  <div className="mt-3 space-y-1 text-[13px] text-gray-600 font-['Artifika']">
                    <p>› {event.date}</p>
                    <p>› {event.location}</p>
                    <p>› {event.title}</p>
                  </div>
                </div>
              </div>

              <a
                href={event.link}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  mt-5
                  w-full
                  flex
                  items-center
                  justify-center
                  bg-[#2A2FA8]
                  text-white
                  py-3
                  rounded-full
                  transition-all
                  duration-300
                  hover:bg-black
                  font-['Artifika']
                "
              >
                Register
              </a>
            </div>
          </div>
        ))}
      </div>

      <section className="w-[90%] mx-auto mt-12 pb-24">
        <div className="w-full flex justify-center mt-8 mb-10">
          <h1 className="font-['IBM_Plex_Serif'] text-5xl">
            Past Events
          </h1>
        </div>

        <div className="flex flex-col items-center gap-20 w-full">
          {filteredPastEvents
            .slice(0, visiblePastEvents)
            .map((item) => (
              <div
                key={item.id}
                className="
                  relative
                  w-[1100px]
                  h-[500px]
                  rounded-[70px]
                  overflow-hidden
                  p-[5px]
                  mx-auto
                  transition-all
                  duration-500
                  hover:scale-[1.01]
                "
                style={{
                  background: "linear-gradient(180deg, #222557 0%, #5058D1 100%)",
                  boxShadow: "0px 4px 24px -1px #00000033",
                }}
              >
                <div
                  className="
                    w-full
                    h-full
                    rounded-[65px]
                    backdrop-blur-[50px]
                    overflow-hidden
                    flex
                    bg-white/10
                  "
                  style={{
                    background:
                      "linear-gradient(153.32deg, rgba(255, 255, 255, 0.3) -65.62%, rgba(255, 255, 255, 0.1) 83.28%)",
                  }}
                >
                  <div className="w-[45%] h-full flex items-center justify-center p-8">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="
                        w-[350px]
                        h-[350px]
                        object-cover
                        rounded-full
                        shadow-[15px_15px_30px_rgba(0,0,0,0.3)]
                      "
                    />
                  </div>

                  <div className="flex-1 p-12 flex flex-col justify-center">
                    <h2 className="text-5xl text-white mb-6 font-['IBM_Plex_Serif']">
                      {item.title}
                    </h2>

                    <p className="text-white/80 text-xl leading-10 font-['Artifika']">
                      {item.description}
                    </p>

                   
                  </div>
                </div>
              </div>
            ))}
        </div>

        {visiblePastEvents < filteredPastEvents.length && (
          <div className="flex justify-center mt-16">
            <button
              onClick={() => setVisiblePastEvents((prev) => prev + 3)}
              className="
                px-10
                py-4
                rounded-full
                text-lg
                text-white
                backdrop-blur-xl
                border
                border-white/20
                bg-white/10
                hover:bg-white
                hover:text-black
                transition-all
                duration-300
                shadow-2xl
                font-['Artifika']
              "
            >
              Load More
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default Events;