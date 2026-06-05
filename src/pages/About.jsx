import React from 'react';
import img1 from '../data/Img1.jpeg';
import img2 from '../data/Img2.jpeg';
import logoImg from '../data/logo.png';
import Implogo from '../data/impactwhitelogo.png';


const About = () => {

    const cards = [img1, img2, img1, img2];
    const teamCards = [
        img2,
        img1,
        img1,
        img2,
        img1,
        img2,
        img1,
        img2
    ];

    const CounterCard = ({ value, suffix, label, last }) => {

        const [count, setCount] = React.useState(0);
        const [startAnimation, setStartAnimation] = React.useState(false);

        const cardRef = React.useRef(null);

        React.useEffect(() => {

            const observer = new IntersectionObserver(
                ([entry]) => {

                    if (entry.isIntersecting) {
                        setStartAnimation(true);
                    }

                },
                {
                    threshold: 0.5,
                }
            );

            if (cardRef.current) {
                observer.observe(cardRef.current);
            }

            return () => observer.disconnect();

        }, []);

        React.useEffect(() => {

            if (!startAnimation) return;

            let start = 0;

            const duration = 2000;
            const increment = value / (duration / 20);

            const timer = setInterval(() => {

                start += increment;

                if (start >= value) {
                    start = value;
                    clearInterval(timer);
                }

                setCount(Math.floor(start));

            }, 20);

            return () => clearInterval(timer);

        }, [startAnimation, value]);

        return (
            <div
                ref={cardRef}
                className="flex flex-col items-center justify-center py-5"
                style={{
                    borderRight: !last
                        ? "1px solid rgba(255,255,255,0.12)"
                        : "none",
                }}
            >

                <h1
                    className="text-2xl md:text-3xl font-semibold text-white"
                    style={{
                        fontFamily: "Africana",
                        lineHeight: "1",
                    }}
                >
                    {count}
                    {suffix}
                </h1>

                <p
                    className="text-sm md:text-base text-[#E8ECFF] mt-1"
                    style={{
                        fontFamily: "Africana",
                        fontWeight: "500",
                        letterSpacing: "0.3px",
                    }}
                >
                    {label}
                </p>

            </div>
        );
    };

    return (
        <div
            className="min-h-screen w-full text-white overflow-x-hidden"
            style={{
                background:
                    "linear-gradient(180deg, #1A0A3E 0%, #282D9B 50%, #1A0A3E 100%)",
            }}
        >

            <div className="w-full flex flex-col items-center justify-center mt-32 mb-10 relative">
                <h1
                    className="font-['IBM_Plex_Serif'] text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#B9D9FF] via-white to-[#B9D9FF] tracking-wide relative z-10 pb-2 text-center"
                    style={{
                        filter:
                            "drop-shadow(2px 2px 3px rgba(0, 0, 0, 0.9))",
                    }}
                >
                    About Impact
                </h1>

                <div className="w-48 h-1 bg-gradient-to-r from-transparent via-[#B9D9FF] to-transparent rounded-full opacity-70 mt-2"></div>
            </div>

            <section className="w-full flex justify-center items-center mt-20">
                <div className="flex flex-wrap justify-center gap-10 items-center">

                    {cards.map((card, index) => (
                        <div
                            key={index}
                            className={`rounded-2xl overflow-hidden ${index % 2 === 0
                                ? "animate-upDown"
                                : "animate-downUp"
                                }`}
                            style={{
                                width: "228px",
                                height: "317px",
                                background:
                                    "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.08) 100%)",
                                backdropFilter: "blur(12px)",
                                border: "1px solid rgba(255,255,255,0.2)",
                                boxShadow:
                                    "0px 10px 30px rgba(0,0,0,0.35)",
                            }}
                        >

                            <img
                                src={card}
                                alt={`card-${index}`}
                                className="w-full h-full object-cover"
                            />

                        </div>
                    ))}

                </div>

                <style>
                    {`
                        @keyframes upDown {
                            0%, 100% {
                                transform: translateY(40px);
                            }
                            50% {
                                transform: translateY(-40px);
                            }
                        }

                        @keyframes downUp {
                            0%, 100% {
                                transform: translateY(-40px);
                            }
                            50% {
                                transform: translateY(40px);
                            }
                        }

                        .animate-upDown {
                            animation: upDown 3.5s ease-in-out infinite;
                        }

                        .animate-downUp {
                            animation: downUp 3.5s ease-in-out infinite;
                        }
                    `}
                </style>
            </section>

            <section className="w-full flex justify-center px-6 md:px-12 mt-28 pb-24">
                <div className="w-full max-w-5xl text-center">

                    <h2
                        className="font-['IBM_Plex_Serif'] text-4xl md:text-5xl font-bold text-[#EAF2FF] mb-8 leading-[1.3]"
                        style={{
                            textShadow:
                                "0px 4px 15px rgba(0,0,0,0.45)",
                        }}
                    >
                        What is Impact?
                    </h2>

                    <p
                        className="font-['Artifika'] text-lg md:text-xl leading-[42px] text-[#E6ECFF] text-justify"
                        style={{
                            textShadow:
                                "0px 2px 8px rgba(0,0,0,0.35)",
                        }}
                    >
                        Impact is the student community of Chennai Institute of
                        Technology, focusing on helping students along their career
                        paths. Through informative podcasts, innovative events, and
                        enchanting articles, we help students explore deep into their
                        subjects of interest and move out of their comfort zones to
                        delve deep into their career paths to be the best version of
                        themselves. At Impact, we help students bring out their innate
                        creativity and talent by allowing them to express themselves.
                    </p>

                </div>
            </section>

            <section className="w-full flex justify-center px-6 md:px-12 pb-28">
                <div
                    className="w-full max-w-6xl rounded-2xl"
                    style={{
                        background:
                            "linear-gradient(90deg, rgba(47,58,179,0.9) 0%, rgba(29,18,89,0.95) 100%)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        boxShadow: "0px 10px 30px rgba(0,0,0,0.35)",
                    }}
                >

                    <div className="grid grid-cols-2 md:grid-cols-5 text-center">

                        <CounterCard
                            value={40}
                            suffix="+"
                            label="Events"
                        />

                        <CounterCard
                            value={140}
                            suffix="+"
                            label="Podcast"
                        />

                        <CounterCard
                            value={10}
                            suffix="+"
                            label="Magazine"
                        />

                        <CounterCard
                            value={20}
                            suffix="+"
                            label="Interview"
                        />

                        <CounterCard
                            value={20}
                            suffix="+"
                            label="Conference"
                            last={true}
                        />

                    </div>

                </div>
            </section>
            <div className="w-full flex flex-col items-center justify-center mt-05 mb-10 relative">
                <h1
                    className="font-['IBM_Plex_Serif'] text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#B9D9FF] via-white to-[#B9D9FF] tracking-wide relative z-10 pb-2 text-center"
                    style={{
                        filter:
                            "drop-shadow(2px 2px 3px rgba(0, 0, 0, 0.9))",
                    }}
                >
                    Our Story
                </h1>

                <div className="w-48 h-1 bg-gradient-to-r from-transparent via-[#B9D9FF] to-transparent rounded-full opacity-70 mt-2"></div>
            </div>
            <section className="w-full flex justify-center items-center pb-32 mt-16 px-6">

                <div
                    className="rounded-3xl overflow-hidden relative"
                    style={{
                        width: "912px",
                        height: "555px",
                        background:
                            "linear-gradient(180deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.06) 100%)",
                        backdropFilter: "blur(14px)",
                        border: "1px solid rgba(255,255,255,0.15)",
                        boxShadow: "0px 15px 40px rgba(0,0,0,0.45)",
                    }}
                >

                    <iframe
                        width="100%"
                        height="100%"
                        src="https://www.youtube.com/embed/h_8NbusLnGg?si=k0xQPLOHasFJFWUb"
                        title="YouTube video player"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>

                </div>

            </section>
            <div className="w-full flex flex-col items-center justify-center mt-05 mb-10 relative">
                <h1
                    className="font-['IBM_Plex_Serif'] text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#B9D9FF] via-white to-[#B9D9FF] tracking-wide relative z-10 pb-2 text-center"
                    style={{
                        filter:
                            "drop-shadow(2px 2px 3px rgba(0, 0, 0, 0.9))",
                    }}
                >
                    Meet Our Team
                </h1>

                <div className="w-48 h-1 bg-gradient-to-r from-transparent via-[#B9D9FF] to-transparent rounded-full opacity-70 mt-2"></div>
            </div>
            
            <section className="relative w-full h-[400px] sm:h-[500px] md:h-[700px] lg:h-[800px] overflow-hidden flex justify-center mt-20 mb-20">
            
                <div className="absolute top-[65%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
                    <img 
                        src={Implogo} 
                        alt="Impact Logo" 
                        className="w-[350px] sm:w-[550px] md:w-[750px] lg:w-[950px] xl:w-[1100px] max-w-none h-auto opacity-95"
                        style={{
                            filter: 'drop-shadow(0 0 45px rgba(185, 217, 255, 0.35))',
                            animation: 'floatLogo 5s ease-in-out infinite'
                        }}
                    />
                </div>

                <div className="absolute left-1/2 bottom-[40px] sm:bottom-[20px] md:bottom-[0px] lg:bottom-[0px] w-0 h-0 scale-[0.45] sm:scale-[0.6] md:scale-[0.8] lg:scale-100">
                    {[...teamCards, ...teamCards].slice(0, 7).map((card, i) => (
                        <div
                            key={i}
                            className="absolute"
                            style={{
                                width: '220px',
                                height: '266px',
                                left: '-110px',
                                top: '-133px',
                                animation: 'arcTravel 21s linear infinite',
                                animationDelay: `-${i * 3}s`,
                            }}
                        >
                            <img 
                                src={card} 
                                alt={`team-${i}`} 
                                className="w-full h-full object-cover" 
                                style={{
                                    borderRadius: '40px',
                                    boxShadow: '0 15px 40px rgba(0,0,0,0.4)',
                                    border: '1px solid rgba(255,255,255,0.2)'
                                }}
                            />
                        </div>
                    ))}
                </div>
                 <style>
                {`
                    @keyframes floatLogo {
                        0%, 100% {
                            transform: translateY(0px);
                        }
                        50% {
                            transform: translateY(-15px);
                        }
                    }
                    @keyframes arcTravel {
                        0% {
                            transform: rotate(-90deg) translateY(-650px);
                            opacity: 0;
                            z-index: 1;
                            filter: brightness(0.6);
                        }
                        5% {
                            opacity: 1;
                        }
                        10% {
                            z-index: 2;
                            filter: brightness(0.7);
                        }
                        20% {
                            z-index: 3;
                            filter: brightness(0.8);
                        }
                        30% {
                            z-index: 4;
                            filter: brightness(0.9);
                        }
                        40% {
                            z-index: 5;
                            filter: brightness(1);
                        }
                        45% {
                            z-index: 6;
                            filter: brightness(1.1);
                        }
                        50% {
                            z-index: 10;
                            filter: brightness(1.2) drop-shadow(0 0 15px rgba(255,255,255,0.4));
                        }
                        55% {
                            z-index: 6;
                            filter: brightness(1.1);
                        }
                        60% {
                            z-index: 5;
                            filter: brightness(1);
                        }
                        70% {
                            z-index: 4;
                            filter: brightness(0.9);
                        }
                        80% {
                            z-index: 3;
                            filter: brightness(0.8);
                        }
                        90% {
                            z-index: 2;
                            filter: brightness(0.7);
                        }
                        95% {
                            opacity: 1;
                        }
                        100% {
                            transform: rotate(90deg) translateY(-650px);
                            opacity: 0;
                            z-index: 1;
                            filter: brightness(0.6);
                        }
                    }
                `}
            </style>
            </section>

           
        </div>
    );
};

export default About;