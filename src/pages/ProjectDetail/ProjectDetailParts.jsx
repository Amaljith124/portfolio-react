import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, KeyRound } from 'lucide-react';
import { getIcon } from '../../utils/icons';
import { trackSpotlight } from '../../utils/spotlight';
import { useMagnetic } from '../../hooks/useMagnetic';
import Reveal from '../../components/Reveal/Reveal';

// Optional parts of a project page. Each one is drawn only when the project's JSON has the matching field
// (links, gallery, highlights, architecture, demo), so older projects keep the simple page.

// A public link of the project (project.links[]). primary: true makes it the filled button.
export function ProjectLink({ link }) {
  const ref = useMagnetic();
  return <a ref={ref} className={`button ${link.primary ? 'button-primary' : 'button-outline'}`} href={link.href} target="_blank" rel="noreferrer">{link.label} <ArrowUpRight size={16} /></a>;
}

// A screenshot in a browser window or phone frame. The browser frame tilts back into place as it scrolls up.
export function FramedShot({ shot, eager = false, className = '' }) {
  const ref = useRef(null);
  const frame = shot.frame === 'phone' ? 'phone' : 'browser';

  useEffect(function () {
    const node = ref.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (node && frame === 'browser' && !reduced) {
      let ticking = false;
      function update() {
        const rect = node.getBoundingClientRect();
        // 1 when the frame's top is at the bottom of the screen, 0 once it is a third of the way up
        const progress = Math.max(0, Math.min(1, (rect.top - window.innerHeight * 0.33) / (window.innerHeight * 0.67)));
        node.style.setProperty('--tilt', progress.toFixed(3));
        ticking = false;
      }
      function onScroll() {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        } else {
          // an update is already queued for this frame
        }
      }
      update();
      window.addEventListener('scroll', onScroll, { passive: true });
      return function () {
        window.removeEventListener('scroll', onScroll);
      };
    } else {
      // phone frames and reduced motion stay flat
      return undefined;
    }
  }, [frame]);

  return <figure className={`shot shot-${frame} ${className}`.trim()} ref={ref}>
    <div className="shot-frame">
      {frame === 'browser' && <div className="shot-bar" aria-hidden="true"><i /><i /><i /></div>}
      <img src={shot.src} alt={shot.alt || ''} width={shot.width} height={shot.height} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'auto'} />
    </div>
    {shot.caption && <figcaption>{shot.caption}</figcaption>}
  </figure>;
}

export function Highlights({ items }) {
  return <Reveal as="section" className="detail-section">
    <h2 className="detail-heading">What it does</h2>
    <div className="highlight-grid stagger">
      {items.map(function (item) {
        const Icon = getIcon(item.icon);
        return <article className="highlight-card spotlight" key={item.title} onPointerMove={trackSpotlight}>
          <span className="highlight-icon"><Icon size={22} strokeWidth={1.7} /></span>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </article>;
      })}
    </div>
  </Reveal>;
}

export function Gallery({ shots }) {
  return <section className="detail-section">
    <Reveal><h2 className="detail-heading">Inside the product</h2></Reveal>
    <div className="gallery">
      {shots.map((shot, index) => <Reveal key={shot.src} direction={index % 2 ? 'left' : 'right'}><FramedShot shot={shot} /></Reveal>)}
    </div>
  </section>;
}

export function Architecture({ parts }) {
  return <Reveal as="section" className="detail-section">
    <h2 className="detail-heading">How it's built</h2>
    <ol className="architecture stagger">
      {parts.map((part, index) => <li key={part.title}><span className="architecture-step">{String(index + 1).padStart(2, '0')}</span><div><h3>{part.title}</h3><p>{part.text}</p></div></li>)}
    </ol>
  </Reveal>;
}

function CopyField({ label, value }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value)
        .then(function () {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        })
        .catch(function (error) {
          console.error('[ProjectDetailParts.CopyField] copy failed', label, error);
        });
    } else {
      // no clipboard API (old browser or insecure page): the value stays visible to select by hand
    }
  }

  return <div className="copy-field">
    <span className="copy-label">{label}</span>
    <code>{value}</code>
    <button type="button" className="copy-button" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>{copied ? <Check size={15} /> : <Copy size={15} />}</button>
  </div>;
}

// Public demo logins of the project (project.demo). Only ever logins that are published on purpose.
export function DemoAccess({ demo }) {
  return <Reveal as="section" className="detail-section demo-access">
    <div className="demo-intro">
      <span className="highlight-icon"><KeyRound size={22} strokeWidth={1.7} /></span>
      <div><h2 className="detail-heading">{demo.title || 'Try the demo'}</h2>{demo.note && <p>{demo.note}</p>}</div>
    </div>
    <div className="demo-grid stagger">
      {(demo.accounts || []).map(account => <article className="demo-account spotlight" key={account.email} onPointerMove={trackSpotlight}>
        <h3>{account.label}</h3>
        <CopyField label="Email" value={account.email} />
        <CopyField label="Password" value={account.password} />
        {account.href && <a className="text-link" href={account.href} target="_blank" rel="noreferrer">Open sign-in <ArrowUpRight size={15} /></a>}
      </article>)}
    </div>
  </Reveal>;
}
