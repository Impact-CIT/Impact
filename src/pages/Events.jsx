import React, { useState, useEffect, useRef } from "react";
import paalamImg from '../data/paalam logo white.png'
import xclussiveImg from '../data/xclusive logo.png'
import reconnectImg from '../data/reconnect logo.png'
import img1 from '../data/Img1.jpeg'
import img2 from '../data/Img2.jpeg'
import { supabase } from "../lib/supabase";
import { eventList as mockEvents, pastEventList } from "../data/mockData";
import HTMLFlipBook from "react-pageflip";

import {
  Search,
  CalendarDays,
  Bookmark,
  ChevronDown,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

import Footer from "../components/Footer";

const Page = React.forwardRef(({ children, className, ...props }, ref) => {
  return (
    <div className={`page ${className}`} ref={ref} {...props}>
      {children}
    </div>
  );
});
Page.displayName = "Page";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pastEvents, setPastEvents] = useState([]);
  const [visiblePastEvents, setVisiblePastEvents] = useState(2);
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [bookState, setBookState] = useState("read");
  const bookRef = useRef(null);

  const rollingCards = [
    {
      id: 1,
      title: "Paalam",
      image: paalamImg,
      text:
        "Paalam enables students to network with industry professionals, gaining a clear understanding of the skills and knowledge required to excel in their careers.",
    },
    {
      id: 2,
      title: "X-Clusiv",
      image: xclussiveImg,
      text:
        "This live interview series features expertly crafted questions to address students' queries about various industries, providing insights from esteemed industry experts.",
    },
    {
      id: 3,
      title: "Re-connect",
      image: reconnectImg,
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
      className="min-h-screen w-full text-[#1D1D1D] overflow-x-hidden bg-[#FAFAFA]"
    >

      <div className="w-full flex flex-col items-center justify-center mt-32 mb-10 relative">
        <h1 className="hero-heading text-center relative z-10 pb-2">
          Events & Conference
        </h1>
        <div className="w-48 h-1 bg-gradient-to-r from-transparent via-[#232C97] to-transparent rounded-full opacity-70 mt-2"></div>
      </div>

      <div className="w-[90%] mx-auto mt-10 flex flex-col sm:flex-row justify-center items-center gap-4 relative z-40">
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
            shadow-md
            border-2
            border-[#232C97]
          "
        >
          <Search className="text-[#232C97] mr-4" size={24} />

          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
              w-full
              bg-transparent
              outline-none
              text-[#232C97]
              placeholder:text-[#232C97]/60
              text-lg
              font-['Artifika']
            "
          />
        </div>

        <div className="relative">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="h-[60px] px-6 bg-white rounded-full flex items-center gap-3 shadow-md border-2 border-[#232C97] text-[#232C97] font-['Artifika'] hover:bg-gray-50 transition-colors"
          >
            <Filter size={20} />
            <span className="text-lg min-w-[70px] text-left">{filterType === "All" ? "Filter" : filterType}</span>
            <ChevronDown size={20} className={`transition-transform duration-300 ${isFilterOpen ? "rotate-180" : ""}`} />
          </button>

          {isFilterOpen && (
            <div className="absolute top-[110%] right-0 w-48 bg-white border-2 border-[#232C97] rounded-2xl shadow-lg overflow-hidden z-50">
              {["All", "Weekdays", "Popular", "Latest"].map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setFilterType(type);
                    setIsFilterOpen(false);
                  }}
                  className={`w-full text-left px-5 py-3 font-['Artifika'] transition-colors hover:bg-gray-100 ${filterType === type ? "text-[#232C97] bg-[#232C97]/10 font-bold" : "text-[#232C97]"
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}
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
          <a
            key={event.id}
            href={event.link}
            target="_blank"
            rel="noopener noreferrer"
            className="
              block
              relative
              w-[350px]
              h-auto
              bg-[#232C97]
              rounded-[22px]
              overflow-hidden
              shadow-lg
              transition-all
              duration-300
              hover:scale-105
              mx-auto
            "
          >
            <div className="relative pt-[11px] px-[11px]">
              <img
                src={event.image}
                alt={event.title}
                className="
                  w-[328px]
                  h-[410px]
                  rounded-[20px]
                  object-cover
                  mx-auto
                  border
                  border-white/20
                "
              />
            </div>

            <div className="p-5">
              <div className="flex gap-4 items-start">
                <div className="flex flex-col items-center justify-center min-w-[50px]">
                  <p className="text-white/80 text-[16px] mb-1 font-['Artifika'] uppercase leading-none">
                    {new Date(event.date).toLocaleString("default", {
                      month: "short",
                    })}
                  </p>
                  <h1 className="text-4xl text-white leading-none font-['IBM_Plex_Serif']">
                    {new Date(event.date).getDate()}
                  </h1>
                </div>

                <div className="flex-1">
                  <h2 className="card-heading mt-[-2px]">
                    {event.title}
                  </h2>

                  <div className="card-description mt-3 space-y-1">
                    <p>› {event.date}</p>
                    <p>› {event.location}</p>
                    <p>› {event.title}</p>
                  </div>
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
      <div className="w-full flex flex-col items-center justify-center mt-04 mb-10 relative">
        <h1 className="hero-heading relative z-10 pb-2 text-center">
          Impact Initiatives
        </h1>
        <div className="w-48 h-1 bg-gradient-to-r from-transparent via-[#232C97] to-transparent rounded-full opacity-70 mt-2"></div>
      </div>

      <section className="w-full flex justify-center mt-24 px-6 mb-24">
        <div
          className="
            relative
            w-[1100px]
            h-[350px]
            rounded-[20px]
            overflow-hidden
            mx-auto
            transition-all
            duration-500
            hover:scale-[1.01]
            border
            border-white/15
            hover:border-[#B9D9FF]/40
          "
        >
          <div
            className="w-full h-full rounded-[20px] overflow-hidden bg-[#232C97]"
          >
            <div
              className="flex h-full transition-transform duration-1000 ease-in-out"
              style={{
                width: `${rollingCards.length * 100}%`,
                transform: `translateX(-${activeCard * (100 / rollingCards.length)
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
                    <img
                      src={card.image}
                      alt={card.title}
                      className="
                        w-[350px]
                        h-auto
                        max-h-[250px]
                        object-contain
                        transition-transform
                        duration-500
                        hover:scale-105
                      "
                    />
                  </div>

                  <div className="w-1/2 h-full flex flex-col justify-center">
                    <p className="font-['Inter'] text-white text-[20px] md:text-[24px] leading-relaxed max-w-[700px]">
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
                    ${activeCard === index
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

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,400&display=swap');
        
        .flip-book {
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15);
          border-radius: 8px;
          background: #FAFAFA;
          overflow: hidden;
        }
        .book-page {
          background: #FFFFFF;
          color: #1D1D1D;
          width: 100%;
          height: 100%;
          position: relative;
          overflow: hidden;
          border: 3px solid #232C97;
        }
        .book-page-left {
          box-shadow: inset -10px 0 20px rgba(0, 0, 0, 0.05);
        }
        .book-page-right {
          box-shadow: inset 10px 0 20px rgba(0, 0, 0, 0.05);
        }
        .book-cover {
          background: #232C97;
          box-shadow: 
            inset 10px 0 20px rgba(0, 0, 0, 0.2), 
            inset -3px 0 5px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        .book-spine-line {
          position: absolute;
          left: 15px;
          top: 0;
          bottom: 0;
          width: 1px;
          background: rgba(255, 255, 255, 0.2);
          box-shadow: 1px 0 2px rgba(0,0,0,0.2);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(185, 217, 255, 0.2);
          border-radius: 10px;
        }
      `}</style>

      <section className="w-[90%] mx-auto mt-12 pb-24 flex flex-col items-center">
        <div className="w-full flex flex-col items-center mt-8 mb-12">
          <h1 className="hero-heading text-center">
            Past Events
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#232C97] to-transparent rounded-full opacity-70 mt-3"></div>
        </div>
        <div className="w-full max-w-[1050px] flex justify-center items-center py-6 relative min-h-[500px]">
          {filteredPastEvents.length === 0 ? (
            <div className="p-12 text-center text-[#1D1D1D]/50 border border-[#232C97]/10 rounded-2xl bg-white/50 backdrop-blur-md">
              <p className="text-xl font-['Artifika']">No past events match your search.</p>
            </div>
          ) : (
            <>
              <div
                className={`
                  absolute
                  flex
                  right-1/2
                  mr-4
                  top-1/2
                  -translate-y-1/2
                  w-[500px]
                  h-[460px]
                  bg-white
                  border-2 border-[#232C97]
                  rounded-xl
                  shadow-[0_25px_60px_rgba(0,0,0,0.55)]
                  flex-col
                  items-center
                  justify-center
                  transition-all
                  duration-700
                  ease-in-out
                  ${(currentPage === 0 && bookState !== "flipping" && bookState !== "user_fold")
                    ? "opacity-100 translate-x-0 pointer-events-auto"
                    : "opacity-0 -translate-x-12 pointer-events-none"
                  }
                `}
                style={{ zIndex: 20 }}
              >
                <div className="w-full h-full rounded-xl overflow-hidden shadow-inner">
                  <img src={img1} alt="Cover Preview" className="w-full h-full object-cover scale-110" />
                </div>
              </div>

              <HTMLFlipBook
                ref={bookRef}
                width={500}
                height={460}
                size="stretch"
                minWidth={280}
                maxWidth={550}
                minHeight={300}
                maxHeight={500}
                maxShadowOpacity={0.3}
                showCover={true}
                mobileScrollSupport={true}
                className="flip-book relative z-10"
                onFlip={(e) => setCurrentPage(e.data)}
                onChangeState={(e) => setBookState(e.data)}
              >
                <Page className="book-page book-cover" index={0}>
                  <div className="book-spine-line z-10" />
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' viewBox=\'0 0 20 20\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\' fill-rule=\'evenodd\'%3E%3Ccircle cx=\'3\' cy=\'3\' r=\'3\'/%3E%3Ccircle cx=\'13\' cy=\'13\' r=\'3\'/%3E%3C/g%3E%3C/svg%3E")' }} />

                  <div className="flex flex-col h-full w-full items-center justify-center p-8 md:p-12 text-center select-none relative z-20">

                    <div className="border border-white/20 p-8 rounded-sm w-full h-full flex flex-col items-center justify-center relative bg-gradient-to-b from-transparent via-white/5 to-transparent">
                      <h1 className="hero-heading !text-white text-center mb-4 md:mb-6" style={{ fontSize: '48px' }}>
                        PAST<br />
                        EVENTS
                      </h1>
                      <div className="w-24 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent mb-6 md:mb-8"></div>
                      <div className="mt-2 md:mt-4">
                        <span className="font-['Cinzel'] text-3xl md:text-5xl font-extrabold tracking-[0.3em] text-white drop-shadow-md">
                          iMPACT
                        </span>
                      </div>
                    </div>


                    <div className="absolute top-0 right-12 w-6 h-16 bg-red-700/80 shadow-md z-30" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}></div>
                    <div
                      className="absolute bottom-0 right-0 flex items-center justify-center bg-white text-[#232C97] px-6 py-4 rounded-tl-[30px] cursor-pointer hover:bg-gray-100 transition-all shadow-[-5px_-5px_15px_rgba(0,0,0,0.3)] group"
                      onClick={() => bookRef.current?.pageFlip()?.flipNext()}
                    >
                      <span className="text-xs font-bold mr-2 uppercase tracking-widest group-hover:pr-1">Open Book</span>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </div>
                  </div>
                </Page>
                {filteredPastEvents.map((item, index) => [
                  <Page className="book-page book-page-left" key={`img-${item.id}`} index={2 * index + 1}>
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 md:p-8">
                      <div className="relative w-full h-full max-h-[350px] rounded-[12px] overflow-hidden shadow-md border border-[#232C97]/10">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </Page>,
                  <Page className="book-page book-page-right" key={`content-${item.id}`} index={2 * index + 2}>
                    <div className="w-full h-full flex flex-col justify-between p-6 md:p-10 text-left">
                      <div className="flex flex-col">
                        <h1 className="card-heading !text-[#232C97] mb-2">
                          {item.title}
                        </h1>
                        <div className="w-16 h-[2px] bg-[#232C97]/30 mb-4 rounded-full"></div>

                        <p className="card-description !text-[#666666] max-h-[160px] md:max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-[#232C97]/15 pt-4 space-y-1 text-[#232C97]/70 text-[10px] md:text-xs font-['Artifika']">
                        {item.date && (
                          <div className="flex items-center gap-2">
                            <span>✦</span>
                            <span>Date: {item.date}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <span>✦</span>
                          <span>IMPACT Events</span>
                        </div>
                      </div>
                    </div>
                  </Page>
                ])}

                <Page className="book-page book-page-left" index={filteredPastEvents.length * 2 + 1}>
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <h1 className="text-lg md:text-xl font-['Cinzel'] text-[#232C97] tracking-[0.15em] mb-3">
                      THANK YOU
                    </h1>
                  </div>
                </Page>
              </HTMLFlipBook>
              <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-between px-2 sm:px-6 pointer-events-none z-30">
                <button
                  onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
                  disabled={currentPage === 0}
                  className={`pointer-events-auto w-12 h-12 flex items-center justify-center rounded-full bg-white border border-[#232C97]/20 text-[#232C97] shadow-[0_4px_15px_rgba(35,44,151,0.15)] transition-all duration-300 hover:scale-110 hover:bg-[#FAFAFA] ${currentPage === 0 ? "opacity-0 invisible" : "opacity-100 visible"
                    }`}
                  aria-label="Previous Page"
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  onClick={() => bookRef.current?.pageFlip()?.flipNext()}
                  disabled={currentPage >= filteredPastEvents.length * 2 + 1}
                  className={`pointer-events-auto w-12 h-12 flex items-center justify-center rounded-full bg-white border border-[#232C97]/20 text-[#232C97] shadow-[0_4px_15px_rgba(35,44,151,0.15)] transition-all duration-300 hover:scale-110 hover:bg-[#FAFAFA] ${currentPage >= filteredPastEvents.length * 2 + 1 ? "opacity-0 invisible" : "opacity-100 visible"
                    }`}
                  aria-label="Next Page"
                >
                  <ChevronRight size={28} />
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Events;