import { useState } from 'react';

export default function VehicleImage({ images = [], alt = 'Kamper', className = '', placeholderSize = 'text-5xl' }) {
  const [current, setCurrent] = useState(0);
  const [errored, setErrored] = useState(false);

  const hasImages = images.length > 0 && !errored;

  if (!hasImages) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg ${className || 'h-40'}`}>
        <span className={placeholderSize}>🚐</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-lg bg-gray-100 ${className || 'h-40'}`}>
      <img
        src={images[current]}
        alt={alt}
        className="w-full h-full object-cover"
        onError={() => setErrored(true)}
      />

      {/* Strzałki nawigacji - tylko gdy więcej niż 1 zdjęcie */}
      {images.length > 1 && (
        <>
          <button
            onClick={e => { e.stopPropagation(); setCurrent(i => (i - 1 + images.length) % images.length); }}
            className="absolute left-1 top-1/2 -translate-y-1/2 w-7 h-7 bg-black/40 hover:bg-black/60 text-white rounded-full text-sm flex items-center justify-center transition-colors"
          >‹</button>
          <button
            onClick={e => { e.stopPropagation(); setCurrent(i => (i + 1) % images.length); }}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 bg-black/40 hover:bg-black/60 text-white rounded-full text-sm flex items-center justify-center transition-colors"
          >›</button>
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={e => { e.stopPropagation(); setCurrent(i); }}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${i === current ? 'bg-white' : 'bg-white/50'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
