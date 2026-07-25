import { useRef, useState } from 'react';
import './ConsolePanel.css';

/**
 * A panel with subtle 3D tilt that follows the pointer, evoking a
 * physical control console. Respects prefers-reduced-motion via CSS.
 */
export default function ConsolePanel({ children, className = '', tilt = true }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});

  const handleMove = (e) => {
    if (!tilt || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setStyle({
      transform: `rotateY(${x * 3.5}deg) rotateX(${-y * 3.5}deg) translateZ(0)`,
    });
  };

  const handleLeave = () => setStyle({ transform: 'rotateY(0deg) rotateX(0deg)' });

  return (
    <div
      ref={ref}
      className={`console-panel ${className}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="console-panel-sheen" aria-hidden="true" />
      {children}
    </div>
  );
}
