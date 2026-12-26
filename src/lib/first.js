document.documentElement.classList.add('js');
try { if (localStorage.tone === 'night') { document.documentElement.classList.add('night'); document.querySelector('[name=theme-color]').content = '#000000'; } } catch {}
