import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { canInstall, install, onInstallChange } from '../utils/install.js';

export default function InstallButton() {
  const [show, setShow] = useState(canInstall);
  useEffect(() => { setShow(canInstall()); return onInstallChange(setShow); }, []);
  if (!show) return null;
  return <button className="btn-ghost px-3" onClick={install} aria-label="Install app"><Download size={16} /><span className="hidden sm:inline">Install app</span></button>;
}
