window.addEventListener('DOMContentLoaded', () => {
  // Clipboard helper for the pip install banner button (`data-copy-text` in `project.html`).
  const copyText = (text) => {
    // `navigator.clipboard` is only available in secure contexts (HTTPS / localhost).
    if (navigator.clipboard) return navigator.clipboard.writeText(text);

    // Fallback for local networks served over plain HTTP.
    const textArea = Object.assign(document.createElement('textarea'), { value: text });
    textArea.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(textArea);
    textArea.select();
    const ok = document.execCommand('copy');
    textArea.remove();

    return ok ? Promise.resolve() : Promise.reject();
  };

  document.querySelectorAll('.pip-command__copy').forEach((btn) => {
    const defaultTitle = btn.getAttribute('title') || 'Copy to clipboard';
    const defaultLabel = btn.getAttribute('aria-label') || defaultTitle;
    const defaultIcon = btn.querySelector('[data-copy-icon="default"]');
    const copiedIcon = btn.querySelector('[data-copy-icon="copied"]');
    let resetTimer = null;

    btn.addEventListener('click', () => {
      const text = btn.dataset.copyText;
      if (!text) return;

      copyText(text)
        .then(() => {
          clearTimeout(resetTimer);
          btn.setAttribute('title', 'Copied!');
          btn.setAttribute('aria-label', 'Copied!');
          defaultIcon?.classList.add('d-none');
          copiedIcon?.classList.remove('d-none');

          resetTimer = setTimeout(() => {
            btn.setAttribute('title', defaultTitle);
            btn.setAttribute('aria-label', defaultLabel);
            defaultIcon?.classList.remove('d-none');
            copiedIcon?.classList.add('d-none');
          }, 1000);
        })
        .catch(() => {});
    });
  });

  // Sync Bootstrap tabs with `/project/<name>/<version>/<tab>` routes: all tab URLs serve
  // the same `project.html`, so update the URL on tab switch and select the tab matching the URL on load.
  const tabList = document.querySelector('[role="tablist"][data-base-url]');
  if (tabList) {
    const baseUrl = tabList.dataset.baseUrl;
    const tabButtons = [...tabList.querySelectorAll('[data-bs-toggle="tab"][data-tab]')];

    tabButtons.forEach((btn) => {
      btn.addEventListener('shown.bs.tab', () => {
        history.replaceState({}, btn.textContent.trim(), `${baseUrl}/${btn.dataset.tab}`);
      });
    });

    const lastPart = window.location.pathname.replace(/\/+$/, '').split('/').pop();
    const initialTab = tabButtons.find((btn) => btn.dataset.tab === lastPart);
    if (initialTab && !initialTab.classList.contains('active')) {
      bootstrap.Tab.getOrCreateInstance(initialTab).show();
    }
  }

  // Toggle optional dependency cards (`data-extra`, rendered hidden with `d-none` in `project.html`)
  // when their corresponding extra filter pill (`data-extra-toggle`) is clicked.
  const extraRequirements = [...document.querySelectorAll('[data-extra]')];
  document.querySelectorAll('[data-extra-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const extra = btn.dataset.extraToggle;
      const active = btn.classList.toggle('active');
      btn.setAttribute('aria-pressed', String(active));
      extraRequirements.forEach((el) => {
        if (el.dataset.extra === extra) {
          el.classList.toggle('d-none', !active);
        }
      });
    });
  });

  // Bootstrap 5 tooltips are opt-in for performance; initialize all `[data-bs-toggle="tooltip"]` elements.
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => {
    new bootstrap.Tooltip(el);
  });
});
