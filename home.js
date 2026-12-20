// Where this folder is, whichever program asks, and what is checked out beside it.
export const HOME = decodeURIComponent(new URL('.', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1').replace(/\/$/, '');
export const BESIDE = HOME.slice(0, HOME.lastIndexOf('/'));
