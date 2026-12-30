// Chrome and Edge fire this once, possibly before React mounts, so it is captured at start-up.
let prompt = null;
const listeners = new Set();
const set = (v) => { prompt = v; listeners.forEach((f) => f(!!v)); };
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); set(e); });
window.addEventListener('appinstalled', () => set(null));
export const canInstall = () => !!prompt;
export const onInstallChange = (f) => { listeners.add(f); return () => listeners.delete(f); };
export async function install() { if (!prompt) return; const p = prompt; set(null); await p.prompt(); }
