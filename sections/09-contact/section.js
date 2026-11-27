/* [SECTION: contact | 09 / CONTACT & INQUIRIES] Self-Contained Controller */
export const meta = {
  id: 'contact',
  anchor: 'contact',
  layerId: 'layer-03-content',
  title: 'Contact & Project Inquiry',
  label: '09 / CONTACT & INQUIRIES'
};

export function mount(sectionEl, ctx) {
  if (!sectionEl) return;

  const form = sectionEl.querySelector('#project-inquiry-form');
  const alertBox = sectionEl.querySelector('#form-status');
  if (!form || !alertBox) {
    ctx.registerSection(meta, sectionEl);
    return;
  }

  const scopeSelect = form.querySelector('#project-type-select');
  const scopeChips = Array.from(form.querySelectorAll('.scope-pill-chip'));

  function syncChipsFromSelect() {
    if (!scopeSelect || scopeChips.length === 0) return;
    const val = scopeSelect.value;
    scopeChips.forEach((chip) => {
      chip.classList.toggle('is-selected', chip.getAttribute('data-scope-val') === val);
    });
  }

  scopeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-scope-val');
      if (scopeSelect && val) {
        scopeSelect.value = val;
        syncChipsFromSelect();
        ctx.audio?.click();
      }
    });
  });

  scopeSelect?.addEventListener('change', syncChipsFromSelect);

  function showStatus(type, htmlMsg) {
    alertBox.className = `form-response-alert ${type}`;
    alertBox.innerHTML = htmlMsg;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const honeypot = form.querySelector('input[name="_gotcha"]');
    if (honeypot && honeypot.value !== '') return;

    const name = form.querySelector('#sender-name');
    const email = form.querySelector('#sender-email');
    const message = form.querySelector('#sender-message');
    const submitBtn = form.querySelector('#btn-submit-inquiry');

    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
      showStatus('error', '<strong>Missing Fields:</strong> Please complete your name, email address, and project details.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
      showStatus('error', '<strong>Invalid Email:</strong> Please enter a valid email address.');
      email.focus();
      return;
    }

    ctx.audio?.click();
    const origText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg style="animation: spin 1s linear infinite; width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
        <path d="M12 2a10 10 0 0 1 10 10" />
      </svg> Transmitting Brief...
    `;

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origText;
      form.reset();
      syncChipsFromSelect();

      showStatus('success', '<strong>Message Received!</strong> Thank you for reaching out. Abey Paul will review your brief and reply within 24 hours.');

      setTimeout(() => {
        alertBox.className = 'form-response-alert';
        alertBox.innerHTML = '';
      }, 9000);
    }, 850);
  });

  ctx.registerSection(meta, sectionEl);
}
