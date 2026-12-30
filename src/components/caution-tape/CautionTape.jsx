import React from 'react';
import './CautionTape.css';

function WarningTriangle() {
  return (
    <svg
      className="editorial-warning-icon"
      viewBox="0 0 28 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M12.27 2.15a2 2 0 0 1 3.46 0l10.22 17.7A2 2 0 0 1 24.22 22.85H3.78a2 2 0 0 1-1.73-3l10.22-17.7Z"
        stroke="#0A0A0A"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect x="12.7" y="7.5" width="2.6" height="7.4" rx="1.2" fill="#0A0A0A" />
      <circle cx="14" cy="18.1" r="1.5" fill="#0A0A0A" />
    </svg>
  );
}

const EDITORIAL_CATEGORIES = [
  'PRODUCT DESIGN',
  'UI UX',
  'DESIGN SYSTEMS',
  'BRANDING',
  'EXPERIMENTS',
];

const SEGMENTS_PER_STRIP = 4;

function OrangeEditorialStrip() {
  return (
    <div className="caution-tape caution-tape--orange">
      {Array.from({ length: SEGMENTS_PER_STRIP }, (_, idx) => (
        <div className="editorial-segment" key={`orange-${idx}`}>
          <span className="editorial-hazard editorial-hazard--orange" aria-hidden="true" />
          <WarningTriangle />
          <span className="editorial-text editorial-text--orange">
            CAUTION: IDEAS UNDER CONSTRUCTION
          </span>
          <WarningTriangle />
          <span className="editorial-hazard editorial-hazard--orange" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}

function CreamEditorialStrip() {
  const renderCategories = () => (
    <span className="editorial-categories">
      {EDITORIAL_CATEGORIES.map((category, index) => (
        <React.Fragment key={category}>
          <span className="editorial-category">{category}</span>
          {index < EDITORIAL_CATEGORIES.length - 1 && (
            <span className="editorial-slash" aria-hidden="true">
              {'//'}
            </span>
          )}
        </React.Fragment>
      ))}
    </span>
  );

  return (
    <div className="caution-tape caution-tape--cream">
      {Array.from({ length: SEGMENTS_PER_STRIP }, (_, idx) => (
        <div className="editorial-segment editorial-segment--cream" key={`cream-${idx}`}>
          <span className="editorial-hazard editorial-hazard--cream" aria-hidden="true" />
          {renderCategories()}
          <span className="editorial-hazard editorial-hazard--cream" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}

/**
 * CautionTape
 *
 * Two animated diagonal caution-tape strips that cross each other,
 * anchored to the bottom of their nearest `position: relative` parent.
 *
 * Pass `variant="editorial"` to render the orange + off-white industrial
 * editorial tapes (used for the hero section only). Default preserves the
 * original black-and-white diagonal stripe tapes everywhere else.
 */
export default function CautionTape({ variant = 'default' }) {
  const isEditorial = variant === 'editorial';

  return (
    <div
      className={`caution-tapes-wrapper ${isEditorial ? 'caution-tapes-wrapper--editorial' : ''}`}
      aria-hidden="true"
    >
      {/* Top tape: tilts upper-left → lower-right, scrolls left */}
      <div className={`tape-track tape-track-top ${isEditorial ? 'tape-track-top--editorial' : ''}`}>
        <div className="tape-inner tape-top">
          {isEditorial ? (
            <>
              <OrangeEditorialStrip />
              <OrangeEditorialStrip />
            </>
          ) : (
            <>
              <div className="caution-tape" />
              <div className="caution-tape" />
            </>
          )}
        </div>
      </div>

      {/* Bottom tape: overlaps beneath the top tape, scrolls right */}
      <div className={`tape-track tape-track-bottom ${isEditorial ? 'tape-track-bottom--editorial' : ''}`}>
        <div className="tape-inner tape-bottom">
          {isEditorial ? (
            <>
              <CreamEditorialStrip />
              <CreamEditorialStrip />
            </>
          ) : (
            <>
              <div className="caution-tape" />
              <div className="caution-tape" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
