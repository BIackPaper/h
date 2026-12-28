'use strict';
const glyphs={
nav:'M3 10 21 3l-7 18-3-8-8-3Z',
swap:'M7 3v17m-4-4 4 4 4-4m6 5V4m-4 4 4-4 4 4',
fork:'M4 3v5a3 3 0 0 0 6 0V3M7 3v18M19 3v18M19 3q-5 2-5 11h5',
train:'M8 3h8q4 0 4 4v9q0 2-3 2H7q-3 0-3-2V7q0-4 4-4ZM4 11h16M8 18l-3 3m11-3 3 3M8 14.5h.1m7.9 0h.1',
leaf:'M20 3C17 7 4 2 4 13s18 8 16-10ZM3 21 14 10',
bag:'M4 8h16l1 13H3L4 8ZM8 10V7a4 4 0 0 1 8 0v3',
cup:'M3 6h14v7a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 7h1a3 3 0 0 1 0 6h-1M3 21h15',
film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4M7 12h10',
walk:'M14 2a1.5 1.5 0 1 0 .01 0M6 12l2-4 5-1 3 5 4 1M13 7l-2 7 5 3v5m-5-8-2 5-4 2',
car:'M4 10l2-6h12l2 6M2 11q0-1 2-1h16q2 0 2 1v7H2ZM5 18v2m14-2v2M6 14h1m10 0h1',
target:'M12 4a8 8 0 1 0 .01 0M12 2v3m0 14v3M2 12h3m14 0h3M12 10a2 2 0 1 0 .01 0',

home:'M2.5 11 12 3l9.5 8M5 9v12h5v-7h4v7h5V9',
back:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7', close:'M6 6l12 12M18 6 6 18',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l5.5 5.5',
book:'M5 3H19v18l-7-5-7 5z',heart:'M12 21S2 15 2 8.6a5.4 5.4 0 0 1 10-2.9A5.4 5.4 0 0 1 22 8.6C22 15 12 21 12 21Z',
chat:'M21 11.4a9 8.5 0 0 1-9 8.6q-2.1 0-4-.8L3 21l1.2-5.1A9 8.6 0 1 1 21 11.4Z',
send:'M22 2 2 10l8.5 3.5L14 22zM10.5 13.5 22 2',person:'M16.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M3.5 21c0-9.5 17-9.5 17 0Z',
people:'M13.5 8A4 4 0 1 1 5.5 8a4 4 0 1 1 8 0M2 20q0-5 7.5-5T17 20zM17 4a4 4 0 0 1 0 8m2 3q4 1 3 5',
clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 6.5V12l4 2',
call:'M6.6 2.5c.7-.2 1.2.1 1.5.8L10 7.6c.2.7 0 1.2-.5 1.6l-2 1.7q2.1 4.1 5.8 5.6l1.5-2c.4-.5 1-.6 1.6-.4l4.4 2c.7.3.9.8.7 1.4-.5 2.8-2.3 4.7-5.6 4C9.7 20 4 14.3 2.5 8c-.7-3.2 1.1-5 4.1-5.5Z',
pad:'M5 5h.1m6.9 0h.1M19 5h.1M5 12h.1m6.9 0h.1m6.9 0h.1M5 19h.1m6.9 0h.1m6.9 0h.1',
del:'m2 12 6-8h14v16H8zm10-3 6 6m-6 0 6-6',lock:'M6 10V8a6 6 0 1 1 12 0v2M5 10h14v11H5zM12 14v3',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
star:'M12 2 15 8.7 22 9.5l-5.2 5 1.4 7-6.2-3.7-6.3 3.7 1.4-7L2 9.5l7-.8Z',
settings:'M2 6h4m5 0h11M2 18h11m5 0h4M11 6a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0m7 12a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0',
wifi:'M2 8a16 16 0 0 1 20 0M5.5 12a10.4 10.4 0 0 1 13 0M9 16a5 5 0 0 1 6 0m-3 3h.01',
full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',shrink:'M9 3v6H3m12-6v6h6m-6 12v-6h6m-12 6v-6H3',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
image:'M3 4h18v16H3zM3 16l6-6 7 7 3-3 2 2M17 9a1.35 1.35 0 1 1-2.7 0A1.35 1.35 0 1 1 17 9',
pin:'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0m-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
refresh:'M20 9a8.5 8.5 0 1 0 .3 6M20 4v5h-5',copy:'M9 8h11v13H9zM15 5V3H4v12h2',
news:'M6 5V3h15v16q0 2-2 2H5q-2 0-2-2V8h3v11m3-11h9m-9 4h9m-9 4h5',check:'m4 12 5 5L20 6',link:'M13 4h7v7m-1-6L9 15m0-10H4v15h15v-5',
guide:'M12 6Q6 2 2 5v14q4-3 10 1 6-4 10-1V5q-4-3-10 1v14',
bell:'M3 17h18l-2-3V9a7 7 0 1 0-14 0v5Zm7 3q2 3 4 0',
shield:'M12 2c3.6 2.5 6 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3ZM9 12h6m-3-3v6',
photo:'M8 5 9 3h6l1 2h5v15H3V5ZM16 12.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0'}
const icon=(k,size=21,fill=false)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='pad'?3.8:k==='wifi'?2.6:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[k]}"/></svg>`
const crest=`<svg aria-hidden="true" viewBox="0 0 100 100" fill="currentColor"><path d="M27 30h19l-5 4v15h18V34l-5-4h19l-5 4v31l5 4H54l5-4V53H41v12l5 4H27l5-4V34zM50 1Q52 16 65 18 52 20 50 31 48 20 35 18 48 16 50 1M50 73Q51 84 60 85 51 87 50 98 49 87 40 85 49 84 50 73"/><g id="sprig"><path d="M43 85Q7 76 12 36Q15 74 43 85M15 62Q4 57 2 43Q13 48 15 62M23 74Q8 74 3 61Q15 63 23 74M38 83Q21 88 14 78Q25 75 38 83M20 67Q15 57 23 45Q27 54 20 67M14 47Q8 36 20 25Q20 38 14 47M29 78Q20 72 25 61Q31 67 29 78"/></g><use href="#sprig" transform="translate(100 0) scale(-1 1)"/></svg>`
const apps={haven:'헤이븐',web:'인터넷',map:'지도',board:'게시판',moment:'모먼트',gallery:'갤러리',talk:'메신저',phone:'전화',activity:'활동 기록',sos:'비상연락망'}
function appIcon(a){
 const faces={
map:'<svg viewBox="0 0 100 100"><path fill="#a3dd80" d="M0 0h100v100H0Z"/><path fill="#57bef1" d="M-10 38L110 83v31L-10 68z"/><path fill="#ffcd65" d="M100 12 3 100h42l55-51Z"/><path stroke="white" stroke-width="8" d="m-5 40 110 42M27 110 109 36M22-2l-1 55"/><path fill="#f2485b" stroke="white" stroke-width="4" d="M56 12c-19 0-26 17-20 30l20 29 20-29c6-13-1-30-20-30Z"/><circle cx="56" cy="34" r="8.5" fill="white"/></svg>',
board:'<svg viewBox="0 0 100 100"><path d="M15 30q0-11 11-11h48q11 0 11 11v31q0 11-11 11H49L30 85V72h-4q-11 0-11-11Z" fill="white"/><path d="M32 36h36M32 50h22" fill="none" stroke="#3d67de" stroke-width="6" stroke-linecap="round"/><circle cx="73" cy="65" r="14" fill="#ffbb52"/><path stroke="#fff" stroke-width="4.5" stroke-linecap="round" d="M73 59v12m-6-6h12"/></svg>',

  haven:crest,
  web:'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#e5ffff" opacity=".19"/><g fill="none" stroke="white"><circle cx="50" cy="50" r="35" stroke-width="3.2"/><circle cx="50" cy="50" r="29" stroke-width="5" stroke-dasharray="1.4 4.67"/></g><g transform="rotate(40 50 50)"><path d="M50 13 61 50 39 50Z" fill="#ff5d68"/><path d="M50 87 61 50 39 50Z" fill="white"/><path d="M50 13V87L39 50Z" fill="#27265c" opacity=".18"/></g><circle fill="white" cx="50" cy="50" r="4.4"/></svg>',
  moment:'<svg viewBox="0 0 100 100"><path fill="#a6f6ed" d="M12 39 47 51 38 73Z"/><path fill="#d2fffb" d="m12 39 32 4-8-25 24 25-12 10Z"/><path fill="white" d="M36 18 58 39 74 30 90 40 75 41 60 61 39 73 49 52Z"/><path fill="#c1e7fb" d="m39 73 21-12-11-9Z"/><path fill="#fff1b5" d="M75 9q1.8 10.5 11 12-9.2 2-11 12-2-10-11-12 9-1.5 11-12Z"/><path d="M16 81q18-10 35-3t30-1" fill="none" stroke="#acfff1" stroke-width="3.8" stroke-linecap="round"/></svg>',
  gallery:`<svg viewBox="0 0 100 100">${['#ffb300','#ffc629','#a2c639','#2dd2a1','#43b5ff','#736bdf','#ea53ab','#ff6852'].map((c,i)=>`<rect style="mix-blend-mode:multiply" transform="rotate(${i*45} 50 50)" x="37.8" y="9" width="24.4" height="40.5" rx="12.2" fill="${c}" opacity=".88"/>`).join('')}</svg>`,
  talk:'<svg viewBox="0 0 100 100"><path d="M66 34c26 0 31 32 13 41l2 11-13-7c-26 4-40-26-17-41z" fill="#dfd9ff"/><path d="M45 15C4 15 3 52 21 64l-3 15 17-9c48 9 58-55 10-55" fill="white"/><g fill="#8464ea"><circle cx="30" cy="43" r="3.7"/><circle cx="44" cy="43" r="3.7"/><circle cx="58" cy="43" r="3.7"/></g></svg>',
  phone:'<svg viewBox="0 0 100 100" fill="white"><path d="M24 17Q33 12 37 19L45 35Q47 39 42 43L37 48Q45 60 53 63L59 56Q62 53 66 55L81 63Q89 68 81 78Q75 87 62 82Q30 70 18 39Q14 25 24 17Z"/></svg>',
  activity:'<svg viewBox="0 0 100 100"><path d="M26 20h49q5 0 5 5v58H28a10 10 0 0 1-10-10V29z" fill="#8e421c" opacity=".48"/><rect x="21" y="17" width="58" height="67" rx="8" fill="#fff4d9"/><path d="M29 76h48M29 80h48" stroke="#eec395" stroke-width="1.4"/><path d="M20 76V23q0-9 9-9h50v58H29q-6 0-9 4" fill="#fffdf6"/><path d="M33 14v58" stroke="#f4c89e" stroke-width="2"/><path d="M58 16h12v21l-6-5-6 5Z" fill="#bd4e36"/><g stroke="#d47c3a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="m43 49 6 6 16-15M15 31h11m-11 14h11m-11 14h11"/></g></svg>',
  sos:'<svg viewBox="0 0 100 100"><path fill="white" d="M50 13Q69 24 80 25V48Q79 72 50 87Q21 72 20 48V25Q36 23 50 13"/><path stroke="#ed4a57" stroke-width="10.5" stroke-linecap="round" d="M37 48h26M50 35v26"/></svg>'
 }
 return `<span class="appicon ico-${a}" aria-hidden="true">${faces[a]}</span>`
}
