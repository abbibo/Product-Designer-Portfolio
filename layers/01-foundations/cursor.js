/* [LAYER 01] Custom Follower Cursor & Context Awareness */
export function initCustomCursor(audio) {
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
    return { rebind: () => {} };
  }

  const dot = document.createElement('div');
  dot.className = 'custom-cursor-dot';
  dot.setAttribute('data-layer-id', 'layer-04-overlays');
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  const follower = document.createElement('div');
  follower.className = 'custom-cursor-follower';
  follower.setAttribute('data-layer-id', 'layer-04-overlays');
  follower.setAttribute('aria-hidden', 'true');
  document.body.appendChild(follower);

  let mouseX = -100, mouseY = -100;
  let followerX = -100, followerY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  function renderFollower() {
    followerX += (mouseX - followerX) * 0.16;
    followerY += (mouseY - followerY) * 0.16;
    follower.style.transform = `translate(${followerX}px, ${followerY}px)`;
    requestAnimationFrame(renderFollower);
  }
  requestAnimationFrame(renderFollower);

  function bindCursorContext(scopeEl = document) {
    const elements = scopeEl.querySelectorAll('[data-cursor], a, button, .project-editorial-card');
    elements.forEach((el) => {
      if (el.dataset.cursorBound === '1') return;
      el.dataset.cursorBound = '1';

      el.addEventListener('mouseenter', () => {
        const customLabel = el.getAttribute('data-cursor');
        follower.classList.add('is-hover');
        if (customLabel) {
          follower.classList.add('has-label');
          follower.textContent = customLabel;
        }
        audio?.hover();
      });

      el.addEventListener('mouseleave', () => {
        follower.classList.remove('is-hover', 'has-label');
        follower.textContent = '';
      });
    });
  }

  bindCursorContext();
  window.rebindCursor = () => bindCursorContext(document);
  return { rebind: bindCursorContext };
}
