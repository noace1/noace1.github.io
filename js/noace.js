/* Matery additions. All searches and interactions stay in this browser. */
(() => {
  'use strict';
  const all = (s, el = document) => Array.from(el.querySelectorAll(s));
  const $one = (s, el = document) => el.querySelector(s);
  const dots = all('.scene-dots button');
  const skies = all('.landscapes img');
  dots.forEach((button, i) => button.addEventListener('click', () => {
    dots.forEach((dot, j) => {
      dot.setAttribute('aria-pressed', String(i === j));
      skies[j].classList.toggle('selected', i === j);
    });
  }));
  const random = $one('#random-post');
  if (random) {
    const urls = JSON.parse(random.dataset.urls);
    random.addEventListener('click', () => {
      let prev;
      try { prev = sessionStorage.getItem('last-read'); } catch {}
      const pool = urls.length > 1 ? urls.filter(url => url !== prev) : urls;
      const uri = pool[Math.floor(Math.random() * pool.length)];
      random.setAttribute('href', uri);
      try { sessionStorage.setItem('last-read', uri); } catch {}
    });
  }
  const filters = all('[data-kind]');
  const empty = $one('.filter-empty');
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    let shown = 0;
    all('#articles .article').forEach(card => {
      const matches = all('.post-category', card).some(c => c.textContent.trim() === btn.dataset.kind);
      card.hidden = Boolean(btn.dataset.kind) && !matches;
      if (!card.hidden) shown++;
    });
    if (empty) {
      empty.hidden = shown > 0 || !btn.dataset.kind;
      if (!empty.hidden) {
        $one('p', empty).textContent = btn.dataset.caption;
        const sectionLink = $one('.section-link', empty);
        sectionLink.href = btn.dataset.url;
        sectionLink.textContent = '「' + btn.dataset.kind + '」暂时还没有文章';
      }
    }
  }));
  $one('.filter-empty button')?.addEventListener('click', () => {
    filters[0].click();
    filters[0].focus({preventScroll:true});
  });
  const current = location.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
  all('.nav-item > a, .m-nav-item > a').forEach(a => {
    const link = a.pathname.replace(/\/$/, '');
    if (current === link || (link && current.startsWith(link + '/'))) a.setAttribute('aria-current', 'page');
  });
  $one('.sidenav-trigger')?.setAttribute('aria-label', '打开菜单');
  $one('#backTop a')?.setAttribute('aria-label', '回到顶部');
  const panel = $one('#searchModal');
  const trigger = $one('a[href="#searchModal"]');
  const input = $one('#find-post');
  if (!panel || !trigger || !input) return;
  trigger.setAttribute('aria-label', '搜索');
  const info = $one('.result-info', panel);
  const list = $one('.results', panel);
  let posts;
  function showResults() {
    if (!posts) return;
    const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const selected = posts.filter(p => {
      const s = [p.title, ...p.tags, p.text].join(' ').toLowerCase();
      return terms.every(word => s.includes(word));
    });
    list.replaceChildren();
    info.textContent = !terms.length ? '最近更新' : selected.length ? '找到 ' + selected.length + ' 篇文章' : '没有找到相关文章，换个词试试。';
    for (const post of selected) {
      const a = document.createElement('a');
      a.href = post.url;
      const title = document.createElement('strong');
      title.textContent = post.title;
      const detail = document.createElement('span');
      const pos = terms.length ? post.text.toLowerCase().indexOf(terms[0]) : 0;
      const start = Math.max(0, pos - 18);
      detail.textContent = (start ? '…' : '') + post.text.slice(start, start + 62) + (post.text.length > start + 62 ? '…' : '');
      a.append(title, detail);
      list.appendChild(a);
    }
  }
  async function openSearch() {
    input.focus();
    input.select();
    if (!posts) {
      info.textContent = '正在读取文章…';
      try {
        const res = await fetch(panel.dataset.index);
        if (!res.ok) throw new Error();
        posts = await res.json();
      } catch {
        info.textContent = '暂时读不到搜索索引，请从归档浏览文章。';
        return;
      }
    }
    showResults();
  }
  input.addEventListener('input', showResults);
  input.addEventListener('keydown', e => {
    if (!e.isComposing && e.key === 'Enter') list.querySelector('a')?.click();
  });
  window.jQuery(() => {
    const modal = window.M.Modal.getInstance(panel);
    if (modal) {
      modal.options.onOpenEnd = openSearch;
      modal.options.onCloseEnd = () => trigger.focus({preventScroll:true});
    }
  });
})();
