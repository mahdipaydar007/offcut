import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';

type Point = readonly [number, number];
type Cubic = readonly [Point, Point, Point, Point];
type QuickMove = ReturnType<typeof gsap.quickTo>;
type QuickMoveWithTween = QuickMove & { tween?: { kill: () => void } };

const BASE_STROKE = 36;
const ZERO_CENTER: Point = [380, 190];

const round = (value: number) => Number(value.toFixed(1));
const lineD = (a: Point, b: Point) =>
  `M${round(a[0])} ${round(a[1])} L${round(b[0])} ${round(b[1])}`;
const cubicD = ([p0, c1, c2, p1]: Cubic) =>
  `M${round(p0[0])} ${round(p0[1])} C${round(c1[0])} ${round(c1[1])} ${round(c2[0])} ${round(c2[1])} ${round(p1[0])} ${round(p1[1])}`;

const transformPoint = ([x, y]: Point, origin: Point, sx: number, sy: number, angle: number): Point => {
  const px = (x - origin[0]) * sx;
  const py = (y - origin[1]) * sy;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [origin[0] + px * cos - py * sin, origin[1] + px * sin + py * cos];
};
const transformCubic = (curve: Cubic, origin: Point, sx: number, sy: number, angle: number): Cubic =>
  curve.map((point) => transformPoint(point, origin, sx, sy, angle)) as unknown as Cubic;

const zrx = 100;
const zry = 150;
const kappa = 0.55228475;
const kx = zrx * kappa;
const ky = zry * kappa;
const ZERO_CURVES: Cubic[] = [
  [[380, 40], [380 + kx, 40], [480, 190 - ky], [480, 190]],
  [[480, 190], [480, 190 + ky], [380 + kx, 340], [380, 340]],
  [[380, 340], [380 - kx, 340], [280, 190 + ky], [280, 190]],
  [[280, 190], [280, 190 - ky], [380 - kx, 40], [380, 40]],
];

type PathSpec = { id: string; d: string; from: string; breath: string; zero: boolean };

const PATH_SPECS: PathSpec[] = [
  { id: 'four-left-diagonal', d: lineD([180, 30], [20, 255]), from: lineD([180, 190], [20, 190]), breath: '', zero: false },
  { id: 'four-left-bar', d: lineD([20, 255], [220, 255]), from: lineD([20, 190], [220, 190]), breath: '', zero: false },
  { id: 'four-left-stem', d: lineD([180, 30], [180, 350]), from: lineD([140, 190], [220, 190]), breath: '', zero: false },
  ...ZERO_CURVES.map((curve, index) => ({
    id: `zero-arc-${index}`,
    d: cubicD(curve),
    from: cubicD(transformCubic(curve, ZERO_CENTER, 0.36, 0.14, -0.24)),
    breath: cubicD(transformCubic(curve, ZERO_CENTER, 1.035, 0.97, 0)),
    zero: true,
  })),
  { id: 'four-right-diagonal', d: lineD([700, 30], [540, 255]), from: lineD([700, 190], [540, 190]), breath: '', zero: false },
  { id: 'four-right-bar', d: lineD([540, 255], [740, 255]), from: lineD([540, 190], [740, 190]), breath: '', zero: false },
  { id: 'four-right-stem', d: lineD([700, 30], [700, 350]), from: lineD([660, 190], [740, 190]), breath: '', zero: false },
].map((path) => ({ ...path, breath: path.breath || path.d }));

const DIGIT_GROUPS = [
  { id: 'four-left', paths: PATH_SPECS.slice(0, 3) },
  { id: 'zero', paths: PATH_SPECS.slice(3, 7) },
  { id: 'four-right', paths: PATH_SPECS.slice(7, 10) },
];

export function NotFound() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const interactive = !reduce;
    const pathEls = gsap.utils.toArray<SVGPathElement>('.not-found-path', element);
    const svg = element.querySelector<SVGSVGElement>('.not-found-code');

    const samples = interactive
      ? pathEls.map((path) => {
          try {
            const length = path.getTotalLength();
            if (!length) return [] as Array<[number, number]>;
            const count = Math.max(10, Math.ceil(length / 14));
            return Array.from({ length: count + 1 }, (_, index) => {
              const point = path.getPointAtLength((length * index) / count);
              return [point.x, point.y] as [number, number];
            });
          } catch {
            return [] as Array<[number, number]>;
          }
        })
      : [];

    const ctx = gsap.context(() => {
      if (reduce) return;

      pathEls.forEach((path, index) => {
        gsap.set(path, {
          attr: { d: PATH_SPECS[index].from },
          strokeDasharray: 1,
          strokeDashoffset: 1,
        });
      });

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.fromTo('.not-found-kicker', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55 }, 0.1)
        .fromTo('.not-found-title .title-line > span', { yPercent: 115 }, { yPercent: 0, duration: 1.05, stagger: 0.11 }, 0.18)
        .fromTo('.not-found-copy', { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.58)
        .fromTo('.not-found-cta', { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.68);

      pathEls.forEach((path, index) => {
        const at = 0.14 + index * 0.055;
        tl.to(path, { attr: { d: PATH_SPECS[index].d }, duration: 1.3, ease: 'power3.inOut' }, at)
          .to(path, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, at);
      });

      pathEls.forEach((path, index) => {
        if (!PATH_SPECS[index].zero) return;
        gsap.to(path, {
          attr: { d: PATH_SPECS[index].breath },
          duration: 4.4,
          delay: 2.2,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      });

      const liquidMap = element.querySelector<SVGFEDisplacementMapElement>('.not-found-liquid-map');
      if (liquidMap) {
        gsap.to(liquidMap, {
          attr: { scale: 17 },
          duration: 4.2,
          delay: 0.8,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }
    }, element);

    let removeInteraction: (() => void) | undefined;

    if (interactive && svg && pathEls.length) {
      const weights = pathEls.map((path) =>
        gsap.quickTo(path, 'strokeWidth', { duration: 0.32, ease: 'power3.out' })
      );
      const radius = 120;
      const radiusSq = radius * radius;
      let frame = 0;
      let lastX = 0;
      let lastY = 0;

      const update = () => {
        frame = 0;
        const rect = svg.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((lastX - rect.left) / rect.width) * 760;
        const y = ((lastY - rect.top) / rect.height) * 380;

        let strongest = 0;
        const influences = samples.map((points) => {
          let closest = Infinity;
          for (const [px, py] of points) {
            const dx = px - x;
            const dy = py - y;
            const distanceSq = dx * dx + dy * dy;
            if (distanceSq < closest) closest = distanceSq;
          }
          if (closest >= radiusSq) return 0;
          const falloff = 1 - Math.sqrt(closest) / radius;
          const eased = falloff * falloff * (3 - 2 * falloff);
          if (eased > strongest) strongest = eased;
          return eased;
        });

        influences.forEach((influence, index) => {
          const target = strongest > 0
            ? BASE_STROKE * (1 + 0.7 * influence - 0.16 * strongest * (1 - influence))
            : BASE_STROKE;
          weights[index](target);
        });
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        lastX = event.clientX;
        lastY = event.clientY;
        if (!frame) frame = requestAnimationFrame(update);
      };

      const onLeave = () => {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        weights.forEach((weight) => weight(BASE_STROKE));
      };

      element.addEventListener('pointermove', onMove);
      element.addEventListener('pointerleave', onLeave);

      removeInteraction = () => {
        element.removeEventListener('pointermove', onMove);
        element.removeEventListener('pointerleave', onLeave);
        if (frame) cancelAnimationFrame(frame);
        weights.forEach((weight) => {
          (weight as unknown as QuickMoveWithTween).tween?.kill();
        });
      };
    }

    return () => {
      removeInteraction?.();
      ctx.revert();
    };
  }, []);

  return (
    <section className="not-found" ref={root} aria-labelledby="not-found-title">
      <div className="not-found-inner">
        <div className="not-found-content">
          <p className="eyebrow not-found-kicker">Error 404</p>
          <h1 className="not-found-title" id="not-found-title">
            <span className="title-line"><span>Lost</span></span>
            <span className="title-line"><span><em>form.</em></span></span>
          </h1>
          <p className="not-found-copy">This page has been cut from the collection.</p>
          <Link className="button dark not-found-cta" to="/shop">Return to the shop</Link>
        </div>
        <svg className="not-found-code" viewBox="0 0 760 380" aria-hidden="true" focusable="false">
          <defs>
            <filter
              id="offcut-liquid"
              x="-70%"
              y="-70%"
              width="240%"
              height="240%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                className="not-found-liquid-noise"
                type="fractalNoise"
                baseFrequency="0.010 0.014"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                className="not-found-liquid-map"
                in="SourceGraphic"
                in2="noise"
                scale="11"
                xChannelSelector="R"
                yChannelSelector="G"
                result="liquid"
              />
              <feGaussianBlur in="liquid" stdDeviation="9" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                result="goo"
              />
              <feComposite in="liquid" in2="goo" operator="atop" result="merged" />
              <feGaussianBlur in="merged" stdDeviation="0.4" />
            </filter>
          </defs>
          {DIGIT_GROUPS.map((group) => (
            <g key={group.id} className="not-found-digit" filter="url(#offcut-liquid)">
              {group.paths.map((path) => (
                <path
                  key={path.id}
                  className={path.zero ? 'not-found-path not-found-zero' : 'not-found-path'}
                  d={path.d}
                  pathLength={1}
                  fill="none"
                  strokeWidth={BASE_STROKE}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
