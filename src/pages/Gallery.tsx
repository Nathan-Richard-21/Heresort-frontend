import { useEffect, useMemo, useState } from 'react';
import { galleryApi } from '../services/api';
import type { GalleryImage } from '../types';

export default function Gallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [filter, setFilter] = useState<string>('All');
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    galleryApi.list().then(setImages).catch(() => {});
  }, []);

  const categories = useMemo(() => ['All', ...Array.from(new Set(images.map(i => i.category)))], [images]);
  const filtered = filter === 'All' ? images : images.filter(i => i.category === filter);

  return (
    <div>
      <section className="container-x pt-12 pb-8">
        <h1 className="font-serif text-5xl text-forest-900">
          Captured Moments of <span className="italic-accent">Stillness</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm text-forest-700/80">
          Step into our sanctuary. Explore the organic textures, sun-dappled pathways, and curated spaces designed for intentional living.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                filter === c
                  ? 'bg-forest-700 text-cream-50'
                  : 'bg-forest-100 text-forest-800 hover:bg-forest-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      <section className="container-x pb-20">
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {filtered.map(img => (
            <button
              key={img.id}
              onClick={() => setLightbox(img.image_url)}
              className="block w-full overflow-hidden rounded-2xl ring-1 ring-forest-100"
            >
              <img src={img.image_url} alt={img.alt_text} className="w-full transition duration-700 hover:scale-105" />
            </button>
          ))}
        </div>
      </section>

      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-forest-950/80 p-6"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="" className="max-h-[85vh] max-w-[90vw] rounded-xl shadow-2xl" />
        </div>
      )}
    </div>
  );
}
