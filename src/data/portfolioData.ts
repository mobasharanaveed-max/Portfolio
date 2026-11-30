export type PortfolioSection = 'work';

export const STUDIO_EMAIL = 'mobasharanaveed@gmail.com';

// NOTE (2026-11-29 code-only fix): The previous PORTFOLIO_PROJECTS,
// STUDIO_DISCIPLINES, and STUDIO_SCREENINGS data (including festival
// credits) were only used by StudioDrawer.tsx, which was never rendered
// in App.tsx. They were removed from the shipped code pending
// verification that those credits are real and linkable. The original
// uploaded zip retains the full data if it needs to be restored.
