import React, { useState, useEffect } from 'react';
import { Phone, MapPin, Copy, Check, X, ShieldAlert, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const EmergencyModal = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const [userLocation, setUserLocation] = useState({
    lat: null,
    lng: null,
    address: 'Locating current position...',
    loading: false,
    error: null,
  });
  const [copied, setCopied] = useState(false);

  const detectCurrentLocation = () => {
    if (!navigator.geolocation) {
      setUserLocation({
        lat: null,
        lng: null,
        address: 'Geolocation is not supported by your browser.',
        loading: false,
        error: 'unsupported',
      });
      return;
    }

    setUserLocation((prev) => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setUserLocation({
          lat,
          lng,
          address: `GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          loading: false,
          error: null,
        });

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            { headers: { 'User-Agent': 'MediPredict-EmergencyApp/1.0' } }
          );
          if (res.ok) {
            const data = await res.json();
            if (data && data.display_name) {
              setUserLocation({
                lat,
                lng,
                address: data.display_name,
                loading: false,
                error: null,
              });
            }
          }
        } catch {
          // Keep GPS coordinate string as fallback
        }
      },
      (err) => {
        setUserLocation({
          lat: null,
          lng: null,
          address: 'Could not access GPS. Please allow location permissions in your browser.',
          loading: false,
          error: err.message,
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    if (!isOpen) return;
    detectCurrentLocation();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const copyLocationInfo = async () => {
    const textToCopy = userLocation.lat && userLocation.lng
      ? `EMERGENCY LOCATION: ${userLocation.address} (Coords: ${userLocation.lat}, ${userLocation.lng})`
      : `EMERGENCY LOCATION: ${userLocation.address}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Clipboard may be unavailable in non-HTTPS contexts
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-rose-600 px-6 py-4 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/15 rounded-xl">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 id="emergency-modal-title" className="text-base font-bold font-heading">
                {t('emergency_title')}
              </h2>
              <p className="text-xs text-rose-100">{t('emergency_sub')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-white/15 rounded-lg text-white transition-colors"
            aria-label="Close emergency modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Emergency Call Buttons */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('tap_to_call')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="tel:102"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl shadow-sm transition-colors text-sm"
              >
                <Phone className="w-4 h-4" />
                <span>{t('call_ambulance_102')}</span>
              </a>
              <a
                href="tel:112"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-semibold rounded-xl shadow-sm transition-colors text-sm"
              >
                <Phone className="w-4 h-4" />
                <span>{t('call_emergency_911')}</span>
              </a>
            </div>
          </div>

          {/* Current Location */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex justify-between items-center gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                {t('your_current_location')}
              </span>
              <button
                type="button"
                onClick={detectCurrentLocation}
                disabled={userLocation.loading}
                className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${userLocation.loading ? 'animate-spin' : ''}`} />
                {t('refresh_gps')}
              </button>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-950/60 p-3 rounded-lg border border-slate-200 dark:border-slate-700 leading-relaxed break-words">
              {userLocation.loading ? 'Detecting GPS coordinates...' : userLocation.address}
            </p>

            <button
              type="button"
              onClick={copyLocationInfo}
              className="btn-secondary w-full text-xs py-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">{t('location_copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>{t('copy_location')}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
            {t('speakerphone_notice')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmergencyModal;
