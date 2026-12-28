/** Milliseconds. The lengths of the animations themselves are in app/theme.css. */

/** Page load: regions rise from west to east over this long, just behind the border being drawn. */
export const INTRO_START = 350;
export const INTRO_SPREAD = 1000;
/** When the last region has risen and the idle effects may begin. */
export const INTRO_END = 2300;

/** Opening a region: the first pin drops as the zoom settles. */
export const ZOOM_IN = 900;
export const TREKS_DELAY = 550;
export const TREK_STAGGER = 110;

/** Going back: treks fade, then the map zooms out. */
export const TREKS_LEAVE = 180;
export const ZOOM_OUT = 450;
