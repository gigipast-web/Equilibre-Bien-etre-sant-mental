import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full p-3.5 rounded-2xl bg-[#0369A1] hover:bg-sky-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Installer l'application sur l'écran d'accueil</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full p-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold border border-slate-300 flex items-center justify-center gap-2 shadow-2xs transition-colors cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-[#0369A1] shrink-0" />
          <span>Installer sur iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl space-y-3 border border-slate-200">
              <h3 className="text-base font-bold text-slate-950 font-serif">
                Installer Équilibre sur iOS
              </h3>
              <p className="text-xs text-slate-800 leading-relaxed">
                1. Appuyez sur le bouton <strong>Partager</strong> dans la barre Safari.<br />
                2. Faites défiler et touchez <strong>Sur l'écran d'accueil</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-2xl bg-slate-900 hover:bg-slate-800 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
