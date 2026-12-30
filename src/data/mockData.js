export const podcastList = [
    {
        id: 1,
        title: "The Future of Tech",
        host: "Sarah Jenkins",
        image: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=800&auto=format&fit=crop",
        link: "/podcasts/1"
    },
    {
        id: 2,
        title: "Mindset Matters",
        host: "David Chen",
        image: "https://images.unsplash.com/photo-1557800636-894a64c1696f?q=80&w=800&auto=format&fit=crop",
        link: "/podcasts/2"
    },
    {
        id: 3,
        title: "Global Impact Stories",
        host: "Elena Rodriguez",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop",
        link: "/podcasts/3"
    }
];

export const magazineList = [
    {
        id: 'edition-7',
        editionNumber: 7,
        title: 'Edition 07',
        issue: 'Edition 07',
        date: 'Latest Release',
        summary: 'The seventh edition of Impact Magazine — available to read in the interactive flipbook reader.',
        coverImage: 'https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/cover_images/edition07.png',
        pageImages: Array.from(
            { length: 28 },
            (_, i) => `https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/Magazine_webp/edition07/page-${String(i + 1).padStart(2, '0')}.webp`
        ),
        pdfLink: '/assets/Magazine_For_Big_Files/Edition-7_compressed.pdf',
        status: 'released',
        tags: ['#IMPACT', '#CIT', '#EDITION07', '#STUDENTMADE']
    },
    {
        id: 'edition-6',
        editionNumber: 6,
        title: 'Edition 06',
        issue: 'Medium Style Edition',
        date: 'Yet to be Released',
        summary: 'A special Medium-styled edition with a distinct reading format. Cover revealed while the digital viewer is being prepared.',
        coverImage: 'https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/cover_images/edition06_Medium_Style.webp',
        pdfLink: null,
        status: 'upcoming',
        statusLabel: 'Yet to be Released',
        statusNote: 'Medium-style format — special viewer coming soon',
        tags: ['#IMPACT', '#CIT', '#EDITION06', '#MEDIUMSTYLE']
    },
    {
        id: 'edition-5',
        editionNumber: 5,
        title: 'Edition 05',
        issue: 'Edition 05',
        date: 'Published',
        summary: 'The fifth edition of Impact Magazine — written, photographed, and designed by the student team.',
        coverImage: 'https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/cover_images/edition05.png',
        pdfLink: 'https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/magazine_pdf/Edition-5-compressed.pdf',
        status: 'released',
        tags: ['#IMPACT', '#CIT', '#EDITION05', '#STUDENTMADE']
    },
    {
        id: 'edition-4',
        editionNumber: 4,
        title: 'Edition 04',
        issue: 'Edition 04',
        date: 'Published',
        summary: 'The fourth edition of Impact Magazine — available to read in the interactive flipbook reader.',
        coverImage: 'https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/cover_images/edition04.png',
        pageImages: Array.from(
            { length: 32 },
            (_, i) => `https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/Magazine_webp/edition04/page-${String(i + 1).padStart(2, '0')}.webp`
        ),
        pdfLink: '/assets/Magazine_For_Big_Files/Edition-4_compressed.pdf',
        status: 'released',
        tags: ['#IMPACT', '#CIT', '#EDITION04', '#STUDENTMADE']
    },
    {
        id: 'edition-3',
        editionNumber: 3,
        title: 'Edition 03',
        issue: 'Edition 03',
        date: 'Published',
        summary: 'The third edition of Impact Magazine — campus stories, design spreads, and student voices.',
        coverImage: 'https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/cover_images/edition03.jpg',
        pdfLink: 'https://wftrxgobucmvwixjzccu.supabase.co/storage/v1/object/public/magazine-page/magazine_pdf/OptimisedEdition-3.pdf',
        useRangeStreaming: true,
        status: 'released',
        tags: ['#IMPACT', '#CIT', '#EDITION03', '#STUDENTMADE']
    },
    {
        id: 'edition-2',
        editionNumber: 2,
        title: 'Edition 02',
        issue: 'Edition 02',
        date: 'Yet to be Released',
        summary: 'Currently under progress with the team. Both the cover and digital edition are on hold for release.',
        coverImage: null,
        pdfLink: null,
        status: 'upcoming',
        statusLabel: 'Yet to be Released',
        statusNote: 'Cover & issue on hold — team in progress',
        tags: ['#IMPACT', '#CIT', '#EDITION02', '#INPROGRESS']
    },
    {
        id: 'edition-1',
        editionNumber: 1,
        title: 'Edition 01',
        issue: 'Edition 01',
        date: 'Yet to be Released',
        summary: 'Currently under progress with the team. Both the cover and digital edition are on hold for release.',
        coverImage: null,
        pdfLink: null,
        status: 'upcoming',
        statusLabel: 'Yet to be Released',
        statusNote: 'Cover & issue on hold — team in progress',
        tags: ['#IMPACT', '#CIT', '#EDITION01', '#INPROGRESS']
    }
];

export const eventList = [
    {
        id: 1,
        title: "Global Summit 2024",
        date: "Dec 15, 2024",
        location: "Online / Metaverse",
        image: "https://images.unsplash.com/photo-1540575861501-7ad0582371f3?q=80&w=800&auto=format&fit=crop"
    },
    {
        id: 2,
        title: "Community Workshop",
        date: "Jan 10, 2025",
        location: "New York, NY",
        image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=800&auto=format&fit=crop"
    },
    {
        id: 3,
        title: "Impact Awards Night",
        date: "Feb 22, 2025",
        location: "London, UK",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop"
    }
];
import Img1 from './Img1.jpeg';
import Img2 from './Img2.jpeg';


export const podcastList = [
    {
        id: 1,
        title: "The Future of Tech",
        host: "Sarah Jenkins",
        image: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=800&auto=format&fit=crop",
        link: "/podcasts/1"
    },
    {
        id: 2,
        title: "Mindset Matters",
        host: "David Chen",
        image: "https://images.unsplash.com/photo-1557800636-894a64c1696f?q=80&w=800&auto=format&fit=crop",
        link: "/podcasts/2"
    },
    {
        id: 3,
        title: "Global Impact Stories",
        host: "Elena Rodriguez",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop",
        link: "/podcasts/3"
    }
];

export const magazineList = [
    {
        id: 1,
        title: "Impact Winter 2024",
        issue: "Issue #12",
        coverImage: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=800&auto=format&fit=crop",
        pdfLink: "/downloads/winter-2024.pdf"
    },
    {
        id: 2,
        title: "The Innovation Age",
        issue: "Special Edition",
        coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=crop",
        pdfLink: "/downloads/innovation.pdf"
    },
    {
        id: 3,
        title: "Sustainable Living",
        issue: "Issue #11",
        coverImage: "https://images.unsplash.com/photo-1589118949245-7d38baf380d6?q=80&w=800&auto=format&fit=crop",
        pdfLink: "/downloads/sustainable.pdf"
    }
];

export const eventList = [
    {
        id: 1,
        title: "Global Summit 2024",
        date: "Dec 15, 2024",
        location: "Online / Metaverse",
        image: Img1,
        link: "https://www.google.com"

    },
    {
        id: 2,
        title: "Community Workshop",
        date: "Jan 10, 2025",
        location: "New York, NY",
        image: Img2,
        link: "https://www.google.com"

    },
    {
        id: 3,
        title: "Impact Awards Night",
        date: "Feb 22, 2025",
        location: "London, UK",
        image: Img1 ,
        link: "https://www.google.com"

    },
        {
        id: 7,
        title: "Impact Awards Night",
        date: "Feb 22, 2025",
        location: "London, UK",
        image: Img2 ,
        link: "https://www.google.com"

    },
    {
        id: 8,
        title: "Impact Awards Night",
        date: "Feb 22, 2025",
        location: "London, UK",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop",
        link: "https://www.google.com"

    },{
        id: 9,
        title: "Impact Awards Night",
        date: "Feb 22, 2025",
        location: "London, UK",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop",
        link: "https://www.google.com"

    },{
        id: 6,
        title: "Impact Awards Night",
        date: "Feb 22, 2025",
        location: "London, UK",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop",
        link: "https://www.google.com"

    },{
        id: 5,
        title: "Impact Awards Night",
        date: "Feb 22, 2025",
        location: "London, UK",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop",
        link: "https://www.google.com"

    }
];
 export const pastEventList =[
    {
        id: 1,
        title : "KalaiYugam",
        description : "Paalam enables students to network with industry professionals, gaining a clear understanding of the skills and knowledge required to excel in their careers.",

        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop"
    },
     {
        id: 2,
        title : "Bme",
        description : "qwertyuiop[sdfghjkl; edfrghnjmk",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop"

    },
     {
        id: 3,
        title : "ML",
        description : "qwer qwert tyuiop yuiop ertyujikolp.....................",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop"

    },
     {
        id: 4,
        title : "pa 3",
        description : "qwer qwert tyuiop yuiop ertyujikolp.....................",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop"

    },
     {
        id: 5,
        title : "Pa22",
        description : "qwer qwert tyuiop yuiop ertyujikolp.....................urwjenkm,dfkeoo jeejekrniuoqe ejknqjornjene",
        image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=800&auto=format&fit=crop"
        
    },
 ];
