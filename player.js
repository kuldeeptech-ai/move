// Universal player

window.CSPlayer = {

    mount(container, url){

        container.innerHTML = '';

        if(!url){

            container.innerHTML =
                '<p style="color:#fff;padding:2rem;text-align:center">No video source.</p>';

            return;
        }

        const lower = url.toLowerCase();

        if(lower.includes('.m3u8')){

            const video = document.createElement('video');

            video.controls = true;
            video.autoplay = true;
            video.playsInline = true;

            container.appendChild(video);

            if(window.Hls && Hls.isSupported()){

                const hls = new Hls();

                hls.loadSource(url);

                hls.attachMedia(video);

            }else if(video.canPlayType('application/vnd.apple.mpegurl')){

                video.src = url;

            }else{

                container.innerHTML =
                    '<p style="color:#fff;padding:2rem;text-align:center">HLS not supported.</p>';
            }

            return;
        }

        if(/\.(mp4|webm|ogg)(\?|$)/i.test(lower)){

            const video = document.createElement('video');

            video.src = url;

            video.controls = true;

            video.autoplay = true;

            video.playsInline = true;

            container.appendChild(video);

            return;
        }

        // Fallback: iframe (YouTube, Vimeo, embed links, etc.)

        const iframe = document.createElement('iframe');

        iframe.src = url;

        iframe.allow =
            'autoplay; encrypted-media; picture-in-picture; fullscreen';

        iframe.allowFullscreen = true;

        container.appendChild(iframe);
    }
};