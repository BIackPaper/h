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
 <div class="date"><span>6월 20일 토요일</span><span></span><b>${icon('sun',22)} 23°</b></div>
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
 ${directoryLinks(i)}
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
 c=`<div class="heroH">${photo('manor')}<div><small>6월 20일 토요일 &nbsp; · &nbsp; 입소 첫날</small><h1>헤이븐에 오신 걸 환영해요.</h1>${go('haven/info','첫날 생활 안내','whiteBtn')}</div></div>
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
const webLink=(a,type='')=>go('web/read/'+a.i,`${a.img?photo(a.img,'',newsCaptions[a.i]):''}<div><span class="meta">${a.category} &nbsp; · &nbsp; ${a.date}</span><h3>${esc(a.title)}</h3><p>${a.deck}</p></div>`,'storylink '+type)
const noResults=(s,link,txt)=>`<div class="blank">${icon('book',29)}<p>${esc(s)}</p>${go(link,txt,'ghost')}</div>`
const webCats=['전체','사회','지역','생활','문화','교통','과학','헤이븐']
const newCoach='<figure class="seatMap"><header><b>강변선 신형 객차 배치도</b><label><input type="checkbox">가운데 좌석 6개 접기</label></header><div class="trainbody" aria-hidden="true"><i></i><i></i><i class="fold"></i><i class="fold"></i><i class="fold"></i><i class="fold"></i><i class="fold"></i><i class="fold"></i><i></i><i></i><span class="walk">통로</span><span class="space">긴 몸을 위한 공간</span></div><figcaption>민트색 좌석을 위로 접으면 라미아 승객이 꼬리를 길게 펼 수 있어요.</figcaption></figure>'
const reading=i=>{
 const a=articles[i],like=state.kept.includes(i)
 return `<article class="article"><div class="eyeline">${go('web','시티데일리')} &nbsp; / &nbsp; ${go('web/cat/'+webCats.indexOf(a.category),a.category)}</div><h1>${a.title}</h1><h3>${a.deck}</h3>
 <div class="byline">${go("web/search/"+encodeURIComponent(a.by),a.by+" 기자","journalist",a.by+" 기자의 다른 기사")} &nbsp; · &nbsp; 2026.${a.date} ${action('keep/'+i,icon('book',17,like)+(like?'저장됨':'저장'),'ghost')}${icoBtn('share','copy','기사 링크 복사')}</div>
 ${a.img?`<figure class="reportPhoto">${photo(a.img,"articleImg",newsCaptions[i])}<figcaption>${newsCaptions[i]}</figcaption></figure>`:""}
 ${a.i===0?`<div class="express"><div><b>강변선</b> &nbsp; 야간 운행<div class="stops"><span>강변광장</span><span>중앙역</span><span>도서관</span></div><small>금 · 토 &nbsp; 강변광장 막차 00:40</small></div></div>`:''}
 ${a.body.map((t,j)=>`<p>${t}</p>${a.i===0&&j===2?newCoach:""}`).join('')}
 <div class="readMore jRead">${activityLog.resumeBtn('news-'+i)}${a.link?go(...a.link,'primary'):i===2?go('web/site/1','마르센 재단 홈페이지','primary'):i===1?go('web/site/2','종족 정보 더 읽기','primary'):go('web','다른 소식 읽기','primary')}</div>
 ${cityPlaces.some(p=>p.news===i)?'<div class="links">'+cityPlaces.filter(p=>p.news===i).map(p=>go('map/place/'+p.i,icon('pin',15)+p.name+' 지도 보기')).join('')+'</div>':''}
 ${readerComments(a)}<h2>관련 기사</h2>${related(a)}</article>`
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
// 태블릿 내부 자료만 검색한다. 게시물과 기사는 원래 번호를 유지한다.
const queryPath=q=>'web/search/'+encodeURIComponent(q)
const compact=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s·.,!?'"〈〉“”‘’]/gu,'')
const termsFor=q=>q.trim().split(/[\s,]+/).map(compact).filter(Boolean)
function matchScore(q,name,keys='',details=''){
 const a=compact(name), b=compact(keys), c=compact(details)
 const phrase=compact(q)
 if(!phrase)return 0
 if(a===phrase)return 120
 if(a.includes(phrase))return 95
 if(b.includes(phrase))return 80
 if(c.includes(phrase))return 55
 const parts=termsFor(q)
 if(parts.length<2)return 0
 return parts.every(k=>a.includes(k)||b.includes(k)||c.includes(k))?35+parts.filter(k=>a.includes(k)).length:0
}
function ranked(q,rows,fields){
 return rows.map((r,i)=>({r,i,score:matchScore(q,...fields(r,i))})).filter(x=>x.score).sort((x,y)=>y.score-x.score)
}
const highlights=['헤이븐','인간','오늘 저녁','외출 신청','강변 데이트','종족별 수명','마르센 재단','슬라임']
function suggestedWords(value){
 const q=compact(value)
 if(!q)return highlights
 const words=[...new Set([...highlights,'헤이븐 정원','헤이븐 직원','헤이븐 식당','헤이븐 면회','헤이븐 온실','인간 보호소','인간 인구','인간 마력','의료동','강변 등불제','주말 나들이','영화관','마도전차','멸종위기종','구시가지','야간 진료','마법','공존백과',...species.map(r=>r[0]),...staff.flatMap(p=>[p.name,p.race,p.role]),...cityPlaces.map(p=>p.name),...places,...articles.flatMap(a=>[a.by,...(a.tags||[])]),...answers.map(r=>r[1]),...articles.map(a=>a.title)])]
 return words.filter(w=>compact(w).includes(q)).sort((a,b)=>Number(compact(b).startsWith(q))-Number(compact(a).startsWith(q))||a.length-b.length).slice(0,8)
}
function hintBox(uid){
 return `<aside class="suggest" hidden><header><b>추천 검색어</b><button type="button" aria-label="추천 검색어 닫기" data-close-hints>${icon('close',17)}</button></header><div role="listbox" aria-label="추천 검색어" id="${uid}"></div></aside>`
}
function hideHints(f){
 if(!f)return
 const field=f.elements.word
 f.querySelector('.suggest').hidden=true
 field.setAttribute('aria-expanded','false')
 field.removeAttribute('aria-activedescendant')
}
function showHints(t){
 const f=t.form,menu=f.querySelector('.suggest'),list=menu.querySelector('[role=listbox]')
 const query=t.value===t.defaultValue?'':t.value.trim()
 const words=suggestedWords(query)
 if(!words.length)return hideHints(f)
 menu.querySelector('b').textContent=query?'연관 검색어':'추천 검색어'
 list.classList.toggle('longWords',words.some(w=>w.length>13))
 list.innerHTML=words.map((w,i)=>`<div role="option" aria-selected="false" id="${list.id}-${i}" data-word="${esc(w)}">${icon('search',15)}<span>${esc(w)}</span></div>`).join('')
 menu.hidden=false
 t.setAttribute('aria-expanded','true')
 t.removeAttribute('aria-activedescendant')
 list.scrollTop=0
}
const searchInput='form[data-form=web] input'
for(const ev of ['focusin','input','click'])document.addEventListener(ev,e=>{
 if(e.target.matches(searchInput))showHints(e.target)
})
document.addEventListener('focusout',e=>{
 const f=e.target.closest('form[data-form=web]')
 if(f&&!f.contains(e.relatedTarget))hideHints(f)
})
document.addEventListener('pointerdown',e=>{
 if(e.target.closest('.suggest [role=option]'))e.preventDefault()
 for(const f of $$('form[data-form=web]'))if(!f.contains(e.target))hideHints(f)
})
document.addEventListener('click',e=>{
 const option=e.target.closest('[data-word]')
 const f=e.target.closest('form[data-form=web]')
 if(!f)return
 if(e.target.closest('[data-close-hints]')){hideHints(f);return}
 if(option){hideHints(f);f.elements.word.value=option.dataset.word;f.elements.word.blur();nav(queryPath(option.dataset.word))}
})
function hintKey(e){
 const t=e.target
 if(!t.matches(searchInput))return false
 const f=t.form
 if(e.isComposing||e.keyCode===229)return true
 const menu=f.querySelector('.suggest')
 if(e.key==='Escape'&&!menu.hidden){e.preventDefault();hideHints(f);return true}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  if(menu.hidden)showHints(t)
  if(menu.hidden)return false
  e.preventDefault()
  const choices=Array.from(menu.querySelectorAll('[role=option]'))
  const was=choices.findIndex(x=>x.getAttribute('aria-selected')==='true')
  const next=choices[(was<0?(e.key==='ArrowUp'?choices.length-1:0):was+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length]
  choices.forEach(x=>x.setAttribute('aria-selected',String(x===next)))
  t.setAttribute('aria-activedescendant',next.id)
  next.scrollIntoView({block:'nearest'})
  return true
 }
 if(e.key==='Enter'&&!menu.hidden){
  const choice=menu.querySelector('[aria-selected=true]')
  if(choice){e.preventDefault();choice.click();return true}
  hideHints(f)
 }
 return false
}
function guideRow([section,q,answer,tags,url,label],opened=false){
 return `<details class="guideAnswer" ${opened?'open':''}><summary><small>${section}</small><b>${esc(q)}</b>${icon('down',17)}</summary><p>${esc(answer)}</p>${go(url,esc(label)+icon('next',14),'answerGo')}</details>`
}
function answerBook(){
 return `<div class="eyeline">헤이븐 입소자용</div><h1>생활 길잡이</h1>`+[...new Set(answers.map(a=>a[0]))].map(label=>`<section class="bookGroup"><h2>${label}</h2>${answers.filter(a=>a[0]===label).map(a=>guideRow(a)).join('')}</section>`).join('')
}
function searchSection(title,items,limit=4){
 if(!items.length)return ''
 return `<section class="found"><h3>${title}<small>${items.length}</small></h3>${items.slice(0,limit).join('')}${items.length>limit?`<details class="moreHits"><summary>${items.length-limit}건 더 보기</summary>${items.slice(limit).join('')}</details>`:''}</section>`
}
function searchWeb(term){
 const links=ranked(term,directory,([n,d,k])=>[n,d,k]).map(({r:[n,d,k],i})=>go('web/site/'+i,`<small>${d}</small><h3>${n}</h3><p>${k}</p>`,'resultsite'))
 const faq=ranked(term,answers,([section,q,t,keys])=>[q,keys,section+' '+t]).map(({r},i)=>guideRow(r,i===0))
 const news=ranked(term,articles,a=>[a.title,[a.category,a.by,...a.tags].join(' '),[a.deck,...a.body].join(' ')]).map(({r})=>webLink(r))
 const local=ranked(term,staff,p=>[p.name,[p.role,p.en,p.race,p.ext,p.id].join(' '),p.bio+p.ability+p.hobby+'헤이븐 직원 명부']).map(({r:p})=>go('haven/who/'+p.i,avatar(p.i,34)+`<b>${p.name}</b> ${p.role} · ${p.race}`,'hitRow'))
 if(compact(term)!=='헤이븐'){
  local.push(...ranked(term,places,(n,i)=>[n,floorOf(i)+' 헤이븐 '+n,placeNotes[i]]).map(({r,i})=>go('gallery/view/'+i+'/day',icon('image',18)+`${r} <small>${floorOf(i)}</small>`,'hitRow')))
 }
 const dict=ranked(term,species,([name,l,t],i)=>[name,'종족별 수명 '+l+' '+raceKeys[i],t]).map(({r:[n,l],i})=>go('web/wiki/'+i,icon('guide',18)+`<b>${n}</b> <small>${l}</small>`,'hitRow'))
 const loc=ranked(term,cityPlaces,p=>[p.name,p.kind+' '+p.tags,p.about]).map(({r,i})=>go('map/place/'+i,icon('pin',18)+esc(r.name)+'<small>'+r.kind+'</small>','hitRow'))
 const threads=ranked(term,cityThreads,t=>[t.title,t.cat,t.text]).map(({r})=>threadRow(r))
 const body=links.join('')+searchSection('생활 길잡이 · 입소자용',faq,3)+searchSection('공존백과',dict,4)+searchSection('내 태블릿 · 직원과 시설',local,3)+searchSection('지도',loc,3)+searchSection('동네 게시판',threads,3)+searchSection('시티데일리',news,6)
 return `<h2>‘${esc(term)}’ 검색 결과</h2>${body||`<div class="emptySearch"><p>일치하는 결과가 없어요. 다른 검색어로 찾아보세요.</p><div class="links">${highlights.slice(0,5).map(w=>go(queryPath(w),w)).join('')}</div></div>`}`
}
function readerComments(a){
 const [day,hm]=a.date.split(' '),[hour,m]=hm.split(':').map(Number)
 let minutes=hour*60+m
 return `<section class="readerTalk"><h2>댓글 <span>${a.comments.length}</span></h2>${a.comments.map(([nick,line,reply],j)=>{
 minutes+=2+((a.i*7+j*3)%8)
 return `<div class="readerLine ${reply?'answer':''}">${reply?'<span aria-label="답글">↳</span>':''}<div><b>${esc(nick)}</b><time>${day} ${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}</time><p>${esc(line)}</p></div></div>`
 }).join('')}</section>`
}
function related(a){
 const relevance=b=>(a.category===b.category?2:0)+b.tags.filter(t=>a.tags.includes(t)).length*3
 return articles.filter(b=>b.i!==a.i).sort((b,c)=>relevance(c)-relevance(b)).slice(0,2).map(b=>webLink(b)).join('')
}

function web(){
 let domain='city.daily',c,term='',path='',active=0
 if(sub==='read'){
 const i=id(arg,articles.length)
 c=reading(i);path='/news/'+(4129-i);active=webCats.indexOf(articles[i].category)
 }else if(sub==='site'){const i=id(arg,3);c=website(i);domain=directory[i][1];active=-1}
 else if(sub==='guide'){c=answerBook();active=-1;path='/guide'}
 else if(sub==='wiki'){c=wiki(id(arg,species.length));domain=directory[2][1];path='/species/'+id(arg,11);active=-1}
 else if(sub==='saved'){c='<h2>저장한 기사</h2>'+(state.kept.slice().reverse().map(i=>webLink(articles[i])).join('')||noResults('기사에서 책갈피를 눌러 두면 여기에 모여요.','web','오늘의 기사 읽기'));active=-1;path='/bookmarks'}
 else if(sub==='search'){term=(arg||'').slice(0,80);c=searchWeb(term);active=-1;path='/search'}
 else{
 active=sub==='cat'?id(arg,webCats.length):0
 const list=articles.filter(x=>!active||x.category===webCats[active]||webCats[active]==='헤이븐'&&x.tags.includes('헤이븐')).sort((a,b)=>b.date.localeCompare(a.date))
 c=`<div class="sectiontitle"><h2>${active?webCats[active]+' 뉴스':'오늘의 주요 뉴스'}</h2><small>2026. 06. 20. 토요일</small></div>${webLink(list[0],'lead')}
 <div class="minis">${list.slice(1,3).map(x=>webLink(x,'mini')).join('')}</div>
 ${list.length>3?'<h2>더 많은 소식</h2>':''}${list.slice(3).map(x=>webLink(x)).join('')}
 ${active?go('web','전체 기사 보기','miniLink'):''}`;if(active)path='/section/'+active
 }
 return win(`<div class="address">${action('webback',icon('back',19),'icon','이전 웹 페이지')}${action('webforward',icon('next',19),'icon','다음 웹 페이지')}${icoBtn('reload','refresh','새로고침')}
 <form data-form="web" class="url">${icon('lock',15)}<input role="combobox" aria-expanded="false" aria-controls="addressTerms" aria-autocomplete="list" type="text" name="word" aria-label="작품 속 주소 또는 검색어" value="${domain+path}" data-address autocomplete="off" maxlength="80"><button aria-label="검색">${icon('search',18)}</button>${hintBox('addressTerms')}</form>
 ${go('web/saved',icon('book',19,sub==='saved'),'icon','저장한 기사')}</div>
 <div class="browserWrap"><div class="portalTop">${go('web','<strong>시티<span>데일리</span></strong>','paperLogo')}
 <form data-form="web" class="websearch"><input role="combobox" aria-expanded="false" aria-controls="paperTerms" aria-autocomplete="list" name="word" value="${esc(term)}" aria-label="통합 검색" placeholder="기사, 장소, 종족 검색" maxlength="80" autocomplete="off"><button aria-label="검색">${icon('search')}</button>${hintBox('paperTerms')}</form></div>
 <nav class="paperNav">${webCats.map((x,i)=>go(i?'web/cat/'+i:'web',x,active===i?'on':'')).join('')}
 ${go('web/guide','생활 길잡이',sub==='guide'?'on':'')}${go('board','시티톡')}${go('web/site/2','공존백과',domain==='pedia.city'?'on':'')}</nav>
 <div class="paperlayout"><section class="paperMain">${c}</section><aside class="paperAside">${ads()}
 <section class="quick"><h3>자주 찾는 사이트</h3>${go('web/guide','헤이븐 생활 길잡이'+icon('next',15))}${go('map','도시 지도'+icon('next',15))}${directory.map(([n,d],i)=>go('web/site/'+i,n+icon('next',15))).join('')}</section>
 <section class="quick"><h3>많이 읽은 뉴스</h3>${[14,1,22,3,15].map(i=>go('web/read/'+i,articles[i].title)).join('')}</section></aside></div>
 <footer class="paperFoot">시티데일리 &nbsp; · &nbsp; 너라는 희귀종 속 가상 언론사</footer></div>`,'인터넷','',go('web','뉴스 홈','webhome'))
}


const staffMoments={"0":[{"text":"은 주전자를 오랜만에 꺼내 닦았다. 흠. 너무 닦았군.","where":"소장실","alts":["햇살을 받은 기문홍차와 용이 그려진 찻잔 받침, 은행잎 무늬 찻잎 함","은 주전자 표면에 휴대폰을 든 아르칸의 얼굴과 검은 뿔이 비친다."],"reply":[2,"소장님 저 두 번째 사진 저장해도 돼요? ㅋㅋㅋ"]},{"text":"동쪽 벤치는 아직 젖어 있다. 먼저 온 녀석이 다 마실 때까진 서쪽에 앉도록.","where":"정원","alts":["물뿌리개와 장갑을 둔 젖은 나무 벤치에 참새가 내려앉아 물을 마신다."]},{"text":"책을 펴니 이게 나오는군. 이 나무가 아직도 그 자리에 있으려나.","where":"직원 생활관","alts":["늦은 밤 무릎에 펼친 식물 도감 속에 노란 은행잎이 끼워져 있다."]}],"1":[{"text":"종이에 떨어진 잉크도 염동력으로 다시 주워 담을 수 있냐고요? 네, 가능합니다. 마르기 전이라면요.","where":"부소장실","alts":["만년필과 열린 잉크병 옆, 흰 종이에 보랏빛 잉크 한 방울이 떨어져 있다.","종이 위에 동그랗게 떠오른 잉크 한 방울이 보라색 그림자를 드리운다."],"reply":[7,"부소장님 혹시 어제 묻은 건…? ㅠㅠ"]},{"text":"어제 소장님과 둔 판을 다시 놓아 봤습니다. 여기서 나이트를 왜 뺐을까요, 제가.","where":"직원 생활관","alts":["달빛이 비치는 체스판 가까이에서 찍은 검은 나이트와 찻잔"]},{"text":"커피 한 잔에 비스코티는 두 개면 충분합니다. 사진을 찍기 전에도 그렇게 생각했습니다.","where":"부소장실","alts":["길이순으로 놓인 검은 연필 세 자루와 에스프레소, 비스코티 두 개와 한입 베어 문 조각"]}],"2":[{"text":"얘들아 드디어 찍었어!!! 분수가 해를 받치고 있는 것 같지 않아? 😆 근데 이거 한 장 빼고 다 두 번째처럼 나왔어…","where":"정원","alts":["분수 꼭대기에 주황빛 해가 걸린 순간, 노을을 받아 반짝이는 물방울","루엘의 복숭아빛 토끼 귀가 렌즈 앞으로 늘어져 노을과 분수를 가린 사진"],"reply":[5,"두 번째가 더 잘 나왔는데."]},{"text":"케이크 위에 있는 딸기, 다들 먼저 먹어? 난 오늘 진짜 마지막에 먹으려고 했거든? 근데 사진 찍기도 전에 먹어 버렸어 ㅋㅋㅋ","where":"직원 생활관","alts":["분홍 체크 이불 위의 딸기우유와 맨 위 딸기만 쏙 빼먹은 생크림 케이크"]},{"text":"사진 뽑으러 갔더니 사장님이 맨날 꽃만 찍냐고 그러시잖아. 그래서 이번엔 내 사진도 한 장 뽑아 왔어! 잘 나왔지? ✌️","where":"직원 생활관","alts":["분수와 수국 사진 사이에 한쪽 귀로 눈을 가린 채 브이 하는 루엘의 즉석 사진이 꽂혀 있다."]}],"3":[{"text":"영화 보면서 먹으려고 샀는데… 이제 예고편 끝났어.","where":"영화관","alts":["영화관 뒷자리에서 무릎에 올려 둔 캐러멜 팝콘과 아이스커피","통 바닥에 팝콘이 딱 한 알 남았다."],"reply":[4,"선생님, 저한테 반 남겨 주신다면서요 ㅎㅎ"]},{"text":"이거 가끔 깜빡이길래 전구 갈아 주려고 했거든. 다들 그게 더 별 같다고 그냥 두래.","where":"진료실","alts":["청진기 옆에서 노란빛을 내는 작은 별 모양 무드등"]},{"text":"으음. 범인이 누군진 알겠는데… 이걸 어떻게 밀실로 만들었지? 커피 한 잔 더 내려 와야겠네.","where":"직원 생활관","alts":["책갈피 세 개를 끼운 추리소설과 초승달이 비친 블랙커피"]}],"4":[{"text":"드디어 담요 다 떴어요. 구석에 양 한 마리 수놓다가 귀가 이쪽이 처졌던가, 저쪽이 처졌던가… 제 사진을 몇 번이나 들여다봤네요 ㅎㅎ","where":"직원 생활관","alts":["햇볕이 드는 창가에서 무릎 위에 펼친 연녹색 뜨개 담요","담요 모서리에 한쪽 귀가 살짝 처진 하얀 양을 수놓았다."],"reply":[8,"눈 감고 웃는 것까지 똑같네요."]},{"text":"반죽이 애매하게 남아서 쿠키 하나가 좀 커졌어요. 한 개만 먹겠다던 분이 저걸 쏙 집어 가시더라고요.","where":"공용 라운지","alts":["가운데 쿠키 하나가 유독 큼직한 버터쿠키 한 접시와 허브차 두 잔"]},{"text":"물 주러 갈 때마다 저 잎에 무당벌레가 앉아 있어요. 오늘로 사흘째인데, 설마 매번 같은 아이일까요?","where":"온실","alts":["물방울에 천장이 비치는 민트 새순과 그 옆에 앉은 무당벌레"]}],"5":[{"text":"거울 바꿨다. 훨씬 잘 보이네.","where":"차고","alts":["차고 앞에서 닦아 놓은 붉은 줄무늬의 검은 오토바이","새 백미러에 하얀 머리와 붉은 뿔, 휴대폰을 든 렌이 비친다."],"reply":[2,"응!! 너 엄청 잘 보여 ㅋㅋㅋㅋ"]},{"text":"세 바퀴째 따라오길래 찍어 봤다.","where":"운동장","alts":["트랙에 길게 드리운 렌의 그림자 위로 뿔 사이에 참새가 앉아 있다."]},{"text":"다 조립했는데 나사가 왜 하나 남냐.","where":"직원 생활관","alts":["작업대 위 빨간 오토바이 모형 앞에 남은 작은 나사 한 개"]}],"6":[{"text":"허브 로스트에 단호박 수프. 오늘은 껍질이 기가 막히게 구워졌어.\n한 조각은 어디 갔냐고? 주방장도 간은 봐야지, 안 그래?","where":"본관 주방","alts":["노을이 비치는 주방 조리대 위에 갓 구운 허브 로스트와 단호박 수프가 놓여 있다.","한 입 잘라 낸 닭고기와 구운 감자, 크림을 두른 단호박 수프."],"reply":[5,"간은 내가 봐도 되는데."]},{"text":"앞치마는 깨끗하길래 웬일인가 했더니.\n밀가루가 거기까지 갔네?","where":"본관 주방","alts":["빵 반죽이 놓인 조리대 아래, 나디르의 검붉은 꼬리에 밀가루가 하얗게 묻었다."]},{"text":"저 둘이 우산 하나 같이 쓰는 데 열한 회가 걸렸어.\n딱 한 잔만 하고 자려고 했는데 이러면 다음 회를 안 볼 수가 없잖아.","where":"직원 생활관","alts":["나디르의 방에서 무화과와 와인을 곁들여 드라마를 보는 밤."]}],"7":[{"text":"드디어 내 방에 컴퓨터 새로 맞췄다!!! 진짜 비싸긴 했는데… ㅠㅠ\n오늘 밤은 이걸로 신작 달려야지 ㅋㅋㅋ\n근데 두 번째 사진에 나 왜 저렇게 신났어","where":"직원 생활관","alts":["흰색 컴퓨터 본체와 민트색 키보드, 하늘성이 뜬 모니터","본체 유리 왼쪽에 휴대폰을 든 네로가 희미하게 비친다","포도 젤리 옆의 네로 2호와 키보드"],"reply":[5,"밤새 소리 지르지만 마라."]},{"text":"다섯 판 만에 드디어 잡았다!!!\n이 다음 사진이 왜 없냐고? …그건 묻지 마 ㅠ","where":"오락실","alts":["파란 슬라임 인형이 집게에 매달린 순간"]},{"text":"렌이 패드 뜯기 전에 사진 꼭 찍어 두랬는데 이제 알겠어. 얘들아 오른쪽에 저 조그만 거 보여? 저거 어디다 끼워…?","where":"직원 생활관","alts":["분해한 흰 게임패드와 오른쪽 구석의 은색 나사"],"reply":[5,"뜯기 전에 찍으랬지."]}],"8":[{"text":"요 며칠 아침마다 창가에 오는 아이예요.\n사진이랑 나란히 놓고 보니 제가 조금 통통하게 그렸네요.","where":"직원 생활관","alts":["데이지 꽃병 옆 창틀에 작은 파란 새 한 마리가 앉아 있다.","엘리안의 스케치북에 수채화로 옮긴 창가의 파란 새."],"reply":[4,"등 쪽에 섞인 하늘색이 정말 예뻐요. 저 색으로 실을 찾아봐야겠어요."]},{"text":"아침부터 머리끈을 찾았는데 어제 읽던 책에 있었어요. 책갈피는 또 어딨는지 모르겠네요.","where":"본관 도서실","alts":["식물 도감에 끼워 둔 짙은 초록색 머리끈. 화면 한쪽으로 은빛 머리카락이 보인다."]},{"text":"온실 안쪽에 달빛종이 폈어요. 가까이서 보고 싶으시면 저녁 산책 때 같이 가요.","where":"온실","alts":["온실에 핀 푸른 달빛종 꽃잎 끝에 물방울이 맺혀 있다."]}],"9":[{"text":"여기 딸기 케이크 꽤 괜찮네? 안쪽까지 딸기가 두 줄이나 들었어.\n맨 위에 있는 건 당연히 마지막에 먹어야지. 다들 그렇지?","where":"본관 3층 테라스","alts":["노을 진 테라스에서 찍은 딸기 생크림 케이크.","빈 접시 한가운데 딸기 한 알이 남아 있고, 사진 한쪽에 하얀 꼬리 끝이 보인다."],"reply":[2,"난 보자마자 먹는데!! 누가 가져가면 어떡해?"]},{"text":"차 세워 놓고 노을 찍다가 보니까 거울 쪽이 더 잘 나오길래.\n어때? 이 정도면 오늘 드라이브 성공이지?","where":"강변","alts":["강변에 세운 차의 사이드미러에 금빛 휴대폰을 든 마르센이 비친다."]},{"text":"오늘 넥타이는 어느 쪽이 나을까?\n일단 금색에 한 표 들어왔어.","where":"직원 생활관","alts":["침대에 두 넥타이가 나란히 놓여 있고 금색 넥타이 위로 하얀 꼬리 끝이 걸쳐 있다."]}]}
const postOrder=[2,7,9,4,0,6,1,8,5,3]
const snsBios=['차를 마시는 동안엔 답이 늦다.','급한 용무는 내선으로 부탁드립니다.','날씨 좋은 날엔 거의 정원에 있어! 📷','다 읽고 나면 빌려 줄게. 결말은 묻지 말고…','요즘은 뜨개질을 배워요. 🧶','주말에 비 안 온다며.','맛있게 먹었으면 빈 접시만 돌려줘.','네로 2호랑 계정 같이 씀. 오타는 다 걔가 낸 거야','온실에서 본 것들을 조금씩 그려 두고 있어요.','주말 드라이브 코스 추천받아. 디저트 맛있는 곳으로.']
const posts=[0,1,2].flatMap(n=>postOrder.map((i,j)=>{
 const post=staffMoments[i][n]
 const offset=staffMoments[i].slice(0,n).reduce((a,p)=>a+p.alts.length,0)
 const images=post.alts.map((_,index)=>'m'+i+'-'+(offset+1+index))
 const when=n===1?'3일 전':n===2?'지난주':['5분 전','18분 전','33분 전','1시간 전','2시간 전','3시간 전','4시간 전','어제','어제','어제'][j]
 return {...post,i,when,images,image:images[0]}
}))
const photoPosition={}
function album(j){
 const p=posts[j],num=p.images.length,pos=photoPosition[j]||0
 const slide=i=>action('zoom/'+p.images[i],photo(p.images[i],'snap',p.alts[i]),'snapbtn',p.alts[i]+' 크게 보기')
 if(num===1)return '<div class="mAlbum">'+slide(0)+'</div>'
 const change=(n,html,cl,label)=>action('album/'+j+'/'+n,html,cl,label)
 return `<div class="mAlbum" data-album="${j}">${slide(pos)}
 <div class="albumNum" aria-live="polite">${pos+1} / ${num}</div>
 ${pos?change(pos-1,icon('back',19),'albumLeft','이전 사진'):''}
 ${pos<num-1?change(pos+1,icon('next',19),'albumRight','다음 사진'):''}
 <div class="albumDots">${p.images.map((_,n)=>change(n,'',n===pos?'current':'',(n+1)+'번째 사진')).join('')}</div></div>`
}
function changePhoto(j,n){
 if(n<0||n>=posts[j].images.length)return
 const el=$('[data-album="'+j+'"]')
 if(!el)return
 photoPosition[j]=n
 el.outerHTML=album(j)
}
let swipeStart=null
document.addEventListener('touchstart',e=>{
 const el=e.target.closest('[data-album]')
 const p=e.touches[0]
 swipeStart=el&&e.touches.length===1?{j:Number(el.dataset.album),x:p.clientX,y:p.clientY}:null
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!swipeStart)return
 const {j,x,y}=swipeStart,p=e.changedTouches[0],d=p.clientX-x
 swipeStart=null
 if(Math.abs(d)>34&&Math.abs(d)>Math.abs(p.clientY-y)*1.4){
 if(e.cancelable)e.preventDefault()
 changePhoto(j,(photoPosition[j]||0)+(d>0?-1:1))
 }
},{passive:false})
document.addEventListener('keydown',e=>{
 const el=e.target.closest('[data-album]')
 if(!el||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 const j=Number(el.dataset.album)
 changePhoto(j,(photoPosition[j]||0)+(e.key==='ArrowLeft'?-1:1))
 $('[data-album="'+j+'"] .snapbtn').focus({preventScroll:true})
})

function postHtml(j){
 const p=posts[j],s=staff[p.i],liked=state.liked.includes(j),stored=state.saved.includes(j),comments=state.comments[j]||[],reply=p.reply
 return `<article class="post" id="post${j}">
 <div class="posthead">${go('moment/user/'+p.i,avatar(p.i,40)+`<div><b>${s.id}</b><small>${p.where} · ${p.when}</small></div>`,'rowlink')}
 ${go('talk/'+p.i,icon('send',20),'icon',s.name+'에게 메시지')}</div>
 ${album(j)}
 <div class="postact">${action('like/'+j,icon('heart',24,liked),'icon '+(liked?'like':''),liked?'좋아요 취소':'좋아요')}
 ${icoBtn('comment/'+j,'chat','댓글 쓰기')}${icoBtn('posturl/'+j,'link','게시물 링크 복사')}
 ${action('mark/'+j,icon('book',22,stored),'icon',stored?'저장 취소':'게시물 저장')}</div>
 <b class="likeCount">좋아요 ${(j*7+24)%53+14+(liked?1:0)}개</b><p>${go('moment/user/'+p.i,'<b>'+s.id+'</b>')} ${p.text}</p>
 ${reply?`<p class="reply">${go('moment/user/'+reply[0],'<b>'+staff[reply[0]].id+'</b>')} ${reply[1]}</p>`:''}
 ${comments.map((t,n)=>`<p><b>나</b> ${esc(t)} ${action('delcomment/'+j+'/'+n,'삭제','delcom')}</p>`).join('')}
 ${activityLog.postButton(j)}
 <form class="comment" data-form="comment" data-id="${j}"><input aria-label="나만 보는 댓글" maxlength="250" placeholder="댓글 달기…" autocomplete="off" name="word"><button>게시</button></form></article>`
}
function moment(){
 const u=id(arg),p=staff[u],profile=sub==='user',single=sub==='post'
 const sel=posts.map((x,j)=>j).filter(j=>profile?posts[j].i===u:sub==='saved'?state.saved.includes(j):single?j===id(arg,posts.length):true)
 const stories=`<div class="stories">${itemOrder.map(i=>action('story/'+i,`<span>${avatar(i,57)}</span><small>${staff[i].name}</small>`,state.stories.includes(i)?'done':'')).join('')}</div>`
 let c=profile?`<div class="account">${avatar(u,86)}<div><h2>${p.id}</h2><b>${p.name} · ${p.role}</b><p>${snsBios[u]}</p></div></div><div class="socialLinks">${go('haven/who/'+u,'직원 프로필','ghost')+go('talk/'+u,'메시지','ghost')}</div>
 <div class="socialgrid">${sel.map(j=>go('moment/post/'+j,photo(posts[j].image,'',posts[j].text))).join('')}</div>`:
 (sub==='saved'?'<h2>저장한 게시물</h2>':single?'':stories)+(sel.length?sel.map(postHtml).join(''):noResults('다시 보고 싶은 글은 책갈피로 저장해 보세요.','moment','피드 보기'))
 return win(`<div class="social"><div class="feed">${c}</div><aside class="accounts"><h3>헤이븐 사람들</h3>${itemOrder.map(i=>go('moment/user/'+i,avatar(i,39)+`<div><b>${staff[i].name}</b><small>@${staff[i].id}</small></div>`,'rowlink')).join('')}<small>좋아요와 댓글은 이 기기에서만 보여요.</small></aside></div>`,'모먼트',tabs([['moment','피드'],['moment/saved','저장됨']],sub==='saved'?'moment/saved':'moment'))
}
const story=i=>{
 const p=staff[i],a=posts.find(t=>t.i===i)
 if(!state.stories.includes(i))flip('stories',i)
 const note=activityLog.momentEntry(posts.indexOf(a),'story')
 show(`<div class="storyPanel">${photo(a.images.at(-1),'',a.alts.at(-1))}<div class="storyHeader">${go('moment/user/'+i,avatar(i,40)+p.id,'rowlink')}${icoBtn('dismiss','close','닫기')}</div>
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
 <div class="bubbles" role="log" aria-label="대화 내용"><small class="chatdate">6월 20일 토요일</small>
 <div class="incoming">${avatar(i,34)}<div><div class="bubble">${p.hi}</div>${i===1?go('haven/info','입소자 생활 안내','attachment'):i===7?go('gallery','헤이븐 앨범 보기','attachment'):''}</div></div>
 ${log.map(t=>`${t.again?'<small class="chatdate later">잠시 후</small>':`<div class="outgoing"><small>${esc(t.time)}</small><div class="bubble">${esc(t.say)}</div></div>`}<div class="incoming${Date.now()-t.t<550?' justIn':''}">${avatar(i,34)}<div><div class="bubble">${esc(t.reply)}</div>${sentPhoto(t.photoId)}${talkMap(i,t.reply)}${t.leaving?`<div class="bubble parting">${esc(t.leaving)}</div>`:''}</div></div>`).join('')}</div>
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
 <div class="explain"><b>너라는 희귀종 · 헤이븐</b><p>2026년 6월 20일, 입소 첫날 저녁입니다. 화면의 날짜와 시각은 작품 속 시간을 따릅니다. 이 태블릿의 전화와 메신저는 대사로 진행되는 체험 기능입니다.</p><p>읽음 표시, 대화, 반응과 설정은 이 브라우저에만 저장됩니다. 인터넷 앱의 광고 두 개는 외부 크랙 페이지로 연결됩니다.</p>
 ${action('reset','이 기기의 첫날 기록 초기화','textRed')}</div>`)
}
const closeApp=()=>nav('home')
function copyLink(h=location.hash){
 const link=location.origin+location.pathname+h
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(link).then(()=>toast('링크를 복사했어요.')).catch(()=>copyBox(link))
 else copyBox(link)
}
function copyBox(link){popup('링크 복사',`<input id="shareText" value="${esc(link)}" readonly>`);$('#shareText').select()}
const placeSeed=[{"name":"헤이븐","kind":"생활","tags":"인간 보호소 마르센 재단 보호시설 생활 지원 면회","about":"마르센 재단이 운영하는 정부 인가 인간 보호시설. 생활 지원과 진료, 외출 동행을 제공한다. 북쪽 산자락에 자리해 정문까지는 숲길을 따라 올라가야 한다. 숲 너머로 강과 도심이 내려다보인다. 거주자를 위해 길 안내는 정문에서 끝난다.","hours":"외부인 출입 제한 · 사전 허가제","tip":"면회는 재단을 통해 미리 신청해야 한다. 방문할 사람의 동의가 있어야 일정이 정해진다.","menu":[],"reviews":[]},{"name":"헤이븐 앞 정류장","kind":"교통","tags":"마도전차 강변선 북부 7번 버스 정류소 대중교통 서문 3번 버스","about":"헤이븐 진입로 바깥 숲길에 있는 정류장. 강변선 전차와 북부 7번, 서문 3번 버스가 출발한다.","hours":"강변선 · 북부 7번 · 서문 3번","tip":"강변광장까지 곧장 갈 땐 느티나무공원 방면 전차를 타면 된다. 버스 승강장은 가로수 건너편에 있다.","menu":[],"reviews":[]},{"name":"강변광장","kind":"교통","tags":"마도전차 환승 강변선 순환 2호선 야시장 등불제 축제 막차 버스","about":"강변선과 순환 2호선이 만나는 넓은 광장. 낮에는 전차를 갈아타는 이들이 분주히 오가고 저녁엔 강 쪽 계단이 야외 객석이 된다.","hours":"광장 상시 개방 · 전차는 정류장에서 운행 시간 확인","tip":"6월 20일 등불제는 20:10부터 12분간 열린다. 수어 해설이 잘 보이는 자리와 음성 안내 수신기는 강 쪽 안내소에 물어보면 된다.","menu":[],"reviews":[]},{"name":"강변 토요시장","kind":"쇼핑","tags":"주말 시장 먹거리 디저트 과일 딸기 푸딩 복숭아 타르트 야시장 포장","about":"토요일 강변에만 서는 장. 기후가 다른 마법 온실에서 자란 과일을 한자리에서 맛볼 수 있다. 서쪽 끝 빵집은 파이도 한 조각씩 싸 준다.","hours":"토 09:00~일몰 · 6월 20일 일부 매대 21:00까지","tip":"딸기 푸딩을 노린다면 11시 전, 복숭아 타르트 첫 판은 12시 30분에 맞춰 서쪽 입구로 가면 된다.","menu":[["딸기 푸딩 한 병","4,500원"],["복숭아 타르트 한 조각","5,800원"],["청포도 얼음차","3,500원"],["제철 과일 한 컵","4,000원"]],"reviews":[["한입만진짜",5,"푸딩 왜 두 개만 샀지… 딸기 밑에 부드러운 부분이 진짜 맛있는데 바닥 긁는 소리 나서 좀 민망했어요"],["ciel7",4,"상인분한테 초록 잎이 제일 신선한 거냐고 물어봤더니 잎 색은 온실 구분용이래요 ㅋㅋ 다 같은 날 땄다고"],["점심산책",3,"주스 들고 돌아다니긴 좋은데 앉아서 파이 먹을 만한 자리가 없더라구요.","이번 주부터 꽃 가게 뒤편에 긴 탁자를 두 줄 더 폈어요. 포장한 음식도 거기서 드셔도 됩니다."],["후추씨",5,"타르트는 끝부분 살짝 눌은 거 달라고 해보세요. 복숭아즙 스며들어서 바삭쫀득함."]]},{"name":"온돌찻집 모락","kind":"카페","tags":"찻집 온열 석판 전통차 라미아 좌식 구시가지 극장 골목 야간 데이트","about":"극장 골목 끝의 작은 찻집. 창가엔 높은 의자가, 안쪽엔 온기를 직접 조절할 수 있는 낮은 돌바닥 자리가 세 곳 있다.","hours":"화~일 12:00~23:30 · 주문 마감 23:00","tip":"주말 저녁에는 온돌 자리가 빨리 찬다. 라미아 둘이 함께라면 예약할 때 몸을 펼 자리가 넓은 안쪽 방을 요청하면 된다.","menu":[["볶은 밤 밀크티","6,500원"],["말린 귤껍질차","5,500원"],["생강배차 한 주전자","8,000원"],["따뜻한 꿀떡 세 알","4,500원"]],"reviews":[["똬리둘",5,"테이블 다리가 한쪽에 몰려 있길래 왜 저렇게 만들었나 했는데 둘이 들어가서 똬리 틀어 보니까 바로 이해했어요. 아 편해…"],["coco__",4,"밤 밀크티는 딱 군밤 속 파먹는 맛. 다 마시고 나니까 밑에 밤이 잔뜩 남아서 작은 숟가락 받았어요."],["막공만세",5,"공연 끝나고 손 녹이러 들렀다 꿀떡 추가하고 또 추가하고. 저녁을 여기서 해결함"],["말차콜렉터",3,"옆자리랑 커튼 하나 사이라 대화가 너무 잘 들림. 조용히 책 읽으실 분은 차라리 창가가 나아요."],["꼬리추워",4,"저녁에 그냥 가니 온돌은 만석이었어요ㅠ 두 자리 이어서도 예약되나요?","네. 일행이 많으시면 오시는 시간을 알려 주세요. 칸막이를 걷어 두면 두 자리를 같이 쓰실 수 있어요."]]},{"name":"유리별극장","kind":"문화","tags":"영화관 영화 극장 골목 소극장 심야 자막 유리별의 우체부 데이트","about":"구시가지에 남은 단관 영화관. 오래된 무대의 붉은 막이 걷히면 영화가 시작된다. 이번 주말 상영작은 〈유리별의 우체부〉.","hours":"첫 상영 10:30 · 심야 상영 금·토 23:50","tip":"종소리와 문 여는 소리까지 자막으로 보려면 시간표에서 귀 모양 표시가 붙은 회차를 고르면 된다.","menu":[["일반 관람권","11,000원"],["첫 회 관람권","7,500원"],["심야 관람권","9,000원"],["갈색설탕 팝콘","4,000원"]],"reviews":[["편지함33",5,"종소리가 매번 다르다길래 세다가 나중엔 그냥 울었어요. 끝나고 불 천천히 켜 주셔서 감사합니다…"],["파란뿔",4,"마지막 줄 오른쪽에 등받이 낮은 자리 두 개 있음. 뿔이 뒤로 나서 보통 등도 못 기대는데 여기선 편히 봤네요."],["팝콘절반",3,"의자 푹신한데 앉을 때마다 끼익ㅋㅋ 조용한 영화라 자세도 못 바꿈","삐걱이는 좌석을 찾고 있어요. 다음에 오시면 매표소에 좌석 번호 한 번만 알려 주시면 감사하겠습니다."],["두시영화",5,"관이 작아서 뒷줄 시야가 의외로 좋습니다. 대사 끊기고 문 열리는 장면에서 진짜로 뒤 돌아봄."],["필름보관함",4,"입장권 아직도 두꺼운 종이에 구멍 뚫어 줘요. 영화 제목이랑 날짜 남아서 모으는 맛이 있음."]]},{"name":"미나의 소금빵","kind":"카페","tags":"빵집 베이커리 극장 골목 새벽 포장 버터 소금빵 흡혈족","about":"흡혈족 제빵사 미나가 혼자 굽는 빵집. 문 연 시간에는 진열대에서 고르고 새벽엔 골목 옆 주방 창문에서 막 구운 소금빵을 산다.","hours":"화~일 08:00~17:00 · 새벽 판매 03:00","tip":"새벽엔 기본 소금빵만 마흔 개 굽는다. 정문에서 골목을 돌아 불 켜진 작은 창문을 두드리면 된다.","menu":[["버터 소금빵","2,800원"],["쪽파 크림 소금빵","3,800원"],["무화과 호밀빵","5,500원"],["찬 우유 한 병","2,000원"]],"reviews":[["야간반장",5,"청소 끝내고 두 개 사서 하나는 집에 가져가야지 하는데 아직 한 번도 성공을 못 했습니다."],["00시퇴근희망",5,"새벽 세 시 칠 분에 갔더니 딱 제 앞에서 끝남. 다음날은 열 분 일찍 가서 샀어요. 밑바닥이 과자예요 과자"],["베리언니",3,"쪽파 맛있는데 크림이 제 입엔 좀 달았어요. 플레인이 더 취향."],["빈봉투",4,"일반 영업시간에도 갓 나온 거 사고 싶어요. 아침 첫판 말고 언제 나오나요?","보통 열한 시 반에 한 번 더 나와요. 제가 반죽 보느라 십 분쯤 늦을 때는 창문에 작은 종을 달아 둡니다."],["손난로대용",5,"아들이랑 반 갈랐는데 둘 다 바닥 먹겠다고 다퉜어요. 다음부턴 세로로 잘라야지."]]},{"name":"파스타집 올리오","kind":"식당","tags":"구시가지 양식 파스타 저녁 점심 혼밥 데이트","about":"구시가지 구두 수선집 자리에 들어선 여덟 테이블짜리 식당. 주방을 마주 보는 긴 식탁에 앉으면 주문한 면이 뽑혀 나오는 게 보인다.","hours":"수~월 11:30~21:30 · 쉬는 시간 15:00~17:00","tip":"점심 열두 시 전이면 예약 없이도 앉기 편하다. 산초 향이 강한 메뉴는 주문할 때 양을 조절할 수 있다.","menu":[["바지락 마늘 스파게티","14,000원"],["산초 레몬 생면","15,000원"],["오래 끓인 소고기 라구","17,000원"],["접시에 구운 감자 뇨키","16,000원"]],"reviews":[["오늘은외식",5,"애가 밖에서는 감자 안 먹는데 뇨키를 제 접시에서 일곱 개나 가져갔어요. 제 건 세 개 남고요."],["파란접시",3,"바지락 양도 많고 면도 좋은데 간은 꽤 세요. 빵 추가해서 겨우 맞춰 먹음.","다음에는 주문할 때 간을 약하게 해 달라고 말씀해 주세요. 바지락 육수를 조금 덜 졸여 드릴게요."],["면이면다좋아",5,"산초 레몬 누가 생각한 조합이죠? 첫입은 어라 싶다가 접시 들고 소스까지 먹고 싶어짐"],["한명인데요",4,"혼자 갔는데 긴 테이블 끝에 딱 한 자리 남아 있었어요. 주방에서 면 뽑는 분이랑 세 번 눈 마주침 ㅎ"],["느린점심",4,"라구 시키고 흰 셔츠에 한 방울 튀자마자 말없이 앞치마 주심. 다음엔 처음부터 받을게요."]]},{"name":"옛 돌다리","kind":"문화","tags":"인어 합창단 수중 음악회 공연 산책 보행자 다리 강변 강변길","about":"강 남북의 책방길을 잇는 보행자 전용 다리. 인어 합창단이 공연할 때는 물속 금속판의 떨림이 다리 난간을 통해 전해진다.","hours":"상시 개방 · 다음 공연 6월 21일 14:00","tip":"다리 중간 파란 끈이 묶인 곳에 귀를 대면 노래가 잘 들린다. 낮은 난간 쪽에서도 들을 수 있다.","menu":[["다리 통행","0원"],["수중 합창 관람","0원"]],"reviews":[]},{"name":"중앙역","kind":"교통","tags":"전차 마도전차 강변선 순환 2호선 환승 버스 천익족 착륙장 분실물센터","about":"도심 마도전차와 버스가 모이는 환승역. 역 옥상에 천익족 착륙장이 있고 대합실 한쪽에는 분실물센터가 있다.","hours":"환승 안내 · 분실물센터 첫차~막차","tip":"옥상 착륙장 한 곳이 방수 공사 중이다. 6월 22일 첫차 전까지는 중앙도서관 옥상에 내려 걸어오는 편이 빠를 수 있다.","menu":[],"reviews":[]},{"name":"중앙도서관","kind":"문화","tags":"책 독서 열람실 장기 대출 청음실 정령 옥상 착륙장","about":"햇살이 깊이 들어오는 열람실과 작은 청음실이 있는 시립 도서관. 장기 연구용 책은 따로 보관하고 같은 책을 읽을 수 있게 열람본을 남겨 둔다.","hours":"화~일 09:00~21:00 · 옥상 착륙장 별도 개방","tip":"다음 달부터 청음실에서 계절마다 달라지는 정령의 목소리를 들을 수 있다. 창가 열람석은 평일 오후가 한산하다.","menu":[["자료 열람","0원"],["회원증 첫 발급","0원"],["청음실 이용","0원"]],"reviews":[]},{"name":"시립미술관","kind":"문화","tags":"미술관 전시 관람 그림 초상화 녹색 옷을 입은 용 로안 데이트","about":"옛 극장과 화실에서 건너온 그림을 모은 미술관. 2층 초상화실에서는 1756년작 〈녹색 옷을 입은 용〉과 그날의 의상 대여 장부를 나란히 볼 수 있다.","hours":"화~일 10:00~18:00 · 금·토 20:00까지","tip":"입장은 문 닫기 30분 전까지. 작은 글씨나 그림을 자세히 보고 싶다면 안내 데스크에서 확대경을 빌릴 수 있다.","menu":[["상설전","0원"],["특별전 〈무대 뒤의 화가들〉","8,000원"],["음성 안내기","2,000원"]],"reviews":[["눈좋은편",5,"맨 아래 단추 자리 실 두 가닥 찾았어요 ㅋㅋ 옆에서 똑같이 찾던 모르는 분이랑 하이파이브함"],["발걸음수집가",4,"초상화 앞만 줄 길고 뒤에 배경화 방은 텅 비었어요. 다리 그린 대형 그림이 저는 제일 좋았습니다."],["지우개가루",3,"안내기 소리 작고 중간중간 끊겨요. 글로 읽는 게 빨랐음.","이어폰 단자가 느슨한 기기 두 대를 교체했습니다. 관람 중 불편하시면 각 층 직원에게 바로 교환을 요청해 주세요."],["단추한개",5,"기념품점에 초상화 엽서랑 그림 속 은단추를 따로 팔아요. 진짜 장사 잘한다. 둘 다 샀습니다."]]},{"name":"시청 앞 시계탑","kind":"문화","tags":"광장 약속 장소 종소리 시청 악기점 벤치 시계","about":"둥근 돌계단 위에 선 네 면짜리 시계탑. 시간마다 종이 울린다. 광장 동쪽은 악기점이 모인 상가, 서쪽은 벤치가 늘어선 그늘길이다.","hours":"바깥 광장 상시 개방 · 탑 내부 출입 제한","tip":"여럿이 만날 때는 시청을 바라보고 서쪽 벤치나 동쪽 악기점 중 한 곳을 정해 두는 편이 좋다.","menu":[],"reviews":[]},{"name":"물빛수족관","kind":"문화","tags":"아쿠아리움 수족관 바다 해파리 수중 터널 체험 데이트 실내","about":"수변공원 지하로 이어지는 수족관. 강에서 바다로 내려가는 순서로 전시를 따라가면 은빛 물고기 떼가 도는 둥근 터널과 해파리 방이 나온다.","hours":"매일 10:00~20:00 · 입장 마감 19:00","tip":"가오리 먹이 주기 해설은 11시와 15시. 큰 수조 정면보다 오른쪽 반 층 아래에서 가오리 배가 잘 보인다.","menu":[["성인 입장권","23,000원"],["어린이 입장권","15,000원"],["해설사 동행 관람","5,000원"],["연간 이용권","68,000원"]],"reviews":[["유리너머",5,"터널 지날 때 가오리가 남친 머리 위에 딱 붙어서 찍혔어요. 올해 건진 사진 중 최고"],["야광우산",4,"해파리 방 안쪽에 앉는 데가 있어요. 조명 바뀌는 거 보다가 약속 시간 늦을 뻔."],["버블티얼음적게",3,"주말엔 유모차가 많아서 터널 진입부터 천천히 이동해요. 표값 생각하면 한 바퀴로 끝내기 아쉬웠음.","터널 출구 왼쪽에 첫 전시실로 돌아가는 길이 있어요. 퇴장하시기 전까지는 몇 번이든 더 보셔도 돼요."],["물속에서옴",5,"인어라 친구들이 여길 왜 돈 내고 가냐고 하는데 친구들아 너네도 숲 사진전 가잖아… 민물고기 해설 재밌었습니다."],["시작은구경",4,"기념품 가게에 가오리 뒤집으면 담요 되는 인형 있어요. 아이 하나 저 하나 사 왔습니다."]]},{"name":"느티나무공원","kind":"자연","tags":"북부 수목 산책 잔디 피크닉 나들이 공원 나무 그늘","about":"언덕 아래 큰 느티나무를 가운데 둔 공원. 강을 따라 걷는 낮은 길과 잔디밭을 돌아 제자리로 오는 둥근 길이 나뉜다.","hours":"상시 개방 · 잔디밭 08:00~20:00","tip":"잔디밭 동쪽 물 마시는 곳에서 출발하면 계단 없이 한 바퀴 돌 수 있다. 천천히 걸어서 20분쯤 걸린다.","menu":[],"reviews":[]},{"name":"리브레몰","kind":"쇼핑","tags":"복합 쇼핑몰 백화점 의류 맞춤 수선 날개 뿔 꼬리 실내 푸드코트","about":"신시가지의 다섯 층짜리 쇼핑몰. 2층 옷 매장 한쪽에 날개 틈과 꼬리 구멍을 맞추는 수선실이 있다. 최상층 식당가에선 광장이 내려다보인다.","hours":"매일 10:30~21:00 · 식당가 22:00까지","tip":"수선실은 저녁 7시에 접수를 닫는다. 옷을 사기 전에도 수선 가능한 원단인지 먼저 물어볼 수 있다.","menu":[["일반 바지 기장 수선","5,000원"],["꼬리 트임 수선","9,000원"],["날개 덮개 단추 추가","12,000원"],["물품 보관함 3시간","2,000원"]],"reviews":[["구름접기",5,"셔츠 등판 구멍 맞춰 주실 때 날개를 접었다 폈다 세 번이나 시키시더니 진짜 하나도 안 당김."],["주머니없음",4,"수선 맡기고 밥 먹고 오니 완료. 영수증에 대기 번호 있으니 저처럼 버리지 마세요."],["o_o7",3,"주말 푸드코트 테이블 잡기가 별 따기예요. 트레이 든 상태로 두 바퀴 돌았어요.","주말 점심에는 안쪽 행사장도 식사 공간으로 열고 있습니다. 물 마시는 곳 옆 유리문으로 들어오시면 돼요."],["검은뿔짧은뿔",4,"모자 가게 거울이 커서 뒤쪽 뿔까지 다 보이는 게 좋습니다. 쓸 수 있는 모자는 두 개뿐이었지만…"]]},{"name":"동쪽탑 전망대","kind":"문화","tags":"전망대 야경 일몰 도시 강변 데이트 노을 망원경","about":"도시 동쪽 끝에 솟은 옛 관측탑. 유리 전망층에서 강이 굽어지는 곳과 구시가지 지붕들을 한눈에 볼 수 있다. 맑은 날에는 옥상도 개방한다.","hours":"매일 11:00~22:00 · 마지막 승강기 21:20","tip":"일몰 30분 전에는 서쪽 창가부터 찬다. 유리 반사가 신경 쓰이면 기념품점 옆 바깥 계단으로 올라가면 된다.","menu":[["성인 입장권","9,000원"],["어린이 입장권","5,000원"],["고정 망원경 3분","500원"]],"reviews":[["16층사는용",4,"비행할 땐 바람에 눈도 제대로 못 뜨는데 여긴 앉아서 노을 다 봤어요. 이런 게 좋구나."],["초점은어디에",5,"카메라 렌즈를 유리에 거의 붙이고 찍으면 실내 불빛 안 비쳐요. 강 위 전차가 빛 한 줄로 찍힘!"],["단둘이",3,"해 질 때쯤 맞춰 갔더니 승강기 줄에서 이미 해가 졌어요. 야경도 예쁘긴 하네요."]]},{"name":"도심 온실","kind":"자연","tags":"유리 온실 식물원 정원 꽃 달빛종 야간 관람 사진 산책","about":"식물원길에 나란히 선 유리 온실 세 동. 건물마다 온도와 습도가 다르다. 해가 지면 푸른 달빛종이 꽃잎을 펴는 구역부터 조명을 낮춘다.","hours":"화~일 09:00~18:00 · 6월 20일 야간 개방 21:30까지","tip":"이번 토요일 달빛종은 일몰 30분 뒤부터 한 시간쯤 핀다. 꽃이 도로 오므라들 수 있어 빛 마법과 플래시는 꺼 둬야 한다.","menu":[["온실 관람","3,000원"],["야간 입장권","4,000원"],["주말 화분 심기","7,000원"]],"reviews":[["흙묻은앞치마",5,"꽃 보러 갔다가 식충식물 앞에서 40분 있었어요. 입 꼭 다문 애 옆에 오늘 벌써 먹었다는 팻말 붙어 있음 ㅋㅋ"],["필름두장",4,"달빛종은 정면도 예쁜데 맞은편 유리에 비친 걸 같이 보면 두 배로 반짝거려요."],["차가운안경",3,"열대관 들어가자마자 안경에 김 확 서립니다. 일행 따라가다 식물 이름표에 인사함."],["풀잎엽서",5,"어머니가 기르는 난초 이름을 몰라서 직원분께 사진 보여 드렸더니 같은 난초 있는 데까지 데려다주셨어요. 감사해요."]]},{"name":"야간 순환진료소","kind":"생활","tags":"지역 순환 진료소 병원 야간 진료 의료 흡혈족 대기실","about":"지역 의료진이 돌아가며 밤 진료를 맡는 구시가지 진료소. 접수창구 옆에는 빛이나 소리에 민감한 방문객을 위한 별도 대기실이 있다.","hours":"매일 20:00~다음 날 06:00","tip":"조용한 대기실은 접수할 때 요청하면 된다. 안에서는 호출음 대신 번호가 켜지는 작은 표시판으로 순서를 확인한다.","menu":[],"reviews":[]},{"name":"강변수영장","kind":"생활","tags":"수영 물놀이 야외 인어 천익족 그늘 파라솔 샤워실 운동","about":"강변공원 안에 올해 문을 연 야외 수영장. 날개를 말릴 수 있는 넓은 평상과 바닥을 촉촉하게 유지하는 인어 휴게 구역이 있다.","hours":"매일 08:00~19:00 · 마지막 입장 18:00","tip":"개장 첫 주 오전에는 입장권을 사기 전에 시설을 둘러볼 수 있다. 그늘이 드는 평상은 나무 옆부터 찬다.","menu":[["성인 하루 이용권","8,000원"],["어린이 하루 이용권","4,000원"],["큰 수건 대여","2,000원"],["파라솔 한 자리","5,000원"]],"reviews":[["세바퀴만",4,"아침에 운동하러 다녀왔어요. 강 쪽 맨 끝 레인에서 숨 쉬려고 고개 돌리면 전차 지나가는 게 보여요."],["물기촉촉",5,"인어 휴게실 써 보고 후기 남겨요. 바닥에 계속 물이 얕게 흐릅니다. 꼬리 끝만 따로 물에 담그고 있을 필요 없어서 편해요."],["내깃털내가",4,"날개 걸리던 그늘막 사라졌네요!! 대신 맨발로 평상까지 갈 때 바닥이 좀 뜨거웠어요."],["유월준비",3,"수건 대여하는 데랑 반납하는 데가 반대쪽이에요. 집 가다 말고 다시 한 바퀴 돌았네요.","갈아입는 곳 앞에도 반납 바구니를 놓았습니다. 다음번엔 나오시면서 바로 넣어 주세요."]]},{"name":"강변식당 여울","kind":"식당","tags":"강변 남단 레스토랑 양식 스테이크 저녁 데이트 기념일 예약 야경","about":"강 쪽으로 길게 난 창을 따라 둘이 앉는 자리가 이어진다. 화덕에 구운 채소와 생선을 내고 저녁엔 두 사람이 나눠 먹는 코스도 준비한다.","hours":"화~일 12:00~22:00 · 쉬는 시간 15:00~17:30","tip":"나란히 앉아 강을 보려면 창가, 마주 앉아 이야기하려면 안쪽 둥근 탁자를 예약하면 된다. 코스 주문은 20시까지다.","menu":[["허브를 넣은 통생선 구이","26,000원"],["화덕 채소와 따뜻한 치즈","15,000원"],["안심 스테이크","35,000원"],["저녁 코스 2인","88,000원"],["배와 로즈메리 탄산수","6,000원"]],"reviews":[["한달에한번",5,"예약할 때 처음 만난 날짜 여쭤보신 이유가 있었네요. 디저트 접시에 초콜릿으로 적어 주셨어요. 남편은 제가 따로 부탁한 줄 알아요.","그날 두 분이 같은 색 옷 입고 오신 거 기억나요. 사진 예쁘게 나왔길 바라요!"],["river03",4,"둘이 어디 앉을까 고민하다 창가로 했어요. 밥 먹으면서 지나가는 배에 이름 붙이느라 시간 다 감."],["대식가둘",3,"코스는 천천히 나와요. 7시에 앉아서 디저트 먹고 보니 거의 9시. 뒤에 영화 잡아 두실 분 참고."],["한접시더",5,"고기보다 채소가 더 맛있어요. 특히 까맣게 그을린 양배추에 그 치즈… 이거만 단품으로 한 번 더 시켰습니다."],["흠흠",4,"통생선 반 갈라서 가시 다 발라 주셨어요. 껍질 파삭하고 속 촉촉. 탄산수는 로즈메리 향이 꽤 세요."]]},{"name":"한 조각의 오후","kind":"카페","tags":"디저트 케이크 과일 파르페 강변 북단 커피 포장 데이트","about":"옛 돌다리 북쪽의 디저트 가게. 매일 다른 과일로 케이크를 만들고 주문을 받으면 유리잔에 파르페를 쌓기 시작한다.","hours":"수~월 11:00~20:30 · 파르페 주문 19:30까지","tip":"잘라 파는 케이크는 입구 오른쪽 진열장에 있다. 돌다리 산책길에 가져갈 땐 보냉 포장을 따로 요청할 수 있다.","menu":[["백도 생크림 케이크","7,200원"],["검은 체리 파르페","11,000원"],["소금 캐러멜 푸딩","5,200원"],["진한 찬 커피","4,500원"],["살구 아이스티","5,000원"]],"reviews":[["스푼길이",5,"체리 파르페 밑에 또 체리 있어요. 친구랑 위에 거 하나씩 나눠 먹고 마지막 하나 누가 먹을지 가위바위보함"],["단거잘못먹음",4,"백도 케이크 크림이 거의 안 달아서 좋아요. 빵보다 복숭아가 더 두껍던데요?"],["창가수집중",3,"테이블이 너무 작아요. 파르페 두 개 음료 두 잔 올리니까 가방은 무릎에 두고 먹었습니다.","벽 쪽에 접이식 바구니를 두었어요. 자리까지 가져가서 쓰셔도 됩니다."],["이름뭐하지_",5,"푸딩 두 개 사 와서 냉장고에 넣어뒀는데 동생이 자기가 둘 다 먹고 빈 병은 왜 도로 넣어놓는 거지"],["0119",4,"비 오는 날 창가 앉으면 돌다리 건너는 우산들 구경하기 좋아요. 다만 커피가 진짜로 진합니다."]]},{"name":"바람개비 유원지","kind":"문화","tags":"놀이공원 유원지 대관람차 회전목마 야간 놀이기구 데이트 나들이","about":"언덕 위의 오래된 놀이공원. 강 쪽 대관람차는 해가 질 무렵부터 바람개비 모양으로 불을 밝힌다. 입장만 하고 놀이기구 표는 따로 사도 된다.","hours":"평일 11:00~20:00 · 주말 10:00~22:00","tip":"대관람차는 문 닫기 30분 전에 타는 줄을 닫는다. 뿔이나 날개가 닿을까 걱정되면 입구의 모형 좌석에 미리 앉아 볼 수 있다.","menu":[["입장권","5,000원"],["종일 자유이용권 입장 포함","32,000원"],["대관람차 1회","6,000원"],["회전목마 1회","3,000원"],["공중그네 1회","4,500원"]],"reviews":[["놀이기구못탐",5,"저는 가방 지키고 친구들 타는 거 찍어 주는 담당인데요. 입장권만 사서 들어갈 수 있는 거 너무 좋습니다."],["바람이분다",4,"해 질 때 관람차 타려고 했는데 줄 서다 해 다 져서 망했다 싶었거든요. 야경 보니 이게 맞았음"],["접은날개",5,"일행이랑 같이 탈 수 있는 널찍한 칸이 있어요. 관람차 두 칸만 보내면 바로 탈 수 있대서 기다렸더니 날개 접고도 넉넉하더라고요."],["고소공포증",3,"공중그네 생각보다 엄청 높이 올라가요. 누가 애들용이라고 했냐…"],["박하구슬",4,"회전목마에 유독 늑대 한 마리만 위아래로 안 움직이던데 원래 그런 건가요?","네, 회색 늑대와 흰 사슴은 높이가 그대로예요. 움직이는 쪽을 원하시면 갈색 말이나 검은 늑대를 찾아 주세요."]]},{"name":"책방 갈피","kind":"쇼핑","tags":"서점 중고책 독립서점 소설 헌책방 독서 문구 구시가지","about":"시청 쪽 책방길 끝 작은 서점. 새 책 옆에 같은 제목의 옛 판본을 꽂아 둔다. 헌책에서 나온 주인 없는 책갈피는 계산대 옆에 모아 둔다.","hours":"화~일 11:00~21:00 · 목요일 22:00까지","tip":"절판된 책을 찾는다면 제목과 함께 기억나는 표지 색이나 그림을 말해 보자. 지하 창고에 따로 둔 구판까지 찾아 준다.","menu":[["헌책 문고본","3,000원"],["손제본 빈 노트","8,500원"],["압화 책갈피","2,500원"],["선물 포장","1,000원"]],"reviews":[["초판병",5,"할머니가 어릴 때 읽던 동화책 찾았어요. 파란 지붕에 창문 셋이라고만 말씀드렸는데 바로 사다리 갖고 오심…"],["독자77",4,"같은 소설인데 예전 판은 주인공이 존댓말 쓰더라고요. 그런 거 비교하다가 두 권 사 버렸습니다."],["저녁여덟시",5,"늦게까지 여는 목요일이 좋아요. 사장님도 책 읽으셔서 한 시간 내내 눈치 안 보고 골랐어요."],["작은가방큰책",3,"통로가 좁은 편이라 날개 큰 분들 둘이 비켜 가긴 어려울 듯. 짐 맡아 주시는 건 좋았어요.","입구 옆에 짐 두실 곳이 있어요. 큰 책 상자들은 지하로 내렸으니 다음에는 조금 더 편하게 둘러보실 수 있을 거예요."]]},{"name":"향신료 식탁","kind":"식당","tags":"이국 음식 남부 가정식 향신료 양고기 납작빵 커리 채식 강변 남단","about":"남쪽 항구에서 온 남매가 운영하는 식당. 주문이 들어오면 화덕 벽에 납작빵을 붙여 굽는다. 식탁 한쪽엔 향이 다른 가루 세 가지가 놓여 있다.","hours":"수~월 11:30~22:00 · 주문 마감 21:00","tip":"향신료에 익숙하지 않다면 주문 전에 작은 향 통을 열어 보고 고를 수 있다. 고수를 빼거나 매운 소스를 따로 받는 것도 가능하다.","menu":[["훈연 양고기 꼬치 한 접시","18,000원"],["병아리콩 토마토 커리","12,000원"],["버터 납작빵","3,000원"],["향신료 볶음밥","13,500원"],["민트 요구르트","4,000원"]],"reviews":[["항구사람",5,"본가에서 보내 준 양념 다 떨어져서 우울했는데 여기서 고향 맛 찾았어요. 꼬치에 빨간 가루 꼭 뿌리세요."],["매운거가능",3,"가루 맵기 주의… 제 닉네임을 반납합니다. 요구르트 두 잔 마심.","빨간 뚜껑은 아주 매워요. 다음에는 고소한 노란 뚜껑부터 조금씩 맛보세요."],["콩도좋아",5,"채식하는 친구랑 둘이 가서 병아리콩 커리랑 빵 추가했어요. 나중에 둘 다 말없이 접시 닦고 있었음."],["팔꿈치",4,"양고기 냄새에 민감한데 레몬 같이 짜니까 괜찮았어요. 옷에 화덕 향 배는 건 감안하셔야 할 듯."],["빵은세장",4,"빵이 제 얼굴보다 커서 한 장이면 되겠지 했는데 꼬치가 나오기도 전에 다 먹었어요. 뜨거울 때 찢어 드세요!"]]},{"name":"등불언덕","kind":"자연","tags":"야경 산책 데이트 야간 등불제 강변 축제 종이별 노을 전망","about":"북부 능선로에서 강 쪽으로 툭 트인 풀밭. 옛 돌다리와 강변광장 사이를 한눈에 내려다볼 수 있어 등불제 날이면 돗자리를 든 이웃들이 모인다.","hours":"상시 개방 · 6월 20일 등불제 20:10~20:22","tip":"해가 지면 바람이 차다. 얇은 겉옷을 챙기고 종이별이 떠오르기 20분 전쯤 낮은 돌담 앞에 자리를 잡으면 좋다.","menu":[],"reviews":[]},{"name":"새벽닻 생선구이","kind":"식당","tags":"아침 백반 고등어 갈치 생선 한식 혼밥 포장 부두","about":"남항에서 첫 배가 들어올 때쯤 숯불을 피우는 밥집. 구운 생선에 무를 큼직하게 썰어 넣은 맑은 국과 그날 무친 나물 두 가지를 낸다.","hours":"월~토 05:30~14:30 · 주문 마감 14:00","tip":"혼자 가도 생선을 반 마리씩 두 종류로 섞어 준다. 포장 백반은 국 대신 달걀말이를 담아 준다.","menu":[["고등어 숯불백반","9,500원"],["반반 구이 정식","12,000원"],["갈치조림 한 상","14,000원"],["김에 싼 명란 주먹밥","3,500원"]],"reviews":[["뱃고동한번",5,"아버지가 여기서 스무 해를 아침 드셨다는데 저는 오늘 첨 따라가 봤어요. 주문도 안 했는데 두 그릇 같이 나오더라구요. 둘이 입맛 똑같은 건 어찌 아시고 ㅎㅎ"],["소금한꼬집",4,"고등어 껍질 잘 구워졌을 때 밥 위에 얹고 생강 한 점. 출근 전에 이러고 있으니까 휴가 온 것 같음"],["부두끝",3,"포장에 국이 없어서 아쉽네요. 아침에 그거 먹으러 가는 건데.","뚜껑 잘 맞는 국통을 가져오시면 국으로 바꿔 담아 드릴게요. 주문하실 때 먼저 건네주세요."]],"district":"남항"},{"name":"돌샘 만두집","kind":"식당","tags":"한식 분식 만두 떡국 냉동 포장 점심 손만두 시장","about":"낮은 처마 밑으로 김이 새어 나오는 집. 주방 창에 붙어 앉아 만두를 빚는다. 둥근 건 고기, 반달은 김치, 나뭇잎 모양은 표고버섯을 넣어 접는다.","hours":"화~일 10:30~19:30 · 재료 소진 시 마감","tip":"모둠 한 판에 세 가지가 두 알씩 들어간다. 냉동 포장은 오전에 주문해 두면 문 닫기 전까지 찾아갈 수 있다.","menu":[["모둠 찐만두 6알","6,500원"],["사골 떡만둣국","9,500원"],["들깨 버섯만둣국","10,000원"],["냉동 손만두 12알","11,000원"]],"reviews":[["물만두파",4,"나뭇잎 잎맥을 다 일일이 집어서 만드시네요. 구경하다 차례 돼서 버섯으로 한 판 샀습니다. 안에 당면은 안 들어가요."],["무늬접시",5,"할머니가 옛날엔 더 컸다고 하셨는데 오늘은 본인도 두 개 드시고 배부르다 하심 ㅋㅋ"],["칠리기름",3,"김치만두 많이 셉니다. 국에 터뜨렸다가 들깨 맛 다 없어짐.","들깨 국물에 들어가는 만두를 전부 버섯으로 바꿀 수도 있어요. 추가금은 없습니다."]],"district":"구시가지"},{"name":"밥층 덮밥집","kind":"식당","tags":"일식 덮밥 직장인 혼밥 점심 연어 두부 도시락 포장","about":"두꺼운 나무 쟁반에 덮밥과 작은 찻주전자를 함께 낸다. 밥을 반쯤 먹고 볶은 현미를 우린 찻물을 부으면 구운 김이 풀리며 밥알이 부드러워진다.","hours":"평일 11:00~20:30 · 토 11:00~15:00 · 일 휴무","tip":"포장용 소스는 뚜껑 안쪽에 끼워 준다. 밥을 넉넉하게 먹으려면 주문 화면에서 큰 공기를 골라도 가격이 같다.","menu":[["직화 닭다리 덮밥","10,500원"],["소금구이 연어 덮밥","13,500원"],["두부 가지 덮밥","9,500원"],["반숙 달걀 추가","1,000원"]],"reviews":[["연차반칸",5,"가지 끝이 살짝 타서 고소해요. 맨날 동료 것만 뺏어 먹다 오늘은 제 걸로 시켰습니다."],["전차한정거장",4,"주전자에 나오는 차는 따로 팔 생각 없으세요? 갈 때마다 맨밥 조금씩 남겨서 세 번은 말아 먹는 듯","볶은 현미랑 찻잎을 저희가 섞어 써요. 지금은 매장에서만 드실 수 있어요."],["회색넥타이",3,"열두 시 십 분에 갔는데 포장도 한참 걸림. 앞에 픽업 대기 번호부터 확인하고 들어가세요."]],"district":"신시가지"},{"name":"느린 맷돌","kind":"식당","tags":"한식 두부 순두부 콩국수 채식 비건 아침 강북","about":"새벽마다 콩을 갈아 아침엔 따끈한 순두부를, 점심엔 눌러 굳힌 두부를 들기름에 지져 낸다. 작은 마당 안쪽 평상엔 라미아 손님이 몸을 기댈 낮은 난간이 있다.","hours":"수~월 07:30~16:00 · 두부구이 11:00부터","tip":"맑은 순두부는 다시마 국물로 끓인다. 양념장과 김치에 젓갈이 들어가니 채식 상차림은 미리 말해 두는 게 좋다.","menu":[["맑은 순두부 밥상","9,000원"],["들기름 두부구이","8,500원"],["콩비지찌개","9,500원"],["서리태 콩국수","11,000원"]],"reviews":[["무명천",5,"아침에 애기 숟가락만 한 국자로 몽글몽글한 것부터 떠 주셔서 괜히 마음이 좋았어요. 그게 제일 맛있고."],["소금설탕반반",4,"콩국수 국물이 거의 떠먹는 농도예요. 얼음 두어 개 녹고 나면 딱 좋습니다."],["돌담산책",4,"집에 들고 가던 비지 요즘도 주시나요? 저번에 갔을 땐 바구니가 안 보이던데요.","이젠 냉장고에 보관해요. 계산할 때 말씀하시면 남은 만큼 나눠 드립니다."],["꼬리끝흰점",5,"평상 하나에 저랑 언니랑 나란히 앉고도 자리 남아요. 둘이 마주 보려고 맨날 테이블 두 개 붙여 달라 했는데 여긴 편하네."]],"district":"강북동"},{"name":"물결상회","kind":"식당","tags":"해산물 조개 칼국수 해물파전 국수 인어 가족 식사 바다","about":"해안동의 오래된 어구점을 고쳐 연 국숫집. 바지락이 벌어지면 그제야 칼로 썬 면을 넣는다. 안쪽 두 식탁은 한쪽이 얕은 물자리로 이어져 인어 일행과 마주 앉을 수 있다.","hours":"매일 11:00~21:00 · 쉬는 시간 15:30~17:00","tip":"물자리는 바닷물과 민물 한 곳씩이라 예약할 때 골라야 한다. 파전은 반 장만도 주문할 수 있다.","menu":[["바지락 칼국수","10,000원"],["매운 꽃게 칼국수","13,000원"],["새우 부추전 반 장","7,000원"],["제철 조개찜","26,000원"]],"reviews":[["조개껍데기",4,"조개 꺼내다 면이 좀 불었는데 저는 오히려 이게 맛있었어요. 김치 두 접시 비움"],["한쪽만젖음",5,"물자리에서 면 먹을 때 그릇이 높을까 걱정했는데 상판이 제 쪽만 쑥 내려가요! 짝꿍이랑 전 한 조각씩 찢어서 바꿔 먹고 왔어요."],["잔모래",3,"가게에 들어가서야 대기 종이 있는 거 알았어요. 밖에 계신 분들 다 일행인 줄.","문 옆에 걸어 두던 대기판을 비 때문에 잠깐 옮겼어요. 이제 처마 밖에서도 보이도록 옆창에 안내를 붙였습니다."]],"district":"해안동"},{"name":"남문 학생식당 밥풀","kind":"식당","tags":"대학가 분식 백반 김치볶음밥 돈가스 아침 야식 학생 식당","about":"남문종합대 학생들이 시간표를 펴 놓고 끼니 약속을 잡는 동네 밥집. 빨간 식권에 연필로 번호를 써 주고 주방 위 전광판에 음식이 나온 순서대로 띄운다.","hours":"월~토 08:00~22:00 · 방학 중 10:00~20:00","tip":"학생증 없이 누구나 이용할 수 있다. 아침 백반은 학기 중 오전 10시까지, 추가 밥은 배식대 옆 밥솥에서 직접 푼다.","menu":[["아침 백반","4,500원"],["철판 김치볶음밥","6,500원"],["치킨가스 카레","7,500원"],["두툼한 달걀말이","3,500원"]],"reviews":[["이번엔졸업",5,"입학했을 때 뒤집개 들고 철판 꾹꾹 누르던 동기랑 오늘 졸업사진 찍고 와서 또 눌러 먹었어요. 여전하네요."],["아침9시수업",4,"아침 백반에 간장 감자가 나오는 날이 있음. 그날은 좀 뛰더라도 꼭 먹고 갑니다."],["2교시졸림",3,"마지막 주 금요일에 갔는데 여덟 시 좀 넘어서 이미 닫혀 있었어요ㅠ","기말시험 마지막 날부터 방학 시간으로 바뀝니다. 혼동 없도록 다음부터는 날짜까지 적어 둘게요."]],"district":"남문동"},{"name":"서문 숯불집","kind":"식당","tags":"고깃집 숯불 돼지갈비 저녁 단체 회식 버섯 구이","about":"구멍이 숭숭 뚫린 무쇠판에 돼지갈비와 대파를 올려 굽는다. 첫 판은 직원이 구워 주고 기다리는 동안엔 아삭한 배를 채 썰어 넣은 새콤한 무침이 나온다.","hours":"수~월 16:30~23:00 · 주문 마감 22:10","tip":"옆으로 날개를 접어야 한다면 벽 쪽 긴 의자보다 통로 쪽 등받이 없는 자리가 넓다. 첫 고기 주문은 두 인분부터 받는다.","menu":[["양념 돼지갈비 250g","17,000원"],["소금 목살 180g","16,000원"],["통버섯과 대파","5,000원"],["동치미 국수","5,500원"]],"reviews":[["집게당번",5,"갈빗대 옆에 잘 안 익은 데까지 가위 끝으로 펼쳐 구워 주세요. 다른 데서 지지 않으려고 배워 왔습니다 ㅋㅋ"],["도톰목살",4,"배무침이 은근 중독성 있네요. 고기 다 먹고 이거랑 국수만으로 마무리했어요."],["저녁여섯시",3,"고기는 맛있고 환기는 조금 아쉬웠어요. 가방까지 숯내가 뱀.","안쪽 창가에 가방을 넣을 수 있는 뚜껑 달린 통을 마련했습니다. 후드 바람 세기도 다시 확인할게요."]],"district":"서문동"},{"name":"동백 경양식","kind":"식당","tags":"양식 경양식 옛날 돈가스 함박스테이크 수프 가족 어린이","about":"꽃무늬 유리창과 초록 소파가 있는 동네 경양식집. 주문을 받으면 먼저 크림수프와 작은 모닝빵이 나온다. 주방에서 직접 졸이는 갈색 소스에 사과를 간다.","hours":"목~화 11:30~20:30 · 쉬는 시간 15:00~16:30","tip":"어린이 돈가스는 먹기 좋은 크기로 썰어 준다. 식사 뒤 아이스크림과 커피 중 하나를 골라 주문하면 식사값에 포함된다.","menu":[["옛날 왕돈가스","11,500원"],["달걀 얹은 함박스테이크","13,500원"],["새우튀김과 생선가스","14,000원"],["어린이 돈가스","6,500원"]],"reviews":[["소파맨끝",5,"엄마가 여기서 아빠한테 청혼했다고 오늘 처음 들었어요. 아빠 놀라서 수프에 후추 막 쏟으셨다고 ㅋㅋㅋ"],["콩깍지셋",5,"아이 셋이라 아이스크림 색으로 맨날 싸우는데 사장님이 한 그릇에 세 가지씩 다 담아 주셨습니다. 평화로운 주말 외식 성공."],["바삭주의",4,"소스 따로 부탁하는 거 깜빡했는데 끝까지 바삭했어요. 대신 빵은 조금 퍽퍽했습니다."]],"district":"동백동"},{"name":"그림자 피자","kind":"식당","tags":"이탈리아 화덕 피자 피자집 맥주 반반 포장 전시 데이트","about":"벽에 비친 화덕 불빛 속으로 종이 새와 고양이의 그림자가 오간다. 이웃 화실에서 달마다 새로 오려 보내는 장식이다. 얇게 편 도우가 익는 데는 2분 남짓 걸린다.","hours":"화~일 12:00~22:00 · 마지막 입장 21:00","tip":"둥근 피자 한 판은 둘이 나눠 먹기 좋은 크기다. 반반으로 고르면 두 메뉴 중 더 비싼 쪽 가격을 받는다.","menu":[["바질 토마토 피자","17,500원"],["네 가지 치즈 피자","21,000원"],["훈제 오리와 무화과 피자","23,500원"],["자몽 탄산수","4,500원"]],"reviews":[["판화반",4,"작업실 친구 작품 걸렸다길래 구경 왔는데 화덕 앞 지나갈 때마다 제 머리 위로 고양이 꼬리가 지나가요 ㅋㅋ"],["도우끝까지",5,"피자 테두리를 꿀에 찍어 먹는 집 많잖아요. 여긴 구운 마늘을 쭉 짜서 발라 줍니다. 이거 먹자고 또 갈 듯"],["전시두탕",3,"둘이 가서 한 판 먹고 한두 조각 더 먹고 싶었는데 조각은 안 된대요. 작은 사이즈 생기면 좋겠다.","주말 점심에만 작은 피자를 시험 삼아 구워 보고 있어요. 주문 전에 오늘 되는 맛을 물어봐 주세요."]],"district":"미술관길"},{"name":"늦은 밤 오니기리","kind":"식당","tags":"일식 주먹밥 심야 야식 차즈케 포장 혼밥 흡혈족","about":"책방들이 셔터를 내릴 때 문을 여는 여섯 자리 주먹밥집. 밤 근무를 오래 한 흡혈족 주인이 주문이 들어와야 밥을 쥔다. 자정 무렵엔 냄비 가득 돼지고기 된장국을 끓인다.","hours":"화~일 19:00~다음 날 04:00 · 월 저녁 휴무","tip":"바로 먹을 건 김을 둘러 주고 나중에 먹을 건 김만 따로 싸 준다. 흰 깃발을 내려 놓으면 밥이 다 떨어졌다는 뜻이다.","menu":[["구운 연어 주먹밥","3,800원"],["매실 차조기 주먹밥","3,200원"],["간장 버터 구이 주먹밥","3,500원"],["돼지고기 된장국","4,000원"]],"reviews":[["사전한권",5,"마감 직전에 남은 게 매실뿐이라 별 생각 없이 집어 왔는데 지금까지 연어만 고집한 게 후회돼요."],["한밤중교정",4,"앞사람이 열두 개 포장해 가셔서 좀 걸렸어요. 기다리면서 책 한 챕터 읽음."],["산책끝",5,"주인장님이 저번에 보던 책 다 읽었냐고 물어보셔서 둘이 결말 얘기하다 세 시 됐네요. 된장국에 든 우엉이 맛있습니다."]],"district":"책방동"},{"name":"닻줄 커피","kind":"카페","tags":"커피 카페 아침 항구 모닝세트 토스트 핸드드립 테이크아웃","about":"굵은 닻줄을 감은 나무 실패가 테이블인 항구 카페. 파란 보온통에는 고소한 커피를, 흰 통에는 카페인 없는 보리차를 채운다. 오가는 배 이름을 칠판에 쓰는 건 단골들이다.","hours":"매일 05:00~17:00 · 아침 세트 10:00까지","tip":"이른 시간에 배를 탄다면 입구 작은 창구에서 바로 받아 갈 수 있다. 아침 세트에는 잼 바른 토스트와 오늘의 커피가 나온다.","menu":[["오늘의 커피","3,000원"],["우유 커피","4,200원"],["냉보리차","2,000원"],["부두 아침 세트","5,500원"]],"reviews":[["새벽부표",5,"어릴 때 아버지 배 이름 쓴 게 남아 있길래 놀랐는데 칠판 지울 때마다 누가 보고 다시 써 주신대요. 괜히 코끝이 찡하네."],["풍향서남서",4,"서비스로 주신 잼인 줄 알았는데 모닝 세트에 포함이었군요. 사과 씹히는 맛 좋습니다."],["얼음보통",3,"창구에서 차가운 커피 시키려면 안으로 다시 들어가야 했어요.","제빙기 위치를 바꿔서 지금은 창구에서도 아이스 주문 가능합니다."]],"district":"남항"},{"name":"양장점 다실","kind":"카페","tags":"홍차 스콘 밀크티 디저트 구시가지 빈티지 차 카페","about":"재단대 위에 차통이 줄을 선 작은 다실. 오래된 원단 견본첩을 펼치면 천 조각마다 어울리는 차와 우리는 시간이 적혀 있다. 스콘은 무쇠 팬에 구워 따뜻할 때 낸다.","hours":"수~일 12:30~20:00 · 주문 마감 19:15","tip":"두 번째 찻물은 모래시계를 뒤집기 전에 부탁하면 된다. 두 명이 차 한 종류를 함께 마실 땐 큰 주전자를 고르면 넉넉하다.","menu":[["살구 홍차 한 주전자","6,500원"],["살구 홍차 큰 주전자","10,000원"],["바닐라 밀크티","7,000원"],["버터 스콘과 자두잼","4,800원"]],"reviews":[["시침핀",5,"원단에 코 대고 무슨 향인지 맡아 보고 있던 게 저예요… 향은 옆에 작은 병을 열어야 납니다 여러분"],["티코지",4,"아늑하고 좋은데 창가 두 자리는 발재봉틀이 그대로 있어서 발 놓기가 애매했어요.","재봉틀 쪽은 의자를 바깥으로 조금 빼 두겠습니다. 다리를 편히 뻗으실 수 있는 맞은편 자리도 안내해 드릴게요."],["옷본수집",5,"친구가 여기서 예전에 맞춘 치마 입고 왔더니 주인분이 안감 색을 알아맞히심. 치마보다 친구가 더 펄럭임 ㅎㅎ"]],"district":"구시가지"},{"name":"로스터리 오후 네 시","kind":"카페","tags":"스페셜티 커피 원두 핸드드립 드립백 디카페인 포장 사무실","about":"오후 네 시에 길가 창문을 열고 그날 볶은 원두를 한 움큼씩 내놓는 로스터리. 손으로 비벼 향을 맡아 보고 고른다. 평일 아침엔 출근길 손님을 위해 두 줄로 주문을 받는다.","hours":"평일 07:30~20:00 · 토·일 10:00~19:00","tip":"원두 구매 줄은 유리 진열장 쪽이다. 집에서 쓰는 추출 기구를 말하면 굵기를 맞춰 갈아 준다.","menu":[["블렌드 아메리카노","3,900원"],["귀리 라테","5,200원"],["오늘의 핸드드립","6,500원"],["디카페인 원두 200g","17,000원"]],"reviews":[["몽롱한오전",4,"오후 네 시까지 기다렸다가 갔던 사람 나밖에 없나ㅋㅋ 아침에도 열려 있습니다."],["버터노트",5,"원두 다 쓸 무렵에 남아서 묵히는 게 싫었는데 두 봉지로 나눠 주셔서 회사에 반 갖다 놨어요."],["엑셀창열둘",4,"작은 잔에 샘플로 주신 차가운 커피가 제일 취향이었어요. 그거 이름 좀 알고 싶어요.","이번 주 시음 원두는 ‘정오’예요. 메뉴판 맨 아래 오늘의 핸드드립으로도 주문하실 수 있습니다."]],"district":"신시가지"},{"name":"솔안 떡집","kind":"카페","tags":"떡집 떡카페 찹쌀떡 시루떡 전통차 답례떡 식혜 선물","about":"증편이 부풀어 오르는 동안 옆방에서 식혜를 마실 수 있는 떡집. 세로로 긴 나무 쟁반에 절편과 고물을 따로 내면 원하는 만큼 꾹 찍어 먹는다.","hours":"화~일 08:00~18:00 · 찻방 10:00부터","tip":"한 개씩도 작은 종이 상자에 담아 준다. 솔잎 증편은 9시와 13시에 첫 시루를 여니 김이 빠질 때까지 조금 기다리는 게 좋다.","menu":[["솔잎 증편 4개","4,000원"],["쑥 절편과 콩고물","4,500원"],["호두 찹쌀떡","1,800원"],["단호박 식혜","4,000원"]],"reviews":[["한시도착",4,"뜨거울 때 한 개, 집에 와서 식은 거 한 개. 증편은 식은 쪽이 더 쫄깃해요."],["나무위참새",5,"할아버지가 식혜 밥알까지 한 톨도 안 남기시는 거 보고 다음부턴 큰 병으로 사 가기로 했어요. 단호박 맛이 진해요."],["검정코트",3,"절편에 콩고물 잔뜩 묻혀 주다가 친구가 재채기하는 바람에 옷이… 맛은 있었습니다 ㅠ","앞치마 필요하시면 쟁반 드릴 때 같이 챙겨 드려요. 입구 옷솔도 편하게 쓰세요."]],"district":"강북동"},{"name":"흰파도 젤라토","kind":"카페","tags":"젤라토 아이스크림 소르베 비건 과일 디저트 해변 포장 바다","about":"하얀 타일 벽에 오늘 만든 여덟 가지 맛을 분필로 써 놓는다. 해안동 소금을 한 꼬집 섞은 우유 맛은 매일 나오고 나머지 일곱 칸은 과일이 익는 대로 바뀐다.","hours":"매일 11:00~21:30 · 모두 팔리면 마감","tip":"우유가 들어가지 않는 소르베에는 물방울 표시가 붙는다. 포장 상자에 넣을 맛은 세 가지까지 고를 수 있다.","menu":[["한 가지 맛 컵","4,300원"],["두 가지 맛 콘","5,900원"],["작은 포장 상자","16,000원"],["에스프레소 젤라토","6,500원"]],"reviews":[["가벼운산책",5,"소금 우유에 자두 한 숟갈 얹어 먹고 바다 보면서 걷는데 진짜 딱 여름휴가 맛."],["초록스푼",3,"바람 부는 날은 콘 비추… 바깥으로 한 발 나가자마자 녹은 게 다 손등으로 날아옴."],["다시온레몬",4,"작년에 먹은 깻잎 레몬 또 나오나요? 다섯 번 왔는데 매번 없어요.","올해는 토요일에만 만들어요. 첫 통은 오후 한 시쯤 나옵니다!"],["나들이대장",5,"애가 두 맛 붙으면 안 된다고 울먹이니까 얇은 과자로 사이에 칸막이 만들어 주셨어요. 종일 그것만 자랑했네요."]],"district":"해안동"},{"name":"밤샘커피","kind":"카페","tags":"24시간 심야 공부 카공 노트북 콘센트 스터디 카페 시험","about":"큰 통창 아래 동그란 탁자들이 놓인 대학가 카페. 자정이 되면 뒷방의 천장 불을 낮추고 자리마다 작은 스탠드를 켠다. 앞쪽 홀에선 밤새 여럿이 얘기하며 공부할 수 있다.","hours":"매일 24시간 · 뒷방 청소 06:00~07:00","tip":"뒷방에서는 통화를 할 수 없다. 노트북 충전기는 좌석 밑으로 연결하고 열쇠 달린 서랍에 귀중품을 두면 된다.","menu":[["에스프레소 두 잔","3,500원"],["아이스 아메리카노","4,000원"],["흑당 두유 라테","4,900원"],["감자 달걀 샌드위치","5,200원"]],"reviews":[["수강취소끝",4,"동그란 테이블 두 개 붙이면 도면 쫙 펼쳐집니다. 밤 두 시에 다섯 명이 모여서 얘기할 데가 있어 다행"],["이론만만점",3,"뒷방 맨 왼쪽 줄은 충전선이 짧으면 안 닿아요. 허리에 감고 공부함ㅠ","짧은 선으로도 쓰실 수 있게 책상 위에 고정하는 멀티탭을 달았습니다. 맨 왼쪽 두 자리 먼저 바꿨어요."],["강의실유령",5,"밤에는 차가운 커피보다 따뜻한 두유에 흑당 조금 넣어 먹는 게 좋네요. 새벽 세 시에 샌드위치도 남아 있었음."]],"district":"남문동"},{"name":"연두 과일가게","kind":"카페","tags":"과일 카페 주스 생과일 빙수 채식 포장 과일컵","about":"문밖 평상에는 통째로 파는 과일 상자가, 안쪽엔 과일을 깎아 먹는 작은 탁자가 놓여 있다. 진열대의 잘 익은 과일을 골라 바구니에 담으면 무게를 달아 주스로 갈아 준다.","hours":"월~토 09:00~19:30 · 주스 주문 19:00까지","tip":"과일 한 종류로 만든 주스는 잔 크기에 따라 정가로 판다. 직접 고른 과일을 갈 때는 과일값에 손질비가 더해진다.","menu":[["제철 주스 한 잔","4,200원"],["고른 과일 손질비","1,000원"],["과일 한 컵","3,900원"],["둘이 먹는 참외 빙수","11,500원"]],"reviews":[["여름은참외",5,"얼음 밑에 참외 속만 모아 살짝 얼려 둔 게 나와요. 끝까지 싹싹 긁어 드세요."],["한바구니",4,"아들한테 과일 고르라고 했더니 토마토만 여섯 개 담아 왔습니다. 주스 두 잔 나오고 남은 건 싸 주셨어요."],["행인03",4,"참외 빙수도 포장되나요?","빙수는 매장에서만 드실 수 있어요. 참외는 껍질과 씨를 빼고 컵에 담아 드릴 수 있습니다."]],"district":"서문동"},{"name":"동백당","kind":"카페","tags":"화과자 말차 녹차 다과 선물 답례품 동백꽃 디저트","about":"가게 안뜰에 피는 동백을 본떠 팥소에 붉은 꽃잎을 한 장씩 붙인다. 첫 꽃부터 마지막 꽃까지 계절에 따라 달라지는 꽃잎 수를 사진으로 남겨 벽에 걸어 두었다.","hours":"목~화 11:00~19:00 · 다과상 주문 18:00까지","tip":"선물 상자에 들어갈 꽃 색과 모양은 전날까지 고를 수 있다. 매장에서 주문한 녹차는 두 번 더 우려 준다.","menu":[["동백 화과자 한 송이","3,900원"],["덖은 녹차","5,500원"],["말차와 화과자 한 상","9,500원"],["꽃 네 송이 선물 상자","17,000원"]],"reviews":[["찻잔귀",5,"과자 올려 둔 작은 접시가 저희 집에 있는 거랑 똑같아서 여쭤보니 우리 엄마가 구운 게 맞네요. 엄마 모시고 또 올게요."],["팥반완두반",4,"겉은 다 빨간데 속은 완두랑 팥이랑 다름. 상자 속 종이에 그려진 꽃 위치 그대로니까 돌리지 마세요ㅋㅋ"],["무가당차",3,"과자가 생각보다 달아서 말차가 금방 모자랐어요. 가루 좀 더 진하게도 될까요?","물 양을 조금 줄여 진하게 낼 수 있어요. 쌉쌀하게 드신다고 말씀해 주세요."]],"district":"동백동"},{"name":"물감 한 방울","kind":"카페","tags":"드로잉 카페 수채화 미술 체험 소다 엽서 그림 데이트","about":"탁자 한가운데 작은 팔레트와 수채 물감 여섯 색이 놓인 카페. 음료 한 잔에 엽서용 종이를 한 장 준다. 마른 그림은 유리벽에 붙여 두거나 봉투에 담아 갈 수 있다.","hours":"화~일 11:00~21:00 · 그림 도구 대여 19:30까지","tip":"별도 예약 없이 붓과 팔레트를 90분간 쓸 수 있다. 붓 씻는 물은 네모 통에, 마시는 물은 둥근 컵에 담아 준다.","menu":[["파란 자두 소다","6,000원"],["오렌지 얼그레이","5,500원"],["바닐라 크림 커피","6,200원"],["엽서 종이 두 장 추가","1,000원"]],"reviews":[["가늘고긴붓",5,"마주 보고 서로 그리기로 했는데 친구가 뿔만 그리고 시간이 다 됐대요. 너무 정성스럽게 그려서 인정"],["말리는중",4,"손잡이 달린 건조대가 따로 있어요. 다 그린 거 옮겨 놓고 천천히 마시면 돼요."],["물빛유리",3,"창가 자리에 물감을 다 썼는지 노란색이 없었어요. 옆자리에서 빌렸습니다.","카운터에 낱개 물감이 있어요. 비어 있는 칸이 보이면 바로 채워 드릴게요."]],"district":"미술관길"},{"name":"찻집 여백","kind":"카페","tags":"책 북카페 백차 차 독서 조용한 필사 서점 혼자","about":"길게 이어진 참나무 책상 위로 차를 내리는 물소리가 들린다. 창가 책꽂이에는 단골들이 표시를 남겨 둔 시집이 많다. 마음에 드는 구절은 얇은 먹지로 두 장씩 베껴 쓸 수 있다.","hours":"10:00~21:30 · 수 휴무","tip":"대화를 나눌 자리는 입구 쪽에 세 탁자가 있다. 안쪽 긴 책상에는 종이와 연필이 열 자리에 한 벌씩 놓여 있다.","menu":[["햇백차","6,800원"],["볶은 메밀차","4,800원"],["말린 배와 대추 한 접시","4,000원"],["연필과 필사장 한 권","3,500원"]],"reviews":[["여섯번째문장",5,"몇 년 전에 제가 밑줄 친 페이지에 누가 아주 작게 ‘나도’라고 써 놨더라고요. 책방에서 약속 없이 친구 만난 기분."],["필기체",4,"먹지 앞뒤 꼭 확인하세요. 저는 엽서 뒷면에 거꾸로 한 장 더 썼습니다…"],["연필심B",4,"책상 가운데 앉았더니 주전자 놓을 곳이 좀 빠듯해요. 옆에 걸린 받침대 펴도 되나요?","네, 경첩을 끝까지 펴면 딸깍 걸립니다. 주전자랑 찻잔을 함께 올려도 돼요."]],"district":"책방동"},{"name":"온유24 남항점","kind":"편의점","tags":"편의점 온유24 24시간 아침 주먹밥 국물 보온병 식사 야식","about":"새벽에 문을 여는 가게가 많은 남항에서 먼저 아침밥을 내는 편의점. 계산대 옆 국솥에 황태와 무를 끓이고 김을 따로 싼 주먹밥을 쌓아 둔다.","hours":"매일 24시간 · 아침 국 04:30~09:00","tip":"작은 국 한 컵까지 한 손에 들고 가려면 종이 손잡이를 요청하면 된다. 냉장 도시락은 새벽 4시에 들어온다.","menu":[["황태 뭇국 한 컵","2,500원"],["멸치 주먹밥","1,600원"],["달걀말이 도시락","4,800원"]],"reviews":[["동틀때",4,"국이 의외로 맑고 시원합니다. 배 타기 전에 무만 건져 먹고 나머지는 보온병에 챙겨요."],["은빛그물",3,"다섯 시 반에 국 푸러 갔더니 냄비 바닥이 보이던데 한 번만 끓이세요?","첫 냄비가 빨리 비는 날은 6시 무렵 한 번 더 끓입니다. 두 번째 국 나오는 시간은 솥 옆에 적어 둘게요."]],"district":"남항"},{"name":"온유24 구시가지점","kind":"편의점","tags":"편의점 온유24 24시간 택배 포장 상자 반값택배 수령 테이프","about":"낡은 벽돌 기둥을 그대로 둔 가게. 문 안쪽 긴 선반에서 택배를 싸고 잴 수 있다. 밤늦게 찾아가는 상자는 무게별로 칸을 나눠 보관한다.","hours":"매일 24시간 · 택배 수거 평일 16:00 · 토 12:00","tip":"보낼 상자는 바닥까지 테이프를 붙여야 접수된다. 가위와 테이프는 선반 맨 아래 서랍에 있다.","menu":[["소형 상자","600원"],["종이 완충재 한 묶음","900원"],["점포 간 택배 500g 이하","1,800원"]],"reviews":[["헌책교환",5,"낱권 보낼 때 신문지로 감싸면 잉크 묻는데 여기 종이 완충재가 딱입니다. 선반도 넓음."],["감자도장",4,"급하게 택배 찾으러 갔는데 보관 번호가 어디 적혔는지 같이 찾아 주셨어요. 안내 문자 맨 아래입니다."],["나중에포장",3,"일요일에 접수한 게 월요일 저녁까지 안 움직여요.","일요일 접수분은 월요일 오후 네 시에 가져가요. 첫 분류를 마친 뒤에야 배송 내역이 보여서 저녁 늦게 뜨기도 합니다."]],"district":"구시가지"},{"name":"온유24 신시가지점","kind":"편의점","tags":"편의점 온유24 24시간 복사 스캔 프린트 인쇄 문구 충전 오피스","about":"벽 한쪽이 통째로 작은 사무실이다. 복합기 두 대와 종이 재단기, 눕혀 놓고 써도 되는 긴 서류 봉투가 있다. 새벽에도 스캔한 파일을 휴대폰으로 바로 받을 수 있다.","hours":"매일 24시간 · 복합기 24시간","tip":"흑백 전용 기기는 오른쪽에 있다. 양면 인쇄는 종이 장수가 아니라 인쇄된 면 수만큼 결제된다.","menu":[["A4 흑백 한 면","100원"],["A4 컬러 한 면","400원"],["파일 스캔 한 면","100원"],["서류 봉투","300원"]],"reviews":[["서류한부",5,"면접 보러 가다 파일 순서가 엉킨 걸 발견하고 식은땀 났는데 여기서 다시 뽑아서 살았습니다. 구석에 스테이플러도 있어요."],["A3찾아요",4,"큰 종이는 안 되나요? 노란색 기계에 A3라고 적혀 있길래 한참 눌러 봤습니다.","두 기기 모두 현재는 A4만 채워 두고 있어요. 용지 안내를 버튼 옆에도 붙이겠습니다."]],"district":"신시가지"},{"name":"온유24 강북점","kind":"편의점","tags":"편의점 온유24 24시간 산책 피크닉 돗자리 방석 텀블러 생수 과일","about":"산책용품이 냉장고 앞 두 칸을 차지하는 매장. 손바닥만 한 접이식 방석부터 가족용 돗자리까지 펼쳤을 때 크기를 바닥에 선으로 표시해 뒀다.","hours":"매일 24시간","tip":"돗자리는 진열대 아래쪽에 펼쳐 볼 수 있는 견본이 있다. 얇은 끈이 달린 방석은 가방 고리에 걸기 편하다.","menu":[["접이식 방석","2,500원"],["방수 돗자리 2인용","6,500원"],["사과 한 컵","2,900원"],["생수 500mL","900원"]],"reviews":[["쉬엄쉬엄",4,"둘이 앉고 도시락 놓으려면 두 명짜리는 작아요. 바닥에 그려 놓은 선 보고 큰 걸로 샀어요."],["꼬리한바퀴",5,"저랑 꼬리가 나란히 앉으면 딱 두 명 몫 ㅋㅋ 방석 두 개 따로 사는 것보다 돗자리 하나가 편하네요."],["콩떡산책",3,"주말엔 냉장고 사과가 빨리 빠져요. 항상 빈칸.","토요일은 아침 외에 낮 12시에도 받아서 채워 두기로 했습니다."]],"district":"강북동"},{"name":"온유24 해안점","kind":"편의점","tags":"편의점 온유24 24시간 수영 물놀이 비치타월 수건 방수팩 샤워 샌들 해변","about":"젖은 신발에서 떨어지는 모래를 털고 들어갈 수 있게 입구를 넓게 비웠다. 수영용품은 작은 것부터 꼬리지느러미가 들어가는 긴 주머니까지 크기별로 걸려 있다.","hours":"매일 24시간","tip":"수영복과 마른 옷을 나눠 담으려면 안쪽에 칸이 둘인 주머니를 고르면 된다. 수건은 봉투의 색으로 크기를 구분한다.","menu":[["비치타월","8,500원"],["휴대폰 방수팩","5,900원"],["긴 방수 주머니","4,500원"],["작은 샴푸와 린스","1,800원"]],"reviews":[["파도셋",4,"지느러미 덮개 돌돌 말아 넣고도 입구가 잠겨서 좋았어요. 긴 봉투는 맨 아래에 접혀 있어요."],["소라껍질",3,"파란 봉투 수건이 큰 건 줄 알았는데 펼쳐 보니 머리용ㅠ","넓은 비치타월은 흰 봉투에 들어 있어요. 걸이에 견본도 하나씩 펼쳐 놓겠습니다."]],"district":"해안동"},{"name":"온유24 남문점","kind":"편의점","tags":"편의점 온유24 24시간 야식 라면 전자레인지 즉석라면 김밥 좌석 충전","about":"창가에서 라면을 끓여 먹을 수 있는 편의점. 냄비를 올리는 자리가 세 곳이고 위쪽 선반에는 파와 김치, 달걀이 한 끼 분량씩 놓여 있다.","hours":"매일 24시간 · 라면 기계 청소 03:00~03:30","tip":"라면 기계에서 쓰는 종이 냄비는 봉지라면과 함께 계산해야 한다. 도시락용 전자레인지는 밤새 이용할 수 있다.","menu":[["봉지라면과 종이 냄비","2,400원"],["모둠 고명 한 팩","1,100원"],["통참치 김밥","3,000원"]],"reviews":[["냄비한개",5,"라면에 파 한 꼬집 넣고 싶을 때마다 한 단씩 살 순 없잖아요. 고명만 따로도 파는 게 제일 좋습니다."],["케이블짧음",4,"창가 오른쪽 끝자리 아래 충전 단자 있어요. 폰 세워 놓고 야구 보며 한 그릇 잘 먹고 갑니다."],["늦은실험",3,"세 시엔 라면 못 끓이는군요… 컵라면으로 타협","종이 냄비 기계는 세 시 반에 다시 열고 뜨거운 물은 정수기에서도 받으실 수 있어요."]],"district":"남문동"},{"name":"온유24 서문점","kind":"편의점","tags":"편의점 온유24 24시간 생활용품 세탁 세제 전구 건전지 공구 대여 자취","about":"늦은 시간에도 전구와 건전지, 작은 공구를 찾는 손님이 많다. 벽면에 다양한 전구의 밑부분을 실제 크기로 그려 둬 집에서 가져온 것과 맞춰 볼 수 있다.","hours":"매일 24시간 · 공구 반납 24시간","tip":"드라이버는 계산대에 보증금을 맡기면 세 시간 빌려 준다. 반납할 때 받은 쪽지를 함께 내면 보증금을 돌려받는다.","menu":[["드라이버 대여 보증금","5,000원"],["LED 전구 8W","4,500원"],["AA 건전지 2개","2,800원"],["세탁세제 1회분","900원"]],"reviews":[["삐걱의자",5,"의자 나사 풀려서 드라이버 사려고 갔는데 빌려 주시네요. 세 시간 안에 의자 네 개 다 조이고 왔어요."],["불꺼진방",4,"전구색이랑 주광색 늘 헷갈리는데 켜 놓은 견본이 있어서 골랐어요. 침실엔 노란 게 좋네요."],["서랍두칸",4,"빌린 거 자정 넘겨서 가져가도 되나요?","네. 날짜가 바뀌어도 대여한 시간부터 세 시간 안에 오시면 돼요."]],"district":"서문동"},{"name":"온유24 동백점","kind":"편의점","tags":"편의점 온유24 24시간 꽃다발 꽃 생일 케이크 초 편지지 선물","about":"계산대 옆에 한 송이씩 포장한 계절 꽃과 작은 카드가 놓여 있다. 동네 꽃집이 아침마다 물통을 바꾸러 오면서 전날 미리 주문한 꽃다발도 두고 간다.","hours":"매일 24시간 · 예약 꽃 수령 10:00~22:00","tip":"미니 케이크에 초는 들어 있지 않다. 숫자 초와 가는 초, 종이 접시는 냉장고 바로 옆에 있다.","menu":[["오늘의 꽃 한 송이","3,000원"],["우유 미니 케이크","6,900원"],["숫자 초 한 개","800원"],["무지 카드와 봉투","1,200원"]],"reviews":[["생일이둘",5,"새벽에 교대하는 동료 생일 챙겼어요. 편의점에서 꽃집 향이 나서 처음엔 방향제인 줄 알았네."],["초세자리",4,"초를 세 개 골랐는데 마지막 숫자 0이 없어서 6 잘라 썼습니다 ㅋㅋ","숫자 0이랑 1은 유난히 빨리 빠지네요. 여분 한 줄씩 더 걸어 둘게요."]],"district":"동백동"},{"name":"온유24 미술관길점","kind":"편의점","tags":"편의점 온유24 24시간 전시 엽서 지관통 포스터 종이봉투 선물 문구","about":"전시 포스터와 엽서를 담을 만한 통과 봉투를 여러 크기로 판다. 넓은 계산대 한쪽에 자와 깨끗한 포장 종이를 깔아 두었다.","hours":"매일 24시간","tip":"지관통 옆에는 뚜껑을 닫았을 때 실제로 들어가는 길이가 표시돼 있다. 비 오는 날엔 겉에 씌울 투명 덮개도 함께 준다.","menu":[["지관통 45cm","2,200원"],["지관통 65cm","3,000원"],["엽서용 투명 봉투 10장","1,500원"],["넓은 종이 가방","1,000원"]],"reviews":[["이젤한쪽",5,"포스터 구겨질까 봐 펼쳐 들고 갈 뻔했는데 살았어요. 여기 긴 원통에 두 장 같이 들어갑니다."],["달력추가",3,"어제는 짧은 통밖에 없더라구요. 긴 거 언제 들어오나요?","금요일 아침에 들어와요. 큰 통은 문 뒤 우산꽂이 옆에도 몇 개 세워 둡니다."],["빗방울모양",4,"종이 가방 손잡이가 넓어서 팔에 자국이 덜 나요. 전시 도록 엄청 무거웠는데 다행."]],"district":"미술관길"},{"name":"온유24 책방동점","kind":"편의점","tags":"편의점 온유24 24시간 독서 안경닦이 책갈피 북커버 문구 책 포장","about":"종이책을 들고 오는 손님을 위해 창가 한 자리를 책 싸는 곳으로 꾸몄다. 잘라 쓰는 얇은 포장지와 단행본 크기별로 나뉜 천 커버가 걸려 있다.","hours":"매일 24시간","tip":"책을 가져오면 모서리를 접어 맞춰 볼 수 있는 견본이 있다. 종이 커버를 직접 접을 때는 유리판 아래 그림을 따라 하면 된다.","menu":[["무늬 포장지 한 장","700원"],["천 책 커버","5,900원"],["자석 책갈피 두 개","2,300원"],["안경 닦는 천","1,500원"]],"reviews":[["한권더사지",5,"선물 책 포장지 접는 법을 매번 검색했는데 여기 유리판 따라 하면 딱 맞아요. 특히 등 쪽 마무리!"],["두꺼운소설",4,"가장 큰 커버가 700쪽짜리 양장에도 맞을까요?","책등이 4cm까지는 들어갑니다. 두꺼운 양장본은 앞뒤 표지 높이도 재 오시면 같이 맞춰 볼게요."]],"district":"책방동"},{"name":"온유24 남항부두점","kind":"편의점","tags":"편의점 온유24 24시간 낚시 얼음 장갑 방수장갑 방수 부두","about":"부두 일꾼과 낚시객이 큰 얼음봉투를 들고 나가기 쉽도록 냉동고를 출입문 곁에 뒀다. 긴 장화 위까지 오는 비옷과 손바닥에 고무를 입힌 장갑도 걸려 있다.","hours":"매일 24시간 · 얼음 입고 04:00·15:00","tip":"음료에 넣는 얼음은 컵에 든 제품이다. 커다란 파란 봉투의 얼음은 보냉용으로만 판다.","menu":[["보냉 얼음 2kg","3,000원"],["컵 얼음","800원"],["고무 코팅 장갑","1,800원"],["긴 우비","4,900원"]],"reviews":[["낚싯줄두번",5,"오늘 빈손으로 돌아와서 사 간 얼음이 제일 무겁네요. 가방에 딱 한 봉 들어갑니다."],["장화한쌍",4,"매번 한쪽 장갑만 닳아요. 짝짝이로도 파시나요?","고무장갑은 한 켤레씩만 팔고요, 코팅 장갑은 오른손만 세 장 들어 있는 묶음도 있어요."]],"district":"남항"},{"name":"온유24 돌샘점","kind":"편의점","tags":"편의점 온유24 24시간 공연 연극 분장 반짇고리 실핀 물품보관","about":"공연 전 옷매무새를 손볼 수 있도록 전신 거울을 달아 둔 점포. 실핀과 여분 단추, 옷핀을 낱개로 꺼내 살 수 있고 안쪽에 소형 보관함이 여섯 칸 있다.","hours":"매일 24시간 · 물품 보관 최장 12시간","tip":"보관함 문 안쪽에 작은 옷걸이가 하나씩 있다. 긴 옷은 살짝 접어 넣어야 문에 끼지 않는다.","menu":[["보관함 첫 3시간","1,500원"],["이후 한 시간","500원"],["실핀 5개","600원"],["미니 반짇고리","2,200원"]],"reviews":[["암전5초전",5,"커튼콜 직전에 의상 단추 떨어진 걸 여기 반짇고리로 해결해서 우리끼린 여기가 의상실 2호점이에요."],["여섯번사물함",3,"캐리어 넣을 사이즈는 아니더라고요.","가로 35cm, 높이 45cm인 칸만 있어요. 큰 짐은 중앙역 보관함도 확인해 보세요."]],"district":"구시가지"},{"name":"온유24 새빛점","kind":"편의점","tags":"편의점 온유24 24시간 샐러드 닭가슴살 채식 비건 점심 도시락 예약","about":"샐러드와 덮밥을 갈색 종이 그릇에 담아 파는 점포. 냉장 칸 아래에는 드레싱을 따로 고를 수 있게 작은 서랍을 달았다. 점심시간엔 주문한 도시락을 입구에서 건넨다.","hours":"매일 24시간 · 도시락 예약 수령 평일 11:00~14:00","tip":"채식 도시락은 초록색 띠를 두른 제품이다. 드레싱 봉투는 도시락 하나에 한 개씩 고를 수 있다.","menu":[["구운 두부 샐러드","5,500원"],["닭고기 현미 덮밥","5,900원"],["드레싱 추가","500원"],["냉침 보리차","1,500원"]],"reviews":[["점심12분",4,"나무 포크가 생각보다 튼튼해서 마지막에 바닥에 붙은 단호박까지 다 떼 먹었어요."],["두부모서리",4,"초록 띠 샐러드 먹을 때마다 드레싱 고민됩니다. 달걀 안 들어간 것도 있나요?","레몬 올리브유 드레싱은 달걀 없이 만들어요. 서랍 왼쪽에 초록 점 붙은 봉투를 골라 주세요."],["마감밀림",3,"낮 한 시쯤 갔는데 두부는 없고 닭고기만 세 줄 남았네요. 다음엔 예약하고 가야겠다."]],"district":"신시가지"},{"name":"온유24 솔바람점","kind":"편의점","tags":"편의점 온유24 24시간 자전거 공기주입기 장갑 펑크 패치 라이딩 산책","about":"차양 아래 자전거 거치대와 공기 주입기가 있는 편의점. 안으로 들어서면 작은 수리용품과 잘라 먹기 편한 낱개 양갱이 같은 선반에 보인다.","hours":"매일 24시간 · 바깥 공기 주입기 24시간","tip":"바퀴 밸브에 맞춰 쓸 수 있도록 주입기 옆에 두 가지 어댑터를 달아 뒀다. 물통은 출입문 옆 식수대에서 채우면 된다.","menu":[["공기 주입기 이용","0원"],["자전거 펑크 패치 4장","3,000원"],["미니 밤양갱","900원"],["이온 음료 600mL","1,900원"]],"reviews":[["언덕또언덕",4,"바퀴 바람 넣으러 들어갔다 제가 먼저 주저앉아서 양갱 두 개 까먹음. 차양 그늘 시원합니다."],["가벼운페달",3,"가는 밸브용 어댑터 줄이 너무 짧아요. 앞바퀴 들고 넣었네요.","줄을 더 긴 걸로 바꿨습니다. 바닥에 댄 채로 두 바퀴 다 닿는지 확인했어요."]],"district":"강북동"},{"name":"온유24 푸른조개점","kind":"편의점","tags":"편의점 온유24 24시간 기념품 여행 뿔 베개 안대 수면 세면도구 숙소","about":"작은 여행 가방에 들어갈 생활용품을 모은 해안동 지점. 뒤로 난 뿔이 베개에 눌리지 않도록 양옆에만 공기를 넣는 여행 베개가 인기다.","hours":"매일 24시간","tip":"공기 베개는 가운데 홈 너비가 두 종류다. 위쪽에 걸린 견본에 직접 머리를 대 보고 고를 수 있다.","menu":[["뿔 받침 여행 베개","9,800원"],["수면 안대","3,500원"],["칫솔 치약 세트","1,500원"],["조개 자석","2,900원"]],"reviews":[["세탁중",5,"다음 여행엔 꼭 챙겨야지 해 놓고 또 놓고 왔는데 이번엔 수건 안 말아도 되겠어요. 넓은 홈 진짜 고맙습니다."],["줄무늬가방",4,"베개에 바람 빼니 손바닥만 해요. 같은 거 두 개 샀는데 색이 다 달라서 좋았어요."],["돌고래잠옷",4,"보라색 조개 자석만 따로 못 사나요?","상자 전체를 구매하실 필요 없어요. 뚜껑을 열고 마음에 드는 조개 하나만 꺼내 오세요."]],"district":"해안동"},{"name":"온유24 남문대점","kind":"편의점","tags":"편의점 온유24 24시간 대학 문구 제본 발표 준비물 건전지","about":"과제용 종이와 파일, 제본 표지를 낱장으로도 파는 편의점. 계산대 옆 긴 작업대엔 두꺼운 종이까지 묶을 수 있는 제본기가 고정돼 있다.","hours":"매일 24시간 · 직원 제본 도움 08:00~22:00","tip":"밤에는 작업대에 놓인 설명서를 보고 직접 묶을 수 있다. 고리는 종이 30장, 60장, 100장용으로 나뉜다.","menu":[["제본기 이용","0원"],["투명 표지 두 장","600원"],["60장용 제본 고리","500원"],["발표용 포인터 건전지 2개","2,000원"]],"reviews":[["제본만세",4,"방향 거꾸로 찍을까 봐 늘 겁났는데 왼쪽에 연습용 이면지 쌓여 있어서 좋았어요."],["내일제출",5,"자정에 고리 사는 사람이 나 하나일 줄 알았지… 같은 조 셋을 여기서 만남. 다음엔 연락을 하고 가자."],["저학년",3,"투명 표지는 매대에 없던데 앞뒤 다 종이로 써도 될까요?","네. 종이 표지도 들어가요. 투명 표지는 흠집이 잘 나서 서랍에 따로 보관하니 계산대에 말씀해 주세요."]],"district":"남문동"},{"name":"온유24 서문한길점","kind":"편의점","tags":"편의점 온유24 24시간 장보기 채소 소포장 반찬 우유 달걀 1인가구","about":"냉장 진열대 한 줄에 대파 반 대, 양파 반 개처럼 한 끼 요리에 들어갈 만큼씩 손질한 채소를 놓는다. 이웃 반찬 가게에서 매일 아침 작은 통에 나물을 담아 보낸다.","hours":"매일 24시간 · 동네 반찬 입고 월~토 08:30","tip":"세 가지를 한 번에 고르면 종이 띠로 묶어 주는 할인은 반찬에만 적용된다. 채소 옆 초록 칸은 씻어서 바로 쓰는 제품이다.","menu":[["손질 채소 한 팩","1,200원"],["달걀 두 알","1,300원"],["오늘의 반찬 한 통","2,300원"],["반찬 세 통 묶음","6,000원"]],"reviews":[["냄비한뼘",5,"혼자 찌개 끓인다고 재료 사면 사흘 내내 그거 먹었는데 이제 딱 한 끼만 끓입니다. 대파 반 대가 이렇게 소중할 줄이야."],["바람부는쪽",4,"어제 먹은 연근이 아삭하니 좋았는데 요일별로 정해져 있나요?","반찬 가게에서 그날 장을 보고 정해요. 아침에 냉장고 손잡이에 오늘 목록을 걸어 둡니다."]],"district":"서문동"},{"name":"온유24 동백꽃길점","kind":"편의점","tags":"편의점 온유24 24시간 반려동물 펫 간식 강아지 고양이 배변봉투 산책","about":"산책을 나선 반려동물과 잠깐 들르기 좋은 지점. 가게 바깥에 낮은 주문 창구와 물그릇을 뒀다. 목줄에 다는 작은 불빛은 밤길에 색이 어떻게 보이는지 시험할 수 있다.","hours":"매일 24시간 · 바깥 창구 07:00~23:00","tip":"반려동물과 함께라면 창구 아래 벨을 누르면 된다. 창구가 닫힌 밤에도 바깥 식수대는 이용할 수 있다.","menu":[["배변 봉투 15매","1,500원"],["반려견용 건조 간식","2,800원"],["고양이용 참치 간식","1,400원"],["목줄 표시등","4,900원"]],"reviews":[["감자산책",5,"이제 얘가 창구 앞에 먼저 가서 앉아 버려요. 간식 안 사는 날도 가서 인사해야 집에 갑니다."],["깜장콩둘",4,"목에 불 두 개 달면 너무 밝을까 했는데 멀리서 보니까 반딧불이 둘이 신나게 걷는 것 같음."],["밤비탈",3,"열한 시 넘어서 가니까 창구가 닫혔네요. 물그릇도 걷어 두시는지요?","그릇은 매일 밤 씻어 말리느라 창구와 같이 들여놔요. 개인 컵이 있으면 옆 수도에서 물을 받으실 수 있습니다."]],"district":"동백동"},{"name":"온유24 화실점","kind":"편의점","tags":"편의점 온유24 24시간 미술용품 화실 수채화 스케치북 연필 지우개 물감","about":"미술관길 작업실에서 급히 찾는 도구를 한 칸씩 늘려 온 매장. 물감은 낱색으로 팔고 새 연필은 계산대에서 짧게 또는 길게 깎아 준다.","hours":"매일 24시간","tip":"물감 이름은 제조사마다 조금 다르다. 빈 튜브를 가져와 진열장 밑에 칠해 둔 마른 색과 대조하면 고르기 편하다.","menu":[["수채화 물감 한 색","2,600원"],["4B 연필","1,000원"],["떡지우개","1,200원"],["작은 스케치북","3,500원"]],"reviews":[["밑색은내일",5,"밤 한 시에 울트라마린을 살 수 있는 편의점이 또 어디 있겠어요. 덕분에 하늘 다 칠하고 잡니다."],["몽당연필단",4,"매대에 깎아 둔 연필 써봐도 돼요?","끈 달린 세 자루는 견본입니다. 옆의 작은 공책에 그어 보세요."]],"district":"미술관길"},{"name":"온유24 책갈피점","kind":"편의점","tags":"편의점 온유24 24시간 야간 독서등 건전지 귀마개 간식 무소음 휴게공간","about":"조용히 읽다 갈 수 있는 창가 바와 책에 집어 쓰는 작은 독서등이 있는 편의점. 포장을 쉽게 뜯을 수 있는 간식은 봉지 그림이 그려진 선반에 따로 진열했다.","hours":"매일 24시간 · 창가 좌석 06:00~다음 날 01:00","tip":"독서등은 건전지형과 충전형이 있다. 선반 끝에 달린 두 견본의 밝기를 비교해 볼 수 있다.","menu":[["집게 독서등 건전지형","6,900원"],["충전식 독서등","11,900원"],["귀마개 한 쌍","1,500원"],["한입 카스텔라","1,800원"]],"reviews":[["한장만더",4,"집게에 고무가 붙어 있어서 도서관 책에도 자국 안 남아요. 가볍긴 건전지 쪽이 더 가볍네요."],["서걱서걱",5,"창가에서 읽다 앞에 앉은 분이랑 같은 장에서 울었어요. 휴지 한 장 나눠 주셔서 감사합니다…"],["새벽다독",3,"한 시에 의자 치우는 줄 모르고 책 펴자마자 일어났습니다.","창가 이용 시간을 유리창에도 붙여 두겠습니다. 한 시부터 여섯 시까지는 매장 안쪽 작은 의자를 이용해 주세요."]],"district":"책방동"},{"name":"파도섬 워터파크","kind":"문화","tags":"물놀이 유수풀 파도풀 워터슬라이드 수영장 인어 가족 실내 야외","about":"물보라가 닿는 해안동 실내외 물놀이장. 천장까지 솟은 유리 등대 주위로 유수풀이 돌고 파도풀과 조용한 물길이 갈라진다. 인어 손님이 쉴 수 있게 물속까지 계단식 평상을 놓았다.","hours":"매일 10:00~19:00 · 야외 미끄럼틀 17:30까지","tip":"파도는 매시 정각부터 20분간 친다. 유수풀 안쪽 초록문에서 방수 지도와 체형에 맞는 구명조끼를 빌릴 수 있다.","menu":[["종일권 성인","39,000원"],["종일권 어린이","27,000원"],["오후권 15시부터","22,000원"],["구명조끼 대여","5,000원"]],"reviews":[["등대여섯바퀴",5,"유수풀에서 둥둥 떠다니다가 아까 본 모자 또 지나가네 했는데 제 동생이었어요. 서로 찾느라 반대쪽만 봄ㅋㅋ"],["꼬리로첨벙",4,"인어 셋에 천익족 하나 갔어요. 평상 끝이 물에 잠겨 있어서 다 같이 앉아서 얘기할 수 있던 게 제일 좋았네요."],["소금비누",3,"수건값이 따로 있는 줄 모르고 빈손으로 갔습니다. 가족이면 챙겨 가는 편이 싸요.","작은 수건은 탈의실 입구에서 장당 1,000원에 빌려 드려요. 집에서 가져오신 수건도 사용하실 수 있습니다."],["선크림까먹음",5,"노란 미끄럼틀 줄이 짧아서 어린이용인 줄 알았거든요? 나오는 순간 소리 다 쉬었습니다."]],"district":"해안동"},{"name":"궤도 PC방","kind":"문화","tags":"피시방 PC방 게임 인터넷 컴퓨터 밤샘 듀오 단체 24시간","about":"푸른 궤도 조명이 좌석 번호를 따라 이어진 지하 PC방. 헤드셋을 쓰기 힘든 뿔 달린 손님을 위해 작은 스피커를 양쪽에 단 독립석이 있다. 다섯 자리씩 연결한 팀방은 두 개다.","hours":"매일 24시간 · 주방 10:00~다음 날 03:00","tip":"일반석 시간권은 남은 시간을 저장할 수 있다. 팀방은 방 하나를 시간 단위로 빌리며 다섯 명의 컴퓨터 이용료가 포함된다.","menu":[["일반석 1시간","1,500원"],["일반석 5시간","6,500원"],["5인 팀방 1시간","10,000원"],["볶음김치 치즈밥","5,500원"]],"reviews":[["정글만감",4,"팀방 다섯 명이 모처럼 비는 날이라 두 시간 잡았는데 설정 맞추고 밥 먹다 첫 판 끝나니까 한 시간 지남. 시간 넉넉히 잡으세요."],["뿔사이한뼘",5,"독립석 오래 앉아도 귀 뒷부분 안 쓸려요. 저음도 생각보다 잘 들림."],["계단한칸씩",3,"이십 번대 키보드가 자꾸 두 번씩 입력돼서 다른 자리로 옮겼습니다.","22번과 26번 키보드를 교체했어요. 이용 중 문제가 생기면 자리에서 직원 호출 버튼을 눌러 주세요."],["막판이라며",4,"치즈밥에 들어가는 김치 따로도 파셨으면. 밥 다 먹고 라면 시켜서 남은 거 얹어 먹었어요."]],"district":"신시가지"},{"name":"남문종합대학교","kind":"생활","tags":"대학 대학교 학교 캠퍼스 강의 공개강좌 마도공학 해양학 공연예술 학생회관","about":"남문동의 완만한 언덕을 따라 인문대와 공대, 해양과학대, 예술대가 이어진다. 마도전차 모형을 시험하는 선로가 공학관 뒤뜰을 한 바퀴 돈다. 토요일에는 대학 박물관과 야외극장을 시민에게 연다.","hours":"방문 안내 평일 09:00~18:00 · 토 10:00~16:00","tip":"정문 안내실에서 공개 강의와 공연 일정을 확인할 수 있다. 실험동과 기숙사에는 출입증이 필요하며 차량 방문객은 정문 옆 주차장을 이용한다.","menu":[["캠퍼스 산책","0원"],["토요일 대학 박물관","0원"],["방문 주차 첫 30분","1,000원"],["주차 추가 10분","500원"]],"reviews":[],"district":"남문동"},{"name":"은쟁반 노래방","kind":"문화","tags":"코인노래방 노래연습장 심야 노래 방음 예약 단체 혼자","about":"은색 원반이 빙글빙글 도는 복도를 사이에 두고 코인 부스와 넓은 합주방이 마주 본다. 노래를 마치면 화면에 음높이와 박자를 따로 보여 준다. 큰 방에는 스탠드 마이크도 있다.","hours":"매일 13:00~다음 날 03:00 · 마지막 입장 02:20","tip":"한 곡씩 부를 땐 복도 안쪽 부스에서 바로 결제한다. 큰 방은 입구에서 시간을 넣고 탬버린과 마이크 덮개를 받아 간다.","menu":[["코인 부스 2곡","1,000원"],["작은 방 30분","8,000원"],["큰 방 1시간","24,000원"],["녹음 파일 저장","0원"]],"reviews":[["낮은도",5,"선곡할 때 키 먼저 내려 놓을 수 있어서 도입부에서 매번 벌떡 일어나는 버릇 고쳤어요."],["고음은언니가",4,"둘이 부른 거 녹음해서 들으니 한 명 목소리만 큽니다. 마이크마다 음량 따로 되나요?","리모컨 아래쪽 1번과 2번 손잡이로 따로 조절할 수 있어요. 먼저 짧게 녹음해 들어 보셔도 좋아요."],["탬버린반납",3,"작은 방 소파가 너무 깊어서 뒤에 기대면 꼬리가 눌려요. 일어나서 다섯 곡 부르고 나왔더니 운동 제대로 됨."],["막공뒤풀이",5,"각자 제일 자신 있는 한 소절씩 돌려 부르다 끝곡 똑같이 세 번 예약한 거 이제 앎 ㅋㅋ"]],"district":"구시가지"},{"name":"동백 볼링장","kind":"문화","tags":"볼링 스포츠 실내 레인 볼링화 락볼링 야광 어린이 가족","about":"낮에는 나뭇결이 선명한 열두 레인에 공 구르는 소리가 울린다. 금요일과 토요일 저녁엔 맨 끝 네 레인에만 보랏빛 조명이 켜진다. 아이들 차례에 맞춰 옆 가드가 올라오는 레인도 있다.","hours":"일~목 11:00~23:00 · 금·토 11:00~다음 날 01:00","tip":"야광 볼링은 금·토 20시부터 9~12번 레인에서 진행한다. 공을 손으로 쥐기 어려울 땐 접수대에서 굴림 경사대를 요청할 수 있다.","menu":[["평일 1인 1게임","4,500원"],["주말·야광 1게임","5,500원"],["볼링화 대여","2,000원"],["경사대 대여","0원"]],"reviews":[["일곱핀만",4,"조명이 보라색으로 바뀌니까 저희 넷 양말이 다 같은 형광색 됨. 점수판에 나온 사진 저장하고 싶어요."],["오른손잡이",5,"할아버지가 경사대 살짝 틀어서 마지막 한 핀 딱 맞히고 지팡이 들고 일어나셨습니다. 다음 가족 모임도 여기래요."],["스페어기원",3,"가벼운 공은 다 나가고 무거운 것만 남아서 애랑 교대로 썼네요.","6파운드와 7파운드 공은 반납대 옆에도 두었습니다. 레인 번호 알려 주시면 비는 대로 가져다드릴게요."]],"district":"동백동"},{"name":"만화카페 다음 권","kind":"문화","tags":"만화방 만화책 웹툰 독서 데이트 라면 시간제 만화카페","about":"계단식 서가를 따라 올라가면 커튼 달린 다락방과 넓은 평상이 나온다. 책등의 작은 색띠로 완결작을 구분하고 읽던 권수가 헷갈리지 않게 입장표 뒷면에 연필을 끼워 준다.","hours":"매일 10:00~다음 날 02:00 · 주방 마감 00:30","tip":"입장 시간은 자리표를 찍을 때부터 센다. 읽을 책은 세 권까지 가져갈 수 있고 다 읽은 책은 층마다 있는 반납 수레에 놓는다.","menu":[["기본 1시간","3,500원"],["3시간과 음료 한 잔","11,000원"],["추가 10분","600원"],["만두 라면","5,000원"]],"reviews":[["다음화언제",5,"스물일곱 권까지 다 갖춰 둔 데는 처음이네요. 옆방 분이 저보다 딱 한 권 앞이라 둘이 중간에 반납 수레를 통해 이어달리기함."],["쿠션예약",4,"안쪽 평상은 칸막이 밀면 꼬리 긴 둘도 넉넉해요. 주말엔 사람 차기 전에 와야 할 듯."],["이불끝",3,"다락은 좀 더웠어요. 밑에 내려와서 라면 먹다가 결국 자리 옮김.","다락 환풍기를 손봤습니다. 커튼 옆 작은 조절기를 돌리면 바람을 더 세게 할 수 있어요."]],"district":"책방동"},{"name":"방탈출 카페 열세 번째 방","kind":"문화","tags":"방탈출카페 추리 퍼즐 게임 공포 미스터리 예약 데이트 실내","about":"한 층에 문이 열두 개뿐인 낡은 호텔을 재현한 체험관. 사라진 객실의 열쇠를 찾는 ‘심야 체크인’과 엉킨 시간표를 맞추는 ‘종착역’ 중에서 고른다. 시작 전 로비에서 자물쇠 여는 연습을 시켜 준다.","hours":"매일 11:00~23:30 · 마지막 시작 22:00","tip":"두 테마 모두 2~5인 예약제다. 심야 체크인에는 불이 꺼지는 구간이 있다. 종착역은 소리 단서가 화면에도 함께 뜬다.","menu":[["심야 체크인 60분 1인","24,000원"],["종착역 75분 1인","27,000원"],["즉석 단체 사진 한 장","0원"]],"reviews":[["열쇠꾸러미",5,"맨 처음에 그냥 예뻐서 들여다본 게 끝에 가서 생각나서 소리 질렀어요. 스포 없이 말하려니 이게 다네."],["시계반대로",4,"종착역 둘이서 1분 남았을 때 나왔습니다. 한 명은 무조건 시간표 읽을 줄 알아야 함 ㅋㅋ"],["덤덤한편",3,"심야 체크인 세 명이면 조금 좁은 구간 있어요. 날개 접어도 문틀이 닿더라구요.","로비에서 미리 통로 폭을 재 볼 수 있게 표시했습니다. 날개 펼 공간이 필요하시면 종착역 쪽이 넓어요."],["힌트두번",5,"직원분이 답은 딱 안 알려 주고 저희가 어제부터 싸운 이유를 짚어 주심. 제발 서로 말 좀 들으라고…"]],"district":"신시가지"},{"name":"서리별 아이스링크","kind":"문화","tags":"스케이트 빙상장 실내 아이스링크 빙상 썰매 대여 강습","about":"타원형 유리 지붕 아래 사계절 얼음을 유지하는 실내 빙상장. 초보자 연습 구역과 긴 주행 구역 사이로 푸른 별 모양이 얼음 밑에서 빛난다. 한쪽엔 좌석 높이를 바꿀 수 있는 빙상 썰매가 놓여 있다.","hours":"화~일 10:00~20:00 · 정빙 12:00·15:00·18:00","tip":"정빙은 한 번에 20분이 걸리며 이용 시간에서 뺀다. 장갑을 가져오고 헬멧은 입장할 때 받으면 된다. 뿔이 있는 손님용 헬멧도 있다.","menu":[["입장 2시간","9,000원"],["스케이트 대여","4,000원"],["빙상 썰매 대여","5,000원"],["장갑 한 켤레","2,000원"]],"reviews":[["한바퀴성공",5,"빙판 밑에 별 하나에서 다음 별까지만 가 보자 했더니 혼자 한 바퀴 돌았어요. 이제 손잡이 졸업!"],["발목까지",4,"대여화 양말 얇은 거 신고 갔더니 조금 남았어요. 신발 한 번 바꾸는 건 바로 해 주셨습니다."],["귤색헬멧",3,"열두 시 정빙 끝나자마자 강습 팀이 들어와서 연습 구역이 꽉 찼어요.","주말 첫 강습은 낮 12시 20분부터 40분간 진행해요. 그동안 링크 반대쪽에도 짧은 연습 구역을 열어 둡니다."]],"district":"강북동"},{"name":"한아름 대형마트","kind":"쇼핑","tags":"마트 슈퍼 장보기 식품 생활용품 푸드코트 주차 배달","about":"입구의 커다란 사과 시계 아래서 장보기 카트를 끌고 들어간다. 지하 1층은 식품관, 1층은 생활용품과 날개·꼬리 전용 의류 매장, 2층은 식당가와 키즈룸이다.","hours":"10:00~23:00 · 둘째·넷째 일요일 휴무","tip":"동네 배송은 식품관 계산대에서 19시까지 신청한다. 주문 금액이 5만 원 이상이면 배송비를 받지 않으며 냉장과 상온 물건을 나눠 싣는다.","menu":[["서문동 당일 배송","3,000원"],["영수증 지참 주차 2시간","0원"],["대형 보냉 가방","4,500원"],["키즈룸 30분","3,000원"]],"reviews":[["사과밑에서",4,"엄마가 사과 앞에서 보자고 하셔서 사과 매대에서 십 분 기다린 사람입니다. 사과 시계예요 여러분."],["날개세탁",5,"날개 구멍 넓은 빨래망이 여기 있었네요. 덮개 떼지 않고 통째로 빨 수 있어서 색깔별로 세 개 쟁임."],["장바구니초과",3,"쉬는 일요일 다음 날엔 배송 접수가 일찍 끝나요. 다 담고 나면 집에 들고 가기 막막합니다.","배송 가능한 시간은 식품관 입구 화면에도 띄워 둘게요. 짐이 많을 땐 서비스 데스크에서 접이식 카트를 빌려 드립니다."],["빵냄새따라",4,"지하에서 갓 구운 옥수수빵 사서 이층 올라가면 딱 먹기 좋은 온도로 식어요."]],"district":"서문동"},{"name":"강북 솔숲동물원","kind":"자연","tags":"동물원 생태 공원 수달 사슴 올빼미 야생동물 어린이 가족 나들이 레서판다","about":"솔숲 안 산책로를 돌며 레서판다가 오르는 소나무와 사슴 쉼터, 수달이 사는 개울, 올빼미가 쉬는 그늘막을 차례로 지난다. 다친 야생동물이 숲으로 돌아가기 전 지내는 재활 구역은 관람로에서 떨어져 있다.","hours":"화~일 09:30~18:00 · 입장 마감 17:00","tip":"수달 해설은 매일 11시와 15시에 개울 옆에서 한다. 유리창을 두드리거나 동물에게 먹이를 주는 행동은 삼가야 한다. 유모차는 완만한 솔방울 길을 따라간다.","menu":[["성인 입장권","12,000원"],["어린이 입장권","7,000원"],["유모차 대여","3,000원"],["생태 해설","0원"]],"reviews":[["잠자는수달",5,"오전엔 수달이 전부 자고 있었는데 세 시 해설 때 다시 가니까 자던 애들이 물에서 쏜살같이 튀어나와요. 두 번 가길 잘했어요."],["솔방울세개",4,"유모차 밀고 솔방울 길로 돌아보니 한 시간 반쯤 걸렸어요. 중간에 쉴 데는 사슴 쪽이 제일 많아요."],["발자국찾기",4,"산책로 끝에 진흙 발자국 본 떠 놓은 곳이 애한테는 제일 인기였어요. 어떤 발이 누구 건지 답은 어디 있어요?","나무판을 조심히 뒤집어 보시면 뒷면에 동물 그림이 있습니다. 입구에서 발자국 수첩도 드려요."]],"district":"강북동"},{"name":"공중정원 하늘섬","kind":"자연","tags":"하늘섬 공중정원 공중섬 부유석 정원 식물원 전망 일몰 데이트 천익족","about":"부유석을 깎아 만든 세 개의 작은 섬이 미술관길 지붕 위에 떠 있다. 유리 승강기로 첫 섬에 오르면 늘어진 덩굴 사이로 다리가 이어진다. 끝 섬의 연못에서는 구름 그림자가 물속으로 흘러간다.","hours":"수~월 10:00~21:00 · 마지막 승강기 탑승 20:00","tip":"바람이 세면 섬 사이 다리를 닫는다. 지상 매표소의 풍향등이 주황색이면 첫 섬까지만 관람할 수 있다. 천익족 착륙장은 첫 섬 북쪽에 있다.","menu":[["성인 입장권","12,000원"],["어린이 입장권","6,500원"],["정원사 동행 산책","4,000원"],["왕복 승강기","0원"]],"reviews":[["구름덮밥",5,"승강기 올라갈 때 시립미술관 지붕에 그려진 게 보여요. 아래서 그렇게 많이 봤는데 위에도 그림 있는 건 처음 알았네요."],["고소한옥수수",4,"다리 바닥이 다 유리일 줄 알고 각오하고 왔는데 가운데만 투명하고 양옆은 나무여서 잘 건넜어요."],["높이뜬잎",3,"주황불 켜져서 연못 못 보고 내려온 게 아쉽네요. 표 버려도 되나요?","다리가 닫혔을 때 발급한 입장권을 한 달 안에 가져오시면 한 번 더 입장하실 수 있어요. 표의 날짜를 꼭 남겨 주세요."],["깃털열둘",5,"착륙장 옆 풀밭에 부는 바람이 어릴 때 살던 절벽 위랑 똑같이 풀냄새가 나요. 해 질 때까지 거기만 있다 왔습니다."]],"district":"미술관길"},{"name":"해저극장 아리아","kind":"문화","tags":"바다 수중 공연 인어 합창단 뮤지컬 해저극장 공연장 콘서트 야간 데이트","about":"남항 부두의 나선형 통로 끝에 바닷속 무대가 나타난다. 인어 배우들이 노래하는 수중 무대를 중심으로 물속 객석과 마른 객석이 둥글게 마주 본다. 이번 시즌 공연은 길 잃은 고래의 여행담 〈먼 조류〉다.","hours":"수~금 19:30 · 토·일 15:00, 19:30 · 공연 75분","tip":"예매할 때 수중석과 일반석을 구분한다. 서로 다른 객석을 이용하는 일행은 두 구역이 유리 한 장을 사이에 두고 만나는 B열 끝자리를 골라 보자.","menu":[["일반석","32,000원"],["수중석","32,000원"],["시야 제한석","19,000원"],["자막 수신기 대여","0원"]],"reviews":[["산호빛객석",5,"동생은 물속에서 보고 저는 유리 바깥에서 봤는데 마지막 장면에 둘 다 똑같이 유리에 손 대고 있더라구요. 둘이 웃다가 또 울었음."],["오후세시반",4,"배우가 위에서 내려오는 순간에 진짜 물고기 떼가 뒤로 지나갔어요. 공연마다 풍경이 다르겠네요."],["안경두개",3,"자막 수신기 계속 들고 있으니 팔이 아팠어요. 앞자리에 걸 데가 있을까요?","팔걸이 안쪽을 열면 받침대가 나와요. 시작 전에 직원에게 말씀하시면 각도까지 맞춰 드리겠습니다."],["음향석근처",5,"첫 저음이 발바닥부터 올라오는데 강변 돌다리에서 듣던 그 목소리 맞죠? 로비에서 한참 배역표 읽다 왔어요."]],"district":"남항"},{"name":"정령의 숲","kind":"자연","tags":"정령 생태 보호구역 보호림 자연 숲길 탐방 예약 해설 강북 숲","about":"강북동 숲속 샘을 따라 물과 이끼에 깃든 정령들이 머무는 보호림. 바깥 관찰소에서는 멀리서 잎이 흔들리는 소리를 들을 수 있다. 안쪽 나무 데크는 숲지기와 함께 정해진 시간에만 걷는다.","hours":"관찰소 화~일 09:00~17:00 · 예약 탐방 10:00, 14:00","tip":"길 안내는 관찰소에서 끝난다. 안쪽 탐방은 회당 여섯 명까지 전날 예약하며 정령이 쉬는 기간에는 중단한다. 숲 안에서는 촬영과 채집, 마법 사용을 삼간다.","menu":[["바깥 관찰소","0원"],["숲지기 동행 탐방 40분","0원"]],"reviews":[],"district":"강북동"},{"name":"월하 야시장","kind":"쇼핑","tags":"야시장 남항 노점 길거리음식 야식 밤 장터 야간 달빛 등불 기념품 수공예","about":"금요일 해가 질 무렵 초승달 모양 등을 차례로 켜며 여는 남항의 밤 장터. 부두 쪽에선 오징어를 굽고 안쪽 골목에선 유리 장인들이 바다색 구슬을 불어 만든다. 토요일 밤엔 작은 그림자극이 열린다.","hours":"금·토 18:00~다음 날 01:00 · 일 18:00~23:00","tip":"토요일 그림자극은 20시와 22시, 중앙 천막에서 15분간 진행한다. 다회용 접시는 어느 반납대에 돌려줘도 보증금을 받을 수 있다.","menu":[["버터 오징어 꼬치","4,500원"],["달 모양 꿀호떡","2,500원"],["청귤 에이드","3,800원"],["다회용 접시 보증금","1,000원"]],"reviews":[["한입째뜨거움",5,"둘이 호떡 하나만 나눠 먹자고 했다가 초승달 반쪽만 남은 거 보고 어이없어서 다시 줄 섰어요. 씨앗 든 끝이 제일 맛있음."],["물색구슬",4,"유리 구슬 주문해서 식을 동안 장 다 봤어요. 다 만든 거 찾으러 갈 땐 등에 그려진 달 모양 기억해 두세요."],["주말막차",3,"그림자극 보려다 접시 돌려주는 줄이 길어서 앞부분 놓침 ㅠ","공연 천막 뒤에도 반납대가 있어요. 다음 주부터는 입구 안내도에 달 모양으로 표시해 두겠습니다."],["짭짤이주전부리",4,"바람 좀 불어서 가게들 닫을까 걱정했는데 천막만 낮추고 계속 하시네요. 구운 오징어 냄새 따라가면 됩니다."]],"district":"남항"},{"name":"이종족 사진관","kind":"생활","tags":"사진관 사진 증명사진 가족사진 우정사진 스튜디오 뿔 날개 슬라임 인어 흡혈족 보정","about":"한 프레임에 키와 체형이 다른 일행을 담으려고 단 높이를 한 칸씩 바꿀 수 있게 만든 사진관. 반투명한 슬라임은 옆에서 부드러운 빛을 비추고 큰 날개는 뒤쪽 배경을 펼쳐 끝까지 담는다.","hours":"화~일 10:00~20:00 · 마지막 촬영 19:00","tip":"전신이나 여럿이 함께 찍는 사진은 예약할 때 필요한 폭과 높이를 알려 주면 된다. 사진을 고른 뒤 점이나 비늘처럼 그대로 남기고 싶은 부분을 직접 짚어 보정 범위를 정한다.","menu":[["증명사진 6장","18,000원"],["전신 사진 한 컷","35,000원"],["4인 가족사진과 인화","80,000원"],["인화 한 장 추가","5,000원"]],"reviews":[["투명도칠십",5,"어릴 때 가족사진마다 제가 배경이랑 겹쳐서 뒤에 화분만 보였거든요. 이번엔 저랑 엄마가 웃을 때 눈 접히는 게 똑같다는 걸 처음 알았어요."],["꼬리까지한컷",4,"여권 사진 찍으러 갔다가 조명 잡아 주는 동안 본 제 옆모습이 마음에 들어서 한 장 더 찍었습니다. 파일도 바로 받았어요."],["회색깃끝",3,"네 식구 다 날개가 커서 다 접고 찍어야 할 줄은 몰랐어요. 다음엔 넓게 펼쳐서도 한 번 남기고 싶어요.","두 줄로 서시면 뒷줄은 활짝 펼칠 수 있습니다. 다음 예약 때 필요한 너비를 알려 주시면 가장 넓은 배경을 준비할게요."],["백년후또",5,"백 년 전 결혼사진이랑 같은 구도로 다시 찍었어요. 그때는 제 무릎에 있던 꽃다발 자리에 손주가 앉았습니다."]],"district":"구시가지"}]
const threadSeed=[{"cat":"잡담","nick":"야시장알바","title":"지금 강변에서 감자튀김 들고 있는 분들","text":"위에 봐요\n\n갈매기 한 마리 각 재고 있어요 진짜로","comments":[["치즈추가","아까 내 거 가져간 애 아직 배고프냐"],["ㅇㅇ","야시장 열린 거 쟤네가 제일 먼저 앎"],["야시장알바","방금 손님이 그래서 두 개 사가셨대요 하나 뺏길까 봐 ㅠ",true]]},{"cat":"후기","nick":"후추통","title":"어제 그 빵집 알바생한테 번호 물어봄","text":"어제 여기서 묻지 말라길래 그냥 집에 갔거든\n근데 오늘 또 가니까 어제 봉투 확인 안 해 보셨어요? 이래서 ????? 함\n\n빵 봉투 버린 사람 나야\n거기다 번호를 적어 주셨대\n\n이번엔 내 폰에 바로 찍어달라 했다 얘들아","comments":[["구운밤","미친 이게 되네"],["집가자","니가 뭘 물어봐 글 제목 사기잖아ㅋㅋㅋㅋㅋㅋ"],["후추통","번호 다시 알려 주실 수 있냐고 내가 물어봤으니까 암튼 맞음",true],["오후세시","그럼 어제 너 뒤에 줄 서 있던 사람은 뭔 죄냐 괜히 우리한테 욕먹었네"],["후추통","그니까 ㅠ 그분은 진짜 빵만 사러 오신 거였는데",true]]},{"cat":"질문","nick":"눈금자","title":"인간도 귀 움직일 수 있대 이거 진짜야?","text":"동생이 어제 학교에서 배웠다는데\n귀가 어디가 어떻게 움직인다는 거임?? 머리카락까지 같이?","comments":[["깃털빗","다 되는 건 아니고 되는 사람은 뒤로 쫌 당길 수 있댔음"],["눈금자","아 난 또 소리 나는 쪽으로 돌아가는 줄 알았네",true],["청사과","나도 이거 듣고 한참 거울 봤잖아. 나 엘픈데 난 안 돼…"]]},{"cat":"잡담","nick":"우리집막내","title":"아빠가 가족 단톡에 이별 통보함","text":"그동안 고마웠다\n밥 잘 챙겨 먹고\n더 좋은 사람 만나렴\n\n이렇게 딱 세 줄 보내시고 전화도 안 받으시는 거야\n우리 셋 다 놀라서 본가 달려갔더니 소파에서 주무시고 계심\n알고 보니 드라마 보다가 자막 틀린 거 방송국에 보내겠다고 대사 받아 적어 놓으신 거였어\n아니 제발 메모장에 쓰세요","comments":[["ㅇㅇ","더 좋은 자식 만나세요"],["집가자","ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ"],["고사리","우리 엄마는 장 볼 거 나한테 적어 보냄. 혼자 있는 방 만들어 드렸더니 거긴 보내도 대답이 없대"],["우리집막내","근데 그건 좀 귀여우시다",true]]},{"cat":"정보","nick":"지퍼고장","title":"수중 음악회 내일 가는 사람들 안경 조심해","text":"난간에 귀 대고 듣다가 안경 흘림…\n다행히 밑에 계신 분이 건져 주셨는데 그분이 자긴 오늘만 세 번째래. 내일은 끈 달고 간다.","comments":[["한쪽렌즈","또 가게?"],["지퍼고장","안경 건지느라 마지막 곡을 못 들었어",true],["생강","밑에서 안경 번쩍 들었을 때 다 같이 박수 친 게 너였냐ㅋㅋ"]]},{"cat":"고민","nick":"무지양말","title":"회사에서 내 꼬리 만지는 분 어떻게 하지","text":"우리 팀은 아니고 가끔 일 도와주시는 옆 팀 선배님인데요. 평소에 제가 많이 신세 지는 분이라 더 말을 못 하겠어요.\n처음엔 엘리베이터 문에 낄까 봐 잡아 주시나 했는데 이젠 제 자리 오실 때마다 슥슥 쓰다듬고 가세요. 어제는 빗도 하나 사 오셨어요…\n\n저한테 잘해 주시는 거 아는데 발소리만 들려도 의자 밑으로 꼬리부터 넣게 돼요. 월요일에 말씀드리려고 하는데 빗은 돌려드리는 게 좋을까요?","comments":[["밀크티","쓰다듬는 건 진짜 왜 그러냐;;;"],["보리콩","전 선물 감사합니다 근데 저 꼬리 만지는 거 불편해요 하고 얘기했어요. 그분도 놀라시더니 바로 미안하다고 하셨구요."],["무지양말","그렇게 짧게 해도 되겠죠? 글 쓰기 전에 혼자 연습하다가 말이 너무 길어져서요ㅠㅠ",true],["흰귀","난 빗 돌려드릴래. 줬는데 왜 안 써? 하실 수도 있잖아"]]},{"cat":"잡담","nick":"ㅇㅇ","title":"전차에서 졸다가 뿔에 남의 장바구니 걸림","text":"그분 내리실 때 나까지 기립함","comments":[["동그라미","ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ"],["그냥가세요","절묘하게 손잡이에 들어갔나 보네"],["ㅇㅇ","눈 뜨자마자 대파랑 눈 마주침",true]]},{"cat":"질문","nick":"달팽","title":"헤이븐에 책 보내 본 분 계실까요?","text":"작은 서점 하고 있어요. 책 정리하다가 이 지역 골목이나 가게들 사진으로 소개한 책이 몇 권 나왔거든요. 헤이븐에 사시는 분들이 외출하실 때 참고하면 좋을 것 같은데 중고도 받나요?\n낙서는 없고 책등이 조금 바랬어요.","comments":[["책먼지","헤이븐 쪽은 잘 모르겠고 전에 다른 데 기증할 땐 제목이랑 출판 연도 목록 먼저 보내 달라셨어요."],["시장고양이","혹시 파란 표지에 구두 가게 그림 있는 책인가요? 저 그거 보고 국숫집 찾아갔다가 거기 지금 치과라서 스케일링 받고 왔어요"],["달팽","네 그거 맞아요 ㅠㅠ 출판 연도부터 다시 봐야겠네요. 답변 감사합니다.",true],["유자","치과로 바뀐 것까진 알겠는데 왜 받고 오신 거예요ㅋㅋㅋㅋ"]]},{"cat":"후기","nick":"식빵테두리","title":"동네 재봉집에서 맞춘 날개 구멍 단추 후기","text":"입고 나서 등 뒤로 팔 꺾어서 잠그던 거 겨드랑이 옆으로 빼달라 했음. 양쪽 하나씩만 채우면 끝\n\n오늘 입어보고 기분 좋아서 옷장에 있는 셔츠 다 들고 갔다가 견적 듣고 일단 두 장 놓고 옴","comments":[["파도","혹시 옆구리에 배기진 않음?"],["식빵테두리","납작한 거 달아 주셔서 괜찮아. 근데 내 건 품이 좀 커",true],["ㅇㅇ","우리 엄마 맨날 옷 잠가 줄 사람 없으면 어쩔래 이러시는데 이거 보여드려야지"]]},{"cat":"잡담","nick":"라떼반샷","title":"내가 먹으려고 산 딸기 푸딩 지금 냉장고에 없음","text":"용의자 1. 아침에 집에 없던 동생\n용의자 2. 뚜껑에 묻은 거까지 긁어먹는 소리 내가 다 들었는데 절대 아니라고 하는 엄마","comments":[["사과한쪽","엄마가 아니라 그 시간에 엄마 몸에 들어가 있던 나쁜 정령임"],["정령학과","저희도 억울해요",true],["라떼반샷","방금 온 문자 “엄마가 나중에 두 개 사줄게”"]]},{"cat":"질문","nick":"ㅇㅇ","title":"너넨 애인이랑 전차 탈 때","text":"자리가 딱 두 개 있는데 떨어져 있으면 각자 앉냐 그냥 같이 서서 가냐","comments":[["솜빵","몇 정거장인데"],["ㅇㅇ","열여덟",true],["매일지각","모르는 사이로 가자"]]},{"cat":"정보","nick":"현관앞화분","title":"구시가지 극장 쪽에서 열쇠 잃어버리신 분","text":"약국 앞 화단에 있던 거 극장 매표소에 맡겨 놨어요. 은색 열쇠 두 개에 뜨개 인형 달려 있습니다. 인형이 무슨 동물인지는 가서 직접 말씀하시면 될 것 같아요.","comments":[["호떡누르개","어 잠시만요 저일 수도 있어요 혹시 인형에 목도리 있었나요?"],["현관앞화분","네 연두색이요!",true],["호떡누르개","찾았어요!!! 저희 할머니가 떠 주신 건데 진짜 너무 감사합니다 ㅠㅠㅠ"],["새벽버스","그래서 뭔 동물이었어요"],["호떡누르개","할머니는 용이라고 하셨어요. 매표소 직원분은 브로콜리인 줄 아셨대요",true]]},{"cat":"질문","nick":"달걀말이","title":"라미아 분들 이사할 때 집 보러 가서 뭐 보세요?","text":"첫 자취라 엄청 설레요ㅎㅎ 오늘 세 군데 보러 가는데 수압이랑 볕 잘 드는지, 탈피할 때 욕실에 자리 되는지 말고 또 있을까요?","comments":[["mayo","현관에서 방까지 한번 들어갔다가 문 닫아 보세요. 저희 집은 신발장 열려 있으면 꼬리 다 넣고 현관문을 닫을 수가 없어요."],["달걀말이","헐 저 첫 번째 집이 딱 그렇게 생겼는데… 고맙습니다!!",true],["남향최고","난방 조절 방마다 되는지. 잠은 좀 서늘하게 자고 싶은데 거실까지 차가워지면 아침에 누가 날 끌어내 줘야 됨"],["네모","현관 앞 공용 복도 타일도요. 물기 있으면 엄청 미끄러운 집 있어요"]]},{"cat":"후기","nick":"차곡","title":"어제 공존교육원 강연에서 본 옛날 인간 가족 영상","text":"첫 장면에 애기가 식탁 붙잡고 겨우 서 있는데 그다음엔 책가방 메고 뛰어오고 그다음엔 자기만 한 꽃다발 들고 졸업하는 거야\n다 같은 집 대문 앞에서 찍은 거라 나무 자라는 것도 보여\n\n난 뭐 한 오십 년 이렇게 찍은 줄 알았는데 17년이래\n우리 집 막내 아직도 내 옷 물고 안 놔주는 거 생각나서 좀 멍했음","comments":[["비오는숲","아 나 이거 봤어. 걔 매번 현관 한 칸 남기고 점프하는 애 맞지?"],["차곡","맞아 ㅋㅋ 졸업할 때도 그거 하다 모자 떨어뜨려",true],["우유사탕","인간이 스무 살 전후면 다 자란다는 건 아는데 17년 전이면 나 지금 쓰는 식탁 샀을 땐데…"],["잠시만요","저도 저희 애 영상 많이 남겨 둬야겠네요. 요샌 귀찮아서 맨날 사진만 찍었거든요"]]},{"cat":"고민","nick":"고등어구이","title":"청첩장에 내 이름 잘못 적혔는데","text":"절친 결혼식 사회 봐주기로 했거든. 근데 얘가 사회자 자리에 내 전남친 이름 넣어서 모바일 청첩장 돌림\n내가 누구랑 헤어졌는지 지가 제일 잘 알면서 이럴 수가 있냐\n아침부터 사과 전화 오는데 웃음이 나야 할지 화를 내야 할지 모르겠네","comments":[["음","그게 어케 헷갈림???"],["고등어구이","둘이 이름 마지막 글자만 달라. 자동완성 눌렀대",true],["만두속","지금 바로 수정하라 그래 난 그걸로 친구들한테 재결합했냐고 연락 오는 게 더 싫을 듯"]]},{"cat":"잡담","nick":"포도알","title":"동생한테 둘로 나뉘어서 방 청소하라니까","text":"슬라임이 둘이 되면 뭐하냐\n둘이 가위바위보 해서 진 쪽이 하겠대\n지금 10분째 비기고 있음","comments":[["뭉게","나도 슬라임인데 그거 일부러 그러는 거야"],["포도알","야 이거 보여주니까 합쳤어",true],["ㅇㅇ","결국 청소는 안 한 게 제일 웃김"],["굳은젤리","둘이 작아져서 침대 밑에 들어가면 청소 개편함 근데 거기서 옛날 장난감 찾으면 그날 끝남"]]},{"cat":"정보","nick":"느린우편","title":"오늘 강변 등불제 휠체어로 오시는 분들","text":"아침에 강변 돌다 왔어요. 광장 쪽은 평소에 다니던 경사로 한쪽에 무대 장비가 쌓여 있어서 두 대가 마주 오면 비키기 어려웠어요.\n전차 내리면 큰길 바로 건너지 마시고 꽃집 지나서 다음 신호에 건너세요. 그쪽은 강가까지 턱 없이 쭉 내려가요. 벤치 앞은 자갈길이니 참고하시고요.","comments":[["귤껍질","엄마랑 가는데 감사해요! 꽃집 옆 차 다니는 그 길 맞죠?"],["느린우편","네 맞아요. 건너편에 아이스크림 가게 보이는 곳이요.",true],["셋이서","쌍둥이 유모차 끌고 나갈까 말까 고민했는데 덕분에 갑니다 ㅎㅎ"]]},{"cat":"잡담","nick":"과일가게딸","title":"방금 시장에서 아빠가 내 전남친한테 참외 하나 깎아줌","text":"헤어진 지 3년임\n울 아빠는 아직도 우리가 싸우고 각자 생각 좀 하는 중인 줄 아시더라","comments":[["산책중","우리 집도 할머니가 왜 요즘 걔 안 오냐고 물으신다. 걔 지금 손주 둘임"],["과일가게딸","아니 그건 대체 언제 헤어진 건데",true]]},{"cat":"후기","nick":"불꺼진집","title":"흡혈족끼리 사는 집에 며칠 묵어 본 후기","text":"친구 집 공사할 때 우리 집에서 한 달 지냈는데 이번엔 우리 집 차례라 짐 싸서 왔음. 얘랑 나랑 같이 야간 일할 땐 몰랐는데 얘네 식구들 진짜 어두운 데서 잘 보더라\n어제 새벽에 물 마시러 주방 갔다가 식탁에 넷이 모여서 소리도 안 내고 만두 빚고 있는 거 보고 비명 지름\n\n오늘은 냉장고에 내 이름 쓴 야광 스티커 붙여 주셨어","comments":[["물냉면","넷이 소리도 없이 만두는 왜 빚는데ㅋㅋㅋㅋㅋ"],["불꺼진집","나 깰까 봐…",true],["오전반","어우 근데 손님 하나 왔다고 온 식구가 그러는 거 진짜 다정하시다"],["ㅇㅇ","그래서 만두는"],["불꺼진집","아까 여덟 개 먹었고 지금 또 찌는 중",true]]},{"cat":"질문","nick":"5시기상","title":"새벽마다 옆집에서 내 이름 부르는 소리 들리는데","text":"우리 동에 나랑 이름 같은 분이 또 계신가 싶어서 여태 대답 안 했거든. 오늘은 현관 바로 앞에서 들리는데 이거 나가 봐야 되나","comments":[["초코잼","그걸 왜 나가요 인터폰 봐요"],["5시기상","옆집 강아지가 저랑 이름이 같대요. 엘베 앞에 앉아 있길래 주인분이랑 얘기하고 옴",true],["검은콩","그래서 이름이 뭐야"],["5시기상","보리",true]]},{"cat":"고민","nick":"창문너머","title":"아끼는 가게 곧 문 닫는다는데 잠도 안 온다","text":"엄마 미용실이 되게 늦게 끝났어. 어릴 땐 학교 끝나면 가게 한구석에 앉아서 숙제하고 놀다가 밤 열 시쯤에야 엄마 손잡고 집에 갔거든.\n그 시간에 밥 먹을 데가 바로 옆에 있던 계란밥집밖에 없어서 우리 둘이 거의 매일 거기서 저녁을 먹었어. 엄마는 파 많이, 나는 파 빼고.\n\n이사하고 엄마 돌아가시고 한참을 못 가다가 작년에 지나가는 길에 한번 들렀는데 그때까지도 내 거에는 파를 빼주시더라고.\n\n오늘 동창이 이번 달까지만 하신다고 알려줬는데 마지막으로 가서 뭐라도 좀 드리고 싶어. 엄마랑 가게 앞에서 찍은 사진 한 장 있는데 사장님도 같이 나오셨거든. 그거 뽑아서 가져가도 좋아하실까?","comments":[["밤호수","꼭 드려. 우리 아버지도 장사 접을 때 손님이 옛날 사진 보내 주셨는데 그걸로 폰 배경 하시더라"],["올리브","사진 뒤에 지금 적으신 얘기 조금만 써 가셔도 좋겠다. 엄마는 파 많이, 나는 파 빼고. 이거 보니까 저도 엄마 보고 싶어요."],["창문너머","고마워. 아까 앨범 다 뒤져서 찾았어. 월요일에 다녀올게.",true]]},{"cat":"잡담","nick":"냉수","title":"다 자냐","text":"냉동실에 아이스크림 소리 안 나게 뜯는 법 급구","comments":[["옆집","다 자면 그냥 뜯어도 되잖아"],["냉수","동생들 깬다고",true],["아직안잠","이미 들었는데 뭔 맛임"]]},{"cat":"질문","nick":"세탁중","title":"혹시 이 시간에 뿔 베개 파는 데 아는 사람","text":"여행 와서 숙소 도착했는데 베개 안 챙김. 프런트에도 다 나갔대\n내일 아침에 일찍 나가야 되는데 목 꺾여서 잠이 안 와 ㅠ","comments":[["버터감자","나 그럴 때 큰 수건 두 장 돌돌 말아서 양쪽에 두고 잠"],["세탁중","오 방금 해봤는데 괜찮다 살았다 진짜 고마워",true]]},{"cat":"고민","nick":"물안개","title":"수영 안 좋아하는 인어 있냐","text":"진짜 싫어하는 건 아니고 쉬는 날은 집에서 누워서 영화 몰아보고 싶은데 친구들이 여행 계획만 짜면 나 배려한다고 무조건 바다 끼워 넣음\n이번에 나 빼고 셋이서 미리 방도 잡아놨더라고. 수중 객실 비싼데…\n\n나 사실 작년에 너네 다 같이 불판 옆에서 고기 구워 먹을 때 물속에서 혼자 손 흔들고 있던 거 너무 뻘쭘했어","comments":[["셋째","제발 말을 해줘 이거 보니까 나도 찔려"],["비누거품","나도 인어고 매일 수영 가르치고 퇴근하는데 휴가 때까지 물에 들어가고 싶겠냐고 ㅋㅋ"],["물안개","단톡에 이번엔 나도 고기 구워 먹을 거라고 보내놨어",true],["참숯","아니 작년에 혼자 왜 들어가 있었어?"],["물안개","애들이 수중 조명 추가로 돈 냈다길래 아까워서 ㅜ",true]]},{"cat":"잡담","nick":"대충살자","title":"인간 한 번도 못 본 사람 몇 살이야","text":"나 올해 284인데 아직 못 봄\n엄마가 애기 때 날 안아주신 분이 인간이었다는데 기억 하나도 안 나니까 그건 빼고","comments":[["퇴근좀","312 나도 없어 아마 지나쳐도 모를 듯"],["광택제","난 91. 옛날에 아빠가 다니던 양복점 사장님이 인간이셨어. 내가 커서 첫 정장 하러 갔을 땐 이미 손녀분이 물려받았더라."],["ㅇㅇ","종족 물어보면서 다니는 것도 아니고 사실 어떻게 알겠냐"],["대충살자","그치ㅋㅋ 나도 머리 풀고 있으면 다들 귀 안 보여서 모르더라",true]]},{"cat":"후기","nick":"서쪽문","title":"방금 택시 탔는데 기사님이 울고 계시는 거야","text":"괜찮으세요? 운전하실 수 있겠어요? 여쭤봤더니\n죄송한데 라디오 좀만 같이 들어 주시면 안 되겠냐고\n\n사연 보낸 분이 기사님이었어\n아들 결혼식 때 제대로 못 해준 말이 있다고 보낸 건데 아들이 그거 듣고 방송국으로 전화해서 연결됨\n\n우리 집 진작 지났거든? 근데 나도 끝이 궁금해서 주차장에 차 세워 달라 하고 같이 들었음","comments":[["해초","헐 그래서 아들은 뭐래 ㅠ"],["서쪽문","아버지 오늘 꼭 아들네 와서 주무시라고. 잠금번호 그대로니까 문 따고 들어오래. 기사님 전화 거느라 내릴 때 나한테도 잘 자라 하심 ㅋㅋ",true],["야간청취자","야 나도 들었어 아들이랑 기사님이랑 둘이 동시에 전화 연결해 준 거 맞지? 손님 잠시만요 하는 거 방송에 다 나감"],["서쪽문","뭐????",true]]},{"cat":"질문","nick":"내일일함","title":"마도전차 막차 연장 오늘부터 아니었어?","text":"강변광장인데 안내판 꺼져 있음… 나 집에 어케 감","comments":[["우산없음","토요일 밤부터라 지금은 아직 금요일 운행 끝난 거야"],["내일일함","하 하루 일찍 신났네",true],["ㅇㅇ","야간버스 아직 있어. 광장 안쪽 말고 우체국 건너편 정류장으로 ㄱㄱ"]]},{"cat":"잡담","nick":"돌멩","title":"야식 골라줘","text":"1 라면\n2 볶음밥\n3 그냥 자기","comments":[["새벽버스","2"],["돌멩","ㅇㅋ 라면 물 올림",true]]},{"cat":"정보","nick":"새잎","title":"헤이븐 견학권 양도 글 조심하세요","text":"이번 주 들어서 벌써 두 번째 보네요. 재단에 후원해서 받은 초대권이고 주말에 온실이랑 정원 구경할 수 있다고 하던데요.\n저도 처음엔 전시회 같은 건 줄 알고 물어봤더니 예약금부터 보내 달라길래 재단에 문의했습니다. 후원자한테 그런 표 나눠 주는 일 없다고 답변 왔어요.\n아까 장터에 올라온 글은 지워졌는데 닉네임만 바꿔서 또 올릴까 봐 여기에도 써 둡니다.","comments":[["오후세시","그거 정원 사진 엄청 예쁜 거 올려놓은 글 맞죠? 동생이 엄마랑 가고 싶다고 나한테 보여줬는데"],["새잎","맞아요. 보라색 꽃 핀 사진이요. 동생분한테 얼른 말씀해 주세요.",true],["온실산책","꽃 보러 가실 거면 시립 온실도 좋아요. 저번 주에 부모님 모시고 다녀왔어요."]]},{"cat":"고민","nick":"흰셔츠","title":"다들 본가에 월급 얼마 받는지 말해?","text":"이번에 합격해서 아빠한테 전화했는데 축하한다는 말도 없이 초봉부터 물어보시더라\n누나가 나보다 백 년은 먼저 일 시작했는데 지금 누나 버는 거랑 비교하면 난 뭐라고 해야 되냐고","comments":[["쉬는중","일단 취직 축하한다!! 난 그냥 밥값 하고 조금 남는다고만 함"],["반투명","누나 첫 월급이랑 비교하시라고 해"],["흰셔츠","방금 누나한테 물어봤는데 자긴 처음에 숙식만 제공받았대 ㅅㅂ",true]]},{"cat":"질문","nick":"후추통","title":"빵집 알바생이 나한테만 빵 하나 더 주는데","text":"나 일주일에 한 서너 번 퇴근길에 여기 들르거든\n오늘 빵 담기 전에 펜으로 봉투에 뭐 쓰시더니 나 보고 웃으면서 조심히 들어가시래. 전에 한 번은 나한테 주려고 따로 빼놨다고 빵 하나 더 넣어 주심\n\n번호 물어봐도 되나?? 뒤에 서 있던 사람이 자꾸 시계 봐서 일단 나왔는데 아직 가게 앞임","comments":[["오후세시","뒤에 사람 왤케 눈치 주냐 빵 사는 데 얼마나 걸린다고"],["구운밤","봉투에 뭘 썼는데 그걸 먼저 봐야지"],["후추통","비 와서 다 번짐 ㅠ 빵은 가방에 넣고 젖은 봉투는 버렸는데",true],["집가자","알바 중에 번호 묻지 마 걍… 뒤에 줄도 있으면 더더욱"],["빵긋","나도 알반데 손님한테는 다 웃으면서 줘. 그냥 두셈"]]},{"cat":"잡담","nick":"고양이둘","title":"오늘부터 우리 집 고양이 이름은 저기요임","text":"두 달 동안 이름 열 개 갖다 붙여도 쳐다도 안 보더니\n식탁에 올라갈 때마다 저기요 내려오세요 했다고 이제 저기요 하면 온다","comments":[["ㅇㅇ","둘째는요"],["고양이둘","거기요",true],["새우튀김","둘 다 안 보일 때 식당에서 주문하는 소리 나겠네ㅋㅋ"]]}]
// 헤이븐 시가지. 길·노선·소요 시간은 작품 속 지도 좌표를 공유한다.
// Door coordinates, routing and line drawings all refer to the same metric geometry.
const cityArt=["manor","d1","d2","report-4","d4","d5","d6","d7","d8","report-0","report-6","d11","d12","d13","d14","d15","d16","report-9","report-8","report-13","d20","d21","d22","d23","d24","d25"]
const cityNews=[14,0,3,4,7,12,29,null,22,23,6,24,27,13,null,null,null,9,8,13,null,null,null,6,null,3]
const district=['북부 언덕','북부 언덕','강변광장','강변광장','구시가지','극장 골목','극장 골목','구시가지','강변','역전','도서관길','미술관길','시청 앞','수변공원','북부 언덕','신시가지','전망대길','식물원길','구시가지','강변공원','강변 남단','강변 북단','북부 유원지','구시가지','강변 남단','북부 언덕']
const nodes=geo.nodes, streetEdges=geo.edges, lanes=geo.lines, stopNames=geo.stops
district.push(...placeSeed.slice(26).map(p=>p.district))
cityArt[1]=null
cityArt.push(...placeSeed.slice(26).map((_,j)=>'v5-'+(j>=20&&j<40?46:j+26)))
const noStars=new Set([0,1,2,8,9,10,12,14,18,25,68,78])
const cityPlaces=placeSeed.map((p,i)=>({...p,i,node:geo.doors[i],district:district[i],picture:cityArt[i],news:cityNews[i]}))
const localName=i=>cityPlaces[i].name
const nodeName=i=>cityPlaces.find(p=>p.node===i)?.name
const pointD=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const meters=(a,b)=>pointD(nodes[a],nodes[b])
const fmtDist=n=>n>=1000?(n/1000).toFixed(1)+'km':Math.round(n)+'m'
const modeNames=['도보','대중교통','자동차']
const stopName=n=>stopNames[n]||nodeName(n)||'교차로'

// Keep only the final trips. Build the graph once, on the first actual route request.
const cityRouter=(()=>{
 const N=nodes.length, trips=new Map()
 const driveSpeed={main:590,artery:490,local:325,lane:190}
 let graph,arcs,junction
 function prepare(){
  graph=Array.from({length:N},()=>[])
  for(const [u,v,label,type] of streetEdges){
   const speed=driveSpeed[type],dist=meters(u,v)
   const walk=dist/(type==='trail'?56:type==='entry'?64:73)
   const name=label||({entry:'출입구',foot:'보행로',trail:'산책로',lane:'골목길'})[type]||'연결로'
   for(const [a,b] of [[u,v],[v,u]]){
    graph[a].push({a,b,name,type,dist,walk,drive:speed?dist/speed:null})
   }
  }
  junction=graph.map(g=>g.length>=3)
  // A stop has a distinct on-board state for each line. Passing another
  // stop in the street polyline never creates a boarding or transfer point.
  lanes.forEach(({name,gap,speed,stops,paths},k)=>{
   const onBoard=new Map()
   for(const n of new Set(stops)){
    const id=graph.length
    onBoard.set(n,id)
    graph[n].push({a:n,b:id,k,kind:'wait',time:gap/2})
    graph.push([{a:id,b:n,k,kind:'exit',time:.35}])
   }
   paths.forEach((path,j)=>{
    const u=stops[j],v=stops[j+1]
    const line=path[0]===u?path:path.slice().reverse()
    if(line[0]!==u||line.at(-1)!==v)throw new Error('정류장과 노선 경로 불일치 '+name+' '+j)
    let dist=0
    for(let i=1;i<line.length;i++)dist+=meters(line[i-1],line[i])
    const a=onBoard.get(u),b=onBoard.get(v),time=dist/speed+.40
    graph[a].push({a,b,name,k,kind:'ride',time,dist,line})
    graph[b].push({a:b,b:a,name,k,kind:'ride',time,dist,line:line.slice().reverse()})
   })
  })
  arcs=graph.flat()
  arcs.forEach((e,i)=>e.index=i)
 }
 // Binary heap with lazy removal of superseded candidates.
 function push(q,item){
  let i=q.length
  while(i){
   const p=(i-1)>>1
   if(q[p][0]<=item[0])break
   q[i]=q[p];i=p
  }
  q[i]=item
 }
 function pop(q){
  const item=q[0],last=q.pop()
  if(q.length){
   let i=0
   while(2*i+1<q.length){
    let j=2*i+1
    if(j+1<q.length&&q[j+1][0]<q[j][0])j++
    if(last[0]<=q[j][0])break
    q[i]=q[j];i=j
   }
   q[i]=last
  }
  return item
 }
 // Arriving from a side street and arriving along the main road are
 // different states. This lets us include turn delays in both directions.
 function bend(e,f){
  const [a,b]=nodes[e.a],[x,y]=nodes[e.b],[c,d]=nodes[f.b]
  const u=x-a,v=y-b,s=c-x,t=d-y
  return Math.atan2(u*t-v*s,u*s+v*t)
 }
 function turnDelay(e,f,driving){
  if(!e||e.kind||f.kind||e.type==='entry'||f.type==='entry'||!junction[e.b])return 0
  const angle=Math.abs(bend(e,f))
  if(e.name===f.name&&angle<1.12)return 0
  return (driving?.14:.19)*(angle<.52?.25:angle>2.30?2:1)
 }
 // One search for every destination. A vehicle can be approached and
 // left on foot, but it cannot be picked up again after the final walk.
 function search(from,mode){
  const car=mode===2,start=cityPlaces[from].node,M=arcs.length,origin=car?2*M:M
  const costs=new Float64Array(origin+1).fill(Infinity),prev=new Int32Array(origin+1)
  const best=new Float64Array(N).fill(Infinity),bestId=new Int32Array(N),queue=[[0,origin]]
  costs[origin]=0
  while(queue.length){
   const [time,id]=pop(queue)
   if(time>costs[id])continue
   const incoming=id===origin?null:arcs[id%M]
   const n=incoming?incoming.b:start
   const inCar=car&&incoming&&incoming.drive!==null
   const parked=car&&incoming&&id>=M
   const finish=inCar?time+.6:time
   if(n<N&&(!car||inCar||parked)&&finish<best[n]){
    best[n]=finish;bestId[n]=id
   }
   for(const e of graph[n]){
    if(incoming&&e.b===incoming.a)continue
    let next=e.index,dt
    if(e.kind){
     if(mode!==1)continue
     dt=e.time
    }else{
     const driving=car&&e.drive!==null
     if(parked&&driving)continue
     if(!driving&&(inCar||parked))next+=M
     dt=driving?e.drive:e.walk
     if(driving&&!inCar)dt+=.25
     else if(!driving&&inCar)dt+=.60
     else dt+=turnDelay(incoming,e,driving)
    }
    const t=time+dt
    if(t>=costs[next])continue
    costs[next]=t;prev[next]=id;push(queue,[t,next])
   }
  }
  return function(to){
   const end=cityPlaces[to].node
   if(start===end)return {steps:[],length:0,min:0,mode,from,to,summary:'같은 위치'}
   if(!Number.isFinite(best[end])){
    if(car)return {...planTrip(from,to,0),mode,summary:'차량 진입 불가 · 도보로 이동'}
    throw new Error('연결되지 않은 지도 경로 '+from+' → '+to)
   }
   const parts=[]
   for(let id=bestId[end];id!==origin;id=prev[id]){
    const e=arcs[id%M]
    if(e.kind==='wait'||e.kind==='exit')continue
    const kind=e.kind||(car&&e.drive!==null?'drive':'walk')
    let minutes=costs[id]-costs[prev[id]]
    if(car){
     const before=prev[id]===origin?null:arcs[prev[id]%M]
     const wasDriving=before&&before.drive!==null
     if(kind==='drive'&&!wasDriving)minutes-=.25
     if(kind==='walk'&&wasDriving)minutes-=.60
    }
    parts.push({e,kind,minutes})
   }
   if(car){
    if(meters(start,end)<220){
     const walk=planTrip(from,to,0)
     if(walk.length<220&&walk.min<=best[end])return {...walk,mode,summary:'가까운 거리 · 도보 추천'}
    }
    const drives=parts.filter(p=>p.kind==='drive')
    if(!drives.length||drives[0].e.b===drives.at(-1).e.a)return {...planTrip(from,to,0),mode,summary:'같은 진입로 · 도보로 이동'}
   }
   const steps=describe(parts.reverse())
   const length=Math.round(steps.reduce((v,s)=>v+s.dist,0))
   const min=Math.max(1,Math.ceil(best[end]-1e-8))
   const rides=steps.filter(s=>s.kind==='ride')
   let summary='도보'
   if(car)summary=steps.some(s=>s.kind==='walk')?'자동차 · 출입구까지 도보 포함':'자동차'
   if(mode===1)summary=rides.length?rides.map(s=>s.name).join(' → '):'도보로 이동하는 편이 더 빨라요'
   return {from,to,mode,steps,length,min,summary}
  }
 }
 function describe(parts){
  const steps=[]
  let prior=null
  for(const {e,kind,minutes} of parts){
   const ride=kind==='ride',path=ride?e.line:[e.a,e.b]
   let s=steps.at(-1)
   const fork=prior&&!ride&&s.kind===kind&&junction[e.a]&&Math.abs(bend(prior,e))>1.12
   if(!s||s.name!==e.name||s.kind!==kind||s.k!==e.k||fork){
    s={name:e.name,k:e.k,kind,points:[path[0]],dist:0,mins:0}
    if(ride)s.stops=[path[0]]
    steps.push(s)
   }
   for(let i=1;i<path.length;i++)s.points.push(path[i])
   if(ride)s.stops.push(path.at(-1))
   s.dist+=e.dist;s.mins+=minutes
   prior=e
  }
  // Tiny offsets between nearby junctions are part of the manoeuvre.
  // Keep every vertex, but don't ask the reader to turn for one metre.
  for(let i=steps.length-1;i>=0;i--){
   const s=steps[i],prev=steps[i-1],next=steps[i+1]
   if(s.kind==='ride'||s.dist>=5)continue
   const before=prev?.kind===s.kind
   const into=before?prev:next
   if(!into||into.kind!==s.kind)continue
   if(before)into.points.push(...s.points.slice(1))
   else into.points.unshift(...s.points.slice(0,-1))
   into.mins+=s.mins;into.dist+=s.dist
   steps.splice(i,1)
  }
  for(let i=0;i<steps.length;i++){
   const s=steps[i],before=steps[i-1]
   const a=s.points[0],b=s.points.at(-1),target=stopName(b)
   if(s.kind==='ride'){
    s.title=stopName(a)+' → '+target
    s.desc=s.name+' · '+(s.stops.length-1)+'정거장 · 배차 '+lanes[s.k].gap+'분'
    continue
   }
   let how=s.kind==='drive'?'차량 출발':'도보'
   if(before&&before.kind===s.kind){
    let enter=before.points.length-2,leave=1
    while(enter>0&&meters(before.points[enter],a)<6)enter--
    while(leave<s.points.length-1&&meters(a,s.points[leave])<6)leave++
    const turn=bend({a:before.points[enter],b:a},{b:s.points[leave]})
    const hard=Math.abs(turn)>2.22
    how=Math.abs(turn)<.52?'직진':turn>0?(hard?'오른쪽 급회전':'우회전'):(hard?'왼쪽 급회전':'좌회전')
   }
   s.title=how+' · '+s.name+(s.name===before?.name?' 갈림길':'')
   const partsText=[]
   let run=0
   for(let j=1;j<s.points.length;j++){
    const [u,v,w]=[s.points[j-1],s.points[j],s.points[j+1]]
    run+=meters(u,v)
    if(w==null||meters(u,v)<=3||meters(v,w)<=3)continue
    const angle=bend({a:u,b:v},{b:w})
    if(Math.abs(angle)<=65*Math.PI/180)continue
    const side=angle>0?'우회전':'좌회전'
    partsText.push(fmtDist(run)+' 후 '+side)
    run=0
   }
   partsText.push(fmtDist(run)+' 이동')
   s.desc=partsText.join(' → ')+(target==='교차로'?'':' · '+target+' 방면')
  }
  return steps
 }
 return (from,to,mode)=>{
  if(!graph)prepare()
  const key=from*3+mode
  if(!trips.has(key)){
   const result=search(from,mode)
   trips.set(key,cityPlaces.map(p=>result(p.i)))
  }
  return trips.get(key)[to]
 }
})()
function planTrip(from,to,mode){return cityRouter(from,to,mode)}
function rideStep(s){
 if(s.kind!=='ride'||s.stops.length<3)return ''
 const stops=s.stops.slice(1,-1)
 return '<details class="viaStops"><summary>지나는 정류장 '+stops.length+'곳</summary>'+
  stops.map(n=>'<div>'+stopName(n)+'</div>').join('')+'</details>'
}

function tripText(p){
 const b=cityPlaces[p.to],allWalk=p.steps.every(s=>s.kind==='walk')
 const mode=allWalk?'도보':modeNames[p.mode]
 const route=[]
 // Keep every boarding and transfer; condense long groups of small streets.
 for(let i=0;i<p.steps.length;){
  const s=p.steps[i]
  if(s.kind==='ride'){
   route.push(s.name+'('+s.title+', '+(s.stops.length-1)+'정거장)')
   i++;continue
  }
  const group=[]
  do{group.push(p.steps[i++])}while(i<p.steps.length&&p.steps[i].kind===s.kind)
  const d=group.reduce((v,g)=>v+g.dist,0)
  if(s.kind==='walk'&&!allWalk)route.push('도보 '+fmtDist(d))
  else{
   const names=group.filter(g=>g.dist>=25&&g.name!=='출입구').map(g=>g.name).filter((n,j,list)=>n!==list[j-1])
   if(!names.length)names.push(s.name)
   if(names.length>5)names.splice(2,names.length-4,'…')
   route.push(names.join(' → '))
  }
 }
 const who=atlas.buddy==null?'본편에서 정해진 동행과 일정을 유지한다.':('희망 동행은 '+staff[atlas.buddy].name+'. 동행이 확정되지 않았다면 먼저 의사를 묻는다.')
 const task=atlas.plan?'이번에는 계획만 상의하고 아직 출발하지 않는다.':'동행이나 시간이 미정이면 먼저 상의하고, 출발할 상황이면 이 경로로 이동하는 장면을 잇는다. 도착 장면으로 건너뛰지 않는다.'
 return '태블릿에서 고른 목적지는 ‘'+b.name+'’('+b.district+' · '+b.kind+'). '+b.about+' '+localName(p.from)+' → '+b.name+' · '+mode+' 약 '+p.min+'분, '+fmtDist(p.length)+'. 경로는 '+route.join(' → ')+'. '+who+' '+task+(atlas.plan?'':destinationNote(b.i))
}


function tripChoices(){
 return `<details class="rideOptions" ${atlas.buddy!=null||atlas.plan?'open':''}><summary>${atlas.buddy!=null?staff[atlas.buddy].name+'에게 동행 요청':'동행 · 출발 설정'} · ${atlas.plan?'계획만':'본편에 맞춤'}</summary>
 <label>동행<select aria-label="동행 요청" data-buddy><option value="">본편 동행 유지</option>${staff.map(s=>`<option value="${s.i}" ${atlas.buddy===s.i?'selected':''}>${s.name}에게 요청</option>`).join('')}</select></label>
 <label>반영<select aria-label="반영 방식" data-plan><option value="move">약속에 맞춰 이동</option><option value="plan" ${atlas.plan?'selected':''}>계획만 세우기</option></select></label></details>`
}
document.addEventListener('change',e=>{
 if(e.target.matches('[data-buddy]'))atlas.buddy=e.target.value===''?null:Number(e.target.value)
 else if(e.target.matches('[data-plan]'))atlas.plan=e.target.value==='plan'
 else return
 const sum=$('.rideOptions summary')
 sum.textContent=(atlas.buddy!=null?staff[atlas.buddy].name+'에게 동행 요청':'동행 · 출발 설정')+' · '+(atlas.plan?'계획만':'본편에 맞춤')
})
function nearPlaces(p){
 const next=cityPlaces.filter(x=>x.i!==p.i&&x.i!==0).map(x=>[x,planTrip(p.i,x.i,0)]).sort((a,b)=>a[1].length-b[1].length).slice(0,3)
 return '<section class="nearby"><h3>걸어서 갈 만한 곳</h3>'+next.map(([x,t])=>`<div>${action('atlas/place/'+x.i,(x.picture?img(x.picture):icon('train',22))+'<b>'+x.name+'</b>')+action('atlas/near/'+x.i,'도보 '+t.min+'분 '+icon('next',13),'','여기서 '+x.name+'까지 길찾기')}</div>`).join('')+'</section>'
}
function atlasOrder(list){
 if(atlas.order==='score')return list.toSorted((a,b)=>(Number(starsOf(placeReviews(b)))||0)-(Number(starsOf(placeReviews(a)))||0))
 if(atlas.order==='near')return list.map(p=>[p,planTrip(0,p.i,0).length]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])
 return list
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-morder]'))return
 atlas.order=e.target.value
 findOnMap(atlas.term)
})
const orderSelect=()=>`<select data-morder aria-label="장소 정렬">${[['base','기본순'],['score','별점순'],['near','헤이븐 거리순']].map(([v,k])=>`<option value="${v}" ${atlas.order===v?'selected':''}>${k}</option>`).join('')}</select>`
function talkMap(i,text){
 if(![1,5,9].includes(i)||!/태블릿 지도|바깥에 나가|강변광장|중앙도서관|드라이브|동행 일정/.test(text))return ''
 const n=text.includes('중앙도서관')?10:text.includes('강변광장')?2:null
 return go('map'+(n===null?'':'/place/'+n),icon('pin',16)+' '+(n===null?'태블릿 지도 열기':localName(n)+' 지도 보기'),'attachment')
}
function tripSaveKey(t){return [t.from,t.to,t.mode].join('-')}
function storedRide(t){return state.trips?.includes(tripSaveKey(t))}
function rideButton(t){
 const stored=storedRide(t)
 return action('atlas/savetrip',icon('book',16,stored)+(stored?'경로 저장됨':'경로 저장'),'mLink',stored?'경로 저장 취소':'경로 저장')
}
function storedRides(){
 if(atlas.kind!=='저장'||atlas.term||!state.trips?.length)return ''
 return '<div class="mCount">저장한 경로 <strong>'+state.trips.length+'</strong></div>'+state.trips.slice().reverse().map(key=>{
  const [x,y,m]=key.split('-').map(Number),t=planTrip(x,y,m)
  return '<div class="keptTrip">'+action('atlas/loadroute/'+key,icon('nav',16)+'<div><b>'+localName(x)+' → '+localName(y)+'</b><small>'+modeNames[m]+' · '+t.min+'분</small></div>')+action('atlas/unroute/'+key,icon('book',17,true),'','경로 저장 취소')+'</div>'
 }).join('')
}
function sceneLinks(t){
 if(t.local)return ''
 const topic=t.title+' '+t.text
 const places=cityPlaces.filter(p=>topic.includes(p.name)||p.i===6&&topic.includes('소금빵')||p.i===8&&topic.includes('수중 음악회')||p.i===2&&topic.includes('등불제')).slice(0,2)
 return places.length?'<div class="links">'+places.map(p=>go('map/place/'+p.i,icon('pin',16)+p.name+' 지도 보기')).join('')+'</div>':''
}

const mapColors={편의점:'#168481',식당:'#d85a39',카페:'#a4603e',문화:'#8655be',자연:'#178457',생활:'#397789',교통:'#2173d7',쇼핑:'#c54478'}
Object.assign(glyphs,{
 fork:'M4 3v5q0 4 3 4t3-4V3M7 3v18M19 3q-6 3-5 11h5M19 3v18',
 cup:'M3 8h14v5q0 6-7 6t-7-6ZM17 9h2q5 2 0 6h-2M3 22h15M7 2v2m5-2v2',
 bag:'M5 7h14l2 14H3ZM9 9V6q0-4 3-4t3 4v3',
 train:'M5 17V6q0-3 3-3h8q3 0 3 3v11H5ZM5 11h14M9 17l-4 5m10-5 4 5M9 14h.1m5.8 0h.1',
 leaf:'M4 20Q6 15 15 9M6 17Q1 6 21 3q-1 20-15 14',
 film:'M3 5h18v14H3ZM6 5v14M18 5v14M3 9h3m12 0h3M3 15h3m12 0h3M11 10l3 2-3 2z',
 nav:'M12 2 3 21l9-5 9 5z',swap:'M4 8h16l-4-4m4 12H4l4 4',target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 car:'M3 17v-5l3-7h12l3 7v5H3ZM4 11h16M6 14h2m8 0h2M6 17v3m12-3v3',walk:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 12l3-4 5-1-2 7 5 3 1 5m-7-8-2 5-5 2M13 7l3 5 5 1'
})
const mapGlyph=p=>hallIcons[p.i]||['home','train'][p.i]||({편의점:'store',식당:'fork',카페:'cup',문화:'film',생활:'pin',자연:'leaf',쇼핑:'bag',교통:'train'})[p.kind]||'pin'
let atlas=null

// Every physical stop has a platform, distinct from its junction in the route graph.
Object.assign(glyphs,{
 bus:'M4 17V6Q4 3 7 3h10q3 0 3 3v11H4ZM4 11h16M7 14h.01m10 0h.01M6 17v3m12-3v3M8 6h8',
 store:'M3 10l2-6h14l2 6M3 10q2 5 6 0 3 5 6 0 4 5 6 0M5 13v7h14v-7M9 20v-5h5v5',
 games:'M4 4h16v12H4zM12 16v4M8 20h8M7 10h4M9 8v4M15 9h.1M17 11h.1',
 school:'M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M21 10v6',
 starPark:'M12 2l2.5 7L22 10l-5.8 5 1.7 7-5.9-4-6 4 1.7-7L2 10l7.5-1Z'
})
const stopKeys=Object.keys(stopNames).map(Number)
const platform=n=>geo.platforms[n]
const lineKind=k=>k<2?'전차':'버스'
const railIcon=k=>k<2?'train':'bus'
const hallIcons={67:'games',68:'school',76:'starPark',77:'starPark',78:'starPark',79:'starPark',80:'starPark'}
const trNum=n=>'H'+String(stopKeys.indexOf(n)+1).padStart(3,'0')
const serves=n=>lanes.map((l,k)=>l.stops.includes(n)?k:-1).filter(k=>k>=0)
const clockText=v=>String(Math.floor((v+1440)%1440/60)).padStart(2,'0')+':'+String((v+1440)%60).padStart(2,'0')
const clockValue=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5))
const showTime=()=>atlas.customTime??timeNow()
const timetable=lanes.map((line,k)=>[0,1].map(dir=>{
 const stops=dir?line.stops.slice().reverse():line.stops.slice(),dist=[0]
 const paths=dir?line.paths.slice().reverse().map(p=>p.slice().reverse()):line.paths
 for(const path of paths)dist.push(dist.at(-1)+.4+path.slice(1).reduce((s,n,i)=>s+meters(path[i],n)/line.speed,0))
 const loop=stops[0]===stops.at(-1)
 const times=dist.map(Math.round)
 // A Saturday in the story. Late trams at the riverside run past midnight.
 const first=[325,330,340,335,345][k]+dir*3
 const end=[1480,1480,1380,1410,1430][k]
 const off=k<2?times[stops.indexOf(488)]:0
 const last=end-off
 const start=last-line.gap*Math.floor((last-first)/line.gap)
 return {stops,paths,times,loop,start,last,k,dir,label:loop?(dir?'중앙대교 남단 방면':'토요시장 방면'):stopName(stops.at(-1))+' 방면'}
}))
function nextBus(t,n,minute){
 const at=t.stops.indexOf(n),offset=t.times[at],gap=lanes[t.k].gap
 const first=t.start+offset,last=t.last+offset
 const now=minute<180?minute+1440:minute
 const next=first+Math.max(0,Math.ceil((now-first)/gap))*gap
 const times=next>last||now<first-gap?[]:[next,next+gap].filter(v=>v<=last)
 return {first,last,times,now,at}
}
function transitClock(){
 return '<label class="hvClock">'+icon('clock',14)+'<span>작품 시각</span><input aria-label="도착 정보 기준 시각" type="time" value="'+showTime()+'" data-transit-clock></label>'+action('atlas/liveclock','현재 시각','hvLive','태블릿 시각으로 갱신')
}
function hvStopHeader(n){
 const dirs=serves(n),mix=dirs.map(lineKind)
 return '<div class="hvEyebrow">'+[...new Set(mix)].join(' · ')+' 정류장　'+trNum(n)+'</div><h2>'+stopName(n)+'</h2><div class="hvTime">'+transitClock()+'</div>'
}
function lineBadge(k){
 const line=lanes[k]
 return '<span class="hvBadge" style="--route:'+line.color+'">'+icon(railIcon(k),16)+line.name.replace(/ 버스$/,'')+'</span>'
}
function departureRows(n){
 const minute=clockValue(showTime())
 return serves(n).flatMap(k=>timetable[k].map(t=>{
  const d=nextBus(t,n,minute)
  if(d.at===t.stops.length-1)return ''
  const next=stopName(t.stops[d.at+1])
  const title=t.loop?(t.dir?'역방향 순환':'정방향 순환'):t.label
  const arrivals=d.times.length?d.times.map(m=>'<b>'+(m===d.now?'곧 도착':(m-d.now)+'분 후')+'</b> <small>'+clockText(m)+'</small>').join('<span class="hvSep">·</span>'):'<small>'+(d.now>d.last?'운행 종료':'운행 전')+' · 첫차 '+clockText(d.first)+'</small>'
  return action('atlas/line/'+k+'-'+t.dir,'<div class="hvLineTitle">'+lineBadge(k)+'<strong>'+title+'</strong>'+icon('next',16)+'</div><span class="hvNext">다음 정류장　'+next+'</span><div class="hvTimes">'+arrivals+'</div><div class="hvNext">첫차 '+clockText(d.first)+'　막차 '+clockText(d.last)+'　'+lanes[k].gap+'분 간격</div>','hvLineBtn')
 })).join('')
}
function stationCard(n){
 const all=serves(n)
 return '<div class="mTop">'+action('atlas/list',icon('back',16)+'장소 찾기','mReturn')+action('atlas/allstops','전체 노선','mLink')+'</div><div class="mapBody"><div class="hvHead">'+hvStopHeader(n)+
 (n===10?'<div class="mapActions">'+action('atlas/save/1',icon('book',16,starred(1))+(starred(1)?'저장됨':'저장'),starred(1)?'on':'')+action('atlas/start','출발')+action('atlas/to','길찾기','goTrip')+'</div>':'')+
 '<div class="hvNext">가상 시간표 기준 · '+all.length+'개 노선</div></div><section class="hvRows">'+departureRows(n)+'</section></div>'
}
function lineCard(n,k,dir){
 const t=timetable[k][dir],l=lanes[k],at=t.stops.indexOf(n)
 const next=(at>=0&&at<t.stops.length-1)?'다음 정류장 · '+stopName(t.stops[at+1]):'종점'
 const top='<div class="mTop">'+action('atlas/station/'+n,icon('back',16)+stopName(n),'mReturn')+action('atlas/fit','전체 노선 보기','mLink')+'</div>'
 const body='<div class="mapBody"><div class="hvHead">'+lineBadge(k)+'<h2>'+t.label+'</h2><div class="hvNext">'+l.gap+'분 간격　·　'+next+'</div><div class="hvDirs">'+timetable[k].map((d,i)=>action('atlas/line/'+k+'-'+i,d.label,dir===i?'selected':'')).join('')+'</div></div>'
 const list=t.stops.map((s,i)=>action('atlas/locate/'+s,'<span class="hvNode"></span><div><b>'+stopName(s)+'</b><small>'+trNum(s)+(s===n?' · 선택한 정류장':'')+'</small></div>'+serves(s).filter(q=>q!==k).map(q=>'<i title="'+lanes[q].name+'" style="background:'+lanes[q].color+'"></i>').join(''),'hvPoint'+(s===n?' current':''))).join('')
 return '<div class="hvRail" style="--route:'+l.color+'">'+top+body+'<div class="hvStrip">'+list+'</div></div></div>'
}
function stopDirectory(q='',full=false){
 const m=s=>s.replace(/\s+/g,'').toLowerCase()
 const t=m(q),all=!t||/^(버스|버스정류장|정류장|정류소|노선|대중교통)$/.test(t)
 if(!q&&!full)return ''
 const match=k=>all||m(lanes[k].name+lineKind(k)).includes(t)
 const ids=stopKeys.filter(n=>all||m(stopName(n)+'정류장'+trNum(n)).includes(t)||serves(n).some(match))
 const links=lanes.map((l,k)=>!match(k)?'':action('atlas/routeview/'+k,lineBadge(k)+'<span>'+stopName(l.stops[0])+' → '+stopName(l.stops.at(-1)===l.stops[0]?l.stops[1]:l.stops.at(-1))+(k===1?' 순환':'')+'</span>','hvChoice')).join('')
 if(!ids.length&&!links)return ''
 return '<section class="hvDirectory">'+links+'<h3>정류장 '+ids.length+'</h3>'+ids.map(n=>action('atlas/station/'+n,icon(railIcon(serves(n)[0]),16)+'<span>'+stopName(n)+'</span><small>'+trNum(n)+'</small>','hvChoice')).join('')+'</section>'
}
function transportPanel(){
 const a=atlas
 if(a.directory)return '<div class="mTop">'+action('atlas/list',icon('back',17)+'장소 찾기','mReturn')+'<strong>버스 · 전차</strong></div><div class="mapBody">'+stopDirectory('',true)+'</div>'
 return a.railId==null?stationCard(a.station):lineCard(a.station,a.railId,a.direction)
}
function clearRail(a){
 a.railId=a.station=null;a.directory=a.layer=false;a.direction=0;a.lineClose=false
}
function transitAction(a,k,v){
 if(['station','line','locate','routeview','allstops'].includes(k)){
  if($('.atlas').classList.contains('bigAtlas'))atlasFull(false)
  a.trip=null;a.step=-1;a.directory=false;a.lineClose=false
  if(k==='allstops'){clearRail(a);a.directory=true;a.layer=true;a.i=null}
  if(k==='routeview'){a.railId=+v;a.direction=0;a.station=lanes[+v].stops[0]}
  if(k==='station'){a.station=+v;a.railId=null}
  if(k==='locate'){a.station=+v;a.lineClose=true}
  if(k==='line'){
   const [id,dir]=v.split('-').map(Number);a.railId=id;a.direction=dir
  }
  if(!a.directory){a.i=a.station===10?1:null;a.layer=a.railId!=null}
  atlasSide()
  const row=$('.hvPoint.current')
  if(row){const b=$('.mapBody'); b.scrollTop=Math.max(0,row.getBoundingClientRect().top-b.getBoundingClientRect().top-b.clientHeight*.58)}
  return true
 }
 if(k==='liveclock'){a.customTime=null;a.preserve=true;atlasSide(true);return true}
 if(k==='fit')a.lineClose=false
 if(k==='rail'&&!a.trip){
  if(a.directory||a.layer||a.station!=null){clearRail(a);a.i=null;a.preserve=true;atlasSide()}
  else transitAction(a,'allstops','')
  return true
 }
 if(['list','home','place','saved','loadroute','to','start','kind'].includes(k))clearRail(a)
 return false
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-transit-clock]')||!e.target.value)return
 atlas.customTime=e.target.value
 $('.hvRows').innerHTML=departureRows(atlas.station)
})
setInterval(()=>{
 if(app!=='map'||!atlas||atlas.customTime||!$('.hvRows')||document.activeElement?.matches('[data-transit-clock]'))return
 const input=$('[data-transit-clock]')
 if(input&&input.value!==timeNow()){
  input.value=timeNow()
  $('.hvRows').innerHTML=departureRows(atlas.station)
 }
},5000)



// The drawn path stays on the road. Interactive boards are on the verge.
function transitMarkup(A){
 if(A.trip)return ''
 const ids=A.railId!=null?[...new Set(lanes[A.railId].stops)]:stopKeys
 return ids.map(n=>{
  const main=n===A.station,k=A.railId??serves(n)[0],t=stopName(n)
  return '<button type="button" class="hvStop'+(main?' mainStop':'')+'" data-board="'+n+'" style="--route:'+lanes[k].color+'" data-do="atlas/station/'+n+'" title="'+t+' 정류장" aria-label="'+t+' 정류장"><span>'+icon(railIcon(k),14)+'</span><b>'+t+'</b></button>'
 }).join('')
}
function fitTransit(A,W,H){
 const line=A.railId!=null&&!A.lineClose
 if(A.directory||line){
  let xy=(line?[lanes[A.railId]]:lanes).flatMap(l=>l.paths.flat().map(n=>nodes[n]).concat(l.stops.map(platform)))
  const xx=xy.map(p=>p[0]),yy=xy.map(p=>p[1])
  const l=Math.min(...xx),r=Math.max(...xx),t=Math.min(...yy),b=Math.max(...yy)
  A.z=clamp(Math.min((W-128)/(r-l),(H-132)/(b-t)),A.minz,2.4)
  A.x=(l+r)/2+12/A.z;A.y=(t+b)/2-10/A.z
 }else{
  A.z=clamp(Math.min(W/158,H/119),1.55,3.2)
  ;[A.x,A.y]=platform(A.station)
 }
}
function transitPins(A,z,x,y,W,H,take){
 const selected=A.station,focus=A.railId!=null
 const items=[...$('#pins').querySelectorAll('[data-board]')].sort((a,b)=>Number(+b.dataset.board===selected)-Number(+a.dataset.board===selected))
 const visible=[]
 for(const el of items){
  const n=+el.dataset.board,main=n===selected,pt=platform(n)
  const u=pt[0]*z+x,v=pt[1]*z+y
  const compact=!main&&z<.45
  const show=(main||A.layer||z>.69)&&u>=0&&v>=0&&u<=W&&v<=H&&take(u,v-(main?13:0),main?32:compact?13:22,main?34:compact?13:22,main)
  el.hidden=!show;if(!show)continue
  el.style.transform='translate3d('+(u-16)+'px,'+(v-16)+'px,0)'
  el.classList.toggle('tiny',compact)
  visible.push([el,n,main,u,v])
 }
 for(const [el,n,main,u,v] of visible){
  let side=''
  if(main||focus||A.layer&&z>.15||z>.98){
   const width=stopName(n).length*11.6+12
   if(take(u,v+(main?14:20),width,17))side='bottom'
   else if(take(u,v-(main?41:20),width,17))side='top'
   else if(take(u+15+width/2,v,width,17))side='right'
   else if(take(u-15-width/2,v,width,17))side='left'
  }
  el.dataset.label=side
 }
}
function drawRails(ctx,A,line,chain,z,dot){
 const single=A.railId!=null
 const list=single?[lanes[A.railId]]:lanes
 const arrows=single?timetable[A.railId][A.direction].paths:[]
 for(const l of list)for(const path of l.paths)line(chain(path),'#fff',single?8:A.trip?3:5.5)
 if(single||A.trip){
  for(const l of list)for(const path of l.paths)line(chain(path),l.color+(A.trip?'6a':''),single?5.5:1.9)
 }else{
  // Offset coincident segments so several services can be followed all the way.
  const segments=new Map()
  for(const l of list)for(const path of l.paths)for(let i=1;i<path.length;i++){
   let a=path[i-1],b=path[i]
   if(a>b)[a,b]=[b,a]
   const key=a+':'+b
   if(!segments.has(key))segments.set(key,{a,b,lines:new Set()})
   segments.get(key).lines.add(l)
  }
  for(const {a,b,lines} of segments.values()){
   const p=nodes[a],q=nodes[b],len=pointD(p,q)
   if(!len)continue
   const dx=q[0]-p[0],dy=q[1]-p[1],sgn=(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy))||1
   let j=0
   for(const l of lines){
    const off=sgn*(j++-(lines.size-1)/2)*3.6/z/len
    ctx.save();ctx.translate(-dy*off,dx*off)
    line(chain([a,b]),l.color,3.1);ctx.restore()
   }
  }
 }
 for(const path of arrows){
  let left=24
  for(let j=1;j<path.length;j++){
   const a=nodes[path[j-1]],b=nodes[path[j]]
   const len=pointD(a,b)*z
   if(!len)continue
   while(left<len){
    ctx.save()
    ctx.translate(a[0]+(b[0]-a[0])*left/len,a[1]+(b[1]-a[1])*left/len)
    ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
    ctx.strokeStyle='#fff';ctx.lineWidth=1.3/z
    ctx.beginPath();ctx.moveTo(-2/z,-1.7/z);ctx.lineTo(1/z,0);ctx.lineTo(-2/z,1.7/z);ctx.stroke();ctx.restore();left+=48
   }
   left-=len
  }
 }
 if(single)for(const n of list[0].stops)dot(platform(n),2.8,'white',list[0].color,1.6)
}


// Only slots explicitly installed and tested in the story may be emitted.
const publishedScenes={"46":{"id":"B045","name":"온유24 남항점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"47":{"id":"B045","name":"온유24 구시가지점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"48":{"id":"B045","name":"온유24 신시가지점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"49":{"id":"B045","name":"온유24 강북점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"50":{"id":"B045","name":"온유24 해안점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"51":{"id":"B045","name":"온유24 남문점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"52":{"id":"B045","name":"온유24 서문점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"53":{"id":"B045","name":"온유24 동백점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"54":{"id":"B045","name":"온유24 미술관길점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"55":{"id":"B045","name":"온유24 책방동점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"56":{"id":"B045","name":"온유24 남항부두점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"57":{"id":"B045","name":"온유24 돌샘점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"58":{"id":"B045","name":"온유24 새빛점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"59":{"id":"B045","name":"온유24 솔바람점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"60":{"id":"B045","name":"온유24 푸른조개점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"61":{"id":"B045","name":"온유24 남문대점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"62":{"id":"B045","name":"온유24 서문한길점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"63":{"id":"B045","name":"온유24 동백꽃길점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"64":{"id":"B045","name":"온유24 화실점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"},"65":{"id":"B045","name":"온유24 책갈피점","낮":"배경헤이븐낮_슬픔","노을":"배경헤이븐노을_슬픔","밤":"배경헤이븐밤_슬픔"}}
function destinationNote(i){
 const r=publishedScenes[i]
 if(!r)return ''
 return ' ‘'+cityPlaces[i].name+'’에 실제 도착한 답변부터 그곳에 머무는 매 답변 첫 줄에 본편 시각에 맞는 배경 1장(낮 '+r.낮+' / 노을 '+r.노을+' / 밤 '+r.밤+'). 코드의 지명·감정은 식별용. 출발 전·이동·환승 중에는 현위치 배경을 유지한다.'
}
function nearStation(p){
 const stops=stopKeys.map(n=>[n,pointD(geo.sites[p.i][1],platform(n))]).sort((a,b)=>a[1]-b[1])
 const n=stops[0][0],d=stops[0][1]
 if(d>790)return ''
 return action('atlas/station/'+n,icon(railIcon(serves(n)[0]),17)+'<span>'+stopName(n)+' 정류장<small>직선 '+fmtDist(d)+' · 도착 정보</small></span>'+icon('next',15),'nearStop')
}

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const starsOf=r=>r.length?(r.reduce((s,t)=>s+t[1],0)/r.length).toFixed(1):'–'
const placeReviews=p=>noStars.has(p.i)?[]:[...(state.placeReviews?.[p.i]||[]),...p.reviews]
const starred=i=>state.mapSaved?.includes(i)
const mapTab=(cmd,label,active)=>action('atlas/'+cmd,label,active?'mChip active':'mChip')
const scoreText=p=>{if(p.i===1)return '전차 · 버스 도착 정보';const r=placeReviews(p);return r.length?`<span class="rating">★ ${starsOf(r)}</span> 리뷰 ${r.length}`:'방문 안내'}
function atlasPage(){
 let i=sub==='place'?id(arg,cityPlaces.length):null
 let trip=null
 if(sub==='route'&&arg){
  const [x,y,m]=arg.split('-').map(Number)
  if(cityPlaces[x]&&cityPlaces[y]&&x!==y&&modeNames[m])trip=planTrip(x,y,m)
 }
 atlas={i:trip?trip.to:i,trip,step:-1,term:'',kind:sub==='saved'?'저장':'전체',layer:false,station:!trip&&i===1?10:null,dir:0,showList:false,x:805,y:540,z:.75,fit:true}
 return win(`<div class="atlas"><aside id="atlasSide"></aside><div class="mapScene" id="mapScene" tabindex="0" aria-label="도시 지도, 방향키로 이동"><canvas id="streetMap" aria-hidden="true"></canvas><div id="pins"></div>
 <div class="mapTools">${action('atlas/plus','+','','확대')+action('atlas/minus','−','','축소')+icoBtn('atlas/fit','target','지도 맞추기')+icoBtn('atlas/rail','train','대중교통 노선 표시')+icoBtn('atlas/home','home','헤이븐 위치')}</div>
 ${action('atlas/full','지도 크게','canvasMax')}<div id="atlasScale"></div><div class="mapCredit">HAVEN MAP</div><div id="navBanner"></div></div></div>`,'지도','',action('atlas/list','장소 찾기','webhome')+action('atlas/saved',icon('book',17)+' 저장','webhome'))
}
function atlasResults(){
 const {kind,term}=atlas
 const rows=cityPlaces.filter(p=>kind==='전체'||p.kind===kind||(kind==='저장'&&starred(p.i)))
 return term?ranked(term,rows,p=>[p.name,p.kind+' '+p.tags+' '+p.district+' '+geo.sites[p.i][2],p.about+p.menu.flat().join(' ')+p.tip]).map(x=>x.r):rows
}
function atlasList(){
 const stopsFound=stopDirectory(atlas.term)
 const rows=atlasOrder(atlasResults())
 return `${storedRides()}<div class="mResults"><div class="mCount">${atlas.kind==='저장'?'저장한 장소':'장소'} <strong>${rows.length}</strong>${orderSelect()}</div>${rows.map(p=>`<div class="mListRow">
 ${action('atlas/place/'+p.i,`<span class="mListPhoto" style="--h:${mapColors[p.kind]}">${p.picture?img(p.picture):icon(mapGlyph(p))}</span><span><b>${p.name}</b> <small>${p.kind}</small><small>${scoreText(p)}</small><small>${p.district}</small></span>`,'mPick')}
 ${action('atlas/save/'+p.i,icon('book',19,starred(p.i)),starred(p.i)?'mStar on':'mStar',p.name+(starred(p.i)?' 저장 취소':' 저장'))}</div>`).join('')||(stopsFound?'':'<div class="blank">조건에 맞는 장소가 없어요.</div>')}${stopsFound}</div>`
}
function atlasSearch(){
 return `<div class="mTop"><form class="mapQuery" data-form="atlas">${icon('search',19)}<input type="search" aria-label="지도 장소 검색" name="word" autocomplete="off" maxlength="60" placeholder="가게, 동네, 정류장, 노선 검색" value="${esc(atlas.term)}"><button>검색</button></form>
 <div class="mapChips">${['전체','저장',...Object.keys(mapColors)].map(k=>mapTab('kind/'+k,k,atlas.kind===k)).join('')}</div></div>
 <div class="mapBody">${state.lastTrip?`<div class="lastTrip">${action('atlas/loadroute/'+state.lastTrip.join('-'),icon('nav',15)+' 최근 경로 · '+localName(state.lastTrip[0])+' → '+localName(state.lastTrip[1]))}</div>`:''}<div id="results">${atlasList()}</div></div>`
}
function atlasDetails(p){
 const reviews=placeReviews(p),save=starred(p.i)
 return `<div class="mTop">${action('atlas/list',icon('back',17)+'검색 결과','mReturn')}${action('atlas/shareplace',icon('copy',15)+' 본편에서 이어하기','mLink')}</div>
 <div class="mapBody">
 ${p.picture?action('zoom/'+p.picture,photo(p.picture,'',p.name),'mHero','사진 확대'):''}
 <div class="mPad"><small>${p.district} · ${p.kind}</small><h2>${p.name}</h2>
 <div class="mAddress">${icon('pin',14)}${geo.sites[p.i][2]}${p.i===0?' · 정문까지 안내':''}</div><div class="mScore">${scoreText(p)}</div><div class="mapActions">
 ${action('atlas/save/'+p.i,icon('book',17,save)+(save?'저장됨':'저장'),save?'on':'')+action('atlas/start','출발')+action('atlas/to',icon('nav',17)+' 길찾기','goTrip')}</div>
 ${nearStation(p)}<p>${p.about}</p><div class="mHours">${icon('clock',16)}<b>${p.hours}</b></div>
 <p class="mTip">${p.tip}</p>
 ${p.menu.length?'<h3>'+(['식당','카페'].includes(p.kind)?'대표 메뉴':p.kind==='편의점'?'인기 상품':'이용 안내')+'</h3>'+p.menu.map(([n,cost])=>`<div class="mMenu"><span>${n}</span><b>${cost==='0원'?'무료':cost}</b></div>`).join(''):''}
 ${p.news!=null?go('web/read/'+p.news,icon('news',16)+articles[p.news].title,'mNews'):''}
 ${p.i===0?go('haven/places','헤이븐 시설 안내 '+icon('next',16),'mNews'):''}
 ${reviews.length?`<h3>방문자 리뷰 <span class="rating">★ ${starsOf(reviews)}</span></h3>
 <form data-form="review" class="mReview"><select aria-label="별점" name="score">${[5,4,3,2,1].map(n=>'<option value="'+n+'">'+'★'.repeat(n)+'</option>').join('')}</select><input name="word" required maxlength="360" placeholder="나만의 리뷰" aria-label="내 리뷰"><button>등록</button></form>
 <small>내 리뷰와 댓글은 이 브라우저에만 저장돼요.</small>
 ${reviews.map(([author,n,text,reply,my],j)=>{
 const key=p.i+'-'+(my||('s'+(j-(reviews.length-p.reviews.length))))
 return `<div class="mComment"><b>${esc(author)}</b> <span class="rating">${'★'.repeat(n)}</span>${my?action('atlas/delreview/'+my,'삭제','delcom'):''}<p>${esc(text)}</p>
 ${reply?`<p class="mReply">↳ ${esc(reply)}</p>`:''}
 ${(state.mapNotes?.[key]||[]).map((m,idx)=>`<p class="mReply">↳ 나　${esc(m)} ${action('atlas/delnote/'+key+':'+idx,'삭제','delcom')}</p>`).join('')}
 <details><summary>댓글 달기</summary><form class="mReview" data-form="mapnote" data-key="${key}"><input aria-label="리뷰 댓글" placeholder="나만 보는 댓글" maxlength="200" name="word" required><button>등록</button></form></details></div>`
 }).join('')}`:''}
 ${nearPlaces(p)}</div></div>`
}
function transitPanel(p){
 const opts=(n,label)=>`<label>${label}<select aria-label="${label}">${cityPlaces.map(u=>`<option value="${u.i}" ${u.i===n?'selected':''}>${u.name}</option>`).join('')}</select></label>`
 const eta=timeNow().split(':').map(Number)
 const arrival=(eta[0]*60+eta[1]+p.min)%1440
 const running=atlas.step>=0,ended=atlas.step>=p.steps.length
 return `<div class="mTop">${action('atlas/endroute',icon('back',16)+'장소 정보','mReturn')}${rideButton(p)}</div>
 <div class="mapBody"><div class="mPad"><div class="mEndpoints"><div>${opts(p.from,'출발지')}${opts(p.to,'도착지')}</div>${icoBtn('atlas/swap','swap','출발지와 도착지 바꾸기')}</div>
 <div class="tripModes">${modeNames.map((label,i)=>{
 const r=planTrip(p.from,p.to,i)
 return mapTab('mode/'+i,icon(['walk','train','car'][i],17)+label+'<b>'+r.min+'분</b>',i===p.mode)
 }).join('')}</div>
 <div class="tripSummary"><b>약 ${p.min}분</b> · ${fmtDist(p.length)} · ${String(Math.floor(arrival/60)).padStart(2,'0')}:${String(arrival%60).padStart(2,'0')} 도착 예정</div>
 <p>${p.summary}</p>${tripChoices()}
 <div class="tripCtrl">${action('atlas/choose',icon('copy',16)+' 본편에서 이어하기','chooseTrip')}
 ${running?`<div>${action('atlas/prevstep','이전')+action('atlas/stop','안내 종료')+action('atlas/nextstep',ended?'처음부터':'다음 안내','goTrip')}</div>`:action('atlas/begin',icon('nav',16)+' 경로 따라가기','driveTrip')}</div>
 <small>외출은 보호자와 함께해요. 작품 속 예상 시간이며, 실제 위치는 사용하지 않아요.</small>
 <div class="turns">${p.steps.map((s,i)=>action('atlas/step/'+i,`<span style="--lineColor:${lanes[s.k]?.color||'#307ae1'}">${i+1}</span><div>${s.title}<small>${s.desc}</small></div>`,atlas.step===i?'nowTurn':'')+rideStep(s)).join('')}
 ${action('atlas/step/'+p.steps.length,'<span>도착</span>'+localName(p.to),ended?'nowTurn':'')}</div>
 ${p.mode===1?'<small>배차 간격의 절반을 예상 대기 시간으로 계산해요. 심야 운행 여부는 출발 전에 확인하세요.</small>':''}
 </div></div>`
}

// All paths below are drawn in metres. The label pass runs in screen space.
const mapN=i=>geo.sites[i][0]
let cityShapes
function atlasShapes(){
 const shape=(k,rings,closed,name)=>{
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
  const path=new Path2D()
  for(const pts of rings){
   for(let i=0;i<pts.length;i++){
    const [x,y]=pts[i]
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)
    if(!i)path.moveTo(x,y);else path.lineTo(x,y)
   }
   if(closed)path.closePath()
  }
  let tangent=null
  if(name){
   const pts=rings[0],ds=pts.map((p,i)=>i?pointD(p,pts[i-1]):0),length=ds.reduce((a,b)=>a+b,0)
   let left=length/2
   for(let i=1;i<pts.length;i++){
    if(ds[i]&&left<=ds[i]){
     const p=pts[i-1],q=pts[i],f=left/ds[i]
     tangent=[p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1]),Math.atan2(q[1]-p[1],q[0]-p[0]),length]
     break
    }
    left-=ds[i]
   }
  }
  return {k,l,r,t,b,path,name,tangent}
 }
 const streets={main:[],artery:[],local:[],lane:[],foot:[],trail:[],entry:[]}
 for(const [name,k,pts] of geo.streets)streets[k].push(shape(k,[pts],false,name))
 for(const [i,j,,k] of geo.edges)if(k==='entry')streets.entry.push(shape(k,[[nodes[i],nodes[j]]],false))
 return {streets,areas:geo.areas.map(([k,rings])=>shape(k,rings,true)),strokes:geo.strokes.map(([k,pts])=>shape(k,[pts],false)),
  props:geo.props.map(([k,pts])=>shape(k,[pts],true)),sites:geo.sites.map(s=>shape('',[s[4]],true))}
}
function paintAtlas(ctx,A,W,H,z,x,y){
 const D=cityShapes??=atlasShapes(),P=A.trip
 const L=(-x-75)/z,R=(W-x+75)/z,T=(-y-75)/z,B=(H-y+75)/z
 const visible=e=>e.r>L&&e.l<R&&e.b>T&&e.t<B,inside=(u,v)=>u>L&&u<R&&v>T&&v<B
 const fill=(path,color)=>{ctx.fillStyle=color;ctx.fill(path,'evenodd')}
 const line=(path,color,s)=>{ctx.lineWidth=s/z;ctx.strokeStyle=color;ctx.stroke(path)}
 const dot=([u,v],s,color,border,w=1)=>{
  ctx.beginPath();ctx.arc(u,v,s/z,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
  if(border){ctx.strokeStyle=border;ctx.lineWidth=w/z;ctx.stroke()}
 }
 const chain=ids=>{let p=new Path2D();ids.forEach((n,i)=>i?p.lineTo(...nodes[n]):p.moveTo(...nodes[n]));return p}
 ctx.fillStyle='#f3f2ef';ctx.fillRect(0,0,W,H)
 ctx.save();ctx.translate(x,y);ctx.scale(z,z)
 ctx.lineJoin='round';ctx.lineCap='round'
 const palette={
  land:'#f4f3ef',wood:'#e2efd7',hill1:'#d9eecf',hill2:'#d0eac7',hill3:'#c7e4bf',hill4:'#bddfb7',hill5:'#b2d9ae',
  park:'#cef0cb',water:'#b7def8',sand:'#fcf0cf',garden:'#e3efd4',manor:'#e1cec2',hall:'#efe1d3',flower:'#bedda6',fountain:'#9fd4f6',
  portzone:'#eceef1',suburbzone:'#f5f4ef',reszone:'#f1f1f1',corezone:'#f6f3f0',oldzone:'#f5f3ef',highzone:'#ecf0f5',
  plot:'#faf8f2',shop:'#eedacd',square:'#e7e5dc',green:'#c0e8b9',glass:'#d2e4ed',pool:'#8ad7f1'
 }
 for(const e of D.areas){
  if(!visible(e))continue
  if(z<.19&&['plot','flower','fountain','hall'].includes(e.k))continue
  fill(e.path,palette[e.k])
  if(e.k==='water')line(e.path,'#94cbec',.9)
  if(z>=.32&&['manor','shop','hall','glass','pool','fountain','square'].includes(e.k))line(e.path,'#b9b1a9',.9)
 }
 for(const e of D.strokes){
  if(!visible(e))continue
  if(e.k==='contour'&&z>.20)line(e.path,'#83b27545',.7)
  if(e.k==='crest'&&z>.067)line(e.path,'#70a96953',.85)
  if(e.k==='pier'){line(e.path,'#b6bfc4',Math.max(1,10*z)+1.5);line(e.path,'#f4f3ee',Math.max(1,10*z))}
  if(e.k==='walk'&&z>.2){
   ctx.lineCap='butt';line(e.path,'#fffdf3',Math.max(.85,3.5*z));ctx.lineCap='round'
  }
  if(e.k==='boundary'){line(e.path,'#8eb08d',1.25)}
 }
 const buildings={yard:'#e9eff5',lawn:'#d6efcf',house:'#e6e5e2',block:'#e3e3e4',tower:'#d2ddec',factory:'#dadde4',shop:'#eee2d9',court:'#ecdccc',school:'#dae6f6',parking:'#e5e9eb'}
 const props=z>=.245?D.props.filter(visible):[]
 for(const e of props){
  if(z<.42&&e.k==='house')continue
  fill(e.path,buildings[e.k])
  if(z>.64&&e.k!=='lawn')line(e.path,e.k==='tower'?'#b0c3d9':e.k==='shop'?'#d5c5ba':'#cdcdcb',Math.min(1.2,z*.8))
 }
 if(A.i!==null&&visible(D.sites[A.i])){
  const p=D.sites[A.i].path
  fill(p,'#73aafa42');line(p,'#588fdc',z>.45?2:1)
 }
 const road={trail:[.31,1.2,'#8db676','#fff9e3'],foot:[.225,1.35,'#a5bfa0','#fcfff4'],entry:[.86,1.1,'#c2c9cf','#fff'],
  lane:[.29,1.35,'#d5d5d2','#fff'],local:[0,1.4,'#c9cac6','#fff'],artery:[0,2.4,'#c8bfab','#fff9e1'],main:[0,2.9,'#e3b561','#ffe496']}
 const paths={},width={}
 for(const k in road){
  if(z<road[k][0])continue
  paths[k]=D.streets[k].filter(e=>visible(e)&&(z>.118||k!=='local'||!/[0-9]/.test(e.name)))
  width[k]=Math.max(geo.widths[k]*z,k==='local'&&z<.14?.96:road[k][1])
 }
 for(const pass of [0,1])for(const k in paths){
  if(!pass&&z<.19&&['local','lane'].includes(k))continue
  const col=road[k][2+pass],s=width[k]+(pass?0:k==='main'?1.65:z<.32?1:1.6)
  if(k==='trail')ctx.setLineDash([4/z,2/z])
  for(const e of paths[k])line(e.path,col,s)
  ctx.setLineDash([])
 }
 if(z>.68)for(const k of ['main','artery']){
  for(const e of paths[k]){
   line(e.path,k==='main'?'#e3bc6f':'#dbdce0',Math.min(2.2,z))
  }
 }
 if(z>=1.01)for(const [u,v,a,w] of geo.crossings){
  if(!inside(u,v))continue
  ctx.save();ctx.translate(u,v);ctx.rotate(a)
  ctx.fillStyle='#c2c9ce';ctx.fillRect(-2.55,-w/2+.3,5.1,w-.6)
  ctx.fillStyle='#fff';let n=Math.max(5,Math.round((w-1)*Math.min(z/2.25,.69))),pitch=(w-1)/n
  for(let j=0;j<n;j++)ctx.fillRect(-2.45,-w/2+.5+(j+.2)*pitch,4.9,pitch*.58)
  ctx.restore()
 }
 const stops=new Map()
 if(A.layer)drawRails(ctx,A,line,chain,z,dot)
 if(P){
  for(const s of P.steps)line(chain(s.points),'#fff',8)
  for(const [i,s] of P.steps.entries()){
   const p=chain(s.points),col=s.kind==='ride'?lanes[s.k].color:'#2173ed'
   if(A.step>=0&&i<A.step)line(p,'#97acc8',5)
   else{
    line(p,col,5.6)
    if(s.kind==='walk'){ctx.setLineDash([.1/z,6/z]);line(p,'#fff',2.2);ctx.setLineDash([])}
   }
   if(s.kind==='ride')for(const n of s.stops)stops.set(n,col)
  }
  for(const s of P.steps)if(s.kind==='ride')for(const n of [s.stops[0],s.stops.at(-1)])dot(platform(n),6,'#fff',lanes[s.k].color,2.5)
  const now=P.steps[A.step]
  if(A.step>=0)dot(nodes[now?now.points[0]:geo.doors[P.to]],7,'#1e70f5','#fff',3)
 }
 for(const [n,color] of stops)dot(platform(n),3.5,'#fff',color,2)
 const active=P?[P.to,P.from]:A.i!==null&&A.station==null?[A.i]:[]
 for(const i of active)dot(geo.sites[i][1],z>=.4?4.1:2.6,'#fff',P&&P.from===i?'#118c66':'#266ad0',1.9)
 ctx.restore()
 // Reserve labels for controls and pins before filling in smaller street and district names.
 const occupied=[[W-62,2,W,235],[0,H-43,108,H],[W-95,H-43,W,H]]
 if(P&&A.step>=0)occupied.push([0,0,W-70,80],[0,H-95,102,H])
 else occupied.push([0,0,W<500?78:101,W<500?40:55])
 function take(u,v,w,h,force=false){
  const l=u-w/2,r=l+w,t=v-h/2,b=t+h
  if(!force&&(l<2||r>W-2||t<2||b>H-2||occupied.some(q=>l<q[2]&&r>q[0]&&t<q[3]&&b>q[1])))return false
  occupied.push([l,t,r,b]);return true
 }
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
 const font=(s,b)=>{ctx.font=b+' '+s+'px "Pretendard","Malgun Gothic",sans-serif'}
 function label(u,v,text,color,size=12,b=580,deg=0,gap=0,halo='#ffffffed'){
  if(u<-5||v<-5||u>W+5||v>H+5)return false
  font(size,b)
  const w=ctx.measureText(text).width+6,h=size+5,C=Math.abs(Math.cos(deg)),S=Math.abs(Math.sin(deg))
  if(!take(u,v,C*w+S*h+gap,C*h+S*w+gap*.28))return false
  ctx.save();ctx.translate(u,v);ctx.rotate(deg);ctx.lineWidth=3
  ctx.strokeStyle=halo;ctx.strokeText(text,0,0);ctx.fillStyle=color;ctx.fillText(text,0,0);ctx.restore();return true
 }
 if(!P)transitPins(A,z,x,y,W,H,take)
 const priority=[0,5,2,9,13,12,17,14,20,3,24,7,11,16,25,10,15,19,22,4,6,8,23,1,18,21]
 const score=i=>active.includes(i)?-100:starred(i)?-50:i<26?priority.indexOf(i):i>=66?i:i+100
 const drawPins=[...$('#pins').querySelectorAll('[data-pt]')].sort((a,b)=>score(+a.dataset.pt)-score(+b.dataset.pt))
 const shown=[]
 for(const el of drawPins){
  const i=+el.dataset.pt,focus=active.includes(i),origin=P&&P.from===i
  const [px,py]=P?geo.sites[i][1]:mapN(i),u=px*z+x,v=py*z+y
  const tiny=!focus&&z<.245&&i!==0
  const eligible=focus||starred(i)||A.term||A.kind!=='전체'||i<26||z>=(i>=66?.12:i>=46?.31:.21)
  const show=eligible&&inside(px,py)&&take(u,v-(focus?16:0),focus?36:tiny?18:24,focus?41:tiny?18:25,focus)
  el.hidden=!show
  if(!show)continue
  el.style.transform='translate3d('+(u-14.5)+'px,'+(v-14.5)+'px,0)'
  const c='poi'+(focus?' focusPin':'')+(origin?' origin':'')+(tiny?' mini':'')
  shown.push({u,v,el,c,focus,i})
 }
 for(const {u,v,el,c,focus,i} of shown){
  font(focus?13:12,710)
  const w=ctx.measureText(el.querySelector('b').textContent).width+9
  let pos=''
  if(focus||z>.16||score(i)<(W<470?5:10)){
   if(!focus&&take(u+w/2+13,v,w,19))pos=' side'
   else if(!focus&&take(u-w/2-13,v,w,19))pos=' west'
   else if(take(u,v-(focus?49:22),w,19))pos=' above'
   else if(take(u,v+(focus?15:22),w,19))pos=' under'
   else if(focus&&take(u-w/2-21,v-19,w,19))pos=' west'
   else if(focus&&take(u+w/2+21,v-19,w,19))pos=' side'
  }
  if(el.className!==c+pos)el.className=c+pos
 }
 for(const i of active)if(z>.39&&!P){
  const [a,b]=geo.sites[i][1]
  label(a*z+x,b*z+y+15,geo.sites[i][3],'#285fad',11,740)
 }
 for(const [n,col] of stops)if(z>.23||P?.steps.some(s=>s.kind==='ride'&&(s.stops[0]===n||s.stops.at(-1)===n))){
  const [a,b]=platform(n);label(a*z+x,b*z+y-13,stopName(n),col,11,700)
 }
 for(const [a,b,word,k,min,ang] of geo.names){
  if(z<min||k==='ward'&&z>.85||k==='gate'&&(A.i===0||P?.from===0||P?.to===0))continue
  const col={sea:'#378ece',water:'#438dc1',ward:'#747989',gate:'#3262a0',label:'#655f5f',park:'#59853d',hill:'#528453'}[k]
  label(a*z+x,b*z+y,k==='hill'&&word.endsWith('산')?'▲ '+word:word,col,k==='sea'?16:k==='ward'?14:k==='label'?11:12,k==='label'?520:690,ang*Math.PI/180,5,'#ffffffcf')
 }
 if(z>.116){
  const recent=new Map()
  for(const k of ['main','artery','local','lane','foot','trail']){
   if(!paths[k]||k==='local'&&z<.53||k==='lane'&&z<1.45||['foot','trail'].includes(k)&&z<.52)continue
   const major=k==='main'||k==='artery'
   for(const e of paths[k]){
    if(!e.tangent||!e.name||e.name==='골목길')continue
    const [lx,ly,angle,len]=e.tangent,u=lx*z+x,v=ly*z+y
    if(u<15||v<15||u>W-15||v>H-15||len*z<(major?14:47))continue
    if((recent.get(e.name)||[]).some(pt=>pointD(pt,[u,v])<345))continue
    let a=angle
    if(a>Math.PI/2)a-=Math.PI
    if(a<-Math.PI/2)a+=Math.PI
    if(Math.abs(a)>1.31&&z<.75)a=0
    if(label(u,v,e.name,major?'#676366':'#83828a',major?11.8:10.7,major?660:530,a,major?22:51)){
     if(!recent.has(e.name))recent.set(e.name,[])
     recent.get(e.name).push([u,v])
    }
   }
  }
 }
 if(z>=1.8){
  for(const e of props){
   if(!['parking','court','school','tower'].includes(e.k))continue
   const txt=e.k==='parking'?'P':e.k==='court'?'운동장':e.k==='school'?'학교':null
   if(txt)label((e.r+e.l)*.5*z+x,(e.t+e.b)*.5*z+y,txt,'#7088a8',11,680,0,4)
  }
 }
 ctx.restore()
}

function atlasDraw(fit=false){
 const scene=$('#mapScene'),A=atlas
 if(!scene||!A)return
 const W=scene.clientWidth,H=scene.clientHeight,P=A.trip
 if(!W||!H)return
 A.minz=Math.max(W/10300,H/8430,.032)
 if(fit){
  const results=A.i===null&&A.station==null?atlasResults():cityPlaces
  const list=P?[cityPlaces[P.from],cityPlaces[P.to]]:A.directory||A.railId!=null?[]:results.filter(p=>p.i!==1)
  const pins=$('#pins')
  pins.innerHTML=list.map(p=>{
   const label=P?(p.i===P.from?'출발':'도착')+' · ':''
   return `<button type="button" data-pt="${p.i}" data-do="atlas/place/${p.i}" class="poi" style="--pin:${mapColors[p.kind]}" aria-label="${p.name} 지도 핀"><span>${icon(starred(p.i)?'star':mapGlyph(p),15,starred(p.i))}</span><b>${label}${p.name}</b></button>`
  }).join('')
  pins.insertAdjacentHTML('beforeend',transitMarkup(A))
  if(!A.preserve&&(A.directory||A.station!=null))fitTransit(A,W,H)
  else if(!A.preserve){
   let pts=P?P.steps.flatMap(s=>s.points.map(n=>nodes[n])).concat([mapN(P.from),mapN(P.to)]):A.i!==null?[mapN(A.i)]:list.map(p=>mapN(p.i))
   if(!P&&A.i==null&&A.term&&results.length===1&&results[0].i===1)pts=[platform(10)]
   if(!pts.length)pts=cityPlaces.map(p=>mapN(p.i))
   const xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1])
   const dx=Math.max(...xx)-Math.min(...xx),dy=Math.max(...yy)-Math.min(...yy)
   A.x=Math.min(...xx)+dx/2;A.y=Math.min(...yy)+dy/2
   const overview=!P&&A.i===null&&list.length===cityPlaces.length-1
   A.z=clamp(Math.min((W-(W<500?96:165))/(dx||1),(H-(H<340?81:144))/(dy||1)),A.minz,2.35)
   if(overview)A.z=Math.max(A.minz,A.z*.948)
   if(H<340&&dx+dy>0)A.y-=Math.min(P?14:6,H*.042)/A.z
   if(dx===0&&dy===0){
    const id=A.i??list[0]?.i
    A.z=id===0?Math.min(W/676,H/565,1.5):[14,22,17,25,19].includes(id)?Math.min(W/420,H/345,1.5):Math.min(W/213,H/150,2.3)
    if(id===0)A.y+=81
   }
   if(P&&A.step>=0){
    const s=P.steps[A.step],n=s?s.points[0]:geo.doors[P.to]
    ;[A.x,A.y]=nodes[n];A.z=s?.kind==='ride'?.8:1.92
   }
  }
  A.preserve=false
  const current=P?.steps[A.step]
  $('#navBanner').innerHTML=P&&A.step>=0?current?icon('nav',23)+'<div>'+current.title+'<small>'+current.desc+'</small></div>':'목적지 · '+localName(P.to):''
  $('.mapTools [data-do="atlas/rail"]').setAttribute('aria-pressed',String(!!A.layer))
 }
 const z=A.z=clamp(A.z,A.minz,5.8)
 const halfW=W/2/z,halfH=H/2/z
 A.x=clamp(A.x,Math.max(-2150+halfW,-1200),Math.min(8450-halfW,7140))
 A.y=clamp(A.y,Math.max(-2160+halfH,-1300),Math.min(6530-halfH,5550))
 const x=W/2-A.x*z,y=H/2-A.y*z
 const c=$('#streetMap'),dp=Math.min(2,window.devicePixelRatio||1)
 if(c.width!==Math.round(W*dp)||c.height!==Math.round(H*dp)){c.width=Math.round(W*dp);c.height=Math.round(H*dp)}
 const ctx=c.getContext('2d',{alpha:false});ctx.setTransform(dp,0,0,dp,0,0)
 paintAtlas(ctx,A,W,H,z,x,y)
 const scale=[10,20,50,100,200,500,1000,2000,5000].find(v=>v*z>=32)||5000
 $('#atlasScale').innerHTML=`<span style="width:${scale*z}px"></span>${fmtDist(scale)}`
 $('.mapTools [data-do="atlas/plus"]').disabled=z>=5.7999
 $('.mapTools [data-do="atlas/minus"]').disabled=z<=A.minz+.00001
}
function mountAtlas(){
 atlasSide()
 const scene=$('#mapScene'),A=atlas,points=new Map()
 let moved=false,frame=0
 const redraw=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(A===atlas&&scene.isConnected)atlasDraw()})}
 const mid=()=>{
  const [p,q]=[...points.values()]
  return q?[(p[0]+q[0])/2,(p[1]+q[1])/2,pointD(p,q)]:[...p,0]
 }
 const zoom=(factor,x,y)=>{
  const before=A.z
  A.z=clamp(before*factor,A.minz,5.8)
  A.x+=(x-scene.clientWidth/2)*(1/before-1/A.z)
  A.y+=(y-scene.clientHeight/2)*(1/before-1/A.z)
 }
 scene.addEventListener('wheel',e=>{
  e.preventDefault()
  const r=scene.getBoundingClientRect()
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?14:1),-120,120)*.0024),e.clientX-r.left,e.clientY-r.top);redraw()
 },{passive:false})
 scene.ondblclick=e=>{
  if(e.target.closest('button'))return
  const b=scene.getBoundingClientRect();zoom(1.8,e.clientX-b.left,e.clientY-b.top);redraw()
 }
 scene.onpointerdown=e=>{
  if(e.target.closest('.mapTools,.canvasMax')||e.button>0)return
  if(!points.size)moved=false
  points.set(e.pointerId,[e.clientX,e.clientY])
 }
 scene.onpointermove=e=>{
  if(!points.has(e.pointerId))return
  const [x,y,d]=mid(),old=points.get(e.pointerId)
  if(!moved&&pointD(old,[e.clientX,e.clientY])<4)return
  moved=true
  scene.setPointerCapture(e.pointerId)
  points.set(e.pointerId,[e.clientX,e.clientY])
  const [u,v,r]=mid()
  if(d&&r){const b=scene.getBoundingClientRect();zoom(r/d,u-b.left,v-b.top)}
  A.x+=(x-u)/A.z;A.y+=(y-v)/A.z;redraw()
 }
 scene.onpointerup=scene.onpointercancel=scene.onpointerleave=e=>points.delete(e.pointerId)
 scene.addEventListener('click',e=>{if(moved&&!e.target.closest('.mapTools,.canvasMax')&&e.detail){e.stopPropagation();e.preventDefault();moved=false}},true)
 scene.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))return
  e.preventDefault()
  if(['+','-','='].includes(e.key))A.z=clamp(A.z*(e.key==='-'?1/1.45:1.45),A.minz,5.8)
  A.x+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*70/A.z
  A.y+=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*70/A.z;redraw()
 }
}
function atlasFull(toggle){
 const box=$('.atlas')
 box.classList.toggle('bigAtlas',toggle)
 const b=$('.canvasMax')
 b.textContent=toggle?'목록 열기':'지도 크게'
 b.setAttribute('aria-pressed',String(toggle))
 atlasDraw()
}

function atlasSide(keep=false){
 const scroll=keep?$('.mapBody')?.scrollTop||0:0
 $('#atlasSide').innerHTML=atlas.trip?transitPanel(atlas.trip):atlas.station!=null||atlas.directory?transportPanel():atlas.i===null?atlasSearch():atlasDetails(cityPlaces[atlas.i])
 $('.mapBody').scrollTop=scroll
 if(atlas.step>=0&&$('.tripCtrl')){const body=$('.mapBody');body.scrollTop=Math.max(0,body.scrollTop+$('.tripCtrl').getBoundingClientRect().top-body.getBoundingClientRect().top-10)}
 atlasDraw(true)
}
window.addEventListener('resize',()=>{if(app==='map')atlasDraw(true)})
function mapRecord(key,title,text,open=false){
 activityLog.put({type:'map',title,text},key,true);save()
 if(open)activityLog.handle('one',key)
}
function setTrip(x,y,m){
 if(x===y){toast('출발지와 도착지를 다르게 선택해 주세요.');return}
 clearRail(atlas);atlas.trip=planTrip(x,y,m);atlas.step=-1;atlas.i=y;atlas.layer=false
 state.lastTrip=[x,y,m];save();atlasSide()
}
function findOnMap(q){
 atlas.term=q.trim()
 $('#results').innerHTML=atlasList()
 $('.mapBody').scrollTop=0
 atlasDraw(true)
}
function openPlace(i){
 clearRail(atlas);if(i===1)atlas.station=10
 atlas.i=i;atlas.trip=null;atlas.step=-1;atlasSide()
}
function atlasAct(k,v){
 const a=atlas,p=a.trip,j=Number(v)
 if(transitAction(a,k,v))return
 if(k==='full'){atlasFull(!$('.atlas').classList.contains('bigAtlas'));return}
 if(['home','place','list','saved'].includes(k)&&$('.atlas').classList.contains('bigAtlas'))atlasFull(false)
 if(k==='savetrip'||k==='unroute'){
  state.trips??=[]
  const key=k==='unroute'?v:tripSaveKey(p)
  flip('trips',key)
  if(k==='savetrip')$('.mTop .mLink').outerHTML=rideButton(p)
  else atlasSide(true)
  toast(state.trips.includes(key)?'저장한 경로에서 다시 볼 수 있어요.':'경로 저장을 취소했어요.');return
 }
 if(k==='loadroute'){setTrip(...v.split('-').map(Number));return}
 if(k==='list'&&a.i===null){a.kind='전체';a.term=''}
 if(k==='list'||k==='saved'){
  Object.assign(a,{trip:null,i:null,step:-1})
  if(k==='saved'){a.kind='저장';a.term=''}
  atlasSide();return
 }
 if(k==='kind'){a.kind=v;if(v==='저장')a.term='';atlasSide();return}
 if(k==='place'||k==='home'){openPlace(k==='home'?0:j);return}
 if(k==='save'){
  const pos=$('.mapBody').scrollTop
  state.mapSaved??=[];flip('mapSaved',j)
  a.preserve=true;const on=starred(j)
  if(on)mapRecord('mapfav-'+j,'즐겨찾기 · '+localName(j),'지도에서 ‘'+localName(j)+'’('+district[j]+') 즐겨찾기 저장 완료. 아직 방문 일정은 정하지 않았다.')
  else{activityLog.remove(new Set(['mapfav-'+j]));save()}
  atlasSide(true);$('.mapBody').scrollTop=pos;toast(on?'즐겨찾기에 저장했어요.':'저장을 취소했어요.');return
 }
 if(k==='delreview'){state.placeReviews[a.i]=state.placeReviews[a.i].filter(r=>r[4]!==v);if(state.mapNotes)delete state.mapNotes[a.i+'-'+v];save();atlasSide(true);return}
 if(k==='delnote'){const [key,ind]=v.split(':');state.mapNotes[key].splice(+ind,1);save();atlasSide(true);return}
 if(k==='shareplace'){
  const place=cityPlaces[a.i]
  mapRecord('mapview-'+a.i,'목적지 · '+place.name,'태블릿에서 고른 목적지는 ‘'+place.name+'’('+place.district+' · '+place.kind+'). '+place.about+(starred(a.i)?' 즐겨찾기에 저장한 곳이다.':'')+' 현재 대화의 동행과 일정을 유지하고 이곳으로 이동하는 장면을 이어 간다. 정해지지 않은 사항은 먼저 상의한다.'+destinationNote(place.i),true);return
 }
 if(k==='plus'||k==='minus'){a.z=clamp(a.z*(k==='plus'?1.55:1/1.55),a.minz,5.8);atlasDraw();return}
 if(k==='rail'){a.layer=!a.layer;a.preserve=true;atlasDraw(true);toast(a.layer?'강변선 · 순환 2호선 · 버스 3개 노선':'대중교통 노선 숨김');return}
 if(k==='fit'){atlasDraw(true);return}
 if(k==='near'){setTrip(a.i,j,0);return}
 if(k==='start'||k==='to'){
  const start=k==='start'
  const other=a.i===0?2:0
  setTrip(start?a.i:other,start?other:a.i,1);return
 }
 if(!p)return
 if(k==='endroute'){openPlace(p.to);return}
 if(k==='swap'){setTrip(p.to,p.from,p.mode);return}
 if(k==='mode'){setTrip(p.from,p.to,j);return}
 if(k==='choose'){
  mapRecord('maptrip-'+p.from+'-'+p.to+'-'+p.mode,'길찾기 · '+localName(p.to),tripText(p),true);return
 }
 if(k==='begin')a.step=0
 if(k==='stop')a.step=-1
 if(k==='step')a.step=j
 if(k==='prevstep')a.step=Math.max(0,a.step-1)
 if(k==='nextstep')a.step=a.step>=p.steps.length?0:a.step+1
 atlasSide(true)
}
document.addEventListener('change',e=>{
 if(e.target.matches('.mEndpoints select')){
  const [from,to]=$$('.mEndpoints select').map(el=>+el.value)
  if(from===to){setTrip(atlas.trip.to,atlas.trip.from,atlas.trip.mode);return}
  setTrip(from,to,atlas.trip.mode)
 }
})
function atlasSubmit(f,text){
 if(f.dataset.form==='atlas'){findOnMap(text);f.elements.word.blur();return}
 if(!text)return
 if(noStars.has(atlas.i))return
 if(f.dataset.form==='review'){
  const saved=state.placeReviews??={}
  ;(saved[atlas.i]??=[]).unshift(['나',Number(f.elements.score.value),text,'','r'+Date.now()])
 }else{
  const notes=state.mapNotes??={}
  ;(notes[f.dataset.key]??=[]).push(text)
 }
 save();atlasSide(true);toast('이 기기에 저장했어요.')
}

const boardCats=['전체','인기','잡담','질문','정보','후기','고민','내 글']
const cityThreads=threadSeed.map((row,i)=>{
 const mins=1114-i*42-(i*23%31)
 return {...row,id:String(8421-i),date:mins<0?'어제':String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0'),views:54+(i*331+35)%1130,likes:(9+i*37)%63}
})
function boardAll(){return [...(state.townPosts||[]),...cityThreads]}
function boardReplies(t){return state.townReplies?.[t.id]||[]}
function threadRow(t){
 const count=t.comments.length+boardReplies(t).length
 return go('board/post/'+t.id,`<span class="boardKind">${esc(t.cat)}</span><div><b>${esc(t.title)}</b> ${count?' <em>['+count+']</em>':''}<small>${esc(t.nick)}　·　${t.date}　·　조회 ${t.views}</small></div><span class="upNum">${icon('heart',14)} ${t.likes+Number(!!state.townHearts?.includes(t.id))}</span>`,'threadRow')
}
function boardApp(){
 const cat=sub==='cat'?id(arg,boardCats.length):0
 const q=sub==='search'?String(arg||'').slice(0,80):''
 let rows=boardAll(),body=''
 const strip=`<div class="townHead">${go('board','<b>시티<span>톡</span></b>','townLogo')}<form data-form="townsearch">${icon('search',17)}<input name="word" maxlength="80" aria-label="게시판 검색" value="${esc(q)}" placeholder="제목, 내용, 작성자"><button>검색</button></form>${go('board/new','글쓰기','townWrite')}</div>`
 if(sub==='post'){
  const t=rows.find(x=>x.id===arg)
  body=t?boardArticle(t):noResults('삭제되었거나 없는 글이에요.','board','전체 글')
 }else if(sub==='new'){
  body=`<form data-form="townwrite" class="writeForm"><h2>새 글</h2>
   <p>내가 쓴 글과 댓글은 이 브라우저에만 저장돼요.</p>
   <select name="kind" aria-label="말머리">${boardCats.slice(2,7).map(c=>'<option>'+c+'</option>').join('')}</select>
   <input name="subject" required maxlength="70" aria-label="제목" placeholder="제목" autocomplete="off">
   <textarea name="word" required maxlength="3000" aria-label="본문" placeholder="어떤 얘기를 나눌까요?"></textarea>
   <div>${go('board','취소','ghost')}<button class="townWrite">내 기기에 등록</button></div></form>`
 }else{
  if(q)rows=ranked(q,rows,t=>[t.title,t.nick+' '+t.cat,t.text]).map(x=>x.r)
  if(cat===1)rows.sort((a,b)=>b.likes-a.likes).splice(12)
  if(cat===7)rows=rows.filter(t=>t.local)
  else if(cat>1)rows=rows.filter(t=>t.cat===boardCats[cat])
  body=`<nav class="townNav">${boardCats.map((c,i)=>go(i?'board/cat/'+i:'board',c,i===cat&&!q?'picked':'')).join('')}</nav>
   ${q?'<h3 class="townLabel">‘'+esc(q)+'’ 검색 결과 '+rows.length+'건</h3>':''}
   ${!q&&!cat?go('web/read/3',icon('bell',17)+'오늘 20시 10분 강변 등불제 관람 안내'+icon('next',15),'townNotice'):''}
   ${rows.map(threadRow).join('')||noResults(cat===7?'아직 쓴 글이 없어요.':'일치하는 글이 없어요.','board','전체 글')}`
 }
 return win(`<div class="town">${strip}${body}<footer>시티톡 · 작품 속 가상 게시판<br>직접 남긴 글과 댓글은 이 브라우저에만 보여요.</footer></div>`,'게시판','',go('board','전체 글','webhome'))
}
function boardArticle(t){
 const up=state.townHearts?.includes(t.id)
 const own=boardReplies(t)
 return `<article class="thread"><small>${esc(t.cat)}</small><h1>${esc(t.title)}</h1><div class="authorLine"><b>${esc(t.nick)}</b><small>${t.date}　조회 ${t.views}</small>${t.local?action('townDel/'+t.id,'내 글 삭제','delcom'):''}</div>
 <div class="threadBody">${esc(t.text)}</div>${sceneLinks(t)}
 ${action('townVote/'+t.id,icon('heart',18,up)+' 추천 '+(t.likes+Number(!!up)),up?'voted vote':'vote')}
 <section class="readerTalk"><h2>댓글 <span>${t.comments.length+own.length}</span></h2>
 ${t.comments.map(([nick,line,reply])=>`<div class="readerLine ${reply?'answer':''}">${reply?'<span aria-label="답글">↳</span>':''}<div><b>${esc(nick)}</b>${nick===t.nick?'<small>글쓴이</small>':''}<p>${esc(line)}</p></div></div>`).join('')}
 ${own.map((line,i)=>`<div class="readerLine"><div><b>나</b> <small>이 기기에서만 표시</small> ${action('townRemove/'+t.id+'/'+i,'삭제','delcom')}<p>${esc(line)}</p></div></div>`).join('')}</section>
 <form data-form="townreply" data-thread="${t.id}" class="comment"><input name="word" required maxlength="400" placeholder="나만 보는 댓글 달기…" autocomplete="off" aria-label="게시판 댓글"><button>등록</button></form>
 <div class="jRead">${!t.local&&stack[at-1]?.r.startsWith('board')?action('back',icon('back',16)+'목록으로','ghost'):go('board','목록으로','ghost')} ${t.local?'':activityLog.resumeBtn('board-'+t.id)}</div></article>`
}
function townSubmit(f,t){
 if(f.dataset.form==='townsearch'){nav(t?'board/search/'+encodeURIComponent(t):'board');return}
 if(!t){toast('내용을 입력해 주세요.');return}
 if(f.dataset.form==='townwrite'){
  const title=f.elements.subject.value.trim()
  if(!title){toast('제목을 입력해 주세요.');return}
  const idx='m'+Date.now()
  ;(state.townPosts??=[]).unshift({id:idx,nick:'나',title,text:t,cat:f.elements.kind.value,likes:0,views:1,date:timeNow(),local:true,comments:[]})
  save();nav('board/post/'+idx);return
 }
 const k=f.dataset.thread
 if(!boardAll().some(x=>x.id===k))return
 ;((state.townReplies??={})[k]??=[]).push(t)
 save();render(true);$('#postReply')?.focus()
}
function townAction(k,v,w){
 if(!boardAll().some(x=>x.id===v))return
 if(k==='townVote'){state.townHearts??=[];flip('townHearts',v);render(true)}
 if(k==='townRemove'){state.townReplies?.[v]?.splice(+w,1);save();render(true)}
 if(k==='townDel'&&state.townPosts?.some(x=>x.id===v))popup('내 글을 삭제할까요?',`<p>직접 남긴 댓글도 함께 지워져요.</p><div class="links">${action('dismiss','취소','ghost')+action('townConfirm/'+v,'삭제','primary')}</div>`)
 if(k==='townConfirm'&&state.townPosts?.some(x=>x.id===v)){
  state.townPosts=state.townPosts.filter(t=>t.id!==v)
  if(state.townReplies)delete state.townReplies[v]
  if(state.townHearts)state.townHearts=state.townHearts.filter(k=>k!==v)
  save();nav('board')
 }
}

let app,sub,arg,last,route='home',stack=[],at=-1
const routes={home:homePage,map:atlasPage,board:boardApp,activity:activityLog.page,haven,web,gallery,moment,talk,phone,sos}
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
 if(app==='map')mountAtlas()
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
 if(!r||!/^(home|map|board|haven|web|moment|talk|gallery|phone|activity|sos)(\/|$)/.test(r))r='home'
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
 if(k==='album')return changePhoto(i,+w)
 if(k==='atlas')return atlasAct(v,w)
 if(k.startsWith('town'))return townAction(k,v,w)
 if(k==='back'&&app==='map'&&atlas.railId!=null)return atlasAct('station',String(atlas.station))
 if(k==='back'&&app==='map'&&(atlas.directory||atlas.station!=null))return atlasAct('list')
 if(k==='back'&&app==='map'&&(atlas.trip||atlas.i!==null)&&!sub)return atlasAct(atlas.trip?'endroute':'list')

 switch(k){
 case 'journal':activityLog.handle(v,w);break
 case 'back':back();break
 case 'home':closeApp();break
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('전체 화면을 지원하지 않는 환경이에요.'));break
 case 'settings':settings();break
 case 'wall':state.wall=v;save();wallpaper();hideDialog();closeApp();toast('배경화면을 바꿨어요.');break
 case 'reset':popup('첫날로 돌아갈까요?',`<p>이 브라우저에 저장된 대화, 통화, 활동 기록, 게시글, 댓글, 지도 저장 장소, 리뷰와 설정을 모두 지웁니다.</p><div class="links">${action('dismiss','취소','ghost')+action('confirmReset','기록 지우기','primary')}</div>`);break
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
 if(f.dataset.form.startsWith('town'))return townSubmit(f,t)
 if(['atlas','review','mapnote'].includes(f.dataset.form))return atlasSubmit(f,t)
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
 if(t.matches('.mapQuery input'))findOnMap(t.value)
 if(t.id==='brightness'){state.bright=Number(t.value);wallpaper();save()}
 if(t.id==='psearch'){
 let count=0;$$('.phoneRow').forEach(r=>{r.hidden=!r.dataset.match.includes(t.value.trim());if(!r.hidden)count++})
 $('#noPhone').hidden=!!count
 }
})
modal.addEventListener('cancel',e=>{e.preventDefault();hideDialog()})
document.addEventListener('keydown',e=>{
 if(hintKey(e))return
 if(e.key==='Escape'&&!modal.open&&app!=='home')doAction('back')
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

