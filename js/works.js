/* Six works. ratio = real shape of the file shown on the site.
   full: the site shows the full 15 s cut. shortIg: the Instagram reel is a shorter cut of it. */
const IG = 'https://www.instagram.com/nyx.aivideo/reel/';
const WORKS = [
  { id: 'torqa',  ratio: '16:9', dur: '0:30', fictional: true,  reel: IG + 'Dgj7qdrgJpn/' },
  { id: 'burger', ratio: '9:16', dur: '0:15', fictional: false, reel: IG + 'Dgj2ORcBNbL/' },
  { id: 'cherry', ratio: '9:16', dur: '0:15', fictional: false, full: true, shortIg: true, reel: IG + 'DgkvxYyPdtl/' },
  { id: 'pizza',  ratio: '16:9', dur: '0:15', fictional: false, full: true, shortIg: true, reel: IG + 'DgkynaGhSFd/' },
  { id: 'cafe',   ratio: '16:9', dur: '0:15', fictional: false, full: true, shortIg: true, reel: IG + 'Dgk1ggMhCp8/' },
  { id: 'volta',  ratio: '16:9', dur: '0:33', fictional: true,  reel: IG + 'Dgj_tP1h-xS/' }
];
