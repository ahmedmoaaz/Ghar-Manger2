import { useEffect, useRef } from "react";

// Cloudflare Turnstile. Off until VITE_TURNSTILE_SITE_KEY is set.
export const CAPTCHA_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export default function Captcha({ onToken }) {
  const box = useRef(null);

  useEffect(() => {
    if (!CAPTCHA_KEY) return;
    let id, timer;
    if (!document.querySelector(`script[src="${SRC}"]`)) {
      const s = document.createElement("script");
      s.src = SRC;
      document.head.appendChild(s);
    }
    const render = () => {
      if (!window.turnstile) { timer = setTimeout(render, 200); return; }
      id = window.turnstile.render(box.current, {
        sitekey: CAPTCHA_KEY,
        callback: onToken,
        "expired-callback": () => onToken(""),
      });
    };
    render();
    return () => { clearTimeout(timer); if (id !== undefined) window.turnstile.remove(id); };
  }, [onToken]);

  return CAPTCHA_KEY ? <div ref={box} style={{ marginTop: 12 }} /> : null;
}
