/* Dedicated Lucky Lì Xì flow; values and results remain on this device. */
'use strict';
let groupDraft=null, selectedEnvelope=null, selectedRoundId=null, nextPerson='', historyFilter='all', luckyPage=0, audioCtx=null, revealBusy=false;
const L=window.LuckyCore;
const WISHES=[
'Chúc bạn năm mới bình an, sức khỏe dồi dào, hạnh phúc mỗi ngày!',
'Chúc bạn luôn gặp người tốt, làm điều hay và có thật nhiều niềm vui.',
'Chúc gia đình bạn đoàn viên, yêu thương và tràn đầy tiếng cười.',
'Chúc những ước mơ đẹp của bạn từng bước trở thành hiện thực.',
'Chúc bạn năm mới tự tin, vững vàng và may mắn trên mọi hành trình.',
'Chúc bạn một năm an khang, công việc thuận lợi, lòng luôn thảnh thơi.',
'Chúc bạn học thêm điều mới, khám phá điều thú vị và luôn vui vẻ.',
'Chúc bạn có thời gian cho người thương và những điều mình yêu thích.',
'Chúc mọi điều tốt đẹp nở rộ như hoa mai đầu xuân.',
'Chúc bạn mỗi sáng thức dậy đều thấy bình yên và đầy hy vọng.',
'Chúc bạn đi xa có bình an, trở về có nhà và người thân đón đợi.',
'Chúc bạn mỗi ngày có thêm một lý do để mỉm cười.',
'Chúc bé hay ăn, chóng lớn, khỏe mạnh và luôn được yêu thương.',
'Chúc ông bà mạnh khỏe, con cháu sum vầy, nhà mình luôn ấm áp.',
'Chúc bố mẹ năm mới nhiều sức khỏe, bớt lo toan và thêm niềm vui.',
'Chúc bạn luôn kiên trì theo đuổi điều mình yêu, nghỉ ngơi khi cần.',
'Chúc năm mới, mọi khó khăn đều có cách vượt qua và mọi cố gắng được đền đáp.',
'Chúc mừng năm mới! Mong năm nay là một năm nhiều kỷ niệm thật đẹp.',
'Chúc bạn có nhiều sức khỏe để tận hưởng những khoảnh khắc giản dị.',
'Chúc một mùa xuân ngập tràn yêu thương, và một năm vạn sự bình an.',
'Chúc bạn gặp may mắn, có thêm cơ hội và luôn tin vào chính mình.',
'Chúc bạn một năm nhẹ nhàng như gió xuân, ấm áp như nắng mai.',
'Chúc bạn đủ bình tĩnh trước khó khăn, đủ can đảm để bắt đầu.',
'Chúc mọi thành viên trong nhà luôn biết lắng nghe và quan tâm nhau.',
...window.TET.luckyWishes
];
const pickWish=()=>WISHES[L.randomIndex(WISHES.length)];
const money=n=>Number(n).toLocaleString('vi-VN')+' ₫';
const iconFor=p=>p.type==='money'?'🧧':p.type==='gift'?'🎁':'💌';
const designNames=['Phúc','Lộc','An','Hỷ','Xuân','Vui','Thọ','Tâm','May','Như ý','Sum vầy','Bình an'];
function normalizeLucky(){
 if(!L.validPool(S.pool))S.pool=defaults().pool;
 if(!L.validRound(S.luckyRound))S.luckyRound=L.newRound(S.pool.length>L.MAX?defaults().pool:S.pool,1);
 if(!Array.isArray(S.history))S.history=[];
}
function roundNow(){normalizeLucky();return S.luckyRound}
function makeRound(pool){
    const r=roundNow();
    const nextPool=pool.map(p=>({...p}));
    if(!save({...S,pool:nextPool,luckyRound:L.newRound(nextPool,r.number+1)}))return false;
    luckyPage=0;nextPerson='';selectedEnvelope=null;selectedRoundId=null;
    return true;
}
function envelopeArt(i,opened=false){return `<span class="lucky-envelope-art art-${i%12} ${opened?'art-opened':''}" aria-hidden="true"><span class="envelope-flap"></span><span class="envelope-frame"></span><span class="envelope-seal">${opened?'✓':'✿'}</span><span class="envelope-word">${opened?'Đã mở':designNames[i%designNames.length]}</span><span class="envelope-year">2027</span></span>`}
function luckyScreen(){
 let r=roundNow(),remain=L.remaining(r),n=r.deck.length,done=r.opened.length; const pages=Math.ceil(n/24); luckyPage=Math.min(luckyPage,pages-1);
 return `<div class="lucky-page"><a class="back" href="#home">‹ Trang chủ</a><section class="lucky-hero"><div class="lucky-hero-content"><span class="lucky-season">Xuân Đinh Mùi · 2027</span><h1>Lucky<br><em>Lì xì đầu năm</em></h1><p>${S.name?'Chào '+esc(S.name)+'! ':''}Mở một bao, nhận một niềm vui. Cùng Dê Bông gửi lộc xuân đến người thương.</p><div class="lucky-hero-links"><a class="btn" href="#prepare">Chuẩn bị bao lì xì</a><button class="lucky-sound" data-action="lucky-sound" aria-pressed="${!!S.luckySound}" aria-label="Âm thanh ${S.luckySound?'bật':'tắt'}">${S.luckySound?'♫':'♪'} <span>${S.luckySound?'Âm thanh bật':'Âm thanh tắt'}</span></button></div></div></section>
 <section class="lucky-playing panel"><div class="lucky-section-top"><div><span class="lucky-overline">Lượt chơi ${r.number}</span><h2>${remain.length?'Chọn bao may mắn':'Cả nhà đã mở hết bao!'}</h2><p>${remain.length?'Chọn một bao bất kỳ. Giá trị bên trong là bí mật.':'Mỗi bao đã mang một niềm vui về nhà. Có thể chuẩn bị lượt mới.'}</p></div><div class="lucky-counter"><b>${remain.length}</b><span>/ ${n} bao còn lại</span></div></div>
 <div class="progress lucky-progress"><span style="width:${done/n*100}%"></span></div><div class="lucky-player"><div class="field"><label for="lucky-person">Người nhận lượt này (không bắt buộc)</label><input id="lucky-person" maxlength="50" placeholder="Ví dụ: Bố, Mẹ, Bé Na…" value="${esc(nextPerson)}" autocomplete="off"></div>${btn('lucky-random','🎋 Chọn giúp mình','secondary lucky-random',remain.length?'':'disabled')}</div>
 <div class="lucky-envelope-grid">${r.deck.map((p,i)=>({p,i})).slice(luckyPage*24,(luckyPage+1)*24).map(({p,i})=>`<button class="lucky-envelope-button ${r.opened.includes(i)?'is-opened':''}" data-action="lucky-select" data-id="${i}" ${r.opened.includes(i)?'disabled':''} aria-label="Bao lì xì số ${i+1}${r.opened.includes(i)?', đã mở':''}">${envelopeArt(i,r.opened.includes(i))}<span class="lucky-envelope-label">${r.opened.includes(i)?'Đã mở':'Bao '+String(i+1).padStart(2,'0')}</span></button>`).join('')}</div>
 <div class="lucky-pagination"><button class="btn secondary small" data-action="lucky-page" data-id="-1" ${luckyPage===0?'disabled':''}>‹ Trước</button><span>Trang ${luckyPage+1}/${pages} · Bao ${luckyPage*24+1}–${Math.min(n,(luckyPage+1)*24)}</span><button class="btn secondary small" data-action="lucky-page" data-id="1" ${luckyPage+1===pages?'disabled':''}>Sau ›</button></div><div class="lucky-play-footer"><a href="#history" class="btn secondary">Xem bao đã mở</a>${remain.length===0?'<a class="btn" href="#prepare">Chuẩn bị lượt mới</a>':'<a class="lucky-textlink" href="#prepare">Đổi bộ bao</a>'}</div></section>
 <div class="lucky-mini"><a class="panel lucky-mini-card" href="#wishes"><span>💌</span><div><h3>Gửi lời chúc Tết</h3><p>Thiệp xuân dành cho người thương</p></div></a><a class="panel lucky-mini-card" href="#home"><span>🌼</span><div><h3>Về trang chủ</h3><p>Các hoạt động Tết của nhà mình</p></div></a></div>
 <p class="lucky-footnote">Lì xì vui cùng gia đình. Không thu phí, không cược, không chuyển tiền trong app.</p></div>`
}
function groups(){normalizeLucky();if(!groupDraft)groupDraft=L.groupPool(S.pool);return groupDraft}
function draftRead(){const rows=[...document.querySelectorAll('.lucky-group')];return rows.length?rows.map(e=>({type:e.querySelector('.group-type').value,value:e.querySelector('.group-value').value.trim(),quantity:Number(e.querySelector('.group-quantity').value)})):groupDraft||[]}
function groupRow(g,i){return `<div class="lucky-group" data-index="${i}"><span class="group-icon">${g.type==='money'?'🧧':g.type==='gift'?'🎁':'💌'}</span><div class="group-main"><div class="field"><label for="gt-${i}">Loại quà</label><select id="gt-${i}" class="group-type" aria-label="Loại quà nhóm ${i+1}">${[['wish','Lời chúc'],['money','Tiền VNĐ'],['gift','Hiện vật / trải nghiệm']].map(([k,t])=>`<option value="${k}" ${k===g.type?'selected':''}>${t}</option>`).join('')}</select></div><div class="field"><label for="gv-${i}">${g.type==='money'?'Mệnh giá VNĐ':g.type==='gift'?'Tên quà':'Nội dung lời chúc'}</label><input id="gv-${i}" class="group-value" ${g.type==='money'?'type="number" min="0" max="1000000000" step="1" inputmode="numeric"':'type="text" maxlength="250"'} value="${esc(g.value)}" placeholder="${g.type==='money'?'50000':'Nhập nội dung…'}"></div></div><div class="group-side"><div class="field"><label for="gq-${i}">Số bao</label><input id="gq-${i}" class="group-quantity" type="number" inputmode="numeric" min="1" max="50" step="1" value="${esc(g.quantity)}"></div><button class="group-remove" data-action="lucky-remove-group" data-id="${i}" aria-label="Xóa nhóm ${i+1}">✕</button></div></div>`}
function setupSummary(g){let pool=L.expandGroups(g);let el=$('#lucky-setup-summary');let b=$('#lucky-start');if(!el||!b)return;if(!pool){el.innerHTML='<p class="danger">Kiểm tra nội dung, mệnh giá và số lượng (1–50 bao).</p>';b.disabled=true;return}
 let t=L.totals(pool);el.innerHTML=`<div class="setup-stat"><span>Tổng số bao</span><b>${t.count}</b></div><div class="setup-stat"><span>Tiền cần chuẩn bị</span><b>${money(t.money)}</b></div><div class="setup-stat"><span>Hiện vật / trải nghiệm</span><b>${t.gifts}</b></div><div class="setup-stat"><span>Lời chúc</span><b>${t.wishes}</b></div>`;b.disabled=false}
function prepareScreen(){
 let g=groups();
 return `<div class="lucky-page"><div class="page-head lucky-page-head"><a class="back" href="#lucky">‹ Hái lộc, mở lì xì</a><span class="lucky-overline">Dành cho người tổ chức</span><h1>Chuẩn bị bao lì xì</h1><p>Chọn loại quà, mệnh giá và số bao. Khi bắt đầu, các bao được xáo trộn và giấu nội dung.</p></div><div class="lucky-presets"><button class="preset-card" data-action="lucky-preset" data-value="large"><b>🧧 Đại gia đình</b><span>50 bao · 4 mệnh giá mẫu</span></button><button class="preset-card preset-green" data-action="lucky-preset" data-value="wish"><b>💌 Toàn lời chúc</b><span>12 bao · không tiền</span></button><button class="preset-card" data-action="lucky-preset" data-value="mixed"><b>🧧 Tết gia đình</b><span>50 bao · tiền VNĐ</span></button><button class="preset-card preset-gold" data-action="lucky-preset" data-value="cash"><b>🎁 Lì xì truyền thống</b><span>9 bao tiền mẫu</span></button></div>
 <div class="setup-layout"><section class="panel setup-editor"><div class="row between"><h2>Danh sách phần quà</h2><button class="btn secondary small" data-action="lucky-add-group">+ Thêm nhóm</button></div><p class="muted">Số lượng cho phép tối đa 50 bao. Có thể dùng cùng một mệnh giá cho nhiều bao.</p><div id="lucky-group-list">${g.map(groupRow).join('')}</div><div class="row"><button class="btn outline" data-action="lucky-add-group">+ Thêm loại quà</button><button class="btn outline" data-action="lucky-random-wishes">Thêm 3 lời chúc</button></div></section>
 <section class="panel setup-total"><h2>Kiểm tra trước khi chơi</h2><div id="lucky-setup-summary"></div><button class="btn lucky-start" id="lucky-start" data-action="lucky-start">Xáo bao & bắt đầu</button><a class="lucky-textlink" href="#lucky">Quay lại lượt đang chơi</a><p class="muted">Tiền/quà chỉ là cam kết tặng trực tiếp của người tổ chức; app không thực hiện thanh toán.</p></section></div></div>`
}
function historyRecords(){return S.history.filter(p=>p&&L.validPrize({type:p.type,value:String(p.value)}))}
function historyScreen(){const all=historyRecords(),filtered=all.filter(p=>historyFilter==='all'||(historyFilter==='pending'?p.type!=='wish'&&!p.delivered:historyFilter==='delivered'?p.type!=='wish'&&p.delivered:p.type===historyFilter)),total=L.totals(all),pending=all.filter(p=>p.type!=='wish'&&!p.delivered).length;return `<div class="lucky-page"><div class="page-head lucky-page-head"><a class="back" href="#lucky">‹ Hái lộc, mở lì xì</a><h1>Lộc xuân đã nhận</h1><p>Những lời chúc và phần quà đã mở, lưu trên thiết bị này. Đánh dấu quà đã trao khi cả nhà nhận trực tiếp.</p></div><div class="history-stats"><div class="panel"><span>Đã mở</span><b>${total.count}</b></div><div class="panel"><span>Tổng lì xì</span><b>${money(total.money)}</b></div><div class="panel"><span>Chưa trao</span><b>${pending}</b></div><div class="panel"><span>Tiền đã trao</span><b>${money(L.totals(all.filter(p=>p.delivered)).money)}</b></div><div class="panel"><span>Tiền chưa trao</span><b>${money(L.totals(all.filter(p=>!p.delivered)).money)}</b></div></div><section class="panel history-panel"><div class="row between"><h2>Lịch sử nhận lộc</h2><button class="btn secondary small" data-action="lucky-export">Tải CSV</button></div>${tabs([['all','Tất cả'],['money','Tiền'],['gift','Hiện vật'],['wish','Lời chúc'],['pending','Chưa trao'],['delivered','Đã trao']],historyFilter,'lucky-filter')}<div class="lucky-history-list">${filtered.length?filtered.map(p=>`<article class="lucky-history-row"><span class="history-icon">${iconFor(p)}</span><div class="history-main"><div class="history-meta">${esc(p.person||'Người nhận')} ${p.round?'· Lượt '+esc(p.round):''} ${p.number?'· Bao '+esc(p.number):''}</div><strong>${esc(formatPrize(p))}</strong><span class="history-date">${esc(p.date||'')} · ${prizeLabel(p)}</span></div>${p.type!=='wish'?`<button class="delivery-status ${p.delivered?'delivered':''}" data-action="lucky-delivered" data-id="${S.history.indexOf(p)}">${p.delivered?'✓ Đã trao':'Chưa trao'}</button>`:'<span class="delivery-status delivered">Đã nhận</span>'}<button class="history-detail" data-action="lucky-detail" data-id="${S.history.indexOf(p)}" aria-label="Xem chi tiết">›</button></article>`).join(''):'<p class="empty-state">Chưa có phần quà trong mục này. Hãy thử mở một bao lì xì nhé!</p>'}</div><div class="row between"><a href="#lucky" class="btn">Mở lì xì</a><button class="btn outline small" data-action="clear-history">Xóa lịch sử</button></div></section></div>`}
// The closed envelope contains no reward text until the result is saved.
function packetArt(i){
 return `<button type="button" class="lucky-big-envelope packet-stage art-${i%12}" data-action="lucky-reveal" aria-label="Mở bao lì xì số ${i+1}">
 <span class="packet-back"></span><span class="packet-inner"></span>
 <span class="packet-paper" aria-hidden="true"><small class="packet-note">LỘC XUÂN 2027</small><strong class="packet-value"></strong><small class="packet-caption">Chúc mừng năm mới</small></span>
 <span class="packet-front"><span class="packet-title">${designNames[i%designNames.length]}</span><span class="packet-year">2027</span></span>
 <span class="packet-flap"></span><span class="packet-seal">✿</span>
 </button>`;
}
function chooseEnvelope(i){
 let r=roundNow();if(revealBusy||!L.remaining(r).includes(i))return;
 selectedEnvelope=i;selectedRoundId=r.id;
 modal('Bao lì xì số '+(i+1),`<div class="lucky-reveal-stage"><div class="lucky-reveal-person">${nextPerson?'Dành tặng '+esc(nextPerson):'Một món quà đầu xuân'}</div>${packetArt(i)}<h2>Lộc xuân đang chờ bạn!</h2><p>↑ Vuốt lên để bóc niêm phong và rút lộc, hoặc chạm để mở.</p><button class="btn lucky-reveal-btn" data-action="lucky-reveal">Mở bao lì xì</button><button class="btn outline" data-action="close-dialog">Chọn bao khác</button></div>`);
}
function playChime(){if(!S.luckySound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audioCtx=audioCtx||new C();audioCtx.resume().catch(()=>{});let t=audioCtx.currentTime;[523.25,659.25,783.99,1046.5].forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+i*.095);g.gain.exponentialRampToValueAtTime(.09,t+i*.095+.03);g.gain.exponentialRampToValueAtTime(.0001,t+i*.095+.32);o.connect(g).connect(audioCtx.destination);o.start(t+i*.095);o.stop(t+i*.095+.34)})}catch{}}
function showLuckyRecord(p,newly=false){
 const recipient=p.person?'Chúc mừng '+p.person+'!':'Chúc mừng năm mới!';
 const value=p.type==='money'?money(p.value):p.type==='gift'?p.value:'Lộc lời chúc';
 const message=p.type==='wish'?p.value:p.blessing||'Chúc bạn năm mới bình an, an khang và nhiều niềm vui!';
 modal(recipient,`<div class="lucky-result"><div class="lucky-result-medal">${iconFor(p)}</div><span class="lucky-result-kind">${prizeLabel(p)}</span><h2 class="lucky-prize-value">${esc(value)}</h2><p class="lucky-blessing">${esc(message)}</p>${p.type!=='wish'?'<p class="muted">Quà được người tổ chức trao trực tiếp.</p><span class="delivery-status '+(p.delivered?'delivered':'')+'">'+(p.delivered?'✓ Đã trao quà':'Chưa trao quà')+'</span>':''}<div class="lucky-result-actions">${p.type!=='wish'&&!p.delivered?btn('lucky-confirm-gift','✓ Đã trao quà','secondary',`data-id="${S.history.indexOf(p)}"`):''}${btn('close-dialog',newly?'Nhận lộc & tiếp tục':'Đóng','')}${window.SumVayCore&&SumVayCore.findByName(S.members,p.person)?btn('sv-back','‹ Về Sum vầy','outline'):''}${btn('lucky-copy-result','Sao chép lời chúc','secondary',`data-id="${S.history.indexOf(p)}"`)}</div></div>`);
}
async function revealEnvelope(){
    if(revealBusy||selectedEnvelope===null)return;
    if(S.history.length>=2000)return toast('Lịch sử đã có 2000 kết quả. Hãy tải CSV và xóa lịch sử trước khi mở thêm.');
    const i=selectedEnvelope, roundId=selectedRoundId, person=nextPerson;
    const stage=$('.lucky-reveal-stage');
    if(!stage)return;
    revealBusy=true;
    stage.setAttribute('aria-busy','true');
    let result;
    const commit=()=>{
        const r=roundNow();
        if(r.id!==roundId)return false;
        result=L.reveal(r,i,person,pickWish());
        if(!result)return false;
        return save({...S,luckyRound:result.round,history:[result.record,...S.history]});
    };
    let ok=false;
    try{
        ok=navigator.locks?.request?await navigator.locks.request(KEY+'-lucky',commit):commit();
        if(!ok){if(document.querySelector('#dialog').open)document.querySelector('#dialog').close();render();return}
        selectedEnvelope=null;selectedRoundId=null;nextPerson='';
        if(stage.isConnected){
            const packet=stage.querySelector('.packet-stage');
            const record=result.record;
            packet.querySelector('.packet-value').textContent=record.type==='money'?money(record.value):record.type==='gift'?'Quà xuân':'Lời chúc';
            packet.querySelector('.packet-caption').textContent=record.type==='money'?'Phiếu lì xì · VNĐ':'Lộc đầu năm';
            stage.querySelectorAll('button').forEach(b=>b.disabled=true);
            packet.style.setProperty('--pull','0px');
            stage.classList.add('opening');
            playChime();
            try{navigator.vibrate?.(25)}catch{}
            await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?0:1950));
        }
        render();
        if(route==='lucky'&&stage.isConnected&&document.querySelector('#dialog').open){
            const savedRecord=S.history.find(p=>p.id===result.record.id);
            if(savedRecord){showLuckyRecord(savedRecord,true);confetti()}
        }else toast('Đã mở bao! Xem phần quà trong lịch sử.');
    }finally{revealBusy=false;stage.removeAttribute('aria-busy')}
}
function csvCell(x){let v=String(x??'');if(/^[\s]*[=+\-@]|^[\t\r\n]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
function luckyCSV(){let rows=[['Ngày','Lượt','Bao','Người nhận','Loại','Giá trị','Lời chúc','Đã trao'],...historyRecords().map(p=>[p.date,p.round,p.number,p.person,prizeLabel(p),p.value,p.type==='wish'?p.value:p.blessing,p.type==='wish'||p.delivered?'Có':'Chưa'])];download(new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'Lucky-Li-Xi-2027.csv')}
async function luckyAction(a,e){const i=Number(e.dataset.id),v=e.dataset.value;switch(a){
 case 'lucky-page':luckyPage=Math.max(0,luckyPage+i);render();break;
 case 'lucky-select':chooseEnvelope(i);break;
 case 'lucky-random':{let left=L.remaining(roundNow());if(left.length)chooseEnvelope(left[L.randomIndex(left.length)]);break}
 case 'lucky-reveal':await revealEnvelope();break;
 case 'lucky-sound':S.luckySound=!S.luckySound;save();if(S.luckySound)playChime();render();break;
 case 'lucky-preset':{let p=v==='large'?[...Array(20).fill({type:'money',value:'10000'}),...Array(15).fill({type:'money',value:'20000'}),...Array(10).fill({type:'money',value:'50000'}),...Array(5).fill({type:'money',value:'100000'})]:v==='wish'?shuffle(WISHES).slice(0,12).map(x=>({type:'wish',value:x})):v==='cash'?[...Array(3).fill({type:'money',value:'10000'}),...Array(3).fill({type:'money',value:'20000'}),...Array(2).fill({type:'money',value:'50000'}),{type:'money',value:'100000'}]:defaults().pool;groupDraft=L.groupPool(p);render();break}
 case 'lucky-add-group':groupDraft=draftRead();if(groupDraft.length>=50)return toast('Tối đa 50 nhóm.');groupDraft.push({type:'wish',value:pickWish(),quantity:1});render();break;
 case 'lucky-random-wishes':groupDraft=draftRead();if(groupDraft.reduce((n,g)=>n+g.quantity,0)+3>L.MAX)return toast('Tối đa 50 bao.');for(const message of shuffle(WISHES.filter(w=>!groupDraft.some(g=>g.type==='wish'&&g.value===w))).slice(0,3))groupDraft.push({type:'wish',value:message,quantity:1});render();break;
 case 'lucky-remove-group':groupDraft=draftRead();if(groupDraft.length<=1)return toast('Cần ít nhất một nhóm quà.');groupDraft.splice(i,1);render();break;
 case 'lucky-start':{let pool=L.expandGroups(draftRead());if(!pool)return toast('Kiểm tra phần quà trước khi chơi.');let r=roundNow();if(L.remaining(r).length>0&&!confirm('Bắt đầu lượt mới? Các bao chưa mở của lượt hiện tại sẽ được thay thế; lịch sử đã nhận vẫn giữ nguyên.'))return;if(!makeRound(pool)){render();return}groupDraft=null;go('lucky');toast('Đã xáo '+pool.length+' bao!');break}
 case 'lucky-filter':historyFilter=v;render();break;
 case 'lucky-confirm-gift':{let p=S.history[i];if(p&&p.type!=='wish'&&save({...S,history:S.history.map((x,j)=>j===i?{...x,delivered:true}:x)})){showLuckyRecord(S.history[i]);render();toast('Đã xác nhận trao quà');}break}
 case 'lucky-delivered':{let p=S.history[i];if(!p||p.type==='wish')return;if(p.delivered&&!confirm('Đánh dấu lại là chưa trao?'))return;save({...S,history:S.history.map((x,j)=>j===i?{...x,delivered:!x.delivered}:x)});render();break}
 case 'lucky-detail':if(S.history[i])showLuckyRecord(S.history[i]);break;
 case 'lucky-copy-result':{let p=S.history[i];if(p)await copyText(p.type==='wish'?p.value:p.blessing||'Chúc bạn năm mới an khang, thịnh vượng!');break}
 case 'lucky-export':luckyCSV();break;
 }}
document.addEventListener('input',e=>{if(e.target.id==='lucky-person')nextPerson=e.target.value;if(e.target.closest('.lucky-group')&&(e.target.classList.contains('group-value')||e.target.classList.contains('group-quantity')))setupSummary(draftRead())});
document.addEventListener('change',e=>{if(e.target.classList.contains('group-type')){let g=draftRead(),i=Number(e.target.closest('.lucky-group').dataset.index);g[i].value=g[i].type==='money'?'20000':g[i].type==='gift'?'Một món quà yêu thương':pickWish();groupDraft=g;render()}});

// Pointer capture keeps a swipe working even when the finger leaves the envelope.
let packetDrag=null, suppressPacketClickUntil=0;
document.addEventListener('pointerdown',e=>{
 const packet=e.target.closest('.packet-stage');
 if(!packet||packet.disabled||revealBusy||!e.isPrimary||e.button!==0)return;
 suppressPacketClickUntil=0;
 packetDrag={packet,id:e.pointerId,x:e.clientX,y:e.clientY};
 try{packet.setPointerCapture(e.pointerId)}catch{}
});
document.addEventListener('pointermove',e=>{
 if(!packetDrag||e.pointerId!==packetDrag.id)return;
 const pull=Math.max(0,Math.min(25,(packetDrag.y-e.clientY)*.32));
 packetDrag.packet.style.setProperty('--pull',pull+'px');
});
function finishPacketDrag(e,cancelled=false){
 if(!packetDrag||e.pointerId!==packetDrag.id)return;
 const {packet,x,y}=packetDrag;
 packetDrag=null;
 packet.style.setProperty('--pull','0px');
 const distance=Math.hypot(e.clientX-x,e.clientY-y);
 if(cancelled||distance>12)suppressPacketClickUntil=performance.now()+500;
 if(!cancelled&&packet.isConnected&&L.swipeOpens(x,y,e.clientX,e.clientY)){
    revealEnvelope().catch(err=>{console.error(err);toast('Chưa mở được bao. Vui lòng thử lại.')});
 }
}
document.addEventListener('pointerup',e=>finishPacketDrag(e));
document.addEventListener('pointercancel',e=>finishPacketDrag(e,true));
document.addEventListener('click',e=>{
 if(e.detail!==0&&e.target.closest('.packet-stage')&&performance.now()<suppressPacketClickUntil){
    e.preventDefault();e.stopImmediatePropagation();
 }
},true);
