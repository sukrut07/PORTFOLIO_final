import MagnetLines from './MagnetLines';
import {createRoot} from 'react-dom/client';
import {useEffect, useId, useLayoutEffect, useRef} from 'react';
import MaskedHeading from './MaskedHeading';
import CursorGrid from './CursorGrid';

const heading=document.getElementById('experience-heading');
const title=heading.textContent.trim();
const about=document.body.dataset.page==='about';
const certifications = document.body.dataset.page === 'certifications';
// Hand-drawn title based on the supplied alphabet. Keep the accessible text in HTML.
function ExperienceTitle(){
  const paths={
    E:'M4 5 27 3 27 11 11 12 12 40 18 39 18 53 12 54 13 84 51 74 49 120 0 119Z',
    X:'M7 0 20 2 25 13 29 0 42 0 35 20 66 130 34 132 25 41 23 132 2 132 18 20Z',
    P:'M0 5Q32 -6 33 7Q34 16 12 22L30 112 7 115ZM10 9 11 16Q26 5 10 9Z',
    R:'M3 124Q3 82 0 34Q-2 2 20 1Q39 1 20 22L55 119 32 122 11 27 25 124ZM13 17Q25 12 21 7Q15 6 13 17Z',
    I:'M5 32 17 31 27 117 0 121ZM5 16C0 9 18 -7 22 1C25 7 10 20 5 16Z',
    N:'M0 1 20 0 33 49 30 1 54 2 51 127 35 126 16 39 26 125 10 124Z',
    C:'M43 6 40 18C18 -1 4 52 19 80Q27 98 50 72L55 107C-14 150 -9 -26 43 6Z'
  };
  return <>
    <img className="experience-pattern" src="assets/experience-pattern.svg" alt="" draggable={false}/>
    <h1 id="hero-title" className="experience-title" aria-label={title}>
    <svg viewBox="0 0 567 134" aria-hidden="true" fill="currentColor" fillRule="evenodd">
      {[0,59,133,174,233,296,331,390,452,515].map((x,i)=>{
        const char=title.toUpperCase()[i];
        const y={E:6,X:1,P:10,R:5,I:5,N:4,C:9}[char];
        return <path key={i} transform={`translate(${x} ${y})`} d={paths[char]}/>;
      })}
    </svg>
  </h1></>;
}
const ABOUT_VB = { x: -54, y: 44, w: 326, h: 140 };

function AboutTitle(){
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clipId = `about-estrella-${rawId}`;
  const fillRef = useRef(null);
  const clipTextRef = useRef(null);

  const syncClip = () => {
    const fill = fillRef.current;
    const text = clipTextRef.current;
    if (!fill || !text) return;
    const width = fill.getBoundingClientRect().width || ABOUT_VB.w;
    const s = width / ABOUT_VB.w;
    text.setAttribute('transform', `scale(${s}) translate(${-ABOUT_VB.x} ${-ABOUT_VB.y})`);
  };

  useLayoutEffect(() => {
    syncClip();
    const fill = fillRef.current;
    if (!fill || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(syncClip);
    ro.observe(fill);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let alive = true;
    document.fonts?.load?.('140px "Estrella Early"').then(() => { if (alive) syncClip(); }).catch(() => {});
    document.fonts?.ready?.then(() => { if (alive) syncClip(); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const vb = `${ABOUT_VB.x} ${ABOUT_VB.y} ${ABOUT_VB.w} ${ABOUT_VB.h}`;
  return (
    <h1 id="hero-title" className="about-wordmark" aria-label={title}>
      <svg className="about-wordmark__outline" viewBox={vb} aria-hidden="true" focusable="false">
        <text x="0" y="150" fontFamily='"Estrella Early"' fontSize="140">About</text>
      </svg>
      <svg className="about-wordmark__defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <text ref={clipTextRef} x="0" y="150" fontFamily='"Estrella Early"' fontSize="140">About</text>
          </clipPath>
        </defs>
      </svg>
      <span
        ref={fillRef}
        className="about-wordmark__fill"
        style={{
          backgroundImage: 'url("assets/optimized/about-liquid.webp")',
          clipPath: `url(#${clipId})`,
          WebkitClipPath: `url(#${clipId})`
        }}
        aria-hidden="true"
      >
        <video
          src="assets/optimized/about-liquid.mp4"
          poster="assets/optimized/about-liquid.webp"
          autoPlay muted loop playsInline
        />
      </span>
    </h1>
  );
}

if(document.body.dataset.page==='experience') createRoot(heading).render(<ExperienceTitle/>);
else if(about) createRoot(heading).render(<AboutTitle/>);
else if(!certifications && !heading.classList.contains("badge-heading")) createRoot(heading).render(
  <MaskedHeading text={title} tag="h1" id="hero-title" mediaType="video"
    src="assets/optimized/experience-frost.mp4"
    poster="assets/optimized/experience-frost.webp"
    fillScale={1.25} parallax={26} reveal="scale" trigger="view"
    spotlight={false} spotlightRadius={180} outline={true} outlineColor="#e4f6ff" duration={1.1}
    stagger={0.09} drift={18} hoverZoom={0} align="left" brightness={1}
    saturation={1} grayscale={false} outlineWidth={1} weight={400}
    tracking={-0.02} lineHeight={1.2} textScale={title.length>10 ? .124 : .148}/>
);

const gridRoot = document.getElementById('experience-cursor-grid');
if (gridRoot) {
  createRoot(gridRoot).render(certifications ? <MagnetLines /> :
    <CursorGrid
      cellSize={22}
      fitToHeight
      highlight="trail"
      gridStyle="lines"
      holdTime={450}
      fadeDuration={900}
      maxOpacity={0}
      fillOpacity={0.65}
      gridOpacity={0}
      cellGap={1}
      cellRadius={1}
      spotlight={0}
      edgeFade={0}
      intro={false}
      clickPulse
      lightMode={false}
    />
  );
}
