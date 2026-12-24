'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const menu = $('#menu');
  const nav = $('#main-nav');
  function openMenu(value) {
    nav.classList.toggle('open', value);
    menu.setAttribute('aria-expanded', value);
  }
  menu.onclick = () => openMenu(!nav.classList.contains('open'));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) openMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { openMenu(false); menu.focus(); }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.site-head')) openMenu(false);
  });
  const links = all('nav a, .cite-link');
  const targets = links.map(a => $(a.hash));
  let current = -1;
  function track() {
    const last = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const next = last ? links.length - 1 : targets.reduce((r, t, i) => t.getBoundingClientRect().top <= innerHeight * .34 ? i : r, 0);
    if (next === current) return;
    links[current]?.removeAttribute('aria-current');
    links[next].setAttribute('aria-current', 'location');
    current = next;
  }
  addEventListener('scroll', track, {passive:true});
  addEventListener('resize', track);
  track();
  function select(group, callback) {
    const buttons = all(group + ' button');
    buttons.forEach((button, i) => {
      button.onclick = () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
        callback(i, button);
      };
      button.onkeydown = e => {
        const j = {ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:buttons.length-1}[e.key];
        if (j === undefined) return;
        e.preventDefault();
        const b = buttons[(j+buttons.length)%buttons.length];
        b.focus(); b.click();
      };
    });
  }
  const modal = $('#focus');
  function enlarge(img, label, wide=false) {
    const image = new Image();
    image.classList.toggle('wide', wide);
    image.src = img;
    image.alt = label;
    $('.focus-stage').replaceChildren(image);
    $('.focus-top a').href = img;
    $('#focus-name').textContent = label;
    modal.showModal();
  }
  $('.original').onclick = () => enlarge('./static/images/architecture.webp','Architecture from the paper',true);
  $('.focus-top button').onclick = () => modal.close();
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  let timer;
  $('.copy').onclick = async () => {
    const text = $('#bib').textContent;
    const message = $('.copy span');
    try { await navigator.clipboard.writeText(text); message.textContent='Copied'; }
    catch {
      const range = document.createRange();
      range.selectNodeContents($('#bib'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      message.textContent='Text selected';
    }
    clearTimeout(timer);
    timer=setTimeout(()=>message.textContent='Copy BibTeX',2200);
  };
  const tiles = all('.tile');
  let dataset=0;
  function showTiles(id, sceneLabel, panels, chips) {
    const src = './static/images/' + id + '-' + scene + '-';
    tiles.forEach((tile,i) => {
      const [file,label] = panels[i];
      const img = tile.querySelector('img');
      const description = sceneLabel + ' · ' + scene + ' · ' + label;
      tile.querySelector('span').textContent = label;
      img.alt = description;
      tile.setAttribute('aria-label','Enlarge ' + description);
      tile.onclick = () => enlarge(src + file + '.webp', description);
      if (img.getAttribute('src') !== src + file + '.webp') img.src = src + file + '.webp';
    });
    $('.paging output').textContent = '0' + scene + ' / 04';
    $('.legend').replaceChildren(...chips.map(([color,label]) => {
      const span=document.createElement('span');
      const dot=document.createElement('i');
      dot.style.setProperty('--chip',color);
      span.append(dot, label);
      return span;
    }));
  }
  all('.paging button').forEach((b,i)=>b.onclick=()=>{scene=(scene+(i?0:2))%4+1;render();});
  select('.dataset',i=>{dataset=i;render();});

  let scene=3, layer=0;
  function render() {
    const masks=[['t1','First date'],['t2','Second date'],['gt','Ground truth'],['base','Baseline'],['pred','MambaRefine-CD']];
    const edges=[['t2','Second date'],['gt','Ground truth'],['pred','MambaRefine-CD'],['error','Error map'],['edge','Boundaries']];
    const legend=[['#fff','True positive'],['#000','True negative'],['#e53535','False positive'],['#2eb554','False negative'],['#ffdf00','Reference edge'],['#00d9d9','Predicted edge']];
    showTiles(dataset?'ds':'whu', dataset?'DSIFN-CD':'WHU-CD', layer?edges:masks,layer?legend:[['#fff','Change'],['black','No change']]);
  }
  select('.layers',i=>{layer=i;render();});
  render();
  const comparison = $('.wipe-view input');
  comparison.oninput=()=>$('.wipe-view').style.setProperty('--edge',comparison.value + '%');
  const toggle = $('.outline-toggle');
  toggle.onclick=()=>{
    const show=toggle.getAttribute('aria-pressed')!=='true';
    toggle.setAttribute('aria-pressed',show);
    $('.after').src='./static/images/whu-3-'+(show?'edge':'t2')+'.webp';
    $('.after').alt=show?'Second date with reference and predicted outlines':'Second date with a detail inset from the paper';
    $('.wipe-key').replaceChildren();
    if(show){
      for(const label of ['Reference','Prediction']){
        const item=document.createElement('span');item.textContent=label;$('.wipe-key').append(item);
      }
    }else $('.wipe-key').textContent='WHU-CD · Drag to compare';
  };
  const notes=[
    ['P<sub>f</sub> = P<sub>c</sub> + 0.1 tanh(ΔP)','The region path produces a coarse map. The boundary path adjusts each logit by at most 0.1 before the model converts it to a probability.'],
    ['Region · Four scales','CRAM-lite emphasizes change at the first three scales. ARF-FPN combines all four scales to make the coarse prediction.'],
    ['Boundary · Finest scale','A Sobel filter finds edges in the temporal features. The refinement head combines the finest boundary features with the coarse prediction and its edges.']
  ];
  select('.route',i=>{
    $('.pipe-flow').dataset.route=i;
    $('.method-note strong').innerHTML=notes[i][0];
    $('.method-note span').textContent=notes[i][1];
  });
})();
