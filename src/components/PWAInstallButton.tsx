import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { LanguageCode } from '../game/types';

interface PWAInstallButtonProps {
  language: LanguageCode;
}

const LABELS: Record<
  LanguageCode,
  {
    installBtn: string;
    iosBtn: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    closeBtn: string;
    offlineBadge: string;
  }
> = {
  ar: {
    installBtn: 'تثبيت التطبيق',
    iosBtn: 'تثبيت على iOS',
    iosTitle: 'تثبيت على iPhone / iPad',
    iosStep1: '1. اضغط على زر المشاركة (Share) في متصفح Safari.',
    iosStep2: '2. مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».',
    closeBtn: 'إغلاق',
    offlineBadge: 'وضع عدم الاتصال — يتم التشغيل من الذاكرة المحلية',
  },
  en: {
    installBtn: 'Install App',
    iosBtn: 'Install on iOS',
    iosTitle: 'Install on iPhone / iPad',
    iosStep1: '1. Tap the Share button in Safari.',
    iosStep2: '2. Scroll down and tap Add to Home Screen.',
    closeBtn: 'Close',
    offlineBadge: 'Offline Mode — Running from cache',
  },
  fr: {
    installBtn: 'Installer',
    iosBtn: 'Installer (iOS)',
    iosTitle: 'Installer sur iPhone / iPad',
    iosStep1: '1. Appuyez sur le bouton Partager dans Safari.',
    iosStep2: '2. Choisissez « Sur l’écran d’accueil ».',
    closeBtn: 'Fermer',
    offlineBadge: 'Hors ligne — Mode cache actif',
  },
  es: {
    installBtn: 'Instalar App',
    iosBtn: 'Instalar (iOS)',
    iosTitle: 'Instalar en iPhone / iPad',
    iosStep1: '1. Toca el botón Compartir en Safari.',
    iosStep2: '2. Elige «Añadir a pantalla de inicio».',
    closeBtn: 'Cerrar',
    offlineBadge: 'Sin conexión — Modo caché activo',
  },
  de: {
    installBtn: 'App installieren',
    iosBtn: 'Für iOS',
    iosTitle: 'Auf iPhone / iPad installieren',
    iosStep1: '1. Tippe in Safari auf Teilen.',
    iosStep2: '2. Wähle „Zum Home-Bildschirm“.',
    closeBtn: 'Schließen',
    offlineBadge: 'Offline-Modus — Cache aktiv',
  },
  tr: {
    installBtn: 'Uygulamayı Kur',
    iosBtn: 'iOS Kurulumu',
    iosTitle: 'iPhone / iPad Kurulumu',
    iosStep1: '1. Safari’de Paylaş simgesine dokunun.',
    iosStep2: '2. «Ana Ekrana Ekle» seçeneğine dokunun.',
    closeBtn: 'Kapat',
    offlineBadge: 'Çevrimdışı Mod — Önbellek aktif',
  },
};

export function PWAInstallButton({ language }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const copy = LABELS[language] ?? LABELS.ar;

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="h-11 px-3.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-100 font-semibold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-colors duration-150 whitespace-nowrap"
      >
        <Download className="w-4 h-4 text-emerald-300" />
        <span>{copy.installBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="h-11 px-3.5 rounded-lg bg-slate-950/75 hover:bg-slate-900 border border-white/15 text-slate-100 font-semibold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-colors duration-150 whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">{copy.iosBtn}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
            <div className="w-full max-w-sm rounded-xl bg-[#0b1811] border border-emerald-500/40 p-5 text-start shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-lg text-white">{copy.iosTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={copy.closeBtn}
                  className="h-8 w-8 rounded-md bg-slate-900 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                {copy.iosStep1}
                <br />
                {copy.iosStep2}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 h-10 w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
              >
                {copy.closeBtn}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ language }: { language: LanguageCode }) {
  const isOnline = useOnlineStatus();
  const copy = LABELS[language] ?? LABELS.ar;

  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 start-3 z-50 flex items-center gap-2 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>{copy.offlineBadge}</span>
    </div>
  );
}
