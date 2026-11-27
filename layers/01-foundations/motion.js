/* [LAYER 01] Global Motion Primitives: Scroll Progress, Reveals, Magnetic Pull & IST Clock */
export function initGlobalMotion() {
  // 1. Reading Progress Bar
  const bar = document.getElementById('scroll-progress');
  if (bar) {
    window.addEventListener('scroll', () => {
      const scrollTotal = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollTotal > 0 ? (window.scrollY / scrollTotal) * 100 : 0;
      bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }, { passive: true });
  }

  // 2. Scroll Reveal Observer
  const reveals = document.querySelectorAll('.reveal-init');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((r) => r.classList.add('revealed'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((r) => observer.observe(r));
  }

  // 3. Magnetic Buttons
  if (
    !window.matchMedia('(hover: none) and (pointer: coarse)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 4. Real-Time Dynamic Local Time Clock (Asia/Kolkata IST)
  const clockElements = document.querySelectorAll('.live-local-time');
  if (clockElements.length > 0) {
    const updateTime = () => {
      const timeStr = new Date().toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      clockElements.forEach((el) => {
        el.textContent = `${timeStr} IST • Available for Work`;
      });
    };
    updateTime();
    setInterval(updateTime, 1000);
  }
}
