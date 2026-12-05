// Image responsive générée par scripts/images.mjs (WebP + JPEG).
export default function Picture({ name, widths, w, h, alt, sizes = '100vw', eager = false, className }) {
  const set = (ext) => widths.map((x) => `/img/${name}-${x}.${ext} ${x}w`).join(', ');
  const fallback = `/img/${name}-${widths[Math.min(1, widths.length - 1)]}.jpg`;
  return (
    <picture className={className}>
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={fallback}
        srcSet={set('jpg')}
        sizes={sizes}
        width={w}
        height={h}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchpriority={eager ? 'high' : undefined}
      />
    </picture>
  );
}
