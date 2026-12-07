'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    weddingScene3d?: boolean;
    triggerHeartBurst?: (x?: number, y?: number, count?: number) => void;
  }
}

export default function FloatingHearts() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Tôn trọng tuỳ chọn giảm chuyển động của hệ điều hành
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const colors = [
      'rgba(107, 30, 43, 0.22)',   // color.text.tertiary
      'rgba(245, 240, 232, 0.35)', // color.surface.strong
      'rgba(255, 253, 248, 0.3)',  // color.text.inverse
      'rgba(107, 30, 43, 0.14)',   // color.text.tertiary (nhạt)
    ];

    function drawHeart(
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string,
      rotation = 0
    ) {
      c.save();
      c.translate(x, y);
      c.rotate(rotation);
      c.fillStyle = color;
      c.beginPath();
      const topCurveHeight = size * 0.3;
      c.moveTo(0, topCurveHeight);
      c.bezierCurveTo(-size / 2, -topCurveHeight, -size, size / 3, 0, size);
      c.bezierCurveTo(size, size / 3, size / 2, -topCurveHeight, 0, topCurveHeight);
      c.closePath();
      c.fill();
      c.restore();
    }

    class FloatingHeart {
      x = 0;
      y = 0;
      size = 0;
      speedY = 0;
      speedX = 0;
      color = '';
      rotation = 0;
      swayAngle = 0;
      swaySpeed = 0;
      swayDistance = 0;

      constructor() {
        this.reset();
        this.y = Math.random() * height;
      }

      reset() {
        this.size = Math.random() * 14 + 10;
        this.x = Math.random() * width;
        this.y = height + this.size + Math.random() * 50;
        this.speedY = Math.random() * 0.9 + 0.5;
        this.speedX = Math.random() * 0.6 - 0.3;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.rotation = (Math.random() - 0.5) * 0.4;
        this.swayAngle = Math.random() * Math.PI * 2;
        this.swaySpeed = Math.random() * 0.02 + 0.01;
        this.swayDistance = Math.random() * 1.5 + 0.5;
      }

      update() {
        this.y -= this.speedY;
        this.swayAngle += this.swaySpeed;
        this.x += Math.sin(this.swayAngle) * this.swayDistance + this.speedX;

        if (this.y < -this.size * 2 || this.x < -this.size || this.x > width + this.size) {
          this.reset();
        }
      }

      draw(c: CanvasRenderingContext2D) {
        drawHeart(c, this.x, this.y, this.size, this.color, this.rotation);
      }
    }

    class BurstParticle {
      x: number;
      y: number;
      size: number;
      vx: number;
      vy: number;
      color: string;
      rotation: number;
      rotationSpeed: number;
      alpha = 1;
      decay: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 16 + 12;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - 2.5;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.15;
        this.decay = Math.random() * 0.02 + 0.012;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.12; // gravity
        this.rotation += this.rotationSpeed;
        this.alpha -= this.decay;
      }

      draw(c: CanvasRenderingContext2D) {
        if (this.alpha <= 0) return;
        c.save();
        c.globalAlpha = Math.max(0, this.alpha);
        drawHeart(c, this.x, this.y, this.size, this.color, this.rotation);
        c.restore();
      }
    }

    const floatingHeartsCount = Math.min(24, Math.floor(window.innerWidth / 40));
    const hearts: FloatingHeart[] = [];
    for (let i = 0; i < floatingHeartsCount; i++) {
      hearts.push(new FloatingHeart());
    }

    let burstParticles: BurstParticle[] = [];

    const triggerBurst = (x = width / 2, y = height * 0.4, count = 28) => {
      for (let i = 0; i < count; i++) {
        burstParticles.push(new BurstParticle(x, y));
      }
    };

    window.triggerHeartBurst = triggerBurst;

    const handleCanvasClick = (e: MouseEvent | TouchEvent) => {
      let clientX = width / 2;
      let clientY = height / 2;

      if ('touches' in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ('clientX' in e) {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      triggerBurst(clientX, clientY, 16);
    };

    window.addEventListener('click', handleCanvasClick);

    let ambientAlpha = 1;
    function animate() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Thiệp đang hiện cảnh 3D: tim nền mờ đi để không rối
      const quiet = window.weddingScene3d === true;
      ambientAlpha += ((quiet ? 0 : 1) - ambientAlpha) * 0.06;
      if (ambientAlpha > 0.02) {
        ctx.globalAlpha = ambientAlpha;
        for (let i = 0; i < hearts.length; i++) {
          hearts[i].update();
          hearts[i].draw(ctx);
        }
        ctx.globalAlpha = 1;
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.update();
        p.draw(ctx);
        if (p.alpha <= 0) {
          burstParticles.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleCanvasClick);
      delete window.triggerHeartBurst;
      delete window.weddingScene3d;
    };
  }, []);

  return <canvas ref={canvasRef} id="hearts-canvas" aria-hidden="true" />;
}
