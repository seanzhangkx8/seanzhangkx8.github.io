// The display lettering and small sprites share an integer grid. All UI copy
// (including the name) also has a normal text representation in the DOM.
export function Nameplate() {
  return (
    <h1 className="nameplate" lang="en">
      <span className="sr-only">Sean Zhang</span>
      <svg aria-hidden="true" viewBox="0 0 100 14" fill="currentColor" shapeRendering="crispEdges">
        <path d="M2 0h6v1h1v1h1v2H7V2H3v3h5v1h1v1h1v3H9v1H8v1H2v-1H1v-1H0V8h3v2h4V7H2V6H1V5H0V2h1V1h1Z"/>
        <path fillRule="evenodd" d="M13 3h5v1h1v1h1v4h-6v1h5v1h-1v1h-5v-1h-1v-1h-1V5h1V4h1Zm1 2v2h3V5Z"/>
        <path id="letter-a" fillRule="evenodd" d="M23 3h5v1h1v1h1v7h-2v-1h-1v1h-5v-1h-1V7h1V6h5V5h-5V4h1Zm1 5v2h3V8Z"/>
        <path id="letter-n" d="M32 3h2v1h1V3h4v1h1v1h1v7h-3V5h-2v1h-1v6h-3Z"/>
        <path d="M47 0h10v3h-1v1h-1v1h-1v2h-1v1h-1v1h-1v1h6v2H47V9h1V8h1V7h1V5h1V4h1V3h1V2h-6Z"/>
        <path d="M59 0h3v4h1V3h3v1h1v1h1v7h-3V5h-2v1h-1v6h-3Z"/>
        <use href="#letter-a" x="48" />
        <use href="#letter-n" x="48" />
        <path fillRule="evenodd" transform="translate(91 0)" d="M2 3h4v1h1V3h2v9H8v1H7v1H1v-2h5v-2H5v1H2v-1H1V9H0V5h1V4h1Zm1 2v4h2V8h1V6H5V5Z"/>
      </svg>
    </h1>
  );
}

export function Sparkle() {
  return (
    <svg aria-hidden="true" viewBox="0 0 13 15" shapeRendering="crispEdges">
      <path fill="#132a49" d="M6 0h1v2h1v2h1v1h1v1h2v1h1v1h-1v1h-2v1H9v1H8v2H7v2H6v-2H5v-2H4v-1H3V9H1V8H0V7h1V6h2V5h1V4h1V2h1Z"/>
      <path fill="#ffba2d" d="M6 2h1v2h1v2h2v1h2v1h-2v1H8v2H7v2H6v-2H5V9H3V8H1V7h2V6h2V4h1Z"/>
      <path fill="#fff264" d="M6 3h1v2h1v2h2v1H7v3H6V9H5V8H2V7h2V6h1V5h1Z"/>
      <path fill="white" d="M6 5h1v2H6V6H5v1H4v1h2Z"/>
    </svg>
  );
}

export function Heart() {
  return (
    <svg aria-hidden="true" viewBox="0 0 13 12" shapeRendering="crispEdges">
      <path fill="#132a49" d="M2 0h3v1h1v1h1V1h1V0h3v1h1v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7H1V6H0V2h1V1h1Z"/>
      <path fill="#d0385a" d="M2 1h3v1h1v1h1V2h1V1h3v1h1v4h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6H1V2h1Z"/>
      <path fill="#ff5861" d="M2 1h3v1h1v1h1V2h1V1h2v1h1v3h-1v1H9v1H8v1H7v1H5V8H4V7H3V6H2V5H1V2h1Z"/>
      <path fill="#fff2e3" d="M2 3h1V2h2v1H4v1H3v1H2Z"/>
    </svg>
  );
}

export function WavingHand() {
  return (
    <svg aria-hidden="true" viewBox="0 0 25 24" fill="#112b50" shapeRendering="crispEdges">
      <path d="M0 7h1V5h1V4h1V3h2V2h2v1H5v1H4v1H3v1H2v2H0Zm4 1h1V6h2V5h1v2H6v1H5v2H4Zm14 14h2v-1h1v-1h1v-2h1v-1h1v3h-1v1h-1v1h-1v1h-2v1h-1Z"/>
      <path d="M1 13h1v-1h3v-2h1V9h2V7h1V6h2V4h1V3h3v1h1v1h1v2h1v2h1v2h1v-1h1V9h3v5h-1v3h-1v1h-1v1h-1v1h-1v1h-1v1h-2v1h-6v-1H8v-1H7v-1H6v-1H5v-1H4v-1H3v-1H2v-1H1Z"/>
      <path fill="#ffad26" d="M2 13h3v1h1v1h1v-1H6v-2H5v-1h1v-1h2v1h1v-1H8V8h1V7h2v1h1V7h-1V5h1V4h3v2h1v1h1v2h1v2h1v2h2v-2h1v-1h1v4h-1v3h-1v1h-1v1h-1v1h-2v1h-2v1h-5v-1H8v-1H7v-1H6v-1H5v-1H4v-1H3v-1H2Z"/>
      <path fill="#ffda44" d="M2 13h2v1h2v1h1v1h2v-1H8v-1H7v-2H6v-2h2v2h1v1h1v1h2v-1h-1v-2h-1V9H9V7h2v2h1v1h1v2h2v-2h-1V8h-1V6h-1V4h2v2h1v1h1v2h1v2h1v3h1v2h1v-2h1v-2h1v3h-1v2h-1v1h-1v1h-2v1h-6v-1H8v-1H6v-1H5v-1H4v-1H3v-1H2Z"/>
      <path d="M9 11h1v1h1v2h-1v-1H9Zm3-3h1v2h1v1h-1v-1h-1Z"/>
    </svg>
  );
}

export function Pin() {
  return (
    <svg aria-hidden="true" viewBox="0 0 13 16" shapeRendering="crispEdges">
      <path fill="#172f50" d="M4 0h5v1h2v1h1v2h1v5h-1v1h-1v1h-1v1H9v2H8v1H7v1H6v-1H5v-1H4v-2H3v-1H2v-1H1V9H0V4h1V2h1V1h2Z"/>
      <path fill="#ff5253" d="M4 1h5v1h2v2h1v4h-1v2h-1v1H9v1H8v1H7v1H6v-1H5v-1H4v-1H3v-1H2V8H1V4h1V2h2Z"/>
      <path fill="#fff" stroke="#172f50" d="M4.5 4.5h4v4h-4z"/>
    </svg>
  );
}

export function ThemeIcon({ night }: { night: boolean }) {
  return night ? (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
      <path d="M9 0h2v3H9ZM9 17h2v3H9ZM0 9h3v2H0Zm17 0h3v2h-3ZM2 3h2v1h1v2H3V5H2Zm13 11h2v1h1v2h-2v-1h-1ZM2 15h1v-1h2v2H4v1H2ZM15 4h1V3h2v2h-1v1h-2Z"/>
      <path fill="#ffbd2f" stroke="currentColor" strokeWidth="1.6" d="M8 5h4v1h2v2h1v4h-1v2h-2v1H8v-1H6v-2H5V8h1V6h2Z"/>
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" shapeRendering="crispEdges">
      <path d="M7 1h4v2H9v5h1v2h2v1h5v-1h2v4h-1v2h-2v1h-2v1h-3v1H7v-1H5v-1H3v-2H2v-2H1V7h1V5h1V4h1V3h1V2h2Z"/>
      <path fill="#ffd053" d="M6 4h1v5h1v2h2v1h2v1h5v1h-1v1h-2v1h-3v1H8v-1H6v-1H5v-1H4v-2H3V8h1V6h1V5h1Z"/>
      <path d="M15 1h1v2h2v1h-2v2h-1V4h-2V3h2Z"/>
    </svg>
  );
}

export function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 22 20" fill="currentColor" shapeRendering="crispEdges">
      <path d="M0 7h4V6h1V5h1V4h1V3h1V2h3v16H8v-1H7v-1H6v-1H5v-1H4v-1H0Z"/>
      {on ? <path d="M13 6h2v1h1v6h-1v1h-2v-2h1V8h-1Zm3-4h2v1h1v2h1v2h1v6h-1v2h-1v2h-1v1h-2v-2h1v-2h1v-2h1V8h-1V6h-1V4h-1Z"/>
          : <path d="M13 6h2v1h1v1h2V7h1V6h2v2h-1v1h-1v2h1v1h1v2h-2v-1h-1v-1h-2v1h-1v1h-2v-2h1v-1h1V9h-1V8h-1Z"/>}
    </svg>
  );
}

export function PixelArrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 14" fill="currentColor" shapeRendering="crispEdges">
      <path d="M7 0h2v2h2v2h2v2h2v2h-2v2h-2v2H9v2H7v-2H6v-1h2V9h2V8H0V6h10V5H8V3H6V2h1Z"/>
    </svg>
  );
}
