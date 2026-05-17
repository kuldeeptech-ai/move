// Admin panel

const TMDB_KEY = '047b384bf3ae9b2d3427ff0940a4dadc'; // <-- replace with your TMDB v3 API key

const TMDB_IMG = 'https://image.tmdb.org/t/p/original';

if(localStorage.getItem('cs_admin') !== '1'){
    window.location.href = '/login.html';
}

function slugify(s){
    return (s || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g,'-')
        .replace(/^-|-$/g,'');
}

function getMovies(){
    return JSON.parse(localStorage.getItem('cs_movies') || '[]');
}

function saveMovies(a){
    localStorage.setItem('cs_movies', JSON.stringify(a));
}

document.getElementById('logoutBtn').onclick = () => {

    localStorage.removeItem('cs_admin');

    window.location.href = '/login.html';
};

const $ = id => document.getElementById(id);

// TMDB search

$('tmdbBtn').onclick = async () => {

    const q = $('tmdbInput').value.trim();

    if(!q) return;

    const box = $('tmdbResults');

    box.innerHTML =
        '<p style="color:var(--muted)">Searching...</p>';

    try{

        const r = await fetch(
            `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(q)}`
        );

        const data = await r.json();

        if(!data.results || !data.results.length){

            box.innerHTML =
                '<p style="color:var(--muted)">No results. Check your TMDB API key.</p>';

            return;
        }

        box.innerHTML = data.results.slice(0,12).map(m => `

            <div class="card" data-id="${m.id}">

                <img class="poster"
                     src="${m.poster_path ? TMDB_IMG + m.poster_path : 'https://via.placeholder.com/300x450?text=No+Image'}"
                     alt="${m.title}" />

                <div class="body">

                    <div class="title">${m.title}</div>

                    <div class="meta">
                        <span class="star">★ ${(m.vote_average || 0).toFixed(1)}</span>
                        <span>${(m.release_date || '').slice(0,4)}</span>
                    </div>

                </div>

            </div>

        `).join('');

        box.querySelectorAll('.card').forEach(c =>
            c.onclick = () => fillForm(c.dataset.id)
        );

    }catch(e){

        box.innerHTML =
            '<p class="error">TMDB request failed.</p>';
    }
};

async function fillForm(id){

    try{

        const [info, credits] = await Promise.all([

            fetch(
                `https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_KEY}`
            ).then(r => r.json()),

            fetch(
                `https://api.themoviedb.org/3/movie/${id}/credits?api_key=${TMDB_KEY}`
            ).then(r => r.json())

        ]);

        $('m_title').value =
            info.title || '';

        $('m_year').value =
            (info.release_date || '').slice(0,4);

        $('m_poster').value =
            info.poster_path
            ? TMDB_IMG + info.poster_path
            : '';

        $('m_backdrop').value =
            info.backdrop_path
            ? TMDB_IMG + info.backdrop_path
            : '';

        $('m_genre').value =
            (info.genres || [])
            .map(g => g.name)
            .join(', ');

        $('m_rating').value =
            (info.vote_average || 0).toFixed(1);

        $('m_desc').value =
            info.overview || '';

        $('m_cast').value =
            (credits.cast || [])
            .slice(0,6)
            .map(c => c.name)
            .join(', ');

        window.scrollTo({
            top:document.getElementById('movieForm').offsetTop - 80,
            behavior:'smooth'
        });

    }catch(e){

        alert('Could not fetch movie details');
    }
}

// Save movie

$('movieForm').onsubmit = (e) => {

    e.preventDefault();

    const m = {

        id: Date.now(),

        title: $('m_title').value.trim(),

        year: $('m_year').value.trim(),

        poster: $('m_poster').value.trim(),

        backdrop: $('m_backdrop').value.trim(),

        video: $('m_video').value.trim(),

        genre: $('m_genre').value.trim(),

        rating: $('m_rating').value.trim(),

        cast: $('m_cast').value.trim(),

        desc: $('m_desc').value.trim(),

        trending: $('m_trending').checked,
    };

    m.slug =
        slugify(m.title) + '-' + m.id;

    const list = getMovies();

    list.unshift(m);

    saveMovies(list);

    e.target.reset();

    renderAdmin();

    window.scrollTo({
        top:document.body.scrollHeight,
        behavior:'smooth'
    });
};

function renderAdmin(){

    const list = getMovies();

    $('adminGrid').innerHTML =
        list.length
        ? list.map(m => `

        <div class="card">

            <img class="poster"
                 src="${m.poster}"
                 alt="${m.title}" />

            <div class="body">

                <div class="title">
                    ${m.title}
                </div>

                <div class="meta">
                    <span class="star">★ ${m.rating || '-'}</span>
                    <span>${m.year || ''}</span>
                </div>

            </div>

            <button class="del" data-id="${m.id}">
                Delete
            </button>

        </div>

        `).join('')

        : '<p style="color:var(--muted)">No movies yet. Add one above.</p>';

    $('adminGrid')
        .querySelectorAll('.del')
        .forEach(b => b.onclick = (e) => {

            e.preventDefault();

            e.stopPropagation();

            if(!confirm('Delete this movie?'))
                return;

            saveMovies(
                getMovies().filter(x => x.id != b.dataset.id)
            );

            renderAdmin();
        });
}

renderAdmin();