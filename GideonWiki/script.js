document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const nav = $('articleNav'), search = $('searchInput'), body = $('articleBody');
    const escape = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
    const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const slug = value => value.toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').trim().replace(/ +/g, '-');
    if (typeof wikiArticles === 'undefined') {
        nav.textContent = 'No se encontró data.js. Ejecutá build.ps1 para generar la Wiki.';
        return;
    }
    if (typeof marked !== 'undefined') marked.setOptions({gfm: true, breaks: true});
    $('articleCount').textContent = `${wikiArticles.length} artículos`;
    const groups = [...new Set(wikiArticles.map(a => a.category))];
    let activeId;

    function screen(id) {
        for (const name of ['welcomeScreen', 'articleView', 'mentionsView']) $(name).classList.toggle('hidden', name !== id);
    }
    function buildNav(matches) {
        nav.replaceChildren();
        for (const category of groups) {
            const articles = wikiArticles.filter(a => a.category === category && (!matches || matches.has(a.id)));
            if (!articles.length) continue;
            const group = document.createElement('div'); group.className = 'cat-group';
            const header = document.createElement('button'); header.className = 'cat-header open';
            header.type = 'button'; header.setAttribute('aria-expanded', 'true');
            header.innerHTML = `<span class="chevron">▸</span> ${escape(category)} <span class="cat-count">${articles.length}</span>`;
            const items = document.createElement('div'); items.className = 'cat-items open';
            header.onclick = () => {
                const open = header.classList.toggle('open');
                items.classList.toggle('open', open); header.setAttribute('aria-expanded', String(open));
            };
            for (const article of articles) {
                const link = document.createElement('button');
                link.type = 'button'; link.className = 'article-link'; link.dataset.doc = article.id;
                link.classList.toggle('active', article.id === activeId);
                link.textContent = article.title; link.onclick = () => navigate(article.id);
                items.append(link);
            }
            group.append(header, items); nav.append(group);
        }
    }
    function showArticle(id, section) {
        const article = wikiArticles.find(a => a.id === id);
        if (!article) return;
        activeId = id; screen('articleView');
        $('articleBadge').textContent = article.category;
        $('articleSource').textContent = `Fuente: ${article.source}`;
        const markdown = `# ${article.title}\n\n${article.body}`;
        body.innerHTML = typeof marked !== 'undefined' ? marked.parse(markdown) : `<pre>${escape(markdown)}</pre>`;
        const anchors = new Map();
        body.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(heading => {
            const base = slug(heading.textContent), count = anchors.get(base) ?? 0;
            heading.id = base + (count ? '-' + count : ''); anchors.set(base, count + 1);
        });
        nav.querySelectorAll('[data-doc]').forEach(link => link.classList.toggle('active', link.dataset.doc === id));
        $('mainContentArea').scrollTop = 0;
        if (section) {
            const target = [...body.querySelectorAll('[id]')].find(el => el.id === section || normalize(el.id) === normalize(section));
            target?.scrollIntoView({block: 'start'});
        }
    }
    function navigate(id, section) {
        const hash = '#doc=' + encodeURIComponent(id) + (section ? '&section=' + encodeURIComponent(section) : '');
        if (location.hash === hash) showArticle(id, section);
        else location.hash = hash;
    }
    function restore() {
        const params = new URLSearchParams(location.hash.slice(1));
        const id = params.get('doc');
        if (id) showArticle(id, params.get('section'));
        else { activeId = undefined; screen('welcomeScreen'); buildNav(); }
    }
    body.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (link?.getAttribute('href')?.startsWith('#') && !link.getAttribute('href').startsWith('#doc=')) {
            event.preventDefault();
            navigate(activeId, decodeURIComponent(link.getAttribute('href').slice(1)));
        }
    });
    function showResults(query, results) {
        screen('mentionsView');
        $('mentionsTitle').textContent = `${results.length} resultado${results.length === 1 ? '' : 's'} para “${query}”`;
        $('mentionsList').replaceChildren();
        for (const article of results) {
            const card = document.createElement('button'); card.className = 'mention-card'; card.type = 'button';
            const position = Math.max(0, normalize(article.body).indexOf(normalize(query)));
            const excerpt = article.body.slice(Math.max(0, position - 80), position + query.length + 160).replace(/\n/g, ' ');
            card.innerHTML = `<div class="mention-card-source">${escape(article.category)} · ${escape(article.source)}</div><div class="mention-card-title">${escape(article.title)}</div><div class="mention-card-excerpt">${escape(excerpt)}</div>`;
            card.onclick = () => { search.value = ''; buildNav(); navigate(article.id); };
            $('mentionsList').append(card);
        }
    }
    let timeout;
    search.addEventListener('input', () => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            const query = search.value.trim(), term = normalize(query);
            if (!term) { buildNav(); restore(); return; }
            const titleMatches = wikiArticles.filter(a => normalize(a.title).includes(term));
            const matches = titleMatches.length ? titleMatches : wikiArticles.filter(a => normalize(a.title + ' ' + a.body).includes(term));
            buildNav(titleMatches.length ? new Set(titleMatches.map(a => a.id)) : undefined);
            if (matches.length === 1) showArticle(matches[0].id);
            else showResults(query, matches);
        }, 200);
    });
    addEventListener('hashchange', restore);
    buildNav(); restore();
});
