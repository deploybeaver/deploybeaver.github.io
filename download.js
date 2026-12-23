// Fills the download button with the latest release from GitHub. Without an answer the button keeps pointing to the
// releases page, so the page also works when the API is unreachable or its hourly limit is used up.
(() => {
  'use strict';
  const repo = 'deploybeaver/AppDeployBeaver';
  const link = document.getElementById('download-link');
  const info = document.getElementById('download-info');
  if (!link || !info || !window.fetch) return;

  const anchor = (text, href) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    return a;
  };
  const onGitHub = url => typeof url === 'string' && url.startsWith(`https://github.com/${repo}/`);

  fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then(response => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .then(release => {
      const version = String(release.tag_name || '').replace(/^v/, '');
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const zip = assets.find(a => /^AppDeployBeaver-\d+\.\d+\.\d+\.zip$/.test(a.name));
      const sums = assets.find(a => a.name === 'SHA256SUMS.txt');
      if (!/^\d+\.\d+\.\d+$/.test(version) || !zip || !onGitHub(zip.browser_download_url)) return;

      link.href = zip.browser_download_url;
      link.textContent = `Download version ${version}`;
      const size = Math.max(1, Math.round(zip.size / 1048576));
      const date = new Date(release.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      const parts = [`${zip.name}, ${size} MB, released ${date}. `];
      if (onGitHub(release.html_url)) parts.push('Read the ', anchor('release notes', release.html_url), ', or see ', anchor('earlier versions', `https://github.com/${repo}/releases`), '.');
      if (sums && onGitHub(sums.browser_download_url)) parts.push(' Check the download with ', anchor('SHA256SUMS.txt', sums.browser_download_url), '.');
      info.replaceChildren(...parts);
    })
    .catch(() => { /* keep the link to the releases page */ });
})();
