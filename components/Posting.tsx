"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

const POSTED_MS = 2850; // fold, fold, envelope, flap, seal, gone

/** Folds a finished form into an envelope and posts it. Used by the letter and by the booked call. */
export function usePosting(slot: RefObject<SVGRectElement | null>, onPosted: () => void) {
  const [posting, setPosting] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [aim, setAim] = useState<{ x: number; y: number } | null>(null);
  const copy = useRef<HTMLElement | null>(null);
  const after = useRef(onPosted);
  after.current = onPosted;

  function post(form: HTMLElement) {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      after.current();
      return;
    }
    // A picture of the letter exactly as they left it, for the folding.
    const twin = form.cloneNode(true) as HTMLElement;
    const from = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
    twin.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((el, i) => {
      el.value = from[i].value;
      el.removeAttribute("id");
      el.removeAttribute("name");
      if (el instanceof HTMLTextAreaElement) el.style.height = `${from[i].offsetHeight}px`;
    });
    copy.current = twin;
    setSize({ w: form.offsetWidth, h: form.offsetHeight });
    // Where the postbox's slot is, measured from the middle of the envelope. No postbox on a phone: it flies off instead.
    const box = slot.current?.getBoundingClientRect();
    const from2 = form.getBoundingClientRect();
    setAim(
      box?.width
        ? { x: box.left + box.width / 2 - (from2.left + from2.width / 2), y: box.top - (from2.top + (from2.height / 3) * 2.33) }
        : null,
    );
    setPosting(true);
  }

  useEffect(() => {
    if (!posting) return;
    const t = window.setTimeout(() => {
      setPosting(false);
      after.current();
    }, POSTED_MS);
    return () => window.clearTimeout(t);
  }, [posting]);

  let view: React.ReactNode = null;
  if (posting) {
    const third = size.h / 3;
    const envH = third * 1.16;
    const vars = {
      height: size.h,
      ["--env-h" as string]: `${envH}px`,
      ["--env-top" as string]: `${third * 1.75}px`,
      ["--drop" as string]: `${third * 0.84}px`,
      ["--tx" as string]: `${aim?.x ?? 0}px`,
      ["--ty" as string]: `${aim?.y ?? 0}px`,
      ["--pivot" as string]: `${third * 2.33}px`,
    };
    view = (
      <div className="post" style={vars} aria-hidden="true">
        <div className="scene">
          <div className={`parcel${aim ? " posted" : ""}`}>
            <div className="envelope" style={{ zIndex: 1 }}>
              <div className="env-back" />
            </div>
            <div className="fold-stack">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`third t${i}`}>
                  <div
                    className="clip"
                    ref={(el) => {
                      if (!el || el.firstChild || !copy.current) return;
                      const c = copy.current.cloneNode(true) as HTMLElement;
                      const v = copy.current.querySelectorAll<HTMLTextAreaElement>("input, textarea");
                      c.querySelectorAll<HTMLTextAreaElement>("input, textarea").forEach((n, k) => (n.value = v[k].value));
                      c.inert = true;
                      Object.assign(c.style, { position: "absolute", left: "0", right: "0", top: `${-i * third}px`, height: `${size.h}px` });
                      el.appendChild(c);
                    }}
                  />
                  {i !== 1 && (
                    <>
                      <div className="shade" />
                      <div className="back" />
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="envelope" style={{ zIndex: 3 }}>
              <div className="env-front" />
            </div>
            <div className="flap-wrap">
              <div className="flap">
                <i />
              </div>
              <div className="seal" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return { post, posting, view, height: size.h, reset: () => setSize({ w: 0, h: 0 }) };
}
