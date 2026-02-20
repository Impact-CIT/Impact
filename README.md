# Impact Organization Website - Frontend

Welcome to the team! This is the scalable React foundation for the Impact website. Please follow the instructions below to avoid merge conflicts.

## 🚀 Junior Developer Instructions

### Junior 1
- **Focus:** `src/pages/Podcasts.jsx` and `src/pages/Magazine.jsx`.
- **Tasks:** Implement the UI for listing podcasts and magazines. Use the exportable arrays in `src/data/mockData.js`.
- **Constraint:** Do not modify other files unless absolutely necessary.

### Junior 2
- **Focus:** `src/pages/Home.jsx` and `src/pages/About.jsx`.
- **Tasks:** Build out the landing page sections and the "About Us" content.
- **Constraint:** Use the defined CSS variables and `.glass-card` for styling.

### Junior 3
- **Focus:** `src/pages/Events.jsx` and `src/pages/LifeAtImpact.jsx`.
- **Tasks:** Implement the events calendar/list and the gallery/culture sections for Life at Impact.
- **Constraint:** Use the `.grid-layout` utility for card alignments.

## 🛠 Tech Stack
- **React + Vite**
- **Tailwind CSS**
- **React Router Dom**
- **Supabase** (Client initialized in `src/lib/supabaseClient.js`)

## 🎨 Design Tokens
- Background: `--bg-dark` (#05070a)
- Text: `--text-main`
- Accents: `--accent-blue`, `--accent-purple`
- Utilities: Use `.glass-card` for translucent elements and `.grid-layout` for grids.

## 🏁 Getting Started
1. Run `npm install`
2. Run `npm run dev`
3. Check the links in the Navbar.
