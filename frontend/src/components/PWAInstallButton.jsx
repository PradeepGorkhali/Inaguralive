import { useState } from 'react';
import { Check, Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.js';

export function PWAInstallButton({ compact = false }) {
  const { isInstalled, install } = usePWAInstall();
  const [installing, setInstalling] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (installing) return;
    setInstalling(true);
    try {
      const outcome = await install();
      if (outcome === 'accepted' || outcome === 'ios_profile_downloaded') {
        setJustInstalled(true);
        setTimeout(() => setJustInstalled(false), 3000);
      }
    } finally {
      setInstalling(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={installing}
      title="Install INAGURA App on your mobile or desktop device"
      className={
        compact
          ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors disabled:opacity-60'
          : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C99A2E]/60 bg-[#C99A2E]/10 hover:bg-[#C99A2E]/20 text-[#8C650D] dark:text-[#F3D26A] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-60'
      }
    >
      {justInstalled ? (
        <Check className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Download className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>
        {justInstalled ? 'Installing...' : installing ? 'Installing...' : 'Install App'}
      </span>
    </button>
  );
}
