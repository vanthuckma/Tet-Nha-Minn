'use strict';
const D=window.TET;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='tet-nha-minh-2027-v1';
const DRAFT_KEY=KEY+'-card-draft';
const defaults=()=>({name:'',pool:[{type:'wish',value:'Chúc bạn năm mới may mắn, bình an và hạnh phúc!'},{type:'money',value:'20000'},{type:'money',value:'50000'},{type:'gift',value:'Một bữa ăn ngon cùng cả nhà'},{type:'wish',value:'Chúc bạn vạn sự như ý, mỗi ngày một niềm vui!'},{type:'gift',value:'Một chuyến đi chơi cùng gia đình'},{type:'money',value:'10000'},{type:'wish',value:'Chúc bạn mạnh khỏe, an khang và luôn mỉm cười!'},{type:'gift',value:'Một cái ôm thật ấm áp'}],history:[],tasks:D.tasks.map((t,i)=>({id:'t'+i,text:t,done:false})),album:[],fortunes:[],favorites:[],decor:[],luckyRound:null,luckySound:false,members:[]});
// Validate local data before rendering. Save complete snapshots.
let storedRaw=null, saved=null;
try{storedRaw=localStorage.getItem(KEY);saved=JSON.parse(storedRaw||'null')}catch{}
let S=StateCore.normalize(saved,defaults(),L);
let committedState=StateCore.copy(S);
function setState(next){S=next;committedState=StateCore.copy(next)}
function save(next=S){
    try{
        const existing=localStorage.getItem(KEY);
        if(existing!==storedRaw){
            storedRaw=existing;
            let raw=null;try{raw=JSON.parse(existing||'null')}catch{}
            setState(StateCore.normalize(raw,defaults(),L));
            toast('Dữ liệu vừa thay đổi ở tab khác. Hãy thử lại.');
            return false;
        }
        const encoded=JSON.stringify(next);
        localStorage.setItem(KEY,encoded);
        storedRaw=encoded;setState(next);
        return true;
    }catch{
        S=StateCore.copy(committedState);
        toast('Không thể lưu dữ liệu. Hãy kiểm tra bộ nhớ hoặc sao lưu và thử lại.');
        return false;
    }
}
window.addEventListener('storage',event=>{
    if(event.key!==KEY&&event.key!==null)return;
    try{
        storedRaw=localStorage.getItem(KEY);
        let raw=null;try{raw=JSON.parse(storedRaw||'null')}catch{}
        setState(StateCore.normalize(raw,defaults(),L));groupDraft=null;selectedEnvelope=null;selectedRoundId=null;
        if(document.querySelector('#dialog')?.open)document.querySelector('#dialog').close();
        render();toast('Đã nhận thay đổi dữ liệu từ tab khác.');
    }catch{}
});
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const BRAND='Tết Nhà Minn';
const pages=[['home','⌂','Trang chủ'],['lucky','🧧','Lì xì đầu năm'],['wishes','💌','Thiệp & lời chúc'],['sumvay','🏮','Xuân Sum Vầy'],['tree','🌼','Cây lộc xuân'],['games','🎲','Trò chơi Tết'],['explore','📖','Văn hóa & ẩm thực'],['kids','🐐','Bé đón Tết'],['family','🏡','Tết gia đình'],['calendar','📅','Lịch Tết'],['music','♫','Nhạc & video xuân'],['settings','⚙','Cài đặt'],['prepare','🎁','Chuẩn bị bao'],['history','▤','Lộc đã nhận']];
let route='home', exploreTab='culture', kidsTab='cards', kid=0, storyPage=0, storyIndex=0, familyTab='tasks', game='menu', quizIndex=0, quizScore=0, quizAnswered=null, quizQueue=[], memory=[], flips=[], moves=0, lock=false, sequence=[], gameToken=0, treePicked=false;
const cats=Object.keys(D.wishes);
const defaultWish=()=>({cat:cats[0],index:0,recipient:'',sender:'',message:D.wishes[cats[0]][0],theme:'gold',heading:'Chúc mừng năm mới'});
let draftRaw=null;try{draftRaw=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null')}catch{}
let wish=StateCore.normalizeDraft(draftRaw,defaultWish(),D.wishes,Object.keys(cardThemes));
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(wish))}catch{}}
const formatPrize=p=>p.type==='money'?Number(p.value).toLocaleString('vi-VN')+' ₫':p.value;
const prizeLabel=p=>p.type==='money'?'Lì xì tiền':p.type==='gift'?'Quà hiện vật / trải nghiệm':'Lời chúc';
const shortLabels={home:'Trang chủ',lucky:'Lì xì',wishes:'Thiệp',sumvay:'Sum vầy',games:'Chơi',family:'Gia đình'};
const navActive=k=>route===k||k==='lucky'&&['prepare','history'].includes(route);
const nav=(p,short=false)=>`<a class="${short?'':'nav-link'} ${(route===p[0]||p[0]==='lucky'&&['prepare','history'].includes(route))?'active':''}" href="#${p[0]}" ${(route===p[0]||p[0]==='lucky'&&['prepare','history'].includes(route))?'aria-current="page"':''}><span class="nav-icon">${p[1]}</span><span>${short?(shortLabels[p[0]]||p[2]):p[2]}</span></a>`;
function drawNav(){const pick=keys=>keys.map(k=>nav(pages.find(p=>p[0]===k))).join('');const mainKeys=['home','lucky','wishes','sumvay','games','tree'],moreKeys=['explore','kids','family','calendar','music','settings'];$('#sidebar').innerHTML=`<a class="brand" href="#home"><img src="./assets/icon.svg" alt=""><div><strong>${BRAND}</strong><small>XUÂN SUM VẦY · 2027</small></div></a>${pick(mainKeys)}<div class="nav-section">CÙNG GIA ĐÌNH</div>${pick(moreKeys)}<div class="side-bottom"><b>❋ Xuân Đinh Mùi 2027</b><br>Tết là để sum vầy.</div>`;const moreActive=![...['home','lucky','wishes','sumvay']].some(navActive);$('#bottom').innerHTML=['home','lucky','wishes','sumvay'].map(k=>nav(pages.find(p=>p[0]===k),true)).join('')+`<button type="button" class="${moreActive?'active':''}" data-action="more-menu" aria-haspopup="dialog"><span class="nav-icon">☰</span><span>Thêm</span></button>`}
function moreMenu(){modal('Tất cả tính năng',`<div class="more-grid">${pages.filter(p=>!['home','prepare','history'].includes(p[0])).map(p=>`<a class="more-item ${navActive(p[0])?'active':''}" href="#${p[0]}" data-close-dialog><span>${p[1]}</span><b>${p[2]}</b></a>`).join('')}</div><p class="muted" style="text-align:center;margin-top:14px">${BRAND} · Xuân Sum Vầy · v${TetRelease.VERSION}</p>`)}
function go(r){if(route===r){render();return}location.hash=r}
function head(title,desc){return `<div class="page-head"><a class="back" href="#home">‹ Trang chủ</a><h1>${title}</h1><p>${desc}</p></div>`}
function tile(r,emoji,title,desc){return `<a class="tile" href="#${r}"><span class="symbol">${emoji}</span><h3>${title}</h3><p>${desc}</p></a>`}
function btn(action,label,cls='',extra=''){return `<button class="btn ${cls}" data-action="${action}" ${extra}>${label}</button>`}
function tabs(items,current,action){return `<div class="tabs">${items.map(([k,t])=>`<button class="tab ${k===current?'active':''}" data-action="${action}" data-value="${k}" aria-pressed="${k===current}">${t}</button>`).join('')}</div>`}
function countdown(){return `<div class="countdown"><div class="count-label"><span class="moon">❋</span><div><b id="count-title">Cùng đếm ngược đến Tết</b><p>06.02.2027 · Mùng 1 tháng Giêng</p></div></div><div class="timer">${['Ngày','Giờ','Phút','Giây'].map((x,i)=>`<div class="time-unit"><strong id="time-${i}">00</strong><small>${x}</small></div>`).join('<span>:</span>')}</div></div>`}
function home(){return `<section class="hero"><div class="hero-copy"><div class="eyebrow">Xuân Đinh Mùi · 2027</div><h1>Xuân sum vầy,<br>cả nhà về.</h1><p>${S.name?'Chào '+esc(S.name)+'! ':''}Mở lì xì, gửi thiệp, chúc Tết từng người thân và lưu lại khoảnh khắc đoàn viên cùng Dê Bông.</p><a class="btn" href="#lucky">Mở lì xì đầu xuân →</a></div></section>${countdown()}<div class="section-head"><h2>Niềm vui đầu năm</h2></div><div class="feature-grid"><a class="feature red" href="#lucky"><div><h2>Hái lộc, mở lì xì</h2><p>Chọn bao đỏ và nhận một bất ngờ từ gia đình.</p><span class="action">Mở bao ngay →</span></div><div class="feature-art"><div class="env-art second">✿</div><div class="env-art">福</div></div></a><a class="feature gold" href="#wishes"><div><h2>Gửi lời yêu thương</h2><p>Thiệp xuân mang dấu ấn riêng, gửi người mình thương.</p><span class="action">Tạo thiệp →</span></div><div class="feature-art"><div class="card-art card-art-new"><img src="./assets/card-peach.webp" alt=""><b>Chúc xuân<br>an lành</b></div></div></a></div>${sumVayHomeCard()}<div class="section-head"><h2>Tết trong nhà mình</h2></div><div class="tile-grid">${tile('sumvay','🏮','Xuân Sum Vầy','Chúc Tết từng người thân')}${tile('tree','🌼','Cây lộc xuân','Lời chúc bình an, yêu thương')}${tile('games','🎲','Chơi Tết','Cả nhà cùng vui')}${tile('kids','🐐','Bé đón Tết','Truyện, thơ và khám phá')}${tile('explore','🍃','Tết Việt','Phong tục và món ngon')}${tile('calendar','📅','Lịch Tết','Mốc Tết Việt Nam & Nhật Bản')}${tile('family','🏡','Góc gia đình','Chuẩn bị Tết, lưu ảnh')}${tile('music','♫','Nhạc & video xuân','Nghe nhạc, xem video từ máy')}</div><div class="banner-note"><span class="symbol">💛</span><div><h3>Tết gần, dù nhà xa</h3><p>Ở Việt Nam hay Nhật Bản, một lời hỏi thăm cũng mang mùa xuân về nhà.</p></div></div>`}
function wishes(){return cardScreen()}
function sumVayHomeCard(){const st=SumVayCore.stats(S.members);return `<a class="sv-home" href="#sumvay"><span class="sv-home-icon">🏮</span><div><b>Xuân Sum Vầy</b><p>${st.total?`Đã chúc Tết ${st.wished}/${st.total} người · lì xì ${st.lixi}/${st.total}`:'Lập danh sách người thân để chúc Tết, lì xì và hỏi thăm đủ cả nhà.'}</p></div><span class="sv-home-go">→</span></a>`}
function syncPreview(){return updateCardPreview()}
function tree(){return head('Cây lộc xuân','Hái một lộc nhỏ, gieo một ý nghĩ tốt đẹp cho ngày mới.')+`<div class="split"><section class="panel"><div class="tree"><div class="tree-shape">🌳</div><div class="tree-ornaments">${Array.from({length:8},(_,i)=>`<button data-action="pick-fortune" data-id="${i}" aria-label="Hái lộc ${i+1}">🧧</button>`).join('')}</div><p>Chạm vào một bao để hái lộc</p></div></section><section class="panel"><h2>Lộc đã hái</h2>${S.fortunes.length?S.fortunes.slice(0,12).map(f=>`<div class="history-item"><div><b>${esc(f[0])}</b><p>${esc(f[1])}</p></div></div>`).join(''):'<p class="empty">Cây lộc đang chờ bạn.</p>'}</section></div>`}
const gameTiles=[['memory','🧠','Lật thẻ ngày Tết','Tìm 6 cặp hình giống nhau'],['quiz','💡','Đố vui Tết Việt','10 câu mỗi lượt · kho '+D.quiz.length+' câu'],['sequence','🍃','Gói bánh chưng','Xếp các bước theo thứ tự'],['decorate','🌼','Trang trí cây xuân','Treo hoa, đèn và bao lì xì']];
const steps=['Chuẩn bị lá và nguyên liệu','Xếp lá vào khuôn','Cho nếp, đậu xanh và nhân','Gấp lá, buộc lạt','Nhờ người lớn nấu bánh'];
function startGame(g){gameToken++;game=g;lock=false;if(g==='memory'){memory=shuffle(['🌼','🧧','🍃','🐐','🏮','🍊'].flatMap((x,i)=>[{x,i,found:false},{x,i,found:false}]));flips=[];moves=0}if(g==='quiz'){quizQueue=D.quizRound(shuffle);quizIndex=0;quizScore=0;quizAnswered=null}if(g==='sequence'){sequence=[];sequenceOrder=shuffle(steps.map((_,i)=>i))}render()}
let sequenceOrder=[];
function games(){let html=head('Chơi Tết cùng nhau','Những trò chơi nhỏ, không áp lực, vui cho cả người lớn và em bé.');if(game==='menu')return html+`<div class="feature-grid">${gameTiles.map(([k,i,t,d])=>`<button class="tile" data-action="start-game" data-value="${k}"><span class="symbol">${i}</span><h2>${t}</h2><p>${d}</p></button>`).join('')}</div>`;html+=`<div class="row between" style="margin-bottom:14px">${btn('game-menu','‹ Chọn trò khác','secondary small')}${btn('restart-game','Chơi lại','outline small')}</div>`;if(game==='memory')return html+`<section class="panel"><h2>Lật thẻ ngày Tết</h2><p>${memory.filter(c=>c.found).length/2}/6 cặp · ${moves} lượt lật</p><div class="memory-grid">${memory.map((c,i)=>`<button class="memory-card ${c.found?'matched':flips.includes(i)?'revealed':''}" data-action="flip" data-id="${i}" ${c.found?'disabled':''} aria-label="${c.found||flips.includes(i)?c.x:'Thẻ '+(i+1)}">${c.found||flips.includes(i)?c.x:'✿'}</button>`).join('')}</div>${memory.every(c=>c.found)?'<div class="notice">🎉 Tuyệt vời! Bạn đã tìm đủ 6 cặp.</div>':''}</section>`;if(game==='quiz'){let q=quizQueue[quizIndex];return html+`<section class="panel"><h2>Đố vui Tết Việt</h2>${q?`<p>Câu ${quizIndex+1}/${quizQueue.length} · Đúng ${quizScore}</p><div class="progress"><span style="width:${quizIndex/quizQueue.length*100}%"></span></div><div class="quiz-question">${esc(q[0])}</div>${q[1].map((a,i)=>`<button class="quiz-choice ${quizAnswered!==null?(i===q[2]?'correct':i===quizAnswered?'wrong':''):''}" data-action="quiz-answer" data-id="${i}" ${quizAnswered!==null?'disabled':''}>${esc(a)}</button>`).join('')}${quizAnswered!==null?`<div class="notice">${esc(q[3])}</div>${btn('quiz-next','Câu tiếp theo →')}`:''}`:`<div class="result"><div class="large-symbol">🏆</div><h2>${quizScore}/${quizQueue.length}</h2><p>Hoàn thành! Cùng Dê Bông học thêm điều mới nhé.</p></div>`}</section>`};if(game==='sequence')return html+`<section class="panel"><h2>Gói bánh chưng</h2><p>Chọn từng bước đúng theo thứ tự.</p><div class="progress"><span style="width:${sequence.length/steps.length*100}%"></span></div>${sequenceOrder.map(i=>`<button class="sequence-step ${sequence.includes(i)?'done':''}" data-action="sequence" data-id="${i}" ${sequence.includes(i)?'disabled':''}>${sequence.includes(i)?'✓ '+(sequence.indexOf(i)+1)+'. ':''}${steps[i]}</button>`).join('')}${sequence.length===steps.length?'<div class="notice">🎉 Bánh chưng đã sẵn sàng! Bé nhớ luôn có người lớn giúp nấu bánh.</div>':''}</section>`;return html+`<section class="panel"><h2>Trang trí cây xuân</h2><div class="tree"><div class="tree-shape">🌳</div><div class="ornaments">${S.decor.join(' ')}</div><div class="tree-ornaments">${['🌸','🌼','🏮','🧧','🍊','⭐'].map(x=>`<button data-action="decorate" data-value="${x}">${x}</button>`).join('')}</div></div><div class="row" style="margin-top:14px">${btn('clear-decor','Trang trí lại','secondary')}${btn('decorate-done','Hoàn thành')}</div></section>`}
// Original illustrated scenes used only for matching themes.
const sceneNames={
    culture:{0:'lixi',1:'cake',2:'flowers',6:'family',10:'lion',14:'flowers',19:'market'},
    recipes:{0:'cake',1:'cake'},
    kids:{0:'flowers',1:'flowers',2:'lixi',3:'cake',4:'cake',7:'lixi',9:'lion',11:'family',12:'flowers'},
    stories:{0:'cake',1:'family',4:'lixi',5:'flowers',6:'cake',7:'lixi',8:'market'},
    poems:{0:'flowers',1:'lixi',2:'cake',3:'lion',4:'family',5:'flowers',6:'flowers',10:'cake'}
};
function scene(kind,i,cls=''){
    const image=sceneNames[kind]?.[i];
    return image?`<img class="tet-illustration ${cls}" src="./assets/tet-${image}.webp" alt="" loading="lazy" decoding="async">`:'';
}
function explore(){const lists=exploreTab==='culture'?D.culture:D.recipes;return head('Tết Việt','Khám phá phong tục ba miền và những món ăn làm nên ký ức ngày xuân.')+tabs([['culture','Phong tục'],['recipes','Món ngon']],exploreTab,'explore-tab')+`<div class="cultural-grid">${lists.map((v,i)=>`<button class="learn-item" data-action="explore-detail" data-id="${i}">${scene(exploreTab,i)||`<span class="symbol">${v[0]}</span>`}<h3>${esc(v[1])}</h3><p>${exploreTab==='culture'?esc(v[2].split('. ')[0].replace(/\.$/,''))+'.':esc(v[2])}</p></button>`).join('')}</div>`}
function kids(){let html=head('Bé đón Tết','Học qua hình ảnh, câu chuyện và những câu thơ ngắn cùng bố mẹ.')+tabs([['cards','Thẻ khám phá'],['stories','Truyện Tết'],['poems','Thơ xuân']],kidsTab,'kids-tab');if(kidsTab==='cards'){let v=D.kids[kid];return html+`<section class="panel"><div class="kids-card">${scene("kids",kid,"kids-illustration")||`<div class="big">${v[0]}</div>`}<h2>${esc(v[1])}</h2><p>${esc(v[2])}</p><div class="notice">${esc(v[3])}</div>${btn('speak-kid','🔊 Nghe đọc','secondary')}</div><div class="row between" style="margin-top:16px">${btn('kid-prev','‹ Trước','outline')}<span class="muted">${kid+1}/${D.kids.length}</span>${btn('kid-next','Tiếp →')}</div></section>`};let list=kidsTab==='stories'?D.stories:D.poems;return html+`<div class="cultural-grid">${list.map((v,i)=>`<button class="learn-item" data-action="read-kids" data-id="${i}">${scene(kidsTab,i)||`<span class="symbol">${v[0]}</span>`}<h3>${esc(v[1])}</h3><p>${kidsTab==='stories'?v[2].length+' đoạn · đọc cùng bé':'Thơ ngắn · đọc cùng bé'}</p></button>`).join('')}</div>`}
function family(){let html=head('Góc gia đình','Chuẩn bị Tết, lưu giữ những khoảnh khắc đẹp ngay trên thiết bị của bạn.')+tabs([['tasks','Việc cần làm'],['album','Album kỷ niệm']],familyTab,'family-tab');if(familyTab==='tasks'){let done=S.tasks.filter(t=>t.done).length;return html+`<section class="panel"><div class="row between"><h2>Chuẩn bị Tết</h2><span class="pill">${done}/${S.tasks.length} hoàn thành</span></div><div class="progress"><span style="width:${S.tasks.length?done/S.tasks.length*100:0}%"></span></div>${S.tasks.map((t,i)=>`<div class="task ${t.done?'done':''}"><input type="checkbox" data-task="${i}" id="task-${i}" ${t.done?'checked':''}><label for="task-${i}">${esc(t.text)}</label><button data-action="delete-task" data-id="${i}" aria-label="Xóa việc">×</button></div>`).join('')}<div class="row" style="margin-top:16px"><input class="text" id="new-task" maxlength="100" placeholder="Thêm một việc cho cả nhà" style="flex:1;min-width:150px;width:auto">${btn('add-task','+ Thêm')}</div></section>`};return html+`<section class="panel"><h2>Album Tết nhà mình</h2><p>Ảnh được thu nhỏ và lưu cục bộ (tối đa 12 ảnh), không tải lên mạng. Hãy giữ bản gốc ở máy.</p><div class="field"><label for="album-input">Thêm ảnh gia đình</label><input id="album-input" type="file" accept="image/*" ${S.album.length>=12?'disabled':''}></div><div class="album-grid">${S.album.map((a,i)=>`<div class="album-photo"><img src="${esc(a)}" alt="Kỷ niệm Tết ${i+1}"><button data-action="delete-photo" data-id="${i}" aria-label="Xóa ảnh">×</button></div>`).join('')}</div>${!S.album.length?'<p class="empty">Chưa có ảnh. Lưu lại khoảnh khắc đầu tiên nhé!</p>':''}</section>`}
function calendar(){return head('Lịch Tết 2027','Những mốc quan trọng của mùa xuân Đinh Mùi theo lịch Việt Nam.')+countdown()+`<section class="panel"><h2>Việt Nam & Nhật Bản</h2><div class="clock-grid"><div class="clock"><small>🇻🇳 Việt Nam</small><b id="clock-vn">--:--</b></div><div class="clock"><small>🇯🇵 Nhật Bản</small><b id="clock-jp">--:--</b></div></div><p class="muted">Giao thừa Việt Nam: 00:00 ngày 06/02/2027; tại Nhật Bản là 02:00 cùng ngày.</p></section><section class="panel"><h2>Mốc thời gian</h2>${D.calendar.map(d=>`<div class="date-row"><div class="date-box">${d[0]}</div><div><small class="muted">${esc(d[1])}</small><h3>${esc(d[2])}</h3><p>${esc(d[3])}</p></div></div>`).join('')}</section>`}

function music(){return mediaScreen()}
function settings(){return head('Cài đặt','Cá nhân hóa và lưu trữ dữ liệu trên thiết bị này. Phiên bản '+TetRelease.VERSION+'.')+`<div class="split"><section class="panel"><h2>🧧 Lucky Lì Xì</h2><p>Thay đổi mệnh giá, số lượng bao, hiện vật hoặc lời chúc trong phần Chuẩn bị bao.</p><a href="#prepare" class="btn" style="margin-top:14px">Chuẩn bị bao</a></section><div><section class="panel"><h2>Cá nhân hóa</h2><div class="field"><label for="family-name">Tên gọi của bạn</label><input id="family-name" maxlength="40" value="${esc(S.name)}" placeholder="Ví dụ: Nhà Thực"></div>${btn('save-name','Lưu tên')}</section><section class="panel"><h2>Dùng khi offline</h2><p id="offline-state">Đang kiểm tra khả năng lưu ứng dụng…</p><div class="notice">iPhone: mở bằng Safari → Chia sẻ → Thêm vào MH chính. Mở ứng dụng một lần khi có mạng và chờ báo đã sẵn sàng offline. Android/Chrome: menu → Cài đặt ứng dụng hoặc thêm vào màn hình chính.</div>${btn('offline-check','Kiểm tra offline','secondary')}${btn('install','Cài ứng dụng','outline','id="app-install"')}${btn('app-update','Cập nhật phiên bản','outline','id="app-update" hidden')}</section><section class="panel"><h2>Dữ liệu của bạn</h2><p>Không tài khoản, không quảng cáo. Tiến độ, lời chúc, ảnh, nhạc/video và lịch sử lưu cục bộ; xóa dữ liệu trình duyệt sẽ làm mất chúng. Bản sao lưu JSON không chứa nhạc/video.</p><div class="row" style="margin-top:13px">${btn('export-data','Sao lưu JSON','secondary')}${btn('reset-data','Đặt lại dữ liệu','outline')}</div><div class="field"><label for="backup-input">Khôi phục từ bản sao lưu</label><input type="file" id="backup-input" accept=".json,application/json"></div></section></div></div>`}
function render(){drawNav();const f={home,sumvay:sumVayScreen,lucky:luckyScreen,prepare:prepareScreen,history:historyScreen,wishes,tree,games,explore,kids,family,calendar,music,settings}[route]||home;$('#main').innerHTML=f();document.body.dataset.route=route;if(route==='prepare')setupSummary(groups());if(route==='wishes')syncPreview();if(route==='music'){loadMediaLibrary();loadFolderMedia()}tick();if(route==='settings'){refreshPwaUI();checkOffline()}}

function tick(){let delta=Math.max(0,Date.parse(D.event)-Date.now());let seconds=Math.floor(delta/1000);let ns=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];ns.forEach((v,i)=>{let e=$('#time-'+i);if(e)e.textContent=String(v).padStart(2,'0')});if(delta===0&&$('#count-title'))$('#count-title').textContent='Chúc mừng năm mới!';[['clock-vn','Asia/Ho_Chi_Minh'],['clock-jp','Asia/Tokyo']].forEach(([id,t])=>{let e=$('#'+id);if(e)e.textContent=new Intl.DateTimeFormat('vi-VN',{timeZone:t,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date())})}
let toastTimer;function toast(t){let e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2600)}
function modal(title,body){let d=$('#dialog');d.innerHTML=`<div class="dialog-head"><h2>${esc(title)}</h2><button data-action="close-dialog" aria-label="Đóng">×</button></div><div class="dialog-body">${body}</div>`;if(!d.open)d.showModal()}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<23;i++){let e=document.createElement('span');e.className='confetti';e.textContent=['✿','✦','🌸'][i%3];e.style.left=Math.random()*100+'%';e.style.color=['#c94043','#e2ad39','#568064'][i%3];e.style.animationDelay=Math.random()*.45+'s';document.body.append(e);setTimeout(()=>e.remove(),2300)}}
function wishPlain(){return [wish.recipient?'Gửi '+wish.recipient+':':'',wish.message,wish.sender?'Thương gửi, '+wish.sender:''].filter(Boolean).join('\n')}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Đã sao chép lời chúc!')}catch{modal('Sao chép lời chúc',`<textarea readonly rows="6" style="width:100%">${esc(t)}</textarea><p>Chạm giữ để chọn và sao chép văn bản.</p>`)}}


function download(blob,name){let a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function speak(t){if(!('speechSynthesis'in window)){toast('Thiết bị chưa hỗ trợ đọc văn bản.');return}let voices=speechSynthesis.getVoices();let vi=voices.find(v=>v.lang.toLowerCase().startsWith('vi'));if(!vi&&voices.length){toast('Thiết bị chưa có giọng đọc tiếng Việt. Bạn có thể cài thêm giọng trong cài đặt điện thoại.');return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='vi-VN';if(vi)u.voice=vi;u.rate=.85;speechSynthesis.speak(u)}
function readKids(i){if(kidsTab==='stories'){storyIndex=i;storyPage=0;showStory()}else{let v=D.poems[i];modal(v[1],`<div class="result">${scene("poems",i,"detail-illustration")||`<div class="large-symbol">${v[0]}</div>`}<p class="poem-text">${esc(v[2])}</p></div>${btn('speak-poem','🔊 Nghe đọc','secondary',`data-id="${i}"`)}`)}}
function showStory(){let v=D.stories[storyIndex];modal(v[1],`<div class="result">${scene("stories",storyIndex,"detail-illustration")||`<div class="large-symbol">${v[0]}</div>`}<p>${esc(v[2][storyPage])}</p></div><p class="muted">${storyPage+1}/${v[2].length}</p>${storyPage===v[2].length-1?`<div class="notice">${esc(v[3])}</div>`:''}<div class="row between">${btn('story-prev','‹ Trước','outline',storyPage===0?'disabled':'')}${btn('speak-story','🔊 Đọc','secondary')}${btn('story-next','Tiếp →','',storyPage===v[2].length-1?'disabled':'')}</div>`)}
function poolValid(p){return L.validPool(p)}
async function doAction(a,e){if(a&&a.startsWith('lucky-'))return luckyAction(a,e);if(a&&a.startsWith('media-'))return mediaAction(a,e);if(a&&a.startsWith('sv-'))return sumVayAction(a,e);if(a==='more-menu')return moreMenu();let i=Number(e.dataset.id),v=e.dataset.value;switch(a){
case 'clear-history':if(confirm('Xóa lịch sử lì xì?')){S.history=[];save();render()}break;
case 'next-wish':wish.index=(wish.index+1)%D.wishes[wish.cat].length;wish.message=D.wishes[wish.cat][wish.index];saveDraft();render();break;
case 'theme':if(Object.prototype.hasOwnProperty.call(cardThemes,v)){wish.theme=v;saveDraft();render()}break;
case 'copy-wish':await copyText(wishPlain());break;
case 'save-wish':if(!wish.message.trim())return toast('Nhập lời chúc trước nhé.');if(!S.favorites.includes(wish.message)){S.favorites.unshift(wish.message);S.favorites=S.favorites.slice(0,60);if(!save()){render();return}render()}toast('Đã lưu lời chúc yêu thích');break;
case 'use-favorite':if(typeof S.favorites[i]==='string'){wish.message=S.favorites[i];saveDraft();render()}break;
case 'delete-favorite':S.favorites.splice(i,1);save();render();break;
case 'view-card':document.querySelector('.card-preview-panel')?.scrollIntoView({block:'start'});break;
case 'download-card':downloadPreparedCard();break;
case 'share-card':await sharePreparedCard();break;
case 'pick-fortune':{let remaining=D.fortunes.filter(x=>!S.fortunes.some(y=>y[0]===x[0]));let pool=remaining.length?remaining:D.fortunes;let f=pool[L.randomIndex(pool.length)];S.fortunes.unshift(f);S.fortunes=S.fortunes.slice(0,40);save();render();modal('Lộc xuân',`<div class="result"><div class="large-symbol">🌼</div><h2>${esc(f[0])}</h2><p>${esc(f[1])}</p></div>${btn('close-dialog','Cảm ơn mùa xuân','green')}`);confetti();break}
case 'start-game':startGame(v);break;case 'game-menu':gameToken++;game='menu';render();break;case 'restart-game':startGame(game);break;
case 'flip':if(lock||memory[i]?.found||flips.includes(i)||!memory[i])return;flips.push(i);if(flips.length===2){moves++;let [x,y]=flips;if(memory[x].i===memory[y].i){memory[x].found=memory[y].found=true;flips=[];if(memory.every(c=>c.found))confetti()}else{lock=true;let token=gameToken;setTimeout(()=>{if(token!==gameToken)return;flips=[];lock=false;if(route==='games')render()},850)}}render();break;
case 'quiz-answer':if(quizAnswered!==null||!quizQueue[quizIndex])return;quizAnswered=i;if(i===quizQueue[quizIndex][2])quizScore++;render();break;
case 'quiz-next':if(quizAnswered===null)return;quizIndex++;quizAnswered=null;render();if(quizIndex===quizQueue.length)confetti();break;
case 'sequence':if(i===sequence.length){sequence.push(i);render();if(sequence.length===steps.length)confetti()}else toast('Thử lại! Hãy nghĩ bước tiếp theo.');break;
case 'decorate':if(S.decor.length>=20)return toast('Cây đã đầy hoa và lộc!');S.decor.push(v);save();render();break;
case 'clear-decor':S.decor=[];save();render();break;case 'decorate-done':confetti();toast('Cây xuân thật đẹp!');break;
case 'explore-tab':exploreTab=v;render();break;
case 'explore-detail':{let x=(exploreTab==='culture'?D.culture:D.recipes)[i];modal(x[0]+' '+x[1],exploreTab==='culture'?`${scene(exploreTab,i,'detail-illustration')}<p>${esc(x[2])}</p><div class="notice">${esc(x[3])}</div>`:`${scene(exploreTab,i,"detail-illustration")}<p class="muted">${esc(x[2])}</p><h3>Nguyên liệu</h3><p>${esc(x[3])}</p><h3>Cách chuẩn bị tổng quan</h3><p>${esc(x[4])}</p><h3>Gợi ý khi sống tại Nhật</h3><p>${esc(x[5])}</p><p class="muted">Gợi ý món ăn, không phải công thức định lượng hoàn chỉnh.</p>`);break}
case 'kids-tab':kidsTab=v;render();break;case 'kid-prev':kid=(kid+D.kids.length-1)%D.kids.length;render();break;case 'kid-next':kid=(kid+1)%D.kids.length;render();break;case 'speak-kid':speak(D.kids[kid].slice(1).join('. '));break;case 'read-kids':readKids(i);break;case 'speak-poem':speak(D.poems[i][2]);break;case 'speak-story':speak(D.stories[storyIndex][2][storyPage]);break;case 'story-prev':if(storyPage>0){storyPage--;showStory()}break;case 'story-next':if(storyPage<D.stories[storyIndex][2].length-1){storyPage++;showStory()}break;
case 'family-tab':familyTab=v;render();break;case 'add-task':{let t=$('#new-task').value.trim();if(!t)return toast('Nhập việc cần làm');if(S.tasks.length>=60)return toast('Danh sách đã đủ 60 việc');S.tasks.push({id:Date.now().toString(),text:t,done:false});save();render();break}case 'delete-task':S.tasks.splice(i,1);save();render();break;
case 'delete-photo':if(confirm('Xóa ảnh này khỏi album?')){S.album.splice(i,1);save();render()}break;
case 'save-name':S.name=$('#family-name').value.trim();if(save())toast('Đã lưu tên');else render();break;
case 'offline-check':await checkOffline(true);break;case 'install':await installApp();break;case 'app-update':applyAppUpdate();break;
case 'export-data':download(new Blob([JSON.stringify({...S,cardDraft:wish,version:TetRelease.VERSION},null,2)],{type:'application/json'}),'TetNhaMinn-XuanSumVay-backup.json');break;
case 'reset-data':if(confirm('Xóa toàn bộ cấu hình, ảnh, nhạc, video và tiến độ trên thiết bị này?')){if(save(defaults())){groupDraft=null;nextPerson='';selectedEnvelope=null;selectedRoundId=null;wish=defaultWish();saveDraft();if(await clearMedia())toast('Đã đặt lại dữ liệu')}render()}break;
case 'close-dialog':$('#dialog').close();break;
}}
document.addEventListener('click',async ev=>{if(ev.target.closest('[data-close-dialog]')&&$('#dialog').open)$('#dialog').close();let e=ev.target.closest('[data-action],[data-go]');if(!e)return;if(e.dataset.go){go(e.dataset.go);return}try{await doAction(e.dataset.action,e)}catch(err){console.error(err);toast('Chưa thực hiện được. Vui lòng thử lại.')}});
document.addEventListener('input',ev=>{let e=ev.target;if(['recipient','sender','message','card-heading'].includes(e.id)){wish[e.id==='card-heading'?'heading':e.id]=e.value;saveDraft();syncPreview()}});
document.addEventListener('change',async ev=>{let e=ev.target;try{if(e.id==='wish-template'){let n=Number(e.value);if(Number.isInteger(n)&&D.wishes[wish.cat][n]){wish.index=n;wish.message=D.wishes[wish.cat][n];saveDraft();render()}}if(e.id==='wish-cat'){wish.cat=e.value;wish.index=0;wish.message=D.wishes[wish.cat][0];saveDraft();render()}if(e.dataset.task!==undefined){S.tasks[Number(e.dataset.task)].done=e.checked;save();render()}
if(e.id==='album-input'&&e.files[0]){if(S.album.length>=12)return toast('Album đã có 12 ảnh');let f=e.files[0];if(f.size>25000000)return toast('Ảnh quá lớn (tối đa 25 MB).');let url=URL.createObjectURL(f),img=new Image();try{img.src=url;await img.decode();let c=document.createElement('canvas'),r=Math.min(1,700/Math.max(img.width,img.height));c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);if(S.album.length>=12)return toast('Album đã có 12 ảnh');S.album.push(c.toDataURL('image/jpeg',.72));save();render()}finally{URL.revokeObjectURL(url)}}
if(e.id==='media-input'&&e.files.length)await addMediaFiles([...e.files]);
if(e.id==='backup-input'&&e.files[0]){
    if(e.files[0].size>12000000)throw Error('Backup quá lớn');
    const b=JSON.parse(await e.files[0].text());
    if(!StateCore.validBackup(b,L))throw Error('File không đúng định dạng');
    const next=StateCore.normalize(b,defaults(),L);
    if(confirm('Thay dữ liệu hiện tại bằng bản sao lưu? Nhạc và video không thay đổi.')){
        if(save(next)){
            groupDraft=null;nextPerson='';selectedEnvelope=null;selectedRoundId=null;
            if(b.cardDraft){wish=StateCore.normalizeDraft(b.cardDraft,defaultWish(),D.wishes,Object.keys(cardThemes));saveDraft()}
            toast('Đã khôi phục dữ liệu');
        }
        render();
    }
}
}catch(err){console.error(err);toast('Không đọc được tệp hoặc dữ liệu không hợp lệ.') }});

function hashRoute(){if(route==='music')stopMediaPlayer();groupDraft=null;selectedEnvelope=null;selectedRoundId=null;let r=location.hash.replace(/^#\/?/,'').split('?')[0];route=pages.some(p=>p[0]===r)?r:'home';if($('#dialog').open)$('#dialog').close();if('speechSynthesis'in window)speechSynthesis.cancel();window.scrollTo(0,0);render()}
window.addEventListener('hashchange',hashRoute);hashRoute();setInterval(tick,1000);
initializePwa();
