// CineStream main app

const TMDB_KEY = '047b384bf3ae9b2d3427ff0940a4dadc'; // <-- replace with your TMDB v3 API key

const TMDB_IMG = 'https://image.tmdb.org/t/p/original';

function slugify(s){
    return (s || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g,'-')
        .replace(/^-|-$/g,'');
}

function getMovies(){
    return JSON.parse(localStorage.getItem('cs_movies') || '[]');
}

function saveMovies(arr){
    localStorage.setItem('cs_movies', JSON.stringify(arr));
}

// Seed demo movies if empty

function seedIfEmpty(){

    if(getMovies().length) return;

    const seed = [

        {
            title:'Inception',
            year:'2010',
            rating:'8.8',
            genre:'Action, Sci-Fi',

            poster:'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',

            backdrop:'https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg',

            video:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',

            cast:'Leonardo DiCaprio, Joseph Gordon-Levitt',

            desc:'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.',

            trending:true
        },

        {
            title:'Interstellar',
            year:'2014',
            rating:'8.6',
            genre:'Adventure, Drama, Sci-Fi',

            poster:'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',

            backdrop:'https://image.tmdb.org/t/p/original/pbrkL804c8yAv3zBZR4QPEafpAR.jpg',

            video:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',

            cast:'Matthew McConaughey, Anne Hathaway',

            desc:'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\\s survival.',

            trending:true
        },

        {
            title:'The Dark Knight',
            year:'2008',
            rating:'9.0',
            genre:'Action, Crime, Drama',

            poster:'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',

            backdrop:'https://image.tmdb.org/t/p/original/hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg',

            video:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',

            cast:'Christian Bale, Heath Ledger',

            desc:'When the menace known as the Joker wreaks havoc on Gotham, Batman must accept one of the greatest psychological tests of his ability to fight injustice.',

            trending:true
        },

        {
            title:'Dune',
            year:'2021',
            rating:'8.0',
            genre:'Adventure, Sci-Fi',

            poster:'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',

            backdrop:'https://image.tmdb.org/t/p/original/jYEW5xZkZk2WTrdbMGAPFuBqbDc.jpg',

            video:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',

            cast:'Timothée Chalamet, Zendaya',

            desc:'Feature adaptation of Frank Herbert\\'s science fiction novel about the son of a noble family entrusted with the protection of the most valuable asset in the galaxy.',

            trending:false
        }

    ];

    saveMovies(
        seed.map(m => ({
            ...m,
            id:Date.now() + Math.random(),
            slug:slugify(m.title)
        }))
    );
}

seedIfEmpty();

// Card renderer (exposed for movie.html)

window.CSCard = function(m){

    return `
    <a class="card" href="/movie.html?id=${encodeURIComponent(m.slug)}">

        <img class="poster"
             src="${m.poster}"
             alt="${m.title}"
             loading="lazy" />

        <div class="body">

            <div class="title">${m.title}</div>

            <div class="meta">
                <span class="star">★ ${m.rating || '-'}</span>
                <span>${m.year || ''}</span>
            </div>

        </div>

    </a>
    `;
};

// Only run home logic on index.html

if(document.getElementById('hero')){

    const movies = getMovies();

    const trending = movies.filter(m => m.trending);

    const heroPool = (trending.length ? trending : movies).slice(0,5);

    let heroIdx = 0;

    const heroBg = document.getElementById('heroBg');

    const heroTitle = document.getElementById('heroTitle');

    const heroDesc = document.getElementById('heroDesc');

    const heroMeta = document.getElementById('heroMeta');

    const heroPlay = document.getElementById('heroPlay');

    const heroInfo = document.getElementById('heroInfo');

    const heroDots = document.getElementById('heroDots');

    function renderHero(i){

        const m = heroPool[i];

        if(!m) return;

        heroBg.style.opacity = 0;

        setTimeout(() => {

            heroBg.style.backgroundImage =
                `url(${m.backdrop || m.poster})`;

            heroBg.style.opacity = 1;

        },300);

        heroTitle.textContent = m.title;

        heroDesc.textContent = m.desc || '';

        heroMeta.innerHTML =
            `<span>⭐ ${m.rating || 'N/A'}</span>
             <span>${m.year || ''}</span>
             <span>${m.genre || ''}</span>`;

        const url =
            `/movie.html?id=${encodeURIComponent(m.slug)}`;

        heroPlay.href = url;

        heroInfo.href = url;

        [...heroDots.children].forEach((d,k) =>
            d.classList.toggle('active', k === i)
        );
    }

    heroDots.innerHTML =
        heroPool.map((_,i)=>
            `<button data-i="${i}"></button>`
        ).join('');

    heroDots.querySelectorAll('button').forEach(b =>
        b.addEventListener('click', () => {

            heroIdx = +b.dataset.i;

            renderHero(heroIdx);

        })
    );

    if(heroPool.length){

        renderHero(0);

        setInterval(() => {

            heroIdx = (heroIdx + 1) % heroPool.length;

            renderHero(heroIdx);

        },4000);
    }

    document.getElementById('trendingGrid').innerHTML =
        (trending.length ? trending : movies)
        .slice(0,8)
        .map(window.CSCard)
        .join('');

    document.getElementById('allGrid').innerHTML =
        movies.map(window.CSCard).join('');

    // Search

    const searchInput =
        document.getElementById('searchInput');

    const searchSection =
        document.getElementById('searchSection');

    const searchGrid =
        document.getElementById('searchGrid');

    searchInput.addEventListener('input', () => {

        const q =
            searchInput.value.trim().toLowerCase();

        if(!q){

            searchSection.classList.add('hidden');

            return;
        }

        const res = movies.filter(m =>
            (m.title || '')
            .toLowerCase()
            .includes(q) ||

            (m.genre || '')
            .toLowerCase()
            .includes(q)
        );

        searchSection.classList.remove('hidden');

        searchGrid.innerHTML =
            res.length
            ? res.map(window.CSCard).join('')
            : '<p style="color:var(--muted)">No results.</p>';
    });
}

// Loader

window.addEventListener('load', () => {

    const l = document.getElementById('loader');

    if(l){

        setTimeout(() => l.classList.add('hide'));

        setTimeout(() => l.remove(), 600);

    }
});