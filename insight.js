const insightList = document.querySelector('#insight-list');
fetch('/api/insights').then(response => { if (!response.ok) throw new Error('Unable to load'); return response.json(); }).then(posts => {
  if (!posts.length) { insightList.innerHTML = '<p class="insight-empty">Belum ada insight yang dipublikasikan.</p>'; return; }
  insightList.replaceChildren(...posts.map(post => {
    const card = document.createElement('article'); card.className = 'insight-card';
    const date = document.createElement('time'); date.dateTime = post.published_at || ''; date.textContent = post.published_at ? new Date(post.published_at).toLocaleDateString('id-ID') : '';
    const title = document.createElement('h2'); const link = document.createElement('a'); link.href = `/insight/${encodeURIComponent(post.slug)}`; link.textContent = post.title; title.append(link);
    const description = document.createElement('p'); description.textContent = post.description;
    const author = document.createElement('p'); author.className = 'byline'; author.textContent = post.author_name || '';
    card.append(date, title, description, author); return card;
  }));
}).catch(() => { insightList.innerHTML = '<p class="insight-empty">Insight belum dapat dimuat. Silakan coba kembali nanti.</p>'; });
