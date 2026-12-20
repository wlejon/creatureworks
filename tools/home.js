// Where creatureworks is (the folder above this one), whichever program asks, and what is checked out beside it.
export const HOME = decodeURIComponent(new URL('..',import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1').replace(/\/$/, '');
export const BESIDE = HOME.slice(0, HOME.lastIndexOf('/'));
