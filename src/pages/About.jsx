import React from 'react';
import img1 from '../data/Img1.jpeg';
import img2 from '../data/Img2.jpeg';

const About = () => {

    const cards = [img1, img2, img1, img2];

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
                            className={`rounded-2xl overflow-hidden ${
                                index % 2 === 0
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
        </div>
    );
};

export default About;
