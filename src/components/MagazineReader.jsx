import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import HTMLFlipBook from 'react-pageflip';
import { Document, Page, pdfjs } from 'react-pdf';

// Initialize PDFJS Worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PdfPage = React.forwardRef(({ pageNumber, width, ...props }, ref) => (
    <div
        ref={ref}
        {...props}
        className={`pdf-page-container ${props.className || ''}`}
        style={{
            ...props.style,
            backgroundColor: 'white',
            position: 'relative',
            overflow: 'hidden',
        }}
    >
        <Page
            pageNumber={pageNumber}
            width={width}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            loading={<div style={{ width: '100%', height: '100%', background: '#FAFAFA' }} />}
        />
    </div>
));
PdfPage.displayName = 'PdfPage';

const MagazineReader = ({ magazine, onClose }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPageCount, setTotalPageCount] = useState(48);
    const [zoomLevel, setZoomLevel] = useState(100);
    const [viewMode, setViewMode] = useState('double');
    const [pdfPageWidth, setPdfPageWidth] = useState(540);
    const flipBookRef = useRef(null);

    useEffect(() => {
        const updateWidth = () => {
            const screenW = window.innerWidth;
            if (screenW >= 1400) setPdfPageWidth(680);
            else if (screenW >= 1200) setPdfPageWidth(600);
            else if (screenW >= 900) setPdfPageWidth(520);
            else if (screenW >= 600) setPdfPageWidth(420);
            else setPdfPageWidth(340);
        };
        updateWidth();
        window.addEventListener('resize', updateWidth);
        return () => window.removeEventListener('resize', updateWidth);
    }, []);

    // Reset page to 1 when magazine changes
    useEffect(() => {
        if (magazine) {
            setCurrentPage(1);
        }
    }, [magazine]);

    // Lock body scroll when open
    useEffect(() => {
        if (!magazine) return undefined;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
        };
    }, [magazine]);

    // ESC to close
    useEffect(() => {
        if (!magazine) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [magazine, onClose]);

    if (!magazine) return null;

    const onDocumentLoadSuccess = ({ numPages }) => setTotalPageCount(numPages);
    const onPageFlip = (e) => setCurrentPage(e.data + 1);

    const handleNextPage = () => flipBookRef.current?.pageFlip().flipNext();
    const handlePrevPage = () => flipBookRef.current?.pageFlip().flipPrev();

    const handleSliderChange = (e) => {
        const pageNum = parseInt(e.target.value, 10);
        setCurrentPage(pageNum);
        flipBookRef.current?.pageFlip().turnToPage(pageNum - 1);
    };

    return createPortal(
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 99999,
                display: 'flex',
                flexDirection: 'column',
                background: '#FAFAFA',
                color: '#1D1D1D',
                userSelect: 'none',
                overflow: 'hidden',
                fontFamily: 'Inter, system-ui, sans-serif',
            }}
        >
            <div
                style={{
                    width: '100%',
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    background: '#FFFFFF',
                    overflow: 'auto',
                }}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '24px',
                        left: '24px',
                        background: 'rgba(35,44,151,0.05)',
                        backdropFilter: 'blur(12px)',
                        color: '#232C97',
                        padding: '10px 20px',
                        borderRadius: '9999px',
                        border: '1px solid rgba(35,44,151,0.15)',
                        fontSize: '11px',
                        letterSpacing: '0.2em',
                        textTransform: 'uppercase',
                        fontWeight: 500,
                        cursor: 'pointer',
                        zIndex: 50,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.3s',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(35,44,151,0.1)';
                        e.currentTarget.style.color = '#1a1f6e';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(35,44,151,0.05)';
                        e.currentTarget.style.color = '#232C97';
                    }}
                >
                    <span style={{ fontSize: '18px', lineHeight: 1 }}>&times;</span> Close Reader
                </button>

                {/* Soft ambient glow */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                    }}
                >
                    <div
                        style={{
                            width: '70%',
                            height: '70%',
                            background: '#232C97',
                            opacity: 0.03,
                            filter: 'blur(150px)',
                            borderRadius: '50%',
                        }}
                    />
                </div>

                {/* Flipbook Container */}
                <div
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform 0.3s ease-out',
                        zIndex: 10,
                        transform: `scale(${zoomLevel / 100})`,
                    }}
                >
                    <Document
                        file={magazine.pdfLink}
                        onLoadSuccess={onDocumentLoadSuccess}
                        loading={
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '12px',
                                    color: 'rgba(35,44,151,0.6)',
                                }}
                            >
                                <div
                                    className="animate-spin"
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        borderTop: '2px solid #232C97',
                                        borderBottom: '2px solid #232C97',
                                        borderLeft: '2px solid transparent',
                                        borderRight: '2px solid transparent',
                                    }}
                                />
                                <p
                                    style={{
                                        fontSize: '11px',
                                        letterSpacing: '0.2em',
                                        textTransform: 'uppercase',
                                        fontWeight: 300,
                                    }}
                                >
                                    Loading Publication...
                                </p>
                            </div>
                        }
                        error={
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '12px',
                                    color: '#D32F2F',
                                    padding: '24px',
                                    textAlign: 'center',
                                }}
                            >
                                <p style={{ fontSize: '15px', fontWeight: 600 }}>Unable to load PDF</p>
                                <p style={{ fontSize: '12px', color: '#666666', maxWidth: '340px' }}>
                                    Please verify that the PDF file link is accessible.
                                </p>
                                {magazine.pdfLink && (
                                    <a
                                        href={magazine.pdfLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            marginTop: '8px',
                                            padding: '8px 18px',
                                            background: '#232C97',
                                            color: '#FFF',
                                            borderRadius: '20px',
                                            fontSize: '11px',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.15em',
                                            textDecoration: 'none',
                                        }}
                                    >
                                        Open PDF Directly
                                    </a>
                                )}
                            </div>
                        }
                    >
                        <HTMLFlipBook
                            key={viewMode}
                            ref={flipBookRef}
                            width={pdfPageWidth}
                            height={Math.round(pdfPageWidth * 1.3)}
                            size="fixed"
                            minWidth={320}
                            maxWidth={900}
                            minHeight={400}
                            maxHeight={1400}
                            showCover={viewMode === 'double'}
                            usePortrait={viewMode === 'single'}
                            startPage={currentPage - 1}
                            mobileScrollSupport={true}
                            onFlip={onPageFlip}
                            className="shadow-[0_30px_100px_rgba(35,44,151,0.15)] rounded-sm overflow-hidden"
                        >
                            {Array.from({ length: totalPageCount }, (_, index) => (
                                <PdfPage key={index} pageNumber={index + 1} width={pdfPageWidth} />
                            ))}
                        </HTMLFlipBook>
                    </Document>
                </div>
            </div>

            {/* Bottom Control Bar */}
            <div
                style={{
                    width: '100%',
                    height: '64px',
                    background: '#FFFFFF',
                    borderTop: '1px solid rgba(35,44,151,0.1)',
                    padding: '0 32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    userSelect: 'none',
                    zIndex: 20,
                    flexShrink: 0,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: '#666666',
                        letterSpacing: '0.15em',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        minWidth: '140px',
                        textTransform: 'uppercase',
                    }}
                >
                    Page{' '}
                    <span
                        style={{
                            marginLeft: '8px',
                            color: '#232C97',
                            fontFamily: 'Inter, sans-serif',
                            letterSpacing: 'normal',
                        }}
                    >
                        ({currentPage} / {totalPageCount})
                    </span>
                </div>

                <div
                    style={{
                        flex: 1,
                        maxWidth: '42rem',
                        padding: '0 32px',
                        display: 'flex',
                        alignItems: 'center',
                        position: 'relative',
                    }}
                >
                    <input
                        type="range"
                        min="1"
                        max={totalPageCount}
                        value={currentPage}
                        step="1"
                        onChange={handleSliderChange}
                        style={{
                            width: '100%',
                            height: '4px',
                            borderRadius: '8px',
                            appearance: 'none',
                            cursor: 'pointer',
                            outline: 'none',
                            background: `linear-gradient(to right, #232C97 0%, #232C97 ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #E0E0E0 ${((currentPage - 1) / (totalPageCount - 1)) * 100}%, #E0E0E0 100%)`,
                        }}
                    />
                    <style>{`
                        input[type=range]::-webkit-slider-thumb {
                            -webkit-appearance: none;
                            height: 14px;
                            width: 14px;
                            border-radius: 50%;
                            background: #232C97;
                            cursor: pointer;
                            box-shadow: 0 0 10px rgba(35,44,151,0.3);
                            transition: transform 0.2s;
                        }
                        input[type=range]:hover::-webkit-slider-thumb {
                            transform: scale(1.3);
                            box-shadow: 0 0 12px rgba(35,44,151,0.6);
                        }
                    `}</style>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#232C97' }}>
                        <button
                            onClick={handlePrevPage}
                            disabled={currentPage === 1}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'inherit',
                                fontSize: '14px',
                                padding: '4px',
                                cursor: 'pointer',
                                opacity: currentPage === 1 ? 0.2 : 1,
                                transition: 'opacity 0.3s',
                            }}
                        >
                            &#9664;
                        </button>
                        <button
                            onClick={handleNextPage}
                            disabled={currentPage >= totalPageCount}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'inherit',
                                fontSize: '14px',
                                padding: '4px',
                                cursor: 'pointer',
                                opacity: currentPage >= totalPageCount ? 0.2 : 1,
                                transition: 'opacity 0.3s',
                            }}
                        >
                            &#9654;
                        </button>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            borderLeft: '1px solid rgba(35,44,151,0.1)',
                            paddingLeft: '24px',
                            height: '24px',
                        }}
                    >
                        <button
                            onClick={() => setViewMode('single')}
                            style={{
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                background: 'none',
                                border: 'none',
                                opacity: viewMode === 'single' ? 1 : 0.3,
                                transition: 'all 0.3s',
                            }}
                            title="Single Page View"
                        >
                            <div style={{ width: '12px', height: '22px', border: '2px solid #232C97', borderRadius: '2px' }} />
                        </button>
                        <button
                            onClick={() => setViewMode('double')}
                            style={{
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                background: 'none',
                                border: 'none',
                                opacity: viewMode === 'double' ? 1 : 0.3,
                                transition: 'all 0.3s',
                            }}
                            title="Double Page Spread View"
                        >
                            <div style={{ display: 'flex', gap: '2px' }}>
                                <div style={{ width: '9px', height: '22px', border: '2px solid #232C97', borderRadius: '2px' }} />
                                <div style={{ width: '9px', height: '22px', border: '2px solid #232C97', borderRadius: '2px' }} />
                            </div>
                        </button>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            borderLeft: '1px solid rgba(35,44,151,0.1)',
                            paddingLeft: '24px',
                            height: '24px',
                        }}
                    >
                        <button
                            onClick={() => setZoomLevel((z) => Math.max(60, z - 10))}
                            style={{
                                width: '24px',
                                height: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: 0.6,
                                cursor: 'pointer',
                                background: 'none',
                                border: 'none',
                                color: '#232C97',
                                transition: 'all 0.3s',
                            }}
                        >
                            <div
                                style={{
                                    width: '18px',
                                    height: '18px',
                                    border: '2px solid #232C97',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    paddingBottom: '2px',
                                }}
                            >
                                -
                            </div>
                        </button>
                        <button
                            onClick={() => setZoomLevel((z) => Math.min(140, z + 10))}
                            style={{
                                width: '24px',
                                height: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: 0.6,
                                cursor: 'pointer',
                                background: 'none',
                                border: 'none',
                                color: '#232C97',
                                transition: 'all 0.3s',
                            }}
                        >
                            <div
                                style={{
                                    width: '18px',
                                    height: '18px',
                                    border: '2px solid #232C97',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '14px',
                                    fontWeight: 'bold',
                                    paddingBottom: '1px',
                                }}
                            >
                                +
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default MagazineReader;
