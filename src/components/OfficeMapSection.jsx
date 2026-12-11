import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import { Calendar, Clock, ExternalLink, MapPin, Navigation } from 'lucide-react';

export const SAHULAT_OFFICES = [
  {
    id: 'lahore',
    name: 'Sahulat Head Office — Lahore',
    nameUr: 'سہولت ہیڈ آفس — لاہور',
    city: 'Lahore',
    cityUr: 'لاہور',
    address: 'Main Boulevard, Block H, Gulberg III, Lahore',
    addressUr: 'مین بلیوارڈ، بلاک ایچ، گلبرگ 3، لاہور',
    hours: 'Mon–Sun · 08:00 – 22:00 PKT',
    coverage: 'Gulberg, DHA Ph 1–8, Model Town, Bahria',
    coverageUr: 'گلبرگ، ڈی ایچ اے فیز 1–8، ماڈل ٹاؤن، بحریہ',
    position: { lat: 31.5105, lng: 74.3461 },
    zoom: 14,
  },
  {
    id: 'islamabad',
    name: 'Sahulat Engineering Studio — Islamabad',
    nameUr: 'سہولت انجینئرنگ اسٹوڈیو — اسلام آباد',
    city: 'Islamabad',
    cityUr: 'اسلام آباد',
    address: 'Street 14, Sector F-7/2, Islamabad',
    addressUr: 'اسٹریٹ 14، سیکٹر ایف-7/2، اسلام آباد',
    hours: 'Mon–Sun · 08:30 – 21:30 PKT',
    coverage: 'F-6, F-7, F-8, E-7, G-11 & Rawalpindi Bahria',
    coverageUr: 'ایف-6، ایف-7، ایف-8، ای-7 اور راولپنڈی',
    position: { lat: 33.7215, lng: 73.0561 },
    zoom: 14,
  },
  {
    id: 'karachi',
    name: 'Sahulat Coastal Hub — Karachi',
    nameUr: 'سہولت کوسٹل ہب — کراچی',
    city: 'Karachi',
    cityUr: 'کراچی',
    address: 'Marine Promenade, Block 4 Clifton, Karachi',
    addressUr: 'مرین پرومینیڈ، بلاک 4 کلفٹن، کراچی',
    hours: 'Mon–Sun · 08:30 – 22:00 PKT',
    coverage: 'Clifton, DHA Ph 1–8, PECHS & Bahadurabad',
    coverageUr: 'کلفٹن، ڈی ایچ اے فیز 1–8، پی ای سی ایچ ایس',
    position: { lat: 24.8138, lng: 67.0299 },
    zoom: 14,
  },
];

function MapCameraSync({ office }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.panTo({ lat: office.position.lat, lng: office.position.lng });
    map.setZoom(office.zoom);
  }, [map, office.id, office.position.lat, office.position.lng, office.zoom]);

  return null;
}

function OfficeMarkerItem({ office, isSelected, lang, directionsLabel, onSelect }) {
  const isUr = lang === 'ur';
  const [markerRef, marker] = useAdvancedMarkerRef();

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${office.position.lat},${office.position.lng}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={office.position}
        title={isUr ? office.nameUr : office.name}
        onClick={onSelect}
      >
        <Pin
          background={isSelected ? '#0E6B53' : '#1E312B'}
          borderColor={isSelected ? '#F4A93C' : '#FFFFFF'}
          glyphColor={isSelected ? '#FFFFFF' : '#5FD1B0'}
          scale={isSelected ? 1.25 : 1}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => {}}>
          <div className="p-1 text-slate-800 space-y-1.5 text-xs">
            <div className="font-bold text-sm text-[#0E6B53]">
              {isUr ? office.nameUr : office.name}
            </div>
            <p className="text-slate-600 leading-snug">
              {isUr ? office.addressUr : office.address}
            </p>
            <p className="text-[11px] text-slate-500">{office.hours}</p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6B53] hover:underline pt-1"
            >
              <span>{directionsLabel}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function OfficeMapSection({
  lang,
  selectedOfficeId,
  onSelectOffice,
  onBookOfficeVisit,
  labels,
}) {
  const isUr = lang === 'ur';
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const activeOffice =
    SAHULAT_OFFICES.find((o) => o.id === selectedOfficeId) || SAHULAT_OFFICES[0];
  const [mapLoadError, setMapLoadError] = useState(false);

  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${activeOffice.position.lat},${activeOffice.position.lng}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Office Cards Column */}
      <div className="lg:col-span-5 flex flex-col gap-3.5 justify-between">
        <div className="space-y-3">
          {SAHULAT_OFFICES.map((office) => {
            const active = office.id === activeOffice.id;
            return (
              <button
                key={office.id}
                type="button"
                onClick={() => onSelectOffice(office.id)}
                className={`w-full text-start p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#131F1B] border-[#0E6B53] dark:border-[#5FD1B0] shadow-xs'
                    : 'bg-white/75 dark:bg-[#131F1B]/75 border-neutral-200 dark:border-neutral-800 hover:border-[#0E6B53]/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#0E6B53] text-white'
                          : 'bg-[#DDEFE6] dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0]'
                      }`}
                    >
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#1E312B] dark:text-[#EDF3F0]">
                        {isUr ? office.nameUr : office.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-neutral-400 mt-1">
                        {isUr ? office.addressUr : office.address}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                    <span>{office.hours}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Navigation className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                    <span className="truncate">{isUr ? office.coverageUr : office.coverage}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Office Direct Action Bar */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-[#1E312B] dark:text-white hover:border-[#0E6B53] transition-colors whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
            <span>{labels.directionsBtn}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() =>
              onBookOfficeVisit(`Office Consultation — ${activeOffice.city} Studio`)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{labels.bookVisitBtn}</span>
          </button>
        </div>
      </div>

      {/* Live Interactive Google Map Canvas */}
      <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131F1B] flex flex-col">
        <div className="h-[420px] sm:h-[460px] w-full relative">
          {apiKey && !mapLoadError ? (
            <APIProvider
              apiKey={apiKey}
              libraries={['marker']}
              language={isUr ? 'ur' : 'en'}
              region="PK"
              onError={() => setMapLoadError(true)}
            >
              <GoogleMap
                defaultCenter={activeOffice.position}
                defaultZoom={activeOffice.zoom}
                mapId="DEMO_MAP_ID"
                gestureHandling="cooperative"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                className="w-full h-full"
              >
                <MapCameraSync office={activeOffice} />
                {SAHULAT_OFFICES.map((office) => (
                  <OfficeMarkerItem
                    key={office.id}
                    office={office}
                    isSelected={office.id === activeOffice.id}
                    lang={lang}
                    directionsLabel={labels.directionsBtn}
                    onSelect={() => onSelectOffice(office.id)}
                  />
                ))}
              </GoogleMap>
            </APIProvider>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F5F7F4] dark:bg-[#0D1714] space-y-3">
              <MapPin className="w-8 h-8 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
              <div className="max-w-md space-y-1">
                <p className="font-display font-bold text-base text-[#1E312B] dark:text-white">
                  {isUr ? activeOffice.nameUr : activeOffice.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-neutral-400">
                  {isUr ? activeOffice.addressUr : activeOffice.address}
                </p>
                <p className="text-xs text-slate-500 dark:text-neutral-400 pt-1">
                  {isUr
                    ? 'گوگل میپس اس وقت دستیاب نہیں ہے۔ براہِ کرم نیچے ڈائریکشنز لنک استعمال کریں۔'
                    : 'Interactive Google Map tiles could not be loaded. Use the Google Maps directions link to view route navigation.'}
                </p>
              </div>
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E6B53] text-white text-xs font-semibold"
              >
                <span>{labels.directionsBtn}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
