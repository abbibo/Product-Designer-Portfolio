/* [CASE STUDY: supergig] Isolated SuperGIG Module Controller */
export const meta = {
  id: 'supergig',
  title: 'SuperGIG',
  isolated: true
};

export const presentation = {
  cardLayout: 'standard',
  heroTripleFrameClass: 'cs-hero-direct-item',
  mediaGridAspectOverrides: { phone: 'direct' },
  carouselFrameOverrides: { phone: 'none' }
};

export function mountCard(_cardEl, _study, _ctx) {
  return () => {};
}

export function mountReader(_readerEl, _study, _ctx) {
  return () => {};
}
