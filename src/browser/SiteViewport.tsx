import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';
import { useApp } from '../lib/app-state';

/** Reserves space in the layout; the main process places the website view over this box. */
export function SiteViewport({ visible }: { visible: boolean }) {
  const { api } = useApp();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const push = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        void api.browser.setViewport({
          visible: visible && r.width > 0 && r.height > 0,
          x: Math.max(0, Math.round(r.left)),
          y: Math.max(0, Math.round(r.top)),
          width: Math.max(0, Math.round(r.width)),
          height: Math.max(0, Math.round(r.height)),
        });
      });
    };
    const observer = new ResizeObserver(push);
    observer.observe(el);
    window.addEventListener('resize', push);
    push();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', push);
      void api.browser.setViewport({ visible: false, x: 0, y: 0, width: 0, height: 0 });
    };
  }, [api, visible]);

  return <Box ref={ref} sx={{ position: 'absolute', inset: 0, bgcolor: 'background.paper' }} />;
}
