import { useState } from "react";

interface InstallBannerProps {
  onClose: () => void;
}

export function InstallBanner({ onClose }: InstallBannerProps) {
  const [installing, setInstalling] = useState(false);

  const handleInstall = async () => {
    const deferredPrompt = (window as any).__deferredPrompt;
    if (!deferredPrompt) {
      // For iOS Safari
      onClose();
      return;
    }
    
    setInstalling(true);
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      console.log("App installed!");
    }
    (window as any).__deferredPrompt = null;
    setInstalling(false);
    onClose();
  };

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
  const isIOSStandalone = (window.navigator as any).standalone === true;

  if (isStandalone || isIOSStandalone) return null;

  return (
    <div className="install-banner">
      <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-4 shadow-2xl shadow-orange-500/30 max-w-sm mx-4 animate-slide-up">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">📲</span>
          </div>
          <div className="flex-1">
            <h3 className="text-white font-bold text-sm mb-1">
              نزّل التطبيق على موبايلك!
            </h3>
            {isIOS ? (
              <p className="text-white/80 text-xs">
                اضغط على زر المشاركة ثم "إضافة للشاشة الرئيسية"
              </p>
            ) : (
              <p className="text-white/80 text-xs mb-3">
                استخدم التطبيق زي أي أبلكيشن عادي من غير إنترنت!
              </p>
            )}
            {!isIOS && (
              <button
                onClick={handleInstall}
                disabled={installing}
                className="mt-2 px-4 py-2 bg-white text-orange-600 font-bold rounded-lg text-xs touch-feedback"
              >
                {installing ? "جاري التثبيت..." : "تثبيت الآن"}
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white flex-shrink-0 p-1"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
