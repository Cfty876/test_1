import { useEffect, useRef } from 'react';

// Only the strip below the quay moves. Keep the photograph as the static fallback.
export function CityPanorama() {
  const photo = useRef<HTMLImageElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const img = photo.current;
    const canvas = surface.current;
    const ctx = canvas?.getContext('2d');
    if (!img || !canvas || !ctx) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const water = document.createElement('canvas');
    const source = water.getContext('2d');
    if (!source) return;

    let visible = false;
    let frame = 0;
    let last = 0;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 1000 / 30 - 1) return;
      last = now;
      const t = now / 1000;
      const { width, height } = water;
      const amplitude = width * .0035;
      for (let y = 0; y < height; y += 2) {
        const depth = y / height;
        const wave = Math.sin(depth * 32 - t * 2.4) + .55 * Math.sin(depth * 69 - t * 1.8);
        const dx = amplitude * depth * wave;
        const dy = height * .018 * depth * Math.sin(depth * 24 - t * 2);
        ctx.drawImage(water, amplitude * 2 - dx, Math.min(height - 2, y + dy), width - amplitude * 4, 2, 0, y, width, 2);
      }
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      if (motion.matches || !visible || document.hidden || !img.naturalWidth) return;
      const width = Math.min(1800, Math.round(canvas.clientWidth * window.devicePixelRatio));
      if (!width) return;
      const phone = img.currentSrc.includes('Pervik-phone-');
      const height = 2 * Math.ceil(width * (phone ? .0975 : .04));
      canvas.width = water.width = width;
      canvas.height = water.height = height;
      // The portrait shoreline begins higher in the frame than the desktop one.
      const scaledHeight = height / (phone ? .13 : .082);
      source.drawImage(img, 0, height - scaledHeight, width, scaledHeight);
      last = 0;
      draw(performance.now());
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    img.addEventListener('load', sync);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      img.removeEventListener('load', sync);
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  return <div className="home-art"><div className="city-frame">
    <picture>
      <source media="(max-width: 760px) and (max-aspect-ratio: 2/3)"
        srcSet="/brand/Pervik-phone-640.webp 640w, /brand/Pervik-phone-1024.webp 1024w"
        sizes="108vw" width={1024} height={1536} />
      <img ref={photo} src="/brand/Pervik-1600.webp"
      srcSet="/brand/Pervik-960.webp 960w, /brand/Pervik-1600.webp 1600w, /brand/Pervik-4K.webp 3840w"
      sizes="(max-width: 760px) min(280vw, 138vh), (min-width: 1540px) 1540px, 100vw"
      width={1600} height={900} fetchPriority="high"
        alt="Екатеринбург. Дом Севастьянова и небоскрёб «Высоцкий» со стороны Городского пруда" />
    </picture>
    <canvas aria-hidden="true" ref={surface} />
  </div></div>;
}
