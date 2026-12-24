(() => {
  const region = document.querySelector('#related');
  const dialog = region.querySelector('.gw-modal');
  const text = dialog.querySelector('pre');
  const status = dialog.querySelector('.gw-copy span');
  const download = dialog.querySelector('a');
  const dataUrl = value => 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(value + '\n');
  const entries = [];
  let timer;
  for (const item of region.querySelectorAll('.gw-item')) {
    const bib = item.querySelector('template').content.textContent.trim();
    const name = item.querySelector('h3').textContent;
    const open = item.querySelector('button');
    entries.push(bib);
    open.hidden = false;
    open.addEventListener('click', () => {
      dialog.querySelector('h3').textContent = name + ' · BibTeX';
      text.textContent = bib;
      download.href = dataUrl(bib);
      download.download = name + '.bib';
      status.textContent = 'Copy BibTeX';
      dialog.showModal();
    });
  }
  const bundle = region.querySelector('.gw-download');
  bundle.href = dataUrl(entries.join('\n\n'));
  bundle.hidden = false;
  dialog.querySelector('.gw-x').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.querySelector('.gw-copy').onclick = async () => {
    const value = text.textContent;
    try {
      await navigator.clipboard.writeText(value);
      if (!dialog.open || text.textContent !== value) return;
      status.textContent = 'Copied';
    } catch {
      if (!dialog.open || text.textContent !== value) return;
      getSelection().selectAllChildren(text);
      status.textContent = 'Selected for copying';
    }
    clearTimeout(timer);
    timer = setTimeout(() => {status.textContent = 'Copy BibTeX'}, 2400);
  };
})();
