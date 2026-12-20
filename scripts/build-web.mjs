// Copy the static web app into www/ for Capacitor. The GitHub Pages site is served from the repo root as-is.
import {cpSync,rmSync,mkdirSync} from 'node:fs';
const files=['index.html','styles.css','app.js','swing.js','analysis.js','world.js','ar.js','shotphys.js','weather.js','demos.js','play.js','privacy.html'];
rmSync('www',{recursive:true,force:true});mkdirSync('www');
for(const f of files)cpSync(f,'www/'+f);
cpSync('sites','www/sites',{recursive:true});
cpSync('vendor','www/vendor',{recursive:true});
console.log('www/ ready:',files.length,'files + sites/ + vendor/');
