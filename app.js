'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const panel=$('#screen'), modal=$('#dialog')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const id=(s,l=10)=>Number.isInteger(+s)&&+s>=0&&+s<l?+s:0
const art=(name)=>'assets/'+name+'.webp'
const placeArt=(i,phase='day')=>'p'+String(i).padStart(2,'0')+phase
const img=(name,alt='',cl='')=>`<img src="${art(name)}" alt="${esc(alt)}" loading="lazy" class="${cl}" draggable="false">`
const photo=(key,cl='',alt='')=>`<span class="picture ${cl} ${/^p\d/.test(key)?'land':''}">${img(key,alt)}</span>`
const go=(path,html,cl='',label='')=>`<a href="#${esc(path)}" class="${cl}" ${label?'aria-label="'+esc(label)+'"':''}>${html}</a>`
const action=(cmd,html,cl='',label='')=>`<button type="button" data-do="${esc(cmd)}" class="${cl}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''}>${html}</button>`
const icoBtn=(cmd,key,label,cl='')=>action(cmd,icon(key),cl+' icon',label)
const avatar=(i,sz=46)=>`<span class="avatar face${i}" style="--sz:${sz}px">${img('a'+i,'')}</span>`
const key='haven-pad-ko-1'
function storage(){try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}}
const defaults=()=>({wall:'dusk',bright:100,read:[],liked:[],saved:[],kept:[],fav:[],stories:[],comments:{},chats:{},rounds:{},memories:{},phoneCounts:{},calls:[],seen:[],notes:false,activities:[],activitySeq:0})
let state=storage()
const oldMessenger=!Array.isArray(state.activities)&&!!state.chats
state={...defaults(),...state}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('이 브라우저에서는 이번에만 기록이 유지돼요.')}}
function flip(arr,v){const a=state[arr];if(a.includes(v))a.splice(a.indexOf(v),1);else a.push(v);save()}
let timer
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2200)}
const clockStart=Date.now()
const lastActivityTime=state.activities.at(-1)?.time
const clockMinute=/^\d\d:\d\d$/.test(lastActivityTime)?Number(lastActivityTime.slice(0,2))*60+Number(lastActivityTime.slice(3)):18*60+42
function timeNow(){const mins=clockMinute+Math.floor((Date.now()-clockStart)/60000);return String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')}
const wallOpts=[['dusk','테라스의 노을'],['manor','본관 분수대'],['sky','마법 도시'],['rose','강 건너 일몰'],['p20night','밤의 온실'],['p06day','도서실']]
function wallpaper(){
 if(!wallOpts.some(([k])=>k===state.wall)&&!/^p[0-4]\d(day|sun|night)$/.test(state.wall))state.wall='dusk'
 const bg=$('#wall')
 bg.style.backgroundImage=`url("${art(state.wall)}")`
 bg.classList.toggle('bannerwall',state.wall.startsWith('p'))
 bg.classList.toggle('firstEvening',state.wall==='dusk')
 $('#dim').style.opacity=(100-state.bright)/110
}
const itemOrder=[2,1,4,7,6,0,3,5,8,9]
function unread(){return [2,1,4].filter(i=>!state.read.includes(i))}
const badge=n=>n?`<b class="badge">${n}</b>`:''
function topBar(home){
 return `<div class="brand">${go('home',crest+'<span>HAVEN</span>','','홈 화면')}${home?'':`<small data-time>${timeNow()}</small>`}</div>
 <div class="signals">${action('settings',icon('wifi',20)+'<b>100%</b><span class="battery"></span>','signalset','연결 및 디스플레이 설정')}
 ${document.fullscreenEnabled?icoBtn('full',document.fullscreenElement?'shrink':'full','전체 화면 전환'):''}
 ${icoBtn('settings','settings','빠른 설정')}</div>`
}
function homePage(){
 const i=unread()[0],newMessage=i!==undefined
 const notice=newMessage?go('talk/'+i,`<span class="notifyImg">${avatar(i,54)}${appIcon('talk')}</span><span class="notificationCopy"><span><b>${staff[i].name}</b><small>${i===2?'방금':i===1?'3분 전':'8분 전'}</small></span><span>${staff[i].hi}</span></span>`,'notification'):
 go('web/read/3',appIcon('web')+'<span class="notificationCopy"><span><b>오늘의 소식</b><small>문화</small></span><span>오늘 저녁, 강 위로 별을 띄우는 12분</span></span>','notification')
 return `<div class="desktop">
 <div class="homeGroup"><div class="bigTime" data-time>${timeNow()}</div>
 <div class="date"><span>5월 23일 토요일</span><span></span><b>${icon('sun',22)} 23°</b></div>
 ${notice}</div>
 <nav class="dock" aria-label="앱">${Object.entries(apps).map(([a,label])=>go(a,`<span class="dApp">${appIcon(a)}${a==='talk'?badge(unread().length):a==='haven'&&!state.notes?badge(1):''}</span><span>${label}</span>`,'dockitem d-'+a,label)).join('')}</nav></div>`
}
function win(content,title,tabs='',extra=''){
 return `<div class="appwindow ${app}"><div class="titlebar"><div class="titleleft">${icoBtn('back','back','뒤로 가기')}${go(app,appIcon(app)+'<b>'+esc(title)+'</b>','appname')}</div>${tabs}
 <div class="titleright">${extra}${go('home',icon('home',22),'icon','홈으로')}</div></div>
 <div class="inside" id="scroll">${content}</div></div>`
}
function tabs(data,active){return '<nav class="tabs">'+data.map(([path,n])=>go(path,n,path===active?'on':'')).join('')+'</nav>'}
function staffCard(i){const p=staff[i];return go('haven/who/'+i,`${photo('a'+i,'staffpic')}<div><b>${p.name}</b><span>${p.role} · ${p.race}</span></div>`,'staffcard')}
function directoryLinks(i){return `<div class="contactbar">${go('talk/'+i,icon('chat')+'메시지','primary')+action('call/'+i,icon('call',18)+'내선 '+staff[i].ext,'ghost')+go('moment/user/'+i,icon('photo',19)+'모먼트','ghost')}</div>`}
function who(i){
 const p=staff[i]
 return `<div class="profile" style="--person:${p.color}"><button type="button" class="profileArt person${i}" data-do="zoom/a${i}" aria-label="${p.name} 원화 크게 보기">${img('a'+i,p.name)}<span>${p.en}</span></button>
 <div class="profileBody"><div class="eyeline">${p.role} &nbsp; / &nbsp; ${p.race}</div><h1>${p.name}<small>${p.en}</small></h1>
 <blockquote>“${p.quote}”</blockquote>${directoryLinks(i)}
 <div class="profileStat"><div>나이<b>${p.years.toLocaleString('ko-KR')}세</b></div><div>외견<b>${p.age}세</b></div><div>${i===6?'직립 키':'키'}<b>${p.height}cm</b></div></div>
 <p>${p.bio}</p><h3>종족과 능력</h3><p>${p.ability}</p><h3>좋아하는 것</h3><p>${p.hobby}</p>
 <div class="links">${go('web/wiki/'+(p.race==='흑룡'?9:species.findIndex(s=>p.race.includes(s[0])||s[0].includes(p.race))),icon('guide',17)+'공존백과')+go('gallery/view/'+p.room+'/day',icon('image',17)+'공개한 방 사진')}</div>
 </div></div><div class="jRead">${go('haven/staff',icon('people',20)+'직원 명부로','miniLink')}${activityLog.resumeBtn('who-'+i)}</div>`
}
const groupTabs=[['haven','오늘'],['haven/staff','직원 명부'],['haven/info','생활 안내'],['haven/places','시설 안내']]
const dayList=[['18:00','입소 상담','상담실',13],['18:40','내 방 둘러보기','개인생활실',0],['19:00','저녁 식사','식당',16],['20:10','강변 등불제 관람','테라스',32]]
function guide(n){const [title,a,b,j]=advice[n];return `<article class="guidePage"><div class="eyeline">헤이븐 생활 안내</div><h1>${title}</h1><p>${a}</p><p>${b}</p>
 ${go('talk/'+j,avatar(j)+`<span><strong>${staff[j].name}</strong><small>${staff[j].role}에게 문의하기</small></span>`+icon('chat'),'guideContact')}</article>`}
function haven(){
 let active='haven',c=''
 if(sub==='staff'||sub==='who'){
 active='haven/staff'
 c=sub==='who'?who(id(arg)):`<div class="heading"><div><small>직원 명부</small><h1>함께 지낼 사람들</h1></div><span>10명</span></div><div class="staffgrid">${staff.map(p=>staffCard(p.i)).join('')}</div>`
 }else if(sub==='places'){
 active='haven/places'
 c=`<div class="heading"><h1>시설 안내</h1></div><div class="floorList">${floors.map(([title,nums],j)=>`<section>${photo(placeArt(nums[0]))}<div><h3>${title}</h3>${j===6?'<small>직원 전용 · 공개된 사진만 열람할 수 있어요.</small>':''}<div class="links">${nums.map(n=>go('gallery/view/'+n+'/day',places[n])).join('')}</div></div></section>`).join('')}</div>`
 }else if(sub==='info'){
 active='haven/info'
 c=`<div class="infoLayout"><div class="infotabs"><h2>생활 안내</h2>${advice.map((g,i)=>go('haven/info/'+i,g[0]+icon('next',16),i===id(arg,advice.length)?'picked':'')).join('')}</div>${guide(id(arg,advice.length))}</div>`
 }else{
 state.notes=true;save()
 c=`<div class="heroH">${photo('manor')}<div><small>5월 23일 토요일 &nbsp; · &nbsp; 입소 첫날</small><h1>헤이븐에 오신 걸 환영해요.</h1>${go('haven/info','첫날 생활 안내','whiteBtn')}</div></div>
 <div class="today"><section><h2>오늘의 일정</h2>${dayList.map(([t,n,l,i],j)=>go('gallery/view/'+i+'/'+(j===3?'night':'sun'),`<time>${t}</time><b>${n}</b><small>${l}</small>${icon('next',16)}`,'dayrow '+(j===1?'current':''))).join('')}</section>
 <section><h2>전담 보호사</h2><div class="personline">${go('haven/who/2',avatar(2,54)+'<div><b>루엘</b><small>토끼수인 · 내선 201</small></div>','rowlink')+go('talk/2',icon('chat'),'round','루엘에게 메시지')+action('call/2',icon('call',19),'round','루엘에게 전화')}</div>
 <h3 class="dinner">오늘의 저녁</h3>${go('talk/6',`<div class="menu">${photo('p16sun')}<div><b>허브 로스트와 단호박 수프</b><small>19시 · 나디르에게 식사 문의</small></div></div>`)}</section></div>
 <h2>알림장</h2><div class="newsboard">${go('web/read/3',icon('star')+'오늘 저녁 테라스에서 등불을 관람할 수 있어요.'+icon('next',17))+go('haven/info/1',icon('pin')+'정문 밖으로 나갈 땐 동행을 신청해 주세요.'+icon('next',17))+go('web/site/1',icon('guide')+'헤이븐을 운영하는 마르센 재단을 소개합니다.'+icon('next',17))}</div>`
 }
 return win(`<div class="wrap">${c}</div>`,'헤이븐',tabs(groupTabs,active))
}
function gallery(){
 let c
 if(sub==='view'){
 const n=id(arg,48),period=['day','sun','night'].includes(last)&&!(n>=36&&last==='sun')?last:'day',artId=placeArt(n,period)
 const phaseNames=['낮','해질녘','야간 점등']
 if(n>=35)phaseNames[0]='점등'
 if(n>=35||[1,31,34].includes(n))phaseNames[2]='소등'
 if(staff.some(p=>p.room===n))phaseNames[2]='야간 무드등'
 const floor=floors.findIndex(t=>t[1].includes(n))
 const list=floors[floor][1],j=list.indexOf(n)
 c=`<div class="photoPage"><div class="heading"><div>${go('gallery/floor/'+floor,floorOf(n),'eyeline')}<h1>${places[n]}</h1></div><div class="switches">${['day','sun','night'].map((v,j)=>j===1&&n>=36?'':go('gallery/view/'+n+'/'+v,phaseNames[j],period===v?'picked':'')).join('')}</div></div>
 <div class="viewer">${action('zoom/'+artId,img(artId,places[n]),'fullimg','사진 확대')}
 ${go('gallery/view/'+list[(j-1+list.length)%list.length]+'/'+period,icon('back'),'prev','이전 공간')}
 ${go('gallery/view/'+list[(j+1)%list.length]+'/'+period,icon('next'),'next','다음 공간')}</div>
 <div class="phototext"><p>${placeNotes[n]||'직원이 공유한 생활관 사진이에요. 개인실을 방문하려면 주인의 초대가 필요합니다.'}</p>${action('wall/'+artId,icon('image',18)+(artId===state.wall?'배경화면 사용 중':'배경화면으로 설정'),'primary')}</div>
 <div class="jRead">${go('gallery/floor/'+floor,icon('grid',18)+'같은 구역의 사진','miniLink')}${activityLog.resumeBtn('photo-'+artId)}</div></div>`
 }else{
 const f=sub==='floor'?id(arg,floors.length):-1
 const ns=f<0?floors.flatMap(x=>x[1]):floors[f][1]
 c=`<div class="heading"><h1>헤이븐 앨범</h1><span>${f<0?'48곳 · 132장':ns.length+'곳'}</span></div>
 <div class="switches album">${go('gallery','전체',f<0?'picked':'')+floors.map(([l],i)=>go('gallery/floor/'+i,l,i===f?'picked':'')).join('')}</div>
 <div class="albums">${ns.map(n=>go('gallery/view/'+n+'/day',photo(placeArt(n))+`<div><b>${places[n]}</b><small>${n>=36?'2':'3'}장</small></div>`)).join('')}</div>`
 }
 return win(`<div class="wrap">${c}</div>`,'갤러리','',icoBtn('settings','settings','배경화면 설정'))
}

const adDest={crack:'https://crack.wrtn.ai/',curator:'https://crack.wrtn.ai/detail/69cce30d3a090fa1552abab1?search_id=4e27b71c-2116-4428-bacf-951dfac7e226'}
function ads(){
 return `<section class="ads" aria-label="광고">
 <a href="${adDest.crack}" class="crackAd" aria-label="광고 · 크랙 새 탭에서 열기" target="_blank" rel="noopener noreferrer sponsored">
 <span class="sponsor">광고</span><span class="crackLogo"><i></i>크랙</span><div class="adBubbles"><i></i><i>•••</i></div><strong>상상하던 세계가<br>대화로 열린다</strong><span class="adCTA">크랙에서 시작하기</span></a>
 <a class="curAd" href="${adDest.curator}" aria-label="광고 · 환생의 큐레이터 새 탭에서 열기" target="_blank" rel="noopener noreferrer sponsored">
 <div class="curTop"><span>크랙 &nbsp; · &nbsp; 판타지</span><span>광고</span></div><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/curator.webp"><img src="assets/curator.gif" alt="환생의 큐레이터" loading="lazy"></picture><div class="curFoot"><strong>다음 생의 조건을 뽑아 볼까요?</strong><span>첫 주사위 굴리기</span></div></a></section>`
}
const webLink=(a,type='')=>go('web/read/'+a.i,`${photo(a.img,"",newsCaptions[a.i])}<div><span class="meta">${a.category} &nbsp; · &nbsp; ${a.date}</span><h3>${esc(a.title)}</h3><p>${a.deck}</p></div>`,'storylink '+type)
const noResults=(s,link,txt)=>`<div class="blank">${icon('book',29)}<p>${esc(s)}</p>${go(link,txt,'ghost')}</div>`
const webCats=['전체','사회','지역','생활','문화','교통','과학']
const newCoach='<figure class="seatMap"><header><b>강변선 신형 객차 배치도</b><label><input type="checkbox">가운데 좌석 6개 접기</label></header><div class="trainbody" aria-hidden="true"><i></i><i></i><i class="fold"></i><i class="fold"></i><i class="fold"></i><i class="fold"></i><i class="fold"></i><i class="fold"></i><i></i><i></i><span class="walk">통로</span><span class="space">긴 몸을 위한 공간</span></div><figcaption>민트색 좌석을 위로 접으면 라미아 승객이 꼬리를 길게 펼 수 있어요.</figcaption></figure>'
const reading=i=>{
 const a=articles[i],like=state.kept.includes(i)
 return `<article class="article"><div class="eyeline">${go('web','시티데일리')} &nbsp; / &nbsp; ${go('web/cat/'+webCats.indexOf(a.category),a.category)}</div><h1>${a.title}</h1><h3>${a.deck}</h3>
 <div class="byline">${go("web/search/"+encodeURIComponent(a.by),a.by+" 기자","journalist",a.by+" 기자의 다른 기사")} &nbsp; · &nbsp; 2026.${a.date} ${action('keep/'+i,icon('book',17,like)+(like?'저장됨':'저장'),'ghost')}${icoBtn('share','copy','기사 링크 복사')}</div>
 <figure class="reportPhoto">${photo(a.img,"articleImg",newsCaptions[i])}<figcaption>${newsCaptions[i]}</figcaption></figure>
 ${a.i===0?`<div class="express"><div><b>강변선</b> &nbsp; 야간 운행<div class="stops"><span>강변광장</span><span>중앙역</span><span>도서관</span></div><small>금 · 토 &nbsp; 강변광장 막차 00:40</small></div></div>`:''}
 ${a.body.map((t,j)=>`<p>${t}</p>${a.i===0&&j===2?newCoach:""}`).join('')}
 <div class="readMore jRead">${activityLog.resumeBtn('news-'+i)}${i===2?go('web/site/1','마르센 재단 홈페이지','primary'):i===1?go('web/site/2','종족 정보 더 읽기','primary'):go('web','다른 소식 읽기','primary')}</div>
 <h2>관련 기사</h2>${articles.filter(x=>x.category===a.category&&x.i!==i).concat(articles.filter(x=>x.category!==a.category)).slice(0,2).map(x=>webLink(x)).join('')}</article>`
}
function website(which){
 const detail=[
 ['헤이븐','인간의 일상을 지키는 집','manor','헤이븐은 마르센 재단이 운영하는 정부 인가 인간 보호시설입니다. 인간이 편안히 지낼 수 있도록 본관과 의료동, 별관과 정원의 생활 환경을 세심하게 설계했습니다.','함께 정하는 하루','정해진 시간표에 모든 일상을 맞출 필요는 없습니다. 원하는 활동을 고르고 도움이 필요하면 전담 보호사에게 알려 주세요. 외부로 이동할 때는 보호자가 동행합니다.','사생활 보호','입소자의 이름과 사진, 방문 일정은 외부에 공개하지 않습니다. 허가받지 않은 외부인의 방문 및 촬영을 제한합니다.'],
 ['마르센 재단','서로 다른 삶에 어울리는 공간','rose','한 사람이 어제보다 더 먼 곳을 상상할 수 있도록. 마르센 재단은 다양한 종족이 함께 살아가는 사회에서 인간에게 필요한 환경과 경험을 지원합니다.','헤이븐 운영','정부의 인가와 지원 아래 주거·교육·의료를 한곳에서 제공하는 헤이븐을 운영합니다. 생활에 필요한 비용은 개인의 선택과 관계없이 지원합니다.','누구에게나 편한 이동','꼬리가 놓일 곳, 날개를 접을 높이, 힘을 들이지 않고 열 수 있는 문. 재단은 이용자의 경험을 듣고 생활 설비와 이동 수단 개선을 지원합니다.']]
 if(which===2)return `<article class="pedia"><div class="eyeline">공존백과 &nbsp; / &nbsp; 2026년판</div><h1>종족별 생활과 수명</h1>
 <p>현대의 도시는 마법과 기술을 함께 사용합니다. 이 안내서는 종족별로 알려진 특징을 정리합니다. 같은 종족 안에서도 능력과 생활 방식은 사람마다 다릅니다.</p>
 ${species.map(([n,age,t],j)=>go('web/wiki/'+j,`<b>${n}</b><span>${age}</span>${icon('next',16)}`,'speciesRow')).join('')}</article>`
 const [n,s,b,intro,t1,p1,t2,p2]=detail[which]
 return `<article class="org"><div class="orgHero">${photo(b)}<div><b>${n}</b><h1>${s}</h1></div></div>
 <p>${intro}</p><h2>${t1}</h2><p>${p1}</p><h2>${t2}</h2><p>${p2}</p>
 <div class="links">${go('web/site/'+(which?0:1),which?'헤이븐 소개':'마르센 재단')}${activityLog.resumeBtn('site-'+which)}${go('web/read/2','관련 보도')}${go('haven',icon('home',16)+'입소자용 앱')}</div></article>`
}
function wiki(i){
 const [name,age,t]=species[i],known=staff.filter(u=>u.race.includes(name)||name==='용족'&&u.race==='흑룡')
 return `<article class="pedia">${go('web/site/2','공존백과 &nbsp; / &nbsp; 종족','eyeline')}<h1>${name}</h1><b>수명 &nbsp; ${age}</b><p>${t}</p>
 ${known.length?`<h3>내 연락처에서 찾은 ${name}</h3><div class="links">${known.map(p=>go('haven/who/'+p.i,avatar(p.i,35)+p.name+' · '+p.role)).join('')}</div>`:''}
 <div class="readMore jRead">${activityLog.resumeBtn('wiki-'+i)}${go('web/site/2','전체 종족 보기','primary')}</div></article>`
}
function searchWeb(term){
 const matches=s=>s.replace(/\s+/g,'').toLowerCase().includes(term.toLowerCase().replace(/\s+/g,''))
 const links=directory.map(([n,d,q],i)=>matches(n+d+q)?go('web/site/'+i,`<small>${d}</small><h3>${n}</h3><p>${q}</p>`,'resultsite'):'').join('')
 const ppl=staff.filter(s=>matches(s.name+s.role+s.race+s.en))
 const dict=species.map(([n,l,t],i)=>matches(n+t)?go('web/wiki/'+i,icon('guide',17)+'공존백과 · '+n):'').join('')
 const stories=articles.filter(a=>matches(a.title+a.body.join('')+a.deck+a.by+a.category)).map(x=>webLink(x)).join('')
 return `<h2>‘${esc(term)}’ 검색 결과</h2>${links}${(ppl.length||dict)?`<div class="links searchlinks">${dict}${ppl.map(q=>go('haven/who/'+q.i,avatar(q.i,32)+q.name+' · '+q.role)).join('')}</div>`:''}${stories}${links||dict||ppl.length||stories?'':noResults('일치하는 결과가 없어요. 인간, 헤이븐, 마법 등을 검색해 보세요.','web','뉴스 홈')}`
}
function web(){
 let domain='city.daily',c,term='',path='',active=0
 if(sub==='read'){
 const i=id(arg,articles.length)
 c=reading(i);path='/news/'+(4129-i);active=webCats.indexOf(articles[i].category)
 }else if(sub==='site'){const i=id(arg,3);c=website(i);domain=directory[i][1];active=-1}
 else if(sub==='wiki'){c=wiki(id(arg,species.length));domain=directory[2][1];path='/species/'+id(arg,11);active=-1}
 else if(sub==='saved'){c='<h2>저장한 기사</h2>'+(state.kept.slice().reverse().map(i=>webLink(articles[i])).join('')||noResults('기사에서 책갈피를 눌러 두면 여기에 모여요.','web','오늘의 기사 읽기'));active=-1;path='/bookmarks'}
 else if(sub==='search'){term=(arg||'').slice(0,80);c=searchWeb(term);active=-1;path='/search'}
 else{
 active=sub==='cat'?id(arg,webCats.length):0
 const list=articles.filter(x=>!active||x.category===webCats[active])
 c=`<div class="sectiontitle"><h2>${active?webCats[active]+' 뉴스':'오늘의 주요 뉴스'}</h2><small>2026. 05. 23. 토요일</small></div>${webLink(list[0],'lead')}
 <div class="minis">${list.slice(1,3).map(x=>webLink(x,'mini')).join('')}</div>
 ${list.length>3?'<h2>더 많은 소식</h2>':''}${list.slice(3).map(x=>webLink(x)).join('')}
 ${active?go('web','전체 기사 보기','miniLink'):''}`;if(active)path='/section/'+active
 }
 return win(`<div class="address">${action('webback',icon('back',19),'icon','이전 웹 페이지')}${action('webforward',icon('next',19),'icon','다음 웹 페이지')}${icoBtn('reload','refresh','새로고침')}
 <form data-form="web" class="url">${icon('lock',15)}<input type="text" name="word" aria-label="작품 속 주소 또는 검색어" value="${domain+path}" data-address autocomplete="off" maxlength="80"><button aria-label="검색">${icon('search',18)}</button></form>
 ${go('web/saved',icon('book',19,sub==='saved'),'icon','저장한 기사')}</div>
 <div class="browserWrap"><div class="portalTop">${go('web','<strong>시티<span>데일리</span></strong>','paperLogo')}
 <form data-form="web" class="websearch"><input name="word" value="${esc(term)}" aria-label="통합 검색" placeholder="기사, 종족, 재단 검색" maxlength="80" autocomplete="off"><button aria-label="검색">${icon('search')}</button></form></div>
 <nav class="paperNav">${webCats.map((x,i)=>go(i?'web/cat/'+i:'web',x,active===i?'on':'')).join('')}
 ${go('web/site/2','공존백과',domain==='pedia.city'?'on':'')}</nav>
 <div class="paperlayout"><section class="paperMain">${c}</section><aside class="paperAside">${ads()}
 <section class="quick"><h3>자주 찾는 사이트</h3>${directory.map(([n,d],i)=>go('web/site/'+i,n+icon('next',15))).join('')}</section>
 <section class="quick"><h3>많이 읽은 뉴스</h3>${[1,3,4,2,0].map(i=>go('web/read/'+i,articles[i].title)).join('')}</section></aside></div>
 <footer class="paperFoot">시티데일리 &nbsp; · &nbsp; 너라는 희귀종 속 가상 언론사</footer></div>`,'인터넷','',go('web','뉴스 홈','webhome'))
}


const captions=['오래된 물건을 하나씩 꺼내 손질했다. 내일은 찻잔 차례겠군.','오늘자 업무 종료. 체스 한 판 두실 분 계십니까?','프로필 찍는데 귀가 자꾸 앞으로 쏟아졌어. 그래도 이게 제일 나은 듯!','사진사 왈, 웃어 보세요. 이게 웃은 건데.','담요 색을 고민하다가 결국 제가 좋아하는 색으로 골랐어요.','루엘이 찍어 줬다. 운동 끝나고.','앞치마에 묻은 밀가루는 모른 척 부탁할게.','카메라에 손 대기 0.1초 전. 안 묻었어. 아마도?','책의 맨 뒷장에 끼워 둔 사진입니다.','오늘 일정에 드레스 코드는 없었지만, 언제나 준비는 완벽하게.']
const postOrder=[2,7,9,4,0,6,1,8,5,3]
const posts=[...postOrder.map((i,j)=>({i,image:placeArt(staff[i].place,staff[i].phase),text:staff[i].post2,where:places[staff[i].place],when:['5분 전','18분 전','33분 전','1시간 전','2시간 전','3시간 전','4시간 전','어제','어제','어제'][j]})),...postOrder.map(i=>({i,image:'a'+i,text:captions[i],where:'헤이븐',when:'3일 전'})),...postOrder.map(i=>({i,image:placeArt(staff[i].room,'day'),text:['정원의 나무가 보이는 쪽으로 의자를 돌려 두었다.','서류를 두고 오지 않았나 걱정하셨죠. 오늘은 한 장도 없습니다.','정리 끝! 왼쪽에 보이는 게임기는 렌이 고쳐 줬어.','낮잠 잘 때도 커튼은 끝까지 안 쳐. 이 정도면 충분해.','창가에 작은 작업 공간을 만들었어요.','이번에는 부품 하나도 안 잃어버림.','공사 끝. 바닥 온도는 주방보다 4도 높게 맞췄지.','창가에 놓은 발명품이 자꾸 혼자 켜져. 버그일까 자아일까?','밤이면 여기서도 정령들 소리가 들려요.','아침에 여기서 커피 한 잔. 나머지 일정은 그 뒤에.'][i],where:'직원 생활관',when:'지난주'}))]
const postReplies=[[8,'그 나무 아래에서 올해 첫 낙엽을 주웠어요.'],[0,'이따 한 판 하지.'],[7,'렌이랑 나도 갈래!'],[4,'다음엔 저도 불러 주세요.'],[8,'새 잎이 아주 예쁘네요.'],[1,'확인했습니다.'],[2,'나 시식할래!'],[5,'오른쪽 것도 고쳤다.'],[4,'다음엔 제 책도 부탁해요.'],[2,'이 시간에 사진 찍는 거 진짜 좋아해!']]
function postHtml(j){
 const p=posts[j],s=staff[p.i],liked=state.liked.includes(j),stored=state.saved.includes(j),comments=state.comments[j]||[],reply=postReplies[p.i]
 return `<article class="post" id="post${j}">
 <div class="posthead">${go('moment/user/'+p.i,avatar(p.i,40)+`<div><b>${s.id}</b><small>${p.where} · ${p.when}</small></div>`,'rowlink')}
 ${go('talk/'+p.i,icon('send',20),'icon',s.name+'에게 메시지')}</div>
 ${action('zoom/'+p.image,photo(p.image,'snap',p.text),'snapbtn','게시물 사진 확대')}
 <div class="postact">${action('like/'+j,icon('heart',24,liked),'icon '+(liked?'like':''),liked?'좋아요 취소':'좋아요')}
 ${icoBtn('comment/'+j,'chat','댓글 쓰기')}${icoBtn('posturl/'+j,'link','게시물 링크 복사')}
 ${action('mark/'+j,icon('book',22,stored),'icon',stored?'저장 취소':'게시물 저장')}</div>
 <b class="likeCount">좋아요 ${(j*7+24)%53+14+(liked?1:0)}개</b><p>${go('moment/user/'+p.i,'<b>'+s.id+'</b>')} ${p.text}</p>
 ${j<10?`<p class="reply">${go('moment/user/'+reply[0],'<b>'+staff[reply[0]].id+'</b>')} ${reply[1]}</p>`:''}
 ${comments.map((t,n)=>`<p><b>나</b> ${esc(t)} ${action('delcomment/'+j+'/'+n,'삭제','delcom')}</p>`).join('')}
 ${activityLog.postButton(j)}
 <form class="comment" data-form="comment" data-id="${j}"><input aria-label="나만 보는 댓글" maxlength="250" placeholder="댓글 달기…" autocomplete="off" name="word"><button>게시</button></form></article>`
}
function moment(){
 const u=id(arg),p=staff[u],profile=sub==='user',single=sub==='post'
 const sel=posts.map((x,j)=>j).filter(j=>profile?posts[j].i===u:sub==='saved'?state.saved.includes(j):single?j===id(arg,posts.length):true)
 const stories=`<div class="stories">${itemOrder.map(i=>action('story/'+i,`<span>${avatar(i,57)}</span><small>${staff[i].name}</small>`,state.stories.includes(i)?'done':'')).join('')}</div>`
 let c=profile?`<div class="account">${avatar(u,86)}<div><h2>${p.id}</h2><b>${p.name} · ${p.role}</b><p>${p.social}</p></div></div><div class="socialLinks">${go('haven/who/'+u,'직원 프로필','ghost')+go('talk/'+u,'메시지','ghost')}</div>
 <div class="socialgrid">${sel.map(j=>go('moment/post/'+j,photo(posts[j].image,'',posts[j].text))).join('')}</div>`:
 (sub==='saved'?'<h2>저장한 게시물</h2>':single?'':stories)+(sel.length?sel.map(postHtml).join(''):noResults('다시 보고 싶은 글은 책갈피로 저장해 보세요.','moment','피드 보기'))
 return win(`<div class="social"><div class="feed">${c}</div><aside class="accounts"><h3>헤이븐 사람들</h3>${itemOrder.map(i=>go('moment/user/'+i,avatar(i,39)+`<div><b>${staff[i].name}</b><small>@${staff[i].id}</small></div>`,'rowlink')).join('')}<small>좋아요와 댓글은 이 기기에서만 보여요.</small></aside></div>`,'모먼트',tabs([['moment','피드'],['moment/saved','저장됨']],sub==='saved'?'moment/saved':'moment'))
}
const story=i=>{
 const p=staff[i],a=posts.find(t=>t.i===i)
 if(!state.stories.includes(i))flip('stories',i)
 const note=activityLog.momentEntry(posts.indexOf(a),'story')
 show(`<div class="storyPanel">${photo(a.image)}<div class="storyHeader">${go('moment/user/'+i,avatar(i,40)+p.id,'rowlink')}${icoBtn('dismiss','close','닫기')}</div>
 <div class="storyCaption"><b>${a.text}</b>${activityLog.resumeBtn(note)}${go('talk/'+i,p.name+'에게 메시지','whiteBtn')}</div>
 ${action('story/'+itemOrder[(itemOrder.indexOf(i)+9)%10],icon('back'),'prev','이전 스토리')+action('story/'+itemOrder[(itemOrder.indexOf(i)+1)%10],icon('next'),'next','다음 스토리')}</div>`,'storyDialog')
}
function chatList(){
 const ordered=itemOrder.slice().sort((a,b)=>(state.chats[b]?.at(-1)?.t||0)-(state.chats[a]?.at(-1)?.t||0))
 return ordered.map(i=>{const p=staff[i],last=state.chats[i]?.at(-1)
 return go('talk/'+i,avatar(i,48)+`<div><b>${p.name}</b><small>${esc(last?.leaving||last?.reply||p.hi)}</small></div>${unread().includes(i)?badge(1):''}`,'rowlink '+(sub===String(i)?'picked':''))}).join('')
}

const welcome=['그래. 저녁 공기가 제법 좋군.','네, 안녕하십니까. 이제 방에는 좀 익숙해지셨습니까?','안녕! 네가 먼저 연락해 주니까 진짜 반갑다!','응, 안녕. 내 하루는 이제 시작이야.','안녕하세요. 연락 주셔서 반가워요.','어. 안녕.','반가워, 오늘의 손님.','야호! 연결 상태 아주 좋은데?','안녕하세요. 인사해 주셔서 기뻐요.','반가워! 네 연락 기다리고 있었어.']
const spots=['서쪽 정원이다. 오래된 나무 아래서 바람이 잘 통하지.','우선 2층 도서실은 어떠십니까? 정리가 잘 되어 있습니다.','난 무조건 정원! 분수까지 달리기 할래? 봐줄게!','영화관. 맨 뒤는 조용해서 좋아. 졸더라도 아무도 모르고.','온실에 꽃이 피었어요. 함께 보러 가실래요?','운동장. 해 지기 전에 한 바퀴 걷기 딱 좋아.','당연히 식당이지. 내가 있잖아?','오락실! 나랑 협동 플레이 한 판 어때?','도서실 창가를 좋아합니다. 어디든 마음 가는 대로 둘러보세요.','테라스에서 강 건너 야경을 봐. 내가 보증할게!']
const thanks=['별일 아니다. 편히 지내라.','제 업무입니다. …그렇게 말해 주시니 저도 기쁘군요.','어, 나? 아냐! 헤헤… 그래도 고마워.','그런 말은 좀 낯간지러운데. 나쁘진 않네.','그 한마디에 피로가 다 풀리네요.','뭘. 또 불러.','그럼 이따 저녁 메뉴도 기대해 주시겠습니까?','호감도 플러스! 나도 고마워!','따뜻한 말이네요. 저도 감사합니다.','그렇게 솔직한 점이 마음에 들어.']

function sentPhoto(k){
 if(!['p26sun','p20night','p06day'].includes(k))return ''
 return go('gallery/view/'+Number(k.slice(1,3))+'/'+k.slice(3),photo(k,'',{p26sun:'정원의 노을',p20night:'밤의 온실',p06day:'도서실'}[k]),'chatphoto')
}
function talk(){
 const open=sub!==undefined&&sub!=='',i=id(sub),p=staff[i]
 if(open&&!state.read.includes(i))flip('read',i)
 const log=state.chats[i]||[],r=state.rounds[i]||newRound()
 const thread=`<div class="threadTop">${go('talk',icon('back'),'mobileBack icon','대화 목록')}${go('haven/who/'+i,avatar(i,40)+`<div><b>${p.name}</b><small>${p.role}${r.closed?' · 자리 비움':''}</small></div>`,'rowlink')}${r.closed?'':activityLog.resumeBtn(r.journalId)}${icoBtn('call/'+i,'call','내선전화')}</div>
 <div class="bubbles" role="log" aria-label="대화 내용"><small class="chatdate">5월 23일 토요일</small>
 <div class="incoming">${avatar(i,34)}<div><div class="bubble">${p.hi}</div>${i===1?go('haven/info','입소자 생활 안내','attachment'):i===7?go('gallery','헤이븐 앨범 보기','attachment'):''}</div></div>
 ${log.map(t=>`${t.again?'<small class="chatdate later">잠시 후</small>':`<div class="outgoing"><small>${esc(t.time)}</small><div class="bubble">${esc(t.say)}</div></div>`}<div class="incoming${Date.now()-t.t<550?' justIn':''}">${avatar(i,34)}<div><div class="bubble">${esc(t.reply)}</div>${sentPhoto(t.photoId)}${t.leaving?`<div class="bubble parting">${esc(t.leaving)}</div>`:''}</div></div>`).join('')}</div>
 ${r.closed?`<div class="away">${activityLog.resumeBtn(r.journalId)}<small>${p.name} · 자리 비움</small>${action('resume/'+i,'잠시 후 다시 연락하기','ghost')}</div>`:`<div class="responses">${[...replyChoices(i,r),'다음에 또 연락할게'].map(t=>action('reply/'+i+'/'+encodeURIComponent(t),esc(t))).join('')}</div>
 <form data-form="talk" data-id="${i}" class="compose"><input aria-label="메시지 입력" maxlength="300" name="word" placeholder="${p.name}에게 메시지 보내기" autocomplete="off"><button aria-label="전송">${icon('send')}</button></form>`}`
 return win(`<div class="split ${open?'opened':''}"><aside><h2>대화</h2>${chatList()}</aside><section class="thread">${open?thread:`<div class="centered">${appIcon('talk')}<h2>헤이븐 메신저</h2><p>${unread().length?'새 메시지 '+unread().length+'개가 도착했어요.':'대화할 사람을 선택하세요.'}</p>${go('talk/'+(unread()[0]??2),'대화 열기','primary')}</div>`}</section></div>`,'메신저','',icoBtn('msginfo','guide','대화 안내'))
}
function addLine(i,row){
 const log=state.chats[i]??=[]
 log.push({...row,time:timeNow(),t:Date.now()})
 if(log.length>120)log.shift()
 save();render(true)
}
function send(i,t){
 const r=state.rounds[i]??=newRound()
 if(!t.trim()||r.closed)return
 const res=advance(i,r,t)
 activityLog.recordTalk(i,r,t,res,'talk')
 addLine(i,{say:t,...res})
}
function resume(i){
 const r=state.rounds[i]
 if(!r?.closed)return
 state.rounds[i]=newRound(r.seq+1)
 addLine(i,{again:true,reply:scenes[i].again})
}

function phoneRow(p,meta=''){
 return `<div class="phoneRow" data-match="${p.name+p.role+p.ext+p.race}">
 ${go('haven/who/'+p.i,avatar(p.i,49)+`<div><b>${p.name} <small>${p.role}</small></b><small>내선 ${p.ext} ${meta}</small></div>`,'rowlink')}
 ${action('fav/'+p.i,icon('star',19,state.fav.includes(p.i)),'icon favorite','즐겨찾기 전환')+go('talk/'+p.i,icon('chat',20),'round','메시지')+action('call/'+p.i,icon('call',20),'round green',p.name+'에게 전화')}</div>`
}
function phone(){
 const pt=[['phone','연락처'],['phone/fav','즐겨찾기'],['phone/recents','최근 통화'],['phone/keypad','키패드']]
 let c='<h1>내선 연락처</h1><label class="filter">'+icon('search',19)+'<input type="search" placeholder="이름, 직책, 내선 검색" aria-label="연락처 검색" id="psearch"></label>'+staff.map(p=>phoneRow(p)).join('')+'<p id="noPhone" hidden>일치하는 내선이 없어요.</p>'
 if(sub==='recents')c='<h1>최근 통화</h1>'+(state.calls.map(t=>phoneRow(staff[t.i],' · '+esc(t.time)+' · '+esc(t.len))+activityLog.resumeBtn(t.journalId)).join('')||noResults('통화 기록이 없어요.','phone','연락처 보기'))
 if(sub==='fav')c='<h1>즐겨찾기</h1>'+(state.fav.map(i=>phoneRow(staff[i])).join('')||noResults('자주 통화할 사람의 별을 눌러 보세요.','phone','연락처 보기'))
 if(sub==='keypad')c=`<div class="dialer"><small>헤이븐 내부 전용</small><output id="number"></output><small id="numberHint">세 자리 내선번호를 입력하세요.</small><div class="digits">${['1','2','3','4','5','6','7','8','9','clear','0','erase'].map(k=>action('key/'+k,k==='erase'?icon('del'):k==='clear'?'C':k,'',k==='erase'?'지우기':k==='clear'?'전체 지우기':k)).join('')}</div>${action('dial',icon('call',26),'dial','통화')}</div>`
 return win(`<div class="wrap narrow">${c}<small class="legal">작품 속 내선 통화입니다. 실제 전화는 걸리지 않아요.</small></div>`,'전화',tabs(pt,sub?'phone/'+sub:'phone'))
}
const emergencies=[[5,'경비실','보안 문제나 낯선 방문자가 있을 때','움직이지 마. 개인생활실 앞까지 가서 먼저 이름을 말할게.'],[3,'의료동','몸이 불편하거나 의료진이 필요할 때','응, 의료동이야. 미하엘한테도 알렸어. 지금 네 방으로 갈게.'],[2,'전담 보호사','혼자 있기 어렵거나 도움이 필요할 때','전화 잘했어. 내가 지금 갈게. 문 앞에서 세 번 노크할게!']]
function sos(){
 return win(`<div class="wrap narrow rescue"><div class="danger">${icon('shield',38)}</div><h1>비상연락망</h1><p>${icon('pin',17)} 본관 2층 · 개인생활실</p>
 ${emergencies.map(([i,title,t])=>action('emergency/'+i,avatar(i,52)+`<div><b>${title} · ${staff[i].name}</b><span>${t}</span></div><span class="round">${icon('call',21)}</span>`,'emergency')).join('')}
 <p class="legal">작품 속 모의 연락망입니다. 실제 전화나 긴급 신고로 연결되지 않습니다.</p></div>`,'비상연락망')
}


let activeCall=null,callTimer,waitForCall
function duration(ms){let t=Math.floor(ms/1000);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function finish(){
 clearTimeout(waitForCall);clearInterval(callTimer)
 if(activeCall){
  const journalId=activityLog.finishCall(activeCall)
  state.calls.unshift({journalId,i:activeCall.i,time:timeNow(),len:activeCall.start?duration(Date.now()-activeCall.start):'취소됨'})
  state.calls=state.calls.slice(0,30);activeCall=null;save();return journalId
 }
}
function hideDialog(){const journalId=finish();modal.close();if(journalId)activityLog.phoneEnd(journalId);modal.innerHTML='';if(app==='phone'&&sub==='recents')render(true)}
function show(content,cls=''){
 modal.className=cls;modal.innerHTML=content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function popup(title,content){show(`<div class="pop"><div class="popHead"><h2>${title}</h2>${icoBtn('dismiss','close','닫기')}</div>${content}</div>`)}

function call(i,emergency=false){
 const p=staff[i],c=activeCall={i,emergency,start:0,round:newRound(state.phoneCounts[i]||0)}
 show(`<div class="callPage" style="--person:${p.color}"><div class="callPerson"><small>헤이븐 ${emergency?'비상연락망':'내선'} · ${p.ext}</small>
 ${avatar(i,86)}<h2>${p.name}</h2><span id="duration" role="status">연결 중…</span></div>
 <div id="lines" aria-live="polite"></div>
 <div class="hangup">${action('dismiss',icon('call',27,true),'endCall','통화 종료')}<small>모의 통화 · 자막으로 연결됩니다</small></div></div>`,'callBox')
 waitForCall=setTimeout(()=>{
  if(activeCall!==c)return
  c.start=Date.now();$('#duration').textContent='00:00'
  callTimer=setInterval(()=>{if(activeCall===c&&$('#duration'))$('#duration').textContent=duration(Date.now()-c.start)},500)
  if(emergency){$('#lines').innerHTML=`<p>“${emergencies.find(t=>t[0]===i)[3]}”</p>`;return}
  drawCall(c,{reply:scenes[i].call})
 },740)
}
function drawCall(c,line,text=''){
 const closed=c.round.closed
 c.options=replyChoices(c.i,c.round)
 const area=$('#lines')
 area.innerHTML=`${text?`<div class="said">나 · ${esc(text)}</div>`:''}<p>“${esc(line.reply)}”</p>
 ${line.photoId?sentPhoto(line.photoId):''}${line.leaving?`<p class="parting">“${esc(line.leaving)}”</p>`:''}
 ${closed?'<small class="ending">잠시 후 통화가 종료됩니다</small>':`<div>${c.options.map((s,j)=>action('say/'+j,esc(s))).join('')}</div>
 <form class="callEntry" data-form="call"><input name="word" aria-label="통화 답변 입력" maxlength="150" placeholder="직접 대답하기" autocomplete="off"><button aria-label="대답하기">${icon('send',18)}</button></form>`}`
 area.scrollTop=0
 if(closed){
  state.phoneCounts[c.i]=c.round.seq+1
  waitForCall=setTimeout(()=>{
   if(activeCall!==c)return
   hideDialog()
  },Math.min(10500,Math.max(6200,(line.reply.length+(line.leaving?.length||0))*105)))
 }
}
function say(j,raw){
 const c=activeCall
 if(!c?.start||c.emergency||c.round.closed)return
 const t=raw||c.options[j]
 if(!t)return
 const res=advance(c.i,c.round,t)
 activityLog.recordTalk(c.i,c.round,t,res,'phone')
 drawCall(c,res,t);save()
}

function settings(){
 popup('빠른 설정',`<div class="connect">${icon('wifi')}<div><b>HAVEN Guest</b><small>본관 2층 · 개인생활실</small></div>${icon('check')}</div>
 <label class="brightness">${icon('sun')} 화면 밝기<input type="range" id="brightness" min="45" max="100" value="${state.bright}"></label>
 <h3>배경화면</h3><div class="wallOpts">${wallOpts.map(([k,n])=>action('wall/'+k,photo(k)+n,state.wall===k?'chosen':'')).join('')}</div>
 ${go('gallery','갤러리의 다른 풍경 보기','miniLink')}
 <div class="explain"><b>너라는 희귀종 · 헤이븐</b><p>2026년 5월 23일, 입소 첫날 저녁입니다. 화면의 날짜와 시각은 작품 속 시간을 따릅니다. 이 태블릿의 전화와 메신저는 대사로 진행되는 체험 기능입니다.</p><p>읽음 표시, 대화, 반응과 설정은 이 브라우저에만 저장됩니다. 인터넷 앱의 광고 두 개는 외부 크랙 페이지로 연결됩니다.</p>
 ${action('reset','이 기기의 첫날 기록 초기화','textRed')}</div>`)
}
const closeApp=()=>nav('home')
function copyLink(h=location.hash){
 const link=location.origin+location.pathname+h
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(link).then(()=>toast('링크를 복사했어요.')).catch(()=>copyBox(link))
 else copyBox(link)
}
function copyBox(link){popup('링크 복사',`<input id="shareText" value="${esc(link)}" readonly>`);$('#shareText').select()}
let app,sub,arg,last,route='home',stack=[],at=-1
const routes={home:homePage,activity:activityLog.page,haven,web,gallery,moment,talk,phone,sos}
function scrollYApp(){return $('#scroll')?.scrollTop||0}
function render(keep=false,restore=0){
 const before=keep?scrollYApp():restore
 ;[app,sub,arg,last]=route.split('/').map(s=>{try{return decodeURIComponent(s)}catch{return ''}})
 if(!Object.hasOwn(routes,app))app='home'
 const home=app==='home'
 document.body.classList.toggle('inapp',!home)
 $('#bar').innerHTML=topBar(home)
 activityLog.visit()
 panel.innerHTML=routes[app]()
 $('#foot').innerHTML=action(home?'settings':'home','<span></span>','handle',home?'빠른 설정':'홈으로')
 document.title=home?'헤이븐 태블릿 · 너라는 희귀종':(apps[app]+' · 헤이븐 태블릿')
 if($('#scroll'))$('#scroll').scrollTop=before
 if($('.bubbles'))$('.bubbles').scrollTop=$('.bubbles').scrollHeight
 if(app==='web'){
 const left=$('[data-do="webback"]'),right=$('[data-do="webforward"]')
 left.disabled=!stack[at-1]?.r.startsWith('web')
 right.disabled=!stack[at+1]?.r.startsWith('web')
 }
 if(!keep){panel.focus({preventScroll:true});$('#scroll')?.classList.add('arriving')}
}
function nav(r,restore=false){
 if(modal.open)hideDialog()
 if(!r||!/^(home|haven|web|moment|talk|gallery|phone|activity|sos)(\/|$)/.test(r))r='home'
 if(stack[at])stack[at].scroll=scrollYApp()
 if(!restore){
 if(r===route&&stack.length){if($('#scroll'))$('#scroll').scrollTop=0;return}
 stack=stack.slice(0,at+1);at++;stack.push({r,scroll:0})
 history.pushState({ptr:at},'','#'+r)
 }
 route=r
 render(false,stack[at]?.scroll||0)
}
function back(){if(at>0&&stack[at-1])history.back();else if(route===app)closeApp();else nav(app)}
function keyPress(k){
 let t=$('#number')
 if(!t)return
 if(k==='erase')t.textContent=t.textContent.slice(0,-1)
 else if(k==='clear')t.textContent=''
 else if(t.textContent.length<3)t.textContent+=k
 const p=staff.find(p=>p.ext===t.textContent)
 $('#numberHint').textContent=p?p.role+' '+p.name:t.textContent.length===3?'등록되지 않은 번호예요.':'세 자리 내선번호를 입력하세요.'
}
function doAction(cmd,btn){
 const [k,v,w]=cmd.split('/'),i=+v
 switch(k){
 case 'journal':activityLog.handle(v,w);break
 case 'back':back();break
 case 'home':closeApp();break
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('전체 화면을 지원하지 않는 환경이에요.'));break
 case 'settings':settings();break
 case 'wall':state.wall=v;save();wallpaper();hideDialog();closeApp();toast('배경화면을 바꿨어요.');break
 case 'reset':popup('첫날로 돌아갈까요?',`<p>이 브라우저에 저장된 대화, 댓글, 통화 기록, 활동 기록과 설정을 모두 지웁니다.</p><div class="links">${action('dismiss','취소','ghost')+action('confirmReset','기록 지우기','primary')}</div>`);break
 case 'confirmReset':activityLog.reset();state=defaults();save();wallpaper();hideDialog();if(app==='home')render();else closeApp();break
 case 'msginfo':popup('헤이븐 메신저','<p>직접 적거나 답장을 골라 보세요. 직원마다 다른 이야기가 준비돼 있어요. 대화 중에 “어디야?”나 “언제야?” 하고 물어도 좋아요.</p><p>메신저와 내선전화는 지금까지의 선택과 입력한 표현에 맞춰 준비된 대사가 이어져요. 직원이 업무로 돌아가면 잠시 후 다시 연락할 수 있어요.</p><p>대화 기록은 이 브라우저에만 저장됩니다.</p>');break
 case 'dismiss':hideDialog();if(app==='moment'&&v===undefined)$$('.stories button').forEach((b,k)=>b.classList.toggle('done',state.stories.includes(itemOrder[k])));break
 case 'zoom':show(`<div class="zoom">${img(v,'크게 보기')}${icoBtn('dismiss','close','닫기')}</div>`,'zoomBox');break
 case 'call':call(i);break
 case 'emergency':popup('비상 내선 연결',`<p>개인생활실에서 ${staff[i].name}에게 연락할까요?</p><p class="legal">작품 속 모의 통화이며 실제로 신고되지 않아요.</p><div class="links">${action('dismiss','취소','ghost')+action('urgent/'+i,'모의 통화 연결','primary')}</div>`);break
 case 'urgent':call(i,true);break
 case 'say':say(i);break
 case 'fav':flip('fav',i);render(true);break
 case 'key':keyPress(v);break
 case 'dial':{const p=staff.find(n=>n.ext===$('#number').textContent);if(p)call(p.i);else toast('헤이븐 내선번호를 확인해 주세요.');break}
 case 'resume':resume(i);break
 case 'reply':send(i,decodeURIComponent(w));break
 case 'share':copyLink();break
 case 'posturl':copyLink('#moment/post/'+i);break
 case 'keep':flip('kept',i);render(true);toast(state.kept.includes(i)?'저장한 기사에 추가했어요.':'저장을 해제했어요.');break
 case 'reload':render();break
 case 'webback':history.back();break
 case 'webforward':history.forward();break
 case 'comment':$('#post'+i+' input').focus();break
 case 'delcomment':state.comments[i].splice(+w,1);activityLog.deleteComment(i,+w);save();render(true);break
 case 'mark':flip('saved',i);activityLog.momentEntry(i,'mark');render(true);toast(state.saved.includes(i)?'게시물을 저장했어요.':'저장을 해제했어요.');break
 case 'like':flip('liked',i);activityLog.momentEntry(i,'like');render(true);break
 case 'story':story(i);break
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]'),b=e.target.closest('[data-do]')
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();nav(a.getAttribute('href').slice(1))}
 else if(b)doAction(b.dataset.do,b)
 else if(e.target===modal)hideDialog()
 else if(e.target.matches('[data-address]'))e.target.select()
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const f=e.target,t=f.elements.word.value.trim(),i=+f.dataset.id
 if(f.dataset.form==='call'){if(t)say(-1,t);return}
 if(f.dataset.form==='web'){
 const search=t.replace(/^https?:\/\//i,'').replace(/\/$/,'')
 const ix=directory.findIndex(d=>d[1]===search)
 if(!t||search==='city.daily'){nav('web');return}
 if(ix>=0){nav('web/site/'+ix);return}
 if(f.elements.word.hasAttribute('data-address')&&t===f.elements.word.defaultValue){render();return}
 nav('web/search/'+encodeURIComponent(t))
 }else if(t&&f.dataset.form==='comment'){
 const comments=state.comments[i]??=[];comments.push(t);activityLog.momentEntry(i,'comment',comments.length-1);render(true);toast('이 기기에 댓글을 남겼어요.')
 }else if(t&&f.dataset.form==='talk'){send(i,t);$('.compose input')?.focus({preventScroll:true})}
})
document.addEventListener('input',e=>{
 const t=e.target
 if(t.id==='brightness'){state.bright=Number(t.value);wallpaper();save()}
 if(t.id==='psearch'){
 let count=0;$$('.phoneRow').forEach(r=>{r.hidden=!r.dataset.match.includes(t.value.trim());if(!r.hidden)count++})
 $('#noPhone').hidden=!!count
 }
})
modal.addEventListener('cancel',e=>{e.preventDefault();hideDialog()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open&&app!=='home')back()
 if(!modal.open&&$('#number')){
 if(/^\d$/.test(e.key))keyPress(e.key)
 if(e.key==='Backspace'){e.preventDefault();keyPress('erase')}
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON')doAction('dial')
 }
})
document.addEventListener('fullscreenchange',()=>$('#bar').innerHTML=topBar(app==='home'))
window.addEventListener('popstate',e=>{
 if(modal.open)hideDialog()
 stack[at].scroll=scrollYApp()
 const value=location.hash.slice(1)||'home'
 if(Number.isInteger(e.state?.ptr)&&stack[e.state.ptr])at=e.state.ptr
 else{stack=[{r:value,scroll:0}];at=0}
 route=value
 render(false,stack[at].scroll)
})
setInterval(()=>$$('[data-time]').forEach(x=>x.textContent=timeNow()),5000)
if(oldMessenger)activityLog.importChats()
wallpaper()
route=location.hash.slice(1)||'home'
stack=[{r:route,scroll:0}];at=0
history.replaceState({ptr:0},'')
render()

