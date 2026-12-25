/* One version and complete offline inventory for both the page and worker.
   Increment VERSION on every release, even a CSS-only change. */
(function(root){
    'use strict';
    const VERSION='1.2.4';
    const FILES=Object.freeze([
      './index.html','./style.css','./data.js','./app.js','./state-core.js',
      './release.js','./pwa.js','./lucky.js','./lucky-core.js','./lucky.css',
      './cards.js','./card-core.js','./cards.css','./media.js','./media-core.js','./media.css','./sumvay-core.js','./sumvay.js','./sumvay.css','./tho-core.js','./tho.js','./tho.css','./album-core.js','./album.js','./album.css','./notes-core.js','./notes.js','./notes.css','./manifest.webmanifest',
      './assets/icon-180.png','./assets/favicon-48.png','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-maskable-512.png','./assets/fonts/playfair-vi.woff2','./assets/fonts/playfair-latin.woff2',
      './assets/hero.webp','./assets/card-mai.webp','./assets/card-red.webp',
      './assets/card-peach.webp','./assets/card-jade.webp','./assets/card-night.webp','./assets/card-tho.webp','./assets/card-lotus.webp','./assets/card-fuji.webp',
      './assets/tet-flowers.webp','./assets/tet-cake.webp','./assets/tet-lixi.webp','./assets/tet-family.webp','./assets/tet-market.webp','./assets/tet-lion.webp'
    ]);
    const prefix=scope=>'tet-nha-minh-2027::'+scope+'::';
    const api=Object.freeze({VERSION,FILES,prefix,cacheName:scope=>prefix(scope)+VERSION});
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.TetRelease=api;
})(typeof globalThis!=='undefined'?globalThis:this);
