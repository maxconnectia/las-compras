/* Autocompletar (mismo comportamiento que el de Ordena, con los colores de esta app).
   Autocompletar.vincular(input, () => ['sugerencia', ...]) ; Autocompletar.memoria(clave) -> { guardar, lista } */
(function () {
  const CSS = '.ac-caja{position:relative}' +
    '.ac-lista{position:absolute;z-index:30;margin:4px 0 0;padding:4px;list-style:none;background:var(--card,#fff);border:1.5px solid var(--ln,#f8dbe6);border-radius:14px;box-shadow:0 10px 24px rgba(60,20,35,.2)}' +
    '.ac-lista button{display:block;width:100%;min-height:46px;margin:0;text-align:left;padding:8px 12px;border:0;background:transparent;border-radius:10px;font:600 17px/1.2 inherit;font-family:inherit;color:var(--tx,#3a2430);cursor:pointer}' +
    '.ac-lista button:active,.ac-lista button:hover{background:var(--bg,#fff3f7)}';
  const sin = t => String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  // primero las que empiezan así, luego las que lo contienen; respeta el orden de la fuente (más usadas primero)
  function filtrar(lista, texto, max) {
    const q = sin(texto), pre = [], con = [], vistos = new Set();
    for (const v of lista) {
      const k = sin(v);
      if (!k || k === q || vistos.has(k) || !k.includes(q)) continue;
      vistos.add(k); (k.startsWith(q) ? pre : con).push(v);
    }
    return pre.concat(con).slice(0, max);
  }
  function vincular(input, fuente) {
    if (input._ac) return; input._ac = true;
    if (!document.getElementById('ac-css')) { const st = document.createElement('style'); st.id = 'ac-css'; st.textContent = CSS; document.head.append(st); }
    input.setAttribute('autocomplete', 'off');
    let ul = null, eligiendo = false, espera = 0;
    const cerrar = () => { if (ul) { ul.remove(); ul = null; } };
    function mostrar() {
      clearTimeout(espera); cerrar(); if (eligiendo || !sin(input.value)) return;
      const r = filtrar(fuente(), input.value, 6); if (!r.length) return;
      const caja = input.parentNode; caja.classList.add('ac-caja');
      ul = document.createElement('ul'); ul.className = 'ac-lista'; ul.setAttribute('role', 'listbox');
      for (const v of r) {
        const li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.textContent = v;
        b.addEventListener('pointerdown', e => e.preventDefault());
        b.addEventListener('click', () => { input.value = v; cerrar(); eligiendo = true; input.dispatchEvent(new Event('input', { bubbles: true })); eligiendo = false; });
        li.append(b); ul.append(li);
      }
      caja.append(ul);
      ul.style.top = (input.offsetTop + input.offsetHeight) + 'px'; ul.style.left = input.offsetLeft + 'px'; ul.style.width = input.offsetWidth + 'px';
    }
    input.addEventListener('input', mostrar); input.addEventListener('focus', mostrar);
    input.addEventListener('blur', () => { espera = setTimeout(cerrar, 150); });
    input.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') cerrar(); });
  }
  function memoria(clave) {
    const k = 'ac:' + clave;
    const leer = () => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
    return {
      guardar(v) {
        v = String(v == null ? '' : v).trim(); if (!v) return;
        const l = leer(), x = l.find(y => sin(y.v) === sin(v));
        if (x) { x.n++; x.v = v; } else l.push({ v, n: 1 });
        l.sort((a, b) => b.n - a.n);
        try { localStorage.setItem(k, JSON.stringify(l.slice(0, 300))); } catch (e) { }
      },
      lista: () => leer().map(x => x.v)
    };
  }
  window.Autocompletar = { vincular, memoria, sin };
})();
