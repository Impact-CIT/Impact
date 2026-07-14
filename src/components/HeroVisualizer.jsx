import React, { useEffect, useRef, useMemo } from 'react';

const BAR_COUNT = 80;

// Pre-generate random config for each bar so it stays stable across renders
const generateBarConfigs = () =>
    Array.from({ length: BAR_COUNT }, () => ({
        minHeight: 8 + Math.random() * 12,        // 8–20%  baseline
        maxHeight: 45 + Math.random() * 50,        // 45–95% peak
        interval: 100 + Math.random() * 200,       // 100–300ms between target changes
        delay: Math.random() * 1500,                // stagger startup by 0–1.5s
    }));


const HeroVisualizer = () => {
    const containerRef = useRef(null);
    const barConfigs = useMemo(generateBarConfigs, []);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const bars = container.querySelectorAll('[data-bar]');
        if (!bars.length) return;

        let rafId;
        let active = true;

        // Each bar tracks its own next-change timestamp and current target
        const state = barConfigs.map((cfg) => ({
            target: cfg.minHeight + Math.random() * (cfg.maxHeight - cfg.minHeight),
            current: cfg.minHeight,
            nextChange: performance.now() + cfg.delay,
            velocity: 0,
        }));

        const tick = (now) => {
            if (!active) return;

            for (let i = 0; i < BAR_COUNT; i++) {
                const cfg = barConfigs[i];
                const s = state[i];

                // Time to pick a new random target?
                if (now >= s.nextChange) {
                    s.target = cfg.minHeight + Math.random() * (cfg.maxHeight - cfg.minHeight);
                    s.nextChange = now + cfg.interval;
                }

                // Smooth spring-like interpolation towards target
                const diff = s.target - s.current;
                s.velocity += diff * 0.08;
                s.velocity *= 0.72; // damping
                s.current += s.velocity;

                bars[i].style.height = `${s.current}%`;
            }

            rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);

        return () => {
            active = false;
            cancelAnimationFrame(rafId);
        };
    }, [barConfigs]);

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 overflow-hidden pointer-events-none select-none"
            aria-hidden="true"
            style={{ opacity: 0.18 }}
        >
            {/* Bars container — full width, no padding, no gaps */}
            <div className="flex items-end h-full w-full gap-[3px]">
                {barConfigs.map((_, i) => (
                    <div
                        key={i}
                        data-bar
                        className="flex-1 rounded-t-sm"
                        style={{
                            height: '10%',
                            background:
                                'linear-gradient(to top, #1A237E, #232C97, #3141C9, #5C6BC0)',
                            boxShadow:
                                '0 0 6px rgba(35, 44, 151, 0.3), 0 0 14px rgba(49, 65, 201, 0.12)',
                            willChange: 'height',
                        }}
                    />
                ))}
            </div>

            {/* Bottom glow reflection */}
            <div
                className="absolute bottom-0 left-0 right-0 h-16 sm:h-24 z-10"
                style={{
                    background:
                        'linear-gradient(to top, rgba(35, 44, 151, 0.1), transparent)',
                }}
            />
        </div>
    );
};

export default HeroVisualizer;
