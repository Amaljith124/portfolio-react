import React, { useEffect, useRef } from 'react';
import './FlowField.scss';

// A quiet field of drifting lines behind the hero: particles follow a slowly changing angle field and leave
// fading trails in the theme's accent colour. It draws only while it is on screen and the tab is visible,
// and it is left out entirely for reduced motion. The pointer gently pushes the lines around it.
const SPEED = 0.55;
const FADE = 0.06;

function fieldAngle(x, y, t) {
  // layered sines make a smooth, slowly turning field that never repeats visibly
  return Math.sin(x * 0.0021 + t * 0.00011) * 1.7 + Math.cos(y * 0.0026 - t * 0.00009) * 1.5 + Math.sin((x + y) * 0.0011 + t * 0.00005);
}

function readAccent() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  return value || '#4f8cff';
}

export default function FlowField() {
  const canvasRef = useRef(null);

  useEffect(function () {
    const canvas = canvasRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || reduced) {
      // nothing to draw: reduced motion keeps the hero still
      return undefined;
    } else {
      const context = canvas.getContext('2d');
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const pointer = { x: -9999, y: -9999 };
      let width = 0;
      let height = 0;
      let particles = [];
      let frame = 0;
      let tick = 0;
      let visible = true;
      let accent = readAccent();
      let lastAccentRead = 0;

      function seed(particle) {
        particle.x = Math.random() * width;
        particle.y = Math.random() * height;
        particle.life = 120 + Math.random() * 260;
        return particle;
      }

      function resize() {
        const rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        const count = Math.round(Math.min(420, (width * height) / 3200));
        particles = Array.from({ length: count }, () => seed({}));
      }

      function draw(time) {
        if (time - lastAccentRead > 1000) {
          accent = readAccent();
          lastAccentRead = time;
        } else {
          // the colour was read less than a second ago
        }
        // fade the previous frame instead of clearing it, which leaves the trails. A small fade alone stalls at
        // very faint pixels (8-bit rounding), so every half second a stronger pass clears that leftover haze.
        tick += 1;
        context.globalCompositeOperation = 'destination-out';
        context.fillStyle = `rgba(0, 0, 0, ${tick % 30 === 0 ? 0.25 : FADE})`;
        context.fillRect(0, 0, width, height);
        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = accent;
        context.globalAlpha = 0.32;
        context.lineWidth = 1;
        context.beginPath();
        particles.forEach(function (particle) {
          const angle = fieldAngle(particle.x, particle.y, time);
          let dx = Math.cos(angle) * SPEED;
          let dy = Math.sin(angle) * SPEED;
          const px = particle.x - pointer.x;
          const py = particle.y - pointer.y;
          const distance = px * px + py * py;
          if (distance < 16000) {
            dx += (px / Math.sqrt(distance + 1)) * 1.4;
            dy += (py / Math.sqrt(distance + 1)) * 1.4;
          } else {
            // far from the pointer: follow the field only
          }
          context.moveTo(particle.x, particle.y);
          particle.x += dx;
          particle.y += dy;
          particle.life -= 1;
          context.lineTo(particle.x, particle.y);
          if (particle.life <= 0 || particle.x < -10 || particle.y < -10 || particle.x > width + 10 || particle.y > height + 10) {
            seed(particle);
          } else {
            // still alive and on the canvas
          }
        });
        context.stroke();
        context.globalAlpha = 1;
        frame = visible && !document.hidden ? requestAnimationFrame(draw) : 0;
      }

      function start() {
        if (!frame && visible && !document.hidden) {
          frame = requestAnimationFrame(draw);
        } else {
          // already running, or hidden
        }
      }

      function onPointer(event) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
      }

      function onLeave() {
        pointer.x = -9999;
        pointer.y = -9999;
      }

      const observer = new IntersectionObserver(function (entries) {
        visible = entries.some(entry => entry.isIntersecting);
        start();
      });

      resize();
      observer.observe(canvas);
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', start);
      canvas.parentElement.addEventListener('pointermove', onPointer);
      canvas.parentElement.addEventListener('pointerleave', onLeave);
      start();

      return function () {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', start);
        canvas.parentElement.removeEventListener('pointermove', onPointer);
        canvas.parentElement.removeEventListener('pointerleave', onLeave);
      };
    }
  }, []);

  return <canvas className="flow-field" ref={canvasRef} aria-hidden="true" />;
}
