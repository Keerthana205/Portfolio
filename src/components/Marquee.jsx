import { SITE_META } from '../data/portfolioData';
import './Marquee.css';

export default function Marquee() {
  const repeated = [...SITE_META.marqueeItems, ...SITE_META.marqueeItems];

  return (
    <div className="marquee-section" aria-hidden="true">
      <div className="marquee-band">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="marquee-group">
              {repeated.map((item, idx) => (
                <span key={`${copy}-${idx}`} className="marquee-item">
                  {item} <span className="marquee-sep">—</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
