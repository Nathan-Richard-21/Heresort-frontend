import { useEffect, useMemo, useState } from 'react';

export interface GalleryImage {
  id: string;
  category: string;
  image_url: string;
}

const MOCK_IMAGES: GalleryImage[] = [
  // Exterior 
  { id: '1', category: 'Exterior', image_url: '/img/IMG_2.jpg' },
  { id: '2', category: 'Exterior', image_url: '/img/IMG_4.jpg' },
  { id: '3', category: 'Exterior', image_url: '/img/IMG_5.jpg' },
  { id: '4', category: 'Exterior', image_url: '/img/IMG_0006.jpg' },
  { id: '5', category: 'Exterior', image_url: '/img/IMG_8.jpg' },
  { id: '6', category: 'Exterior', image_url: '/img/IMG_0010.jpg' },
  { id: '7', category: 'Exterior', image_url: '/img/IMG_0014.jpg' },
  { id: '8', category: 'Exterior', image_url: '/img/IMG_0016.jpg' },
  { id: '9', category: 'Exterior', image_url: '/img/IMG_0022.jpg' },
  { id: '10', category: 'Exterior', image_url: '/img/IMG_0026.jpg' },
  { id: '11', category: 'Exterior', image_url: '/img/IMG_0028.jpg' },

  // Lounge
  { id: '12', category: 'Lounge', image_url: '/img/IMG_0240.jpg' },
  { id: '13', category: 'Lounge', image_url: '/img/IMG_0241.jpg' },
  { id: '14', category: 'Lounge', image_url: '/img/IMG_0243.jpg' },
  { id: '15', category: 'Lounge', image_url: '/img/IMG_0245.jpg' },
  { id: '16', category: 'Lounge', image_url: '/img/IMG_0255.jpg' },

  // Rooms
  { id: '17', category: 'Rooms', image_url: '/img/IMG_1.jpg' },
  { id: '18', category: 'Rooms', image_url: '/img/IMG_0201.jpg' },
  { id: '19', category: 'Rooms', image_url: '/img/IMG_0204.jpg' },
  { id: '20', category: 'Rooms', image_url: '/img/IMG_0208.jpg' },
  { id: '21', category: 'Rooms', image_url: '/img/IMG_0210.jpg' },
  { id: '22', category: 'Rooms', image_url: '/img/IMG_0212.jpg' },
  { id: '23', category: 'Rooms', image_url: '/img/IMG_0216.jpg' },
  { id: '24', category: 'Rooms', image_url: '/img/IMG_0218%202.jpg' },
  { id: '25', category: 'Rooms', image_url: '/img/IMG_0218.jpg' },
  { id: '26', category: 'Rooms', image_url: '/img/IMG_0219.jpg' },
  { id: '27', category: 'Rooms', image_url: '/img/IMG_0224.jpg' },
  { id: '28', category: 'Rooms', image_url: '/img/IMG_0246.jpg' },
  { id: '29', category: 'Rooms', image_url: '/img/IMG_0247.jpg' },
  { id: '30', category: 'Rooms', image_url: '/img/IMG_0251.jpg' },
  { id: '31', category: 'Rooms', image_url: '/img/IMG_0253.jpg' },

  // Amenities
  { id: '32', category: 'Amenities', image_url: '/img/IMG_3.jpg' },
  { id: '33', category: 'Amenities', image_url: '/img/IMG_0202.jpg' },
  { id: '34', category: 'Amenities', image_url: '/img/IMG_0205.jpg' },
  { id: '35', category: 'Amenities', image_url: '/img/IMG_0230.jpg' },
  { id: '36', category: 'Amenities', image_url: '/img/IMG_0231.jpg' },
  { id: '37', category: 'Amenities', image_url: '/img/IMG_0237.jpg' },
  { id: '38', category: 'Amenities', image_url: '/img/IMG_0238.jpg' },
  { id: '39', category: 'Amenities', image_url: '/img/IMG_0248.jpg' },
  { id: '40', category: 'Amenities', image_url: '/img/IMG_0249.jpg' },
];

const galleryApi = {
  list: async (): Promise<GalleryImage[]> => {
    return new Promise((resolve) => setTimeout(() => resolve(MOCK_IMAGES), 300));
  }
};

export default function Gallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [filter, setFilter] = useState<string>('All');
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    galleryApi.list()
      .then(setImages)
      .catch((error) => {
        console.error("Failed to load gallery images from API:", error);
      });
  }, []);

  const categories = useMemo(() => ['All', ...Array.from(new Set(images.map(i => i.category)))], [images]);
  const filtered = filter === 'All' ? images : images.filter(i => i.category === filter);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.currentTarget;
    if (img.src.endsWith('.jpg')) {
      img.src = img.src.replace('.jpg', '.jpeg');
    } else if (img.src.endsWith('.jpeg')) {
      img.src = img.src.replace('.jpeg', '.JPG');
    } else if (img.src.endsWith('.JPG')) {
      img.src = img.src.replace('.JPG', '.JPEG');
    }
  };

  return (
    <div>
      <section className="container-x pt-12 pb-8">
        {/* Eyebrow location tag — grounds the gallery in the real place */}
        <p className="text-[11px] uppercase tracking-widest text-forest-500 mb-3">
          Honey Hill · Roodepoort · Gauteng
        </p>
        <h1 className="font-serif text-5xl text-forest-900">
          The View from <span className="italic-accent">Honey Hill</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm text-forest-700/80">
          Browse the rooms, pool terrace, lounge, and outdoor spaces of our mountaintop lodge — 
          perched above Johannesburg with sweeping views across Sandton and Randburg. 
          Every photo was taken on the grounds of Honeyhills Excellence Resort.
        </p>

        {/* Filter bar — added photo count on the right as a subtle detail */}
        <div className="mt-6 flex flex-wrap gap-2 items-center">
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
          {images.length > 0 && (
            <span className="ml-auto text-xs text-forest-400 hidden sm:block">
              {filtered.length} {filtered.length === 1 ? 'photo' : 'photos'}
            </span>
          )}
        </div>
      </section>

      <section className="container-x pb-20">
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {filtered.map(img => (
            <button
              key={img.id}
              onClick={() => setLightbox(img.image_url)}
              className="group relative block w-full overflow-hidden rounded-2xl ring-1 ring-forest-100"
            >
              <img 
                src={img.image_url} 
                alt={`${img.category} — Honeyhills Excellence Resort, Honey Hill, Roodepoort`}
                loading="lazy"
                onError={handleImageError}
                className="w-full transition duration-700 group-hover:scale-110 object-cover" 
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex flex-col justify-end p-6 text-left">
                <span className="text-cream-50 font-medium tracking-wide">
                  {img.category}
                </span>
                <span className="text-forest-200 text-sm mt-1 flex items-center gap-2">
                  View full image 
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"></path></svg>
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-forest-950/90 p-6 gap-4"
          onClick={() => setLightbox(null)}
        >
          <img 
            src={lightbox} 
            alt="Expanded view — Honeyhills Excellence Resort"
            onError={handleImageError}
            className="max-h-[82vh] max-w-[90vw] rounded-xl shadow-2xl" 
          />
          {/* Caption in lightbox — uses existing image data, no new state */}
          <p className="text-[11px] uppercase tracking-widest text-cream-50/50 select-none">
            {images.find(i => i.image_url === lightbox)?.category} · Honeyhills Excellence Resort
          </p>
        </div>
      )}
    </div>
  );
}