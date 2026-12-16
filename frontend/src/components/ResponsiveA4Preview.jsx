import { useEffect, useRef, useState } from 'react';

const A4_WIDTH_PX = 793.7; // 210mm at 96dpi

/**
 * Scales the fixed 210mm A4 PortfolioTemplate proportionally on smaller viewports
 * (mobile, tablet, and split-pane laptops) while keeping PDF/print layout unchanged.
 */
export default function ResponsiveA4Preview({ children }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState(null);

  useEffect(() => {
    const outerEl = outerRef.current;
    const innerEl = innerRef.current;
    if (!outerEl || !innerEl) return;

    const updateMetrics = () => {
      const availableWidth = Math.max(240, outerEl.clientWidth - 4);
      const nextScale = Math.min(1, availableWidth / A4_WIDTH_PX);
      setScale(nextScale);
      setScaledHeight(innerEl.scrollHeight * nextScale);
    };

    updateMetrics();

    const observer = new ResizeObserver(updateMetrics);
    observer.observe(outerEl);
    observer.observe(innerEl);
    window.addEventListener('resize', updateMetrics);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, [children]);

  return (
    <div ref={outerRef} className="w-full overflow-x-hidden pb-2">
      <div
        className="mx-auto relative"
        style={{
          width: `${A4_WIDTH_PX * scale}px`,
          height: scaledHeight ? `${scaledHeight}px` : 'auto',
        }}
      >
        <div
          ref={innerRef}
          className="flow-root"
          style={{
            width: '210mm',
            transform: scale < 1 ? `scale(${scale})` : 'none',
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
