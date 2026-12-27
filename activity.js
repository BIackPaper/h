'use strict';
// 순서는 scenes의 주제, 갈림길, 마지막 선택 순. 제안을 받아들인 경우에만 약속으로 적는다.
const outcomes=[
 [
  ['아르칸과 1층 거실 옆 유리문 앞에서 만나 서쪽 느티나무까지 걷기로 했다. 내가 더 빠를지도 모른다고 하자 아르칸이 먼저 앞장서 보라고 했다.','아르칸과 1층 거실 옆 유리문 앞에서 만나 정원을 걷기로 했다. 아르칸이 내 걸음에 맞춰 주기로 했다.'],
  ['혼자 정원을 둘러보겠다고 하자 아르칸이 평소 쓰는 벤치를 비워 두기로 했다.','벤치를 빌리는 대신 혼자 걷겠다고 했다. 아르칸은 돌계단에 이끼가 있으니 조심하라고 했다.'],
  ['저녁 식사 후 3층 소장실에서 기문홍차를 마시기로 했다. 아르칸이 꿀을 반 술만 넣어 준비해 두겠다고 했다.','저녁 식사 후 3층 소장실에서 기문홍차를 마시기로 했다. 아르칸은 꿀을 빼고 준비하겠다고 했다.'],
  ['아르칸이 700년 된 찻잎 함 이야기를 들려줬다. 저녁 먹고 3층 소장실로 올라오면 직접 열어 보게 해 주겠다고 했다.','기문홍차 향만 맡아 보고 싶다고 했다. 아르칸이 찻잎을 덜어 둘 테니 저녁 먹고 3층 소장실에 들르라고 했다.']
 ],[
  ['강변에 가 보고 싶고 전차는 창가가 좋다고 했다. 세드릭은 강이 보이는 오른쪽 창가로 메모해 두겠다고 했다. 외출 시간은 아직 정하지 않았다.','강변행 전차는 통로 쪽이 좋다고 했다. 세드릭은 출입문에서 두 번째 줄을 추천했다. 외출 시간은 아직 정하지 않았다.'],
  ['평일 오후에 세드릭과 중앙도서관에 가기로 했다. 출발하는 날 1층 로비에서 만나기로 했고, 날짜는 아직 정하지 않았다.','세드릭이 중앙도서관에 동행할 수 있다고 했지만, 외출 일정은 더 생각해 보기로 했다.'],
  ['작은 소리에도 잠이 깬다고 했다. 세드릭은 방문 앞에서 조용히 해 달라고 전하고 저녁 안내는 나중에 메시지로 보내기로 했다.','저녁 안내는 나중에 메시지로 받기로 했다. 세드릭은 쉬는 동안 아무도 방해하지 않도록 하겠다고 했다.'],
  ['저녁은 7시에 1층 식당에서 먹는다고 들었다. 중앙 계단을 내려가 거실을 지나면 된다고 한다.','저녁이 7시에 1층 식당에서 시작된다고 안내받고, 길은 혼자 찾을 수 있다고 했다.']
 ],[
  ['분수까지 가는 길에 루엘의 토끼 귀 끝까지 나오게 함께 사진을 찍기로 했다.','사진은 우리 둘 다 나오지 않게 노을이 비친 분수 쪽 풍경만 찍기로 했다.'],
  ['카메라는 두고 내가 앞장서서 함께 걷기로 했다.','카메라는 두고 루엘이 천천히 길을 안내해 주기로 했다.'],
  ['루엘이 찍은 노을 사진을 받았다. 다른 사진에는 귀가 렌즈를 반쯤 가렸다는 말에 귀엽다고 하자 루엘이 쑥스러워했다.','루엘이 보낸 노을 사진을 보고 근사하다고 했다. 루엘은 그 사진을 오늘의 베스트로 꼽았다.'],
  ['방에서 조금 자기로 했다. 루엘이 저녁 7시에 1층 식당 안쪽에 나란히 두 자리를 맡아 주기로 했다.','먼저 방에서 조금 자기로 했다. 루엘이 저녁 자리를 맡아 줄지 물었지만 자리 결정은 나중으로 미뤘다.']
 ],[
  ['방이 낯설다고 하자 베스퍼가 별등을 빌려주기로 했다. 저녁 식사 후 의료동 접수대에서 찾아가라고 했다.','방이 낯설다는 얘기를 했다. 베스퍼가 별등을 권했지만 어두운 편이 좋아 빌리지 않기로 했다.'],
  ['진료실이 본관 옆 의료동에 있다고 들었다. 베스퍼는 자고 있으면 깨우고 반응이 없으면 커피 뚜껑을 열라고 했다.','진료실 위치를 물었다. 자고 있으면 기다리겠다고 하니 베스퍼가 접수대에 부탁하면 바로 불러 줄 거라고 했다.'],
  ['베스퍼가 읽던 밀실 추리소설에서 환자에게 공범이 있을 수 있다고 했다. 베스퍼는 간호사의 증언을 다시 보겠다고 했다.','추리소설 속 구두와 환자의 발 크기가 다르다는 이야기를 나누고 환자가 범인이 아닐 수도 있겠다고 했다.'],
  ['밀실 추리소설의 단서가 함정일 수 있다고 했다. 베스퍼는 책을 다 읽고 나서 내 추리가 맞는지 알려 주기로 했다.','추리소설의 단서가 함정일지도 모른다고 했다. 베스퍼는 결말을 알려 주지 않기로 했다.']
 ],[
  ['미하엘이 직접 뜬 담요에 숨겨 둔 작은 양을 찾았다. 한쪽 귀가 처진 모습이 미하엘과 똑같다고 했다.','담요에 숨은 양보다 미하엘이 더 귀엽다고 하자 미하엘이 양쪽 귀가 다 내려갔다고 했다.'],
  ['미하엘이 알려 준 파란 실 한 땀을 단서로 담요 속 작은 양을 찾았다.','미하엘에게 담요 속 양을 찾는 힌트를 들었다. 나중에 파란 실을 따라 찾아보기로 했다.'],
  ['미하엘이 저녁 인계를 마치고 연락하면 2층 라운지 창가에서 만나 허브차를 마시기로 했다. 가장 두툼한 버터쿠키는 반씩 나누기로 했다.','미하엘이 저녁 인계를 마치고 연락하면 2층 라운지 창가에서 만나 허브차를 마시기로 했다. 가장 큰 버터쿠키는 내 몫으로 남겨 두기로 했다.'],
  ['버터쿠키를 부탁했다. 미하엘이 저녁 인계를 마치면 개인실 문고리에 리본으로 묶은 쿠키를 걸어 두고 노크 대신 메시지를 보내 주기로 했다.','지금은 방에서 쉬고, 갓 구운 버터쿠키는 다음번에 미하엘과 함께 먹기로 했다.']
 ],[
  ['렌과 정문까지 같이 가기로 했다. 렌이 10분쯤 뒤 교대를 마치고 2층 내 방 앞에 도착하면 메시지를 보내기로 했다.','렌과 정문까지 같이 가기로 했다. 렌이 10분쯤 뒤 교대를 마치고 2층 내 방 앞에 도착하면 살살 두 번 노크하기로 했다.'],
  ['렌과 10분 뒤 1층 로비 계단 아래에서 만나 정문까지 걷기로 했다. 정문 밖에 나가려면 부소장에게 동행 신청을 해야 한다고 들었다.','렌과 10분 뒤 1층 로비 계단 아래에서 만나 정문까지 걸었다가 정원으로 돌아오기로 했다.'],
  ['렌과 내일 아침 7시 반에 운동장 입구에서 만나 한 바퀴 걷기로 했다. 물은 렌이 챙기기로 했다.','늦잠을 자는 편이라고 하자 렌이 내일 오후에 운동장 입구에서 만나자고 했다. 정확한 시각은 나중에 정하기로 했다.'],
  ['운동화가 없다고 했다. 렌이 방에서 혼자 따라 할 수 있는 가벼운 동작을 골라 메시지로 보내 주기로 했다.','운동화를 먼저 구하겠다고 했다. 렌은 생활지원사에게 신발 사이즈를 알려 주라고 했다.']
 ],[
  ['저녁에 빼고 싶은 재료가 있어 식당에서 나디르와 재료표를 함께 확인하기로 했다. 확인 전에는 음식을 담지 않기로 했다.','식재료 목록을 먼저 보고 싶다고 했다. 나디르가 식당 입구에 재료표를 펼쳐 두기로 했다.'],
  ['저녁 디저트로 딸기 푸딩을 골랐다. 루엘이 벌써 두 번이나 노렸지만 나디르가 내 몫을 지켜 주기로 했다.','저녁 디저트로 복숭아 타르트를 골랐다. 나디르가 가장자리가 바삭하게 구워진 조각을 남겨 두기로 했다.'],
  ['저녁 7시 전에 1층 식당에 도착하면 나디르에게 연락하기로 했다. 그때 단호박 수프에 후추를 갈아 올려 주기로 했다.','저녁 7시 전에 1층 식당에 도착하면 나디르에게 연락하기로 했다. 단호박 수프는 후추를 빼고 시식하기로 했다.'],
  ['저녁 7시 전에 1층 식당에 도착하면 나디르에게 연락해 허브 로스트를 시식하기로 했다. 냉정하게 심사하겠다고 하자 칭찬 한마디는 남겨 달라고 했다.','저녁 7시 전에 1층 식당에 도착하면 나디르에게 연락해 허브 로스트를 맛보기로 했다. 평가 없이 맛만 보겠다고 하자 두 점은 먹어 달라고 했다.']
 ],[
  ['네로에게 밤의 온실 사진을 받았다. 숨어도 찾을 수 있다고 하니 네로가 다음에 분열 없이 숨바꼭질을 하자고 제안했다.','네로에게 밤의 온실 사진을 받았다. 네로가 숨었을 때 화분이 혼자 떨리면 웃음을 참고 있는 거라고 했다.'],
  ['네로가 보내 준 낮의 도서실 사진을 배경화면으로 쓰고 싶다고 했다.','네로가 도서실 사진을 보내 줬다. 노을이 더 좋다고 하자 테라스에서 찍은 하늘을 추천했다.'],
  ['네로와 저녁 식사 후 1층 오락실에서 만나 협동 게임을 하기로 했다. 네로가 둘로 나뉘어 스위치를 누르면 내가 문을 열기로 했다.','네로와 저녁 식사 후 1층 오락실에서 만나 협동 게임을 하기로 했다. 네로가 문을 열고 내가 양쪽 스위치를 맡기로 했다.'],
  ['네로와 저녁 식사 후 1층 오락실에서 양손만 써서 일대일 게임을 하기로 했다. 네로는 진 사람이 간식을 사자고 제안했다.','네로와 저녁 식사 후 1층 오락실에서 일대일 게임을 하기로 했다. 팔을 더 만들어도 된다고 하니 네로가 어차피 컨트롤러는 각자 하나뿐이라고 했다.']
 ],[
  ['도서실 창가에 정령들이 남긴 둥근 잎 무늬가 새 손님을 반긴다는 뜻이라고 들었다.','도서실 창가의 정령 무늬를 직접 맞혀 보기로 했다. 엘리안이 책갈피 뒷면에 답을 적어 두기로 했다.'],
  ['조용한 도서실 안쪽 자리를 추천받았다. 엘리안은 오늘 피아노 연습을 미루기로 했다.','도서실 안쪽에서도 피아노는 듣고 싶다고 했다. 엘리안이 빗소리처럼 조용한 곡을 골라 주기로 했다.'],
  ['엘리안이 저녁 상담을 마치고 연락하면 2층 라운지에서 잠깐 만나기로 했다. 한 나무의 사계절을 그린 화집에서 보여 주고 싶은 그림이 있다고 했다.','엘리안이 저녁 상담을 마치고 연락하면 2층 라운지에서 만나 잠시 말없이 앉아 있기로 했다.'],
  ['혼자 적응해 보기로 했다. 엘리안은 상담실 문에 초록 잎을 달아 두면 노크해도 좋다고 했다.','우선 혼자 적응해 보고 필요할 때 엘리안에게 연락하기로 했다.']
 ],[
  ['마르센의 꼬리가 차 문에 끼었던 얘기가 조금 웃겼다고 답했다. 마르센은 그날 좌석을 전부 다시 설계하자고 했다고 한다.','차 문에 꼬리가 끼었지만 다치지 않아 다행이라고 했다. 마르센은 그 말을 오래 기억하겠다고 했다.'],
  ['마르센과 다음 달에 새 마도차 첫 시승을 함께 하기로 했다. 마르센이 동행을 맡고 정확한 날짜가 나오면 알려 주기로 했다.','새 마도차는 사진으로 먼저 보고 싶다고 했다. 마르센이 사진을 받으면 보내 주기로 했다.'],
  ['마르센과 오늘 저녁 8시 5분에 3층 테라스 입구에서 만나 8시 10분에 시작하는 강변 등불제를 함께 보기로 했다. 먼저 별을 찾는 쪽이 알려 주기로 했다.','오늘 밤 8시 10분에 시작하는 강변 등불제는 혼자 보고 싶다고 했다. 마르센이 3층 테라스 난간 왼쪽을 내게 양보하고 반대편에서 보기로 했다.'],
  ['다음 외출 때 마르센과 강변 드라이브를 하기로 했다. 음악은 내가 고르고, 마르센이 가능한 날짜를 알아보고 연락하기로 했다.','다음 외출에는 차를 두고 걷고 싶다고 했다. 마르센이 강변 디저트 가게까지 걷는 코스를 소개하고 일정을 확인해 연락하기로 했다.']
 ]
]

const activityLog=(()=>{
 const command='/헤이븐태블릿'
 const chosen=new Set()
 const types={talk:'메신저',phone:'통화',moment:'모먼트',web:'인터넷',haven:'헤이븐',gallery:'갤러리'}
 const reports=['강변광장의 금·토요일 마도전차 막차 시각이 밤 12시 40분으로 늦춰진다는','인간이 지성종 인구의 0.1%도 되지 않는다는 사실과 인간의 사생활 보호를 다룬','마르센 재단이 헤이븐의 인간용 주거 설비와 선택형 교육 지원을 확대한다는','오늘 저녁 8시 10분에 강변 등불제의 마지막 공연으로 12분간 종이별을 띄운다는','강변 토요 시장에서 오전엔 딸기 푸딩, 오후엔 복숭아 타르트를 만날 수 있다는','마력이 약한 사람도 이용할 수 있는 이중 감응식 자동문을 소개한','중앙도서관의 반납 기한이 30년인 책을 다룬','라미아 손님들에게 인기 있는 구시가지의 바닥이 따뜻한 찻집을 소개한','야간 진료를 맡는 흡혈족 의사들의 일상을 다룬','온실에서 밤에 한 시간만 피는 달빛종을 소개한','꼬리를 위한 좌석 공간을 버스 정류장에서 미리 확인할 수 있다는','분열할 수 있는 슬라임을 위한 새 출근 인증 방식을 소개한','불을 끄고 듣는 영화 〈유리별의 우체부〉를 소개한','날개를 접지 않고도 이용할 수 있는 야외 수영장을 소개한']
 let filter='all',term='',shown=[],lastPage='',copyRows=[]
 const rows=()=>state.activities
 const find=id=>rows().find(a=>a.id===id)
 const clean=t=>String(t).replace(/\s+/g,' ').trim()
 const withName=i=>staff[i].name+([3,6,7].includes(i)?'와':'과')
 const subject=i=>staff[i].name+([3,6,7].includes(i)?'가':'이')
 const channel=(i,type)=>withName(i)+(type==='talk'?' 메신저로 ':' 통화하며 ')
 function describe(i,type,n,result){
  const text=outcomes[i][n][result]
  const first=channel(i,type)
  if(i===2&&n<2)return first+'정원 산책을 약속했다. 루엘이 부소장님 심부름을 마치고 먼저 연락한 뒤 2층 내 방 앞으로 데리러 오기로 했다. '+text
  // 같은 이름이 겹칠 때만 매체를 나타내는 어구로 바꾼다.
  if(text.startsWith(staff[i].name))return (type==='talk'?'메신저에서 ':'통화 중 ')+text
  if(text.startsWith('평일 오후에 세드릭과'))return (type==='talk'?'메신저로 ':'통화로 ')+text
  if(text.startsWith('다음 외출 때 마르센과'))return (type==='talk'?'메신저로 ':'통화로 ')+text
  return first+text
 }
 function put(entry,id,move=false){
  const old=id?find(id):null
  if(old&&!move)return old.id
  if(old){state.activities=rows().filter(a=>a!==old);chosen.delete(id)}
  id=id||'j'+(++state.activitySeq)
  rows().push({id,time:timeNow(),...entry})
  return id
 }
 function remove(ids){
  state.activities=rows().filter(a=>!ids.has(a.id))
  ids.forEach(k=>chosen.delete(k))
 }
 const topics=[
  ['정원 산책','기문홍차'],['외출 방법','휴식과 저녁 안내'],['정원 산책','방에서 쉬기'],['진료실 위치','밀실 추리소설'],['손뜨개 담요','차와 버터쿠키'],['정문까지 동행','가벼운 운동'],['오늘 저녁 메뉴','시식'],['태블릿 배경화면','오락실 게임'],['조용한 공간','헤이븐 적응'],['재단과 마도차','가 볼 만한 곳']
 ]
 function transcript(i,type,turns){
  const voice=type==='talk'?'메신저로 대화했다.':'내선으로 통화했다.'
  return withName(i)+' '+voice+' '+turns.map(({say,reply})=>'“'+clean(say)+'”라고 하자 '+subject(i)+' “'+clean(reply)+'”라고 답했다.').join(' ')
 }
 function recordTalk(i,r,text,res,type){
  const list=r.journalTurns??=[]
  const preset=!!res.suggested
  // 만날 곳과 시각을 마지막 인사에서 알려 주기도 한다.
  const reply=res.decision!=null&&res.leaving?res.reply+' '+res.leaving:res.reply
  list.push({say:text,reply,preset})
  const n=2*r.topic+r.path
  // 선택지로 끝난 대화에만 정해진 결말을 쓴다. 자유 입력을 선택지로 임의 해석하지 않는다.
  const fixed=res.decision!=null&&list.every(a=>a.preset)
  const conclusion=fixed&&describe(i,type,n,res.decision)
  const extra=list.filter(x=>['어디야?','언제야?','지금 뭐 해?'].includes(x.say)).map(a=>subject(i)+' “'+clean(a.reply)+'”라고 했다.').join(' ')
  const summary=conclusion?conclusion+(extra?' '+extra:''):transcript(i,type,list)
  const title=topics[i][r.topic]||'안부와 일상'
  r.journalId=put({type,i,title,text:summary},r.journalId,true)
  if(r.closed)delete r.journalTurns
 }
 // 예전 버전은 통화 전문을 보관하지 않았다. 실제로 남아 있는 메시지만 회차별로 옮긴다.
 function importChats(){
  const past=[]
  staff.forEach((p,i)=>{
   const rounds=[[]]
   for(const line of state.chats[i]||[]){
    if(line.again)rounds.push([])
    else if(line.say&&line.reply)rounds.at(-1).push(line)
   }
   rounds.forEach(turns=>{
    if(!turns.length)return
    past.push({i,turns,stamp:turns.at(-1).t||0,current:rounds.at(-1)===turns})
   })
  })
  for(const {i,turns,current} of past.sort((a,b)=>a.stamp-b.stamp)){
   const end=turns.at(-1),p=staff[i],round=current?state.rounds[i]:null
   let text=transcript(i,'talk',turns),title='이전 대화'
   // 세 문답이 모두 원래 선택지 및 답변과 일치하는 경우에만 짧게 정리한다.
   if(turns.length===3){
    const topic=[p.q1,p.q2].indexOf(turns[0].say),t=scenes[i].topics[topic]
    if(t&&t.reply===turns[0].reply){
     const path=t.paths.findIndex(x=>x.text===turns[1].say&&x.reply===turns[1].reply),q=t.paths[path]
     const result=q&&end.say===q.yes&&end.reply===q.accept?0:q&&end.say===q.no&&end.reply===q.decline?1:null
     if(result!==null){text=describe(i,'talk',2*topic+path,result);title=topics[i][topic]}
    }
   }
   const key=put({i,type:'talk',title,time:end.time||'이전',text})
   if(round){
    round.journalId=key
    if(!round.closed)round.journalTurns=turns.map(({say,reply})=>({say,reply,preset:false}))
   }
  }
  if(past.length)save()
 }
 function finishCall(c){
  if(!c.start)return ''
  if(c.round.journalId)return c.round.journalId
  const i=c.i
  const quote=c.emergency?emergencies.find(t=>t[0]===i)[3]:scenes[i].call
  return put({type:'phone',i,title:c.emergency?'비상 내선':'내선 통화',text:staff[i].name+'에게 '+(c.emergency?'비상 내선으로 ':'')+'전화를 걸었다. '+subject(i)+' “'+clean(quote)+'”라고 말했다.'})
 }
 function momentEntry(j,op,idx){
  const p=posts[j],i=p.i,person=staff[i].name
  const key=op+'-'+j+(op==='comment'?'-'+idx:'')
  if((op==='like'&&!state.liked.includes(j))||(op==='mark'&&!state.saved.includes(j))){
   remove(new Set([key]));save();return
  }
  const comment=op==='comment'?clean(state.comments[j][idx]):''
  const [title,verb]={
   like:['좋아요','에 좋아요를 눌렀다.'],mark:['게시물 저장','을 저장했다.'],
   comment:['댓글','에 “'+comment+'”라는 댓글을 남겼다.'],
   view:['게시물 보기','을 읽었다.'],story:['스토리','를 봤다.']
  }[op]
  const text='모먼트에서 '+person+'의 '+(op==='story'?'스토리':'게시물')+verb+' 글에는 “'+clean(p.text)+'”라고 적혀 있었다.'
  put({type:'moment',i,title,text,post:j,commentIndex:op==='comment'?idx:undefined},key);save()
  return key
 }
 function deleteComment(j,idx){
  const k='comment-'+j+'-'+idx
  remove(new Set([k]))
  rows().forEach(a=>{
   if(a.post===j&&a.commentIndex>idx){
    const selected=chosen.delete(a.id)
    a.id='comment-'+j+'-'+(--a.commentIndex)
    if(selected)chosen.add(a.id)
   }
  })
 }
 // 피드 전체 노출이나 화면 갱신은 방문으로 세지 않는다.
 function visit(){
  if(lastPage===route)return
  lastPage=route
  let entry,key
  if(app==='web'&&sub==='read'){
   const j=id(arg,articles.length)
   key='news-'+j;entry={title:articles[j].title,text:'인터넷에서 '+reports[j]+' 기사를 읽었다.',image:articles[j].img}
  }else if(app==='web'&&sub==='wiki'){
   const j=id(arg,species.length),[name,age]=species[j]
   key='wiki-'+j;entry={title:'공존백과 · '+name,text:'공존백과에서 '+name+'의 특징과 수명('+age+')을 살펴봤다.'}
  }else if(app==='web'&&sub==='site'&&(+arg===0||+arg===1)){
   const title=+arg?'마르센 재단':'헤이븐'
   key='site-'+(+arg);entry={title,text:title+' 홈페이지에서 '+(+arg?'재단의 헤이븐 운영과 이동 지원 사업':'입소자의 생활과 사생활 보호 원칙')+'에 대해 읽었다.'}
  }else if(app==='gallery'&&sub==='view'){
   const j=id(arg,places.length),period=['day','sun','night'].includes(last)&&!(j>=36&&last==='sun')?last:'day'
   const artId=placeArt(j,period)
   key='photo-'+artId;entry={title:places[j],image:artId,text:'헤이븐 갤러리에서 '+places[j]+' 사진'+(period==='day'?'':period==='sun'?'(해질녘)':'(야간)')+'을 봤다.'}
  }else if(app==='haven'&&sub==='who'){
   const i=id(arg),p=staff[i]
   key='who-'+i;entry={i,title:'직원 프로필',text:'헤이븐 앱에서 '+p.role+' '+p.name+'의 프로필을 보며 종족과 능력, 취미를 살펴봤다.'}
  }else if(app==='moment'&&sub==='post'){
   momentEntry(id(arg,posts.length),'view');return
  }
  if(entry&&!find(key)){put({type:app,...entry},key);save()}
 }
 const label=a=>a.i!=null?staff[a.i].name+' · '+a.title:a.title
 const selected=()=>rows().filter(a=>chosen.has(a.id))
 const sentence=(entries,full=true)=>entries.length?(full?command+' ':'')+entries.map(a=>a.text).join(' '):''
 function resumeBtn(id){
  if(!id||!find(id))return ''
  return action('journal/one/'+id,icon('copy',16)+'본편에서 이어하기','jContinue')
 }
 function postButton(j){
  const entry=rows().findLast(a=>a.post===j)
  if(!entry)return ''
  return '<div class="jSocial">'+resumeBtn(entry.id)+'</div>'
 }
 function phoneEnd(id){
  if(!find(id)||modal.open)return
  const el=$('#toast')
  el.innerHTML='통화 종료 '+resumeBtn(id);el.classList.add('show')
  clearTimeout(timer);timer=setTimeout(()=>{el.classList.remove('show');el.textContent=''},9000)
 }


 const buttons=(entries,mode='page')=>{
  const n=entries.length
  return `<div class="jButtons">
   <button data-do="journal/copy/${mode}" class="primary" ${n?'':'disabled'}>${icon('copy',18)}${mode==='page'?(n===1?'1개 복사':n?n+'개 한 번에 복사':'선택한 기록 복사'):'단축어와 함께 복사'}</button>
   <button data-do="journal/plain/${mode}" class="ghost" ${n?'':'disabled'}>내용만 복사</button>
  </div>`
 }
 function preview(entries,mode='page'){
  const s=sentence(entries),main=mode==='page'
  return `<div class="jHead"><strong>${main?'복사할 내용':'미리보기'}</strong><span>${s.length.toLocaleString('ko-KR')}자</span>
   ${main&&s?action('journal/preview','크게 보기','jLink'):''}</div>
   ${s?`<div class="jPaper" tabindex="0" aria-label="복사할 내용"><b>${command}</b> ${esc(sentence(entries,false))}</div>`:
    `<div class="jPaper jHint"><b>${command}</b> <span>기록을 선택하면 여기에 시간순으로 표시돼요.</span></div>`}
   ${buttons(entries,mode)}`
 }
 function filters(){
  return Object.keys({all:1,...types}).map(k=>`<button type="button" data-do="journal/filter/${k}" aria-pressed="${k===filter}">${types[k]||'전체'}</button>`).join('')
 }
 function list(){
  const word=term.toLowerCase().replace(/\s+/g,'')
  shown=rows().filter(a=>(filter==='all'||a.type===filter)&&(!word||(label(a)+a.text).toLowerCase().replace(/\s+/g,'').includes(word))).reverse()
  return shown.map(a=>`<label class="jItem" data-id="${a.id}">
    <input type="checkbox" value="${a.id}" aria-label="${esc(label(a))} 선택" ${chosen.has(a.id)?'checked':''}>
    <span class="jFace">${a.i!=null?avatar(a.i,44):a.image?img(a.image):appIcon(a.type)}${a.i!=null||a.image?appIcon(a.type):''}</span>
    <span class="jBody"><span class="jMeta"><span>${types[a.type]}</span><time>${esc(a.time)}</time></span>
     <strong>${esc(label(a))}</strong><span class="jCopy">${esc(a.text)}</span></span>
   </label>`).join('')||`<div class="jNo">${icon('search',27)}<p>일치하는 활동이 없어요.</p>${action('journal/reset','전체 기록 보기','ghost')}</div>`
 }
 function bar(){
  const n=chosen.size,all=shown.length&&shown.every(a=>chosen.has(a.id))
  return `<div>${shown.length&&(!all||n!==shown.length)?action('journal/all',all?'결과 선택 해제':filter==='all'&&!term?'전체 선택':'결과 전체 선택','jLink'):''}
   <span aria-live="polite">${n?'선택 '+n+'개':'총 '+shown.length+'개'}</span></div>
   <div>${n?action('journal/clear','모두 해제','jMuted')+action('journal/trash','선택 삭제','jWarn'):''}</div>`
 }
 const helpBtn=(mode='page')=>action('journal/help/'+mode,icon('guide',17)+'이용 방법','jHelp')
 function page(){
  const empty=`<div class="jEmpty">
   <div class="jBook">${appIcon('activity')}</div>
   <h2>첫 활동을 기다리고 있어요</h2>
   <p>메시지를 보내거나 기사를 읽어 보세요.<br>이곳에서 원하는 기록만 골라 본편으로 이어갈 수 있어요.</p>
   <div class="jShortcuts">${['talk','phone','moment','web'].map(k=>go(k,appIcon(k)+apps[k])).join('')}</div>
   <div class="jPrivate">${icon('lock',15)}기록은 이 브라우저에만 저장돼요.</div></div>`
  return win(rows().length?`<div class="jGrid">
   <section class="jLeft">
    <div class="jToolbar"><label class="jSearch">${icon('search',18)}<input type="search" id="jQuery" placeholder="이름이나 내용 검색" value="${esc(term)}" aria-label="활동 검색" maxlength="100" autocomplete="off"></label>
     <label class="jChoose"><select id="jApp" aria-label="기록 종류">${Object.entries({all:'모든 앱',...types}).map(([k,title])=>`<option value="${k}" ${filter===k?'selected':''}>${title}</option>`).join('')}</select>${icon('down',14)}</label>
     <nav aria-label="기록 종류" id="jKinds">${filters()}</nav></div>
    <div id="jList">${list()}</div><div id="jControl">${bar()}</div>
   </section>
   <aside class="jRight"><div class="jLetter">
    <div class="jMast"><span>${crest}</span><div><strong>본편에서 이어하기</strong><small>선택한 활동을 시간순으로 묶어요.</small></div></div>
    <section id="jOutput">${preview(selected())}</section>
    <p class="jTip">복사한 글을 크랙 채팅창에 붙여 넣어 주세요. 단축어를 먼저 불러왔다면 <b>내용만 복사</b>를 사용하세요.</p>
    <div class="jPrivate">${icon('lock',15)}이 브라우저에만 저장돼요.</div>
   </div></aside>
  </div>`:empty,'활동 기록','',helpBtn())
 }
 function update(relist){
  if(relist){
   $('#jList').innerHTML=list()
   $('#jList').scrollTop=0
  }
  $('#jControl').innerHTML=bar()
  $('#jOutput').innerHTML=preview(selected())
 }
 const sync=()=>{
  $$('#jList input').forEach(b=>b.checked=chosen.has(b.value))
  update(false)
 }
 function openPreview(entries,single=false){
  if(!entries.length){toast('먼저 활동을 선택해 주세요.');return}
  copyRows=entries
  popup('본편에서 이어하기',`<div class="jPopup">${preview(entries,'popup')}
   <p>복사한 글을 크랙 채팅창에 붙여 넣어 주세요. 단축어를 먼저 선택했다면 내용만 복사하세요.</p>
   <div class="jMore">${single?action('journal/collect',icon('grid',16)+'다른 기록과 함께 고르기','jLink'):''}${helpBtn('popup')}</div></div>`)
 }
 function help(mode){
  const button=mode==='popup'?'<b>단축어와 함께 복사</b>':'<b>1개 복사</b> 또는 <b>한 번에 복사</b>'
  popup('활동 기록 이용 방법',`<div class="jSetup"><ol>
   <li>본편에 반영할 활동을 골라 주세요. 여러 개를 선택해도 돼요.</li>
   <li>내용을 확인하고 ${button}를 누르세요.</li>
   <li>크랙에서 이어가던 채팅을 열고, 입력창에 그대로 붙여 넣은 뒤 전송하세요.</li>
   </ol>
   <p>크랙에서 <b>${command}</b>을 먼저 선택했다면 <b>내용만 복사</b>를 눌러 단축어 뒤에 붙여 넣으세요.</p></div>`)
 }
 async function copy(text){
  if(!text)return
  try{
   await navigator.clipboard.writeText(text)
  }catch{
   popup('직접 복사하기',`<div class="jPopup"><p>아래 글을 길게 누르거나 Ctrl+C로 복사해 주세요.</p><textarea aria-label="직접 복사할 내용" readonly id="jFallback" rows="7">${esc(text)}</textarea>${action('journal/select','전체 선택','ghost')}</div>`)
   const area=$('#jFallback')
   area.focus();area.select();area.setSelectionRange(0,text.length)
   try{if(!document.execCommand('copy'))return}catch{return}
  }
  if(modal.open)hideDialog()
  toast('복사했어요. 크랙 채팅창에 붙여 넣어 주세요.')
 }
 function reset(){chosen.clear();filter='all';term='';copyRows=[];shown=[];lastPage=''}
 function handle(k,v){
  switch(k){
   case 'help': help(v);break
   case 'one': openPreview(rows().filter(a=>a.id===v),true);break
   case 'preview': openPreview(selected());break
   case 'collect':
    copyRows.forEach(a=>chosen.add(a.id));term='';filter='all';nav('activity');break
   case 'copy':case 'plain': copy(sentence(v==='popup'?copyRows:selected(),k==='copy'));break
   case 'select':{const area=$('#jFallback');area.focus();area.select();area.setSelectionRange(0,area.value.length);break}
   case 'reset':case 'filter':
    filter=k==='reset'?'all':v
    if(k==='reset'){term='';$('#jQuery').value=''}
    $('#jApp').value=filter
    $$('#jKinds button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do==='journal/filter/'+filter)))
    update(true);break
   case 'all':{
    const all=shown.every(a=>chosen.has(a.id))
    shown.forEach(a=>all?chosen.delete(a.id):chosen.add(a.id));sync();break
   }
   case 'clear':chosen.clear();sync();break
   case 'trash':
    popup('선택한 기록 '+chosen.size+'개를 지울까요?',`<p>활동 기록 앱에서만 삭제돼요. 원래 대화, 통화 내역, 댓글은 그대로 남아요.</p><div class="links">${action('dismiss','취소','ghost')}${action('journal/delete','기록 삭제','primary')}</div>`);break
   case 'delete':
    remove(new Set(chosen));save();hideDialog();reset();render(true);toast('선택한 활동을 지웠어요.');break
  }
 }
 document.addEventListener('change',e=>{
  const b=e.target
  if(b.id==='jApp'){handle('filter',b.value);return}
  if(b.matches('#jList input[type=checkbox]')){
   if(b.checked)chosen.add(b.value);else chosen.delete(b.value)
   update(false)
  }
 })
 document.addEventListener('input',e=>{
  if(e.target.id==='jQuery'){term=e.target.value;update(true)}
 })
 return {page,importChats,visit,handle,reset,recordTalk,finishCall,phoneEnd,momentEntry,deleteComment,postButton,resumeBtn}
})()
