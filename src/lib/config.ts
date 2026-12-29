/** Where this app's code is on GitHub. Filled in when it is built there, and found from the address on GitHub Pages. */
const built = import.meta.env.VITE_REPO as string | undefined;
const pages = typeof location == 'undefined' ? null : /^([\w-]+)\.github\.io$/.exec(location.hostname);
export const REPO = built ? `https://github.com/${built}` : pages ? `https://github.com/${pages[1]}/${location.pathname.split('/')[1]}` : '';
export const DEPLOY = REPO && `https://deploy.workers.cloudflare.com/?url=${encodeURIComponent(`${REPO}/tree/main/connector`)}`;
export const GARMIN_KEY = 'https://connect.garmin.com/app/settings/personalApiToken';
export const appPage = () => location.origin + location.pathname;
