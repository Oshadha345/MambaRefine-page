(() => {
  for (const group of document.querySelectorAll('[data-mr-switch]')) {
    const buttons = Array.from(group.querySelectorAll('button[data-mr-target]'));
    const panels = buttons.map(button => document.getElementById(button.dataset.mrTarget));
    if (!buttons.length || panels.some(panel => !panel)) continue;

    function select(index) {
      buttons.forEach((button, i) => {
        const selected = i === index;
        button.setAttribute('aria-pressed', String(selected));
        panels[i].hidden = !selected;
      });
    }

    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: buttons.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const target = (next + buttons.length) % buttons.length;
        buttons[target].focus();
        select(target);
      });
    });
    select(0);
    group.hidden = false;
  }
})();
