'use strict';
/* Xuân Sum Vầy: danh sách người thân, theo dõi chúc Tết / lì xì / hỏi thăm và gợi ý hoạt động. */
const SV=window.SumVayCore;
const sumVayIdeas=[
    ['🍲','Nấu chung một món','Mỗi người phụ một việc nhỏ: nhặt rau, gói nem, bày mâm. Món ăn ngon hơn khi có nhiều bàn tay.'],
    ['📸','Ảnh gia đình mỗi năm','Chụp một tấm ảnh cả nhà ở cùng một góc mỗi Tết. Vài năm sau xem lại sẽ thấy mọi người lớn lên thế nào.'],
    ['📞','Gọi video lúc giao thừa','Ở Nhật, giao thừa Việt Nam là 02:00 sáng. Hẹn giờ trước để cả nhà hai nơi cùng chúc nhau.'],
    ['✍️','Viết điều ước đầu năm','Mỗi người viết một mong ước nhỏ, gấp lại cất vào hộp. Tết năm sau mở ra đọc cùng nhau.'],
    ['👵','Nghe ông bà kể chuyện','Hỏi ông bà về cái Tết ngày xưa: ăn gì, chơi gì, mặc gì. Có thể ghi âm làm kỷ niệm (khi ông bà đồng ý).'],
    ['🎋','Cùng nhau gói bánh','Gói bánh chưng, bánh tét hoặc làm mứt. Bé có thể rửa lá, xếp đậu dưới sự giúp đỡ của người lớn.'],
    ['🧹','Dọn nhà theo đội','Chia nhà thành các khu, mỗi người một khu, bật nhạc xuân và thi xem đội nào gọn gàng nhất.'],
    ['🌸','Đi chợ hoa','Cả nhà cùng chọn một chậu hoa hay cành đào, mai. Ở Nhật có thể chọn hoa mận, hoa cải hoặc một chậu quất nhỏ.'],
    ['🎲','Đêm trò chơi gia đình','Đố vui, ô ăn quan, kể chuyện tiếp sức… những trò không cần màn hình để mọi lứa tuổi cùng chơi.'],
    ['💌','Thiệp viết tay','Mỗi người viết một tấm thiệp cho một thành viên khác. Lời cảm ơn giản dị thường đáng nhớ nhất.'],
    ['🙏','Thăm người lớn tuổi','Ghé thăm họ hàng, hàng xóm lớn tuổi hoặc gọi điện hỏi thăm thầy cô cũ trong những ngày đầu năm.'],
    ['🍵','Buổi trà đầu năm','Pha một ấm trà, bày đĩa mứt và cùng nhau nhìn lại một năm qua: điều vui nhất, điều muốn cảm ơn.'],
    ['🧒','Dạy bé lời chúc','Tập cho bé một lời chúc ngắn bằng tiếng Việt để chúc ông bà qua video. Bé ở Nhật sẽ thêm gắn bó với tiếng mẹ đẻ.'],
    ['🗺️','Kể về quê hương','Mở bản đồ, chỉ cho bé quê nội, quê ngoại ở đâu và kể một món ăn đặc trưng của vùng đó.'],
    ['🌱','Gieo một hạt mầm','Cùng trồng một chậu cây nhỏ đầu năm, chăm nó như một lời hứa cho năm mới.'],
    ['🎶','Hát cùng nhau','Mỗi người chọn một bài hát mùa xuân mình thích, cả nhà cùng hát hoặc cùng nghe trong mục Nhạc & video.']
];
let sumVayIdea=Math.floor(Math.random()*sumVayIdeas.length);
let sumVayFilter='all';

function memberLine(m){
    const rel=SV.relation(m.rel)[1];
    if(!m.year)return esc(rel);
    const cc=SV.canChi(m.year),age=SV.ages(m.year);
    return `${esc(rel)} · ${esc(cc.name)} (${m.year}) · ${age.mu} tuổi mụ`;
}
function sumVayScreen(){
    const members=S.members;
    const st=SV.stats(members,S.history);
    const pct=k=>st.total?Math.round(st[k]/st.total*100):0;
    const shown=members.filter(m=>sumVayFilter==='all'||sumVayFilter==='todo'&&!SV.complete(m,S.history));
    const idea=sumVayIdeas[sumVayIdea];
    return head('Xuân Sum Vầy','Danh sách người thân của nhà mình: nhớ chúc Tết, lì xì và hỏi thăm từng người, để không ai bị quên trong ngày xuân.')+
    `<section class="panel sv-summary">
        <div class="sv-stat"><b>${st.wished}/${st.total}</b><span>💌 Đã chúc Tết</span><div class="progress"><span style="width:${pct('wished')}%"></span></div></div>
        <div class="sv-stat"><b>${st.lixi}/${st.total}</b><span>🧧 Đã lì xì</span><div class="progress"><span style="width:${pct('lixi')}%"></span></div>${st.pending?`<em class="sv-pending-count">${st.pending} người chưa trao quà</em>`:''}</div>
        <div class="sv-stat"><b>${st.called}/${st.total}</b><span>📞 Đã hỏi thăm</span><div class="progress"><span style="width:${pct('called')}%"></span></div></div>
    </section>
    <div class="split">
    <section class="panel">
        <div class="row between"><h2>Người thân</h2>${members.length?tabs([['all','Tất cả'],['todo','Còn thiếu']],sumVayFilter,'sv-filter'):''}</div>
        ${shown.length?`<ul class="sv-list">${shown.map(m=>{const cc=SV.canChi(m.year),li=SV.lixiInfo(m,S.history);return `<li class="sv-member">
            <div class="sv-avatar" aria-hidden="true">${cc?cc.animal:'🏮'}</div>
            <div class="sv-info"><b>${esc(m.name)}</b>${SV.isBirthYearOfSheep(m.year)?'<span class="pill sv-badge">Năm tuổi 🐐</span>':''}${m.year&&SV.ages(m.year).mu>=60&&SV.ages(m.year).mu%10===0?`<a class="pill sv-badge sv-tho" href="#mungtho">Mừng thọ ${SV.ages(m.year).mu} 🍑</a>`:''}<small>${memberLine(m)}</small>
                <div class="sv-checks">
                    <button class="sv-check ${m.wished?'on':''}" data-action="sv-toggle" data-value="wished" data-id="${esc(m.id)}" aria-pressed="${m.wished}">💌 Chúc Tết</button>
                    <button class="sv-check ${li.status==='done'?'on':li.status==='pending'?'warn':''}" data-action="sv-toggle" data-value="lixi" data-id="${esc(m.id)}" aria-pressed="${li.status==='done'}">🧧 ${li.status==='pending'?'Chưa trao quà':'Lì xì'}</button>
                    <button class="sv-check ${m.called?'on':''}" data-action="sv-toggle" data-value="called" data-id="${esc(m.id)}" aria-pressed="${m.called}">📞 Hỏi thăm</button>
                </div>
                ${li.count?`<div class="sv-lixi ${li.status}"><span>🧧 Đã mở ${li.count} bao${li.money?' · '+money(li.money):''}${li.gifts?' · '+li.gifts+' quà':''}${li.wishes?' · '+li.wishes+' lời chúc':''}</span><span class="sv-lixi-state">${li.pending?li.pending+' món chưa trao':'Đã trao đủ ✓'}</span>${li.pending?`<button class="btn small sv-deliver" data-action="sv-deliver" data-id="${esc(m.id)}">✓ Đã trao</button>`:''}<a class="sv-lixi-link" href="#history">Xem</a></div>`:''}
                <div class="sv-actions">
                    <button class="btn small secondary" data-action="sv-card" data-id="${esc(m.id)}">Tạo thiệp</button>
                    <button class="btn small outline" data-action="sv-lucky" data-id="${esc(m.id)}">${li.count?'Mở thêm bao':'Mở lì xì'}</button>
                    <button class="btn small outline sv-del" data-action="sv-delete" data-id="${esc(m.id)}" aria-label="Xóa ${esc(m.name)}">×</button>
                </div>
            </div></li>`}).join('')}</ul>`:
            members.length?'<p class="empty">🎉 Đã chúc Tết, lì xì và hỏi thăm đủ mọi người!</p>':'<p class="empty">Chưa có ai trong danh sách. Thêm ông bà, bố mẹ, anh chị em… ở khung bên cạnh nhé.</p>'}
        ${members.length?`<div class="row" style="margin-top:12px">${btn('sv-reset','Bỏ dấu tích để dùng lại','outline small')}</div>`:''}
    </section>
    <div>
    <section class="panel">
        <h2>Thêm người thân</h2>
        <div class="field"><label for="sv-name">Tên gọi</label><input id="sv-name" maxlength="40" placeholder="Ví dụ: Bà nội, Cô Lan, Bé Na" autocomplete="off"></div>
        <div class="sv-form-row">
            <div class="field"><label for="sv-rel">Quan hệ</label><select id="sv-rel">${SV.RELATIONS.map(r=>`<option value="${r[0]}">${esc(r[1])}</option>`).join('')}</select></div>
            <div class="field"><label for="sv-year">Năm sinh (tùy chọn)</label><input id="sv-year" type="number" inputmode="numeric" min="1900" max="${SV.TET_YEAR}" placeholder="1960"></div>
        </div>
        ${btn('sv-add','+ Thêm vào nhà mình','',members.length>=SV.MAX?'disabled':'')}
        <p class="muted" style="margin-top:10px">Tối đa ${SV.MAX} người. Năm sinh dùng để xem con giáp và tuổi mụ năm 2027; người sinh tháng 1–đầu tháng 2 có thể thuộc năm âm lịch trước.</p>
    </section>
    <section class="panel sv-idea">
        <h2>Gợi ý sum vầy</h2>
        <div class="sv-idea-body"><span class="sv-idea-icon">${idea[0]}</span><div><h3>${esc(idea[1])}</h3><p>${esc(idea[2])}</p></div></div>
        <div class="row between" style="margin-top:12px"><span class="muted">${sumVayIdea+1}/${sumVayIdeas.length}</span>${btn('sv-idea','↻ Gợi ý khác','secondary small')}</div>
    </section>
    </div></div>`;
}
function sumVayFind(id){return S.members.find(m=>m.id===id)}
function sumVayAction(a,e){
    const id=e.dataset.id;
    switch(a){
    case 'sv-add':{
        if(S.members.length>=SV.MAX)return toast('Danh sách đã đủ '+SV.MAX+' người');
        const name=document.querySelector('#sv-name')?.value||'';
        const year=document.querySelector('#sv-year')?.value||'';
        if(year&&!SV.canChi(Number(year)))return toast('Năm sinh từ 1900 đến '+SV.TET_YEAR+' nhé.');
        const m=SV.makeMember({name,rel:document.querySelector('#sv-rel')?.value,year});
        if(!m)return toast('Nhập tên người thân trước nhé.');
        S.members.push(m);
        if(save()){toast('Đã thêm '+m.name)}
        render();
        document.querySelector('#sv-name')?.focus();
        break;
    }
    case 'sv-toggle':{
        const m=sumVayFind(id),k=e.dataset.value;if(!m||!['wished','lixi','called'].includes(k))return;
        if(k==='lixi'){
            const li=SV.lixiInfo(m,S.history);
            if(li.pending)return sumVayAction('sv-deliver',e);
            if(li.fromPackets&&!m.lixi)return toast(m.name+' đã nhận lì xì qua bao. Xem chi tiết ở Lộc đã nhận.');
        }
        m[k]=!m[k];
        save();render();
        if(SV.complete(m,S.history)){toast('Trọn vẹn yêu thương với '+m.name+' 💛');confetti()}
        break;
    }
    case 'sv-deliver':{
        const m=sumVayFind(id);if(!m)return;
        const li=SV.lixiInfo(m,S.history);if(!li.pending)return;
        if(!confirm('Xác nhận đã trao '+li.pending+' món lì xì cho '+m.name+'?'))return;
        const key=SV.nameKey(m.name);
        if(save({...S,history:S.history.map(p=>p&&p.type!=='wish'&&!p.delivered&&SV.nameKey(p.person)===key?{...p,delivered:true}:p)})){
            render();
            const done=SV.complete(sumVayFind(id)||m,S.history);
            toast(done?'Trọn vẹn yêu thương với '+m.name+' 💛':'Đã trao lì xì cho '+m.name);
            if(done)confetti();
        }
        break;
    }
    case 'sv-back':
        if(document.querySelector('#dialog')?.open)document.querySelector('#dialog').close();
        go('sumvay');
        break;
    case 'sv-delete':{
        const m=sumVayFind(id);
        if(m&&confirm('Xóa '+m.name+' khỏi danh sách?')){S.members=S.members.filter(x=>x.id!==id);save();render()}
        break;
    }
    case 'sv-card':{
        const m=sumVayFind(id);if(!m)return;
        const cat=SV.relation(m.rel)[2];
        if(D.wishes[cat]){wish.cat=cat;wish.index=0;wish.message=D.wishes[cat][0]}
        wish.recipient=m.name;saveDraft();go('wishes');
        break;
    }
    case 'sv-lucky':{
        const m=sumVayFind(id);if(!m)return;
        nextPerson=m.name;go('lucky');toast('Lượt lì xì này dành cho '+m.name);
        break;
    }
    case 'sv-reset':
        if(confirm('Bỏ mọi dấu tích chúc Tết, lì xì, hỏi thăm? Danh sách người thân và lịch sử bao đã mở vẫn được giữ.')){
            S.members.forEach(m=>{m.wished=m.lixi=m.called=false});save();render();
            if(S.history.some(p=>SV.findByName(S.members,p?.person)))toast('Các bao đã mở vẫn nằm trong Lộc đã nhận.');
        }
        break;
    case 'sv-idea':sumVayIdea=(sumVayIdea+1)%sumVayIdeas.length;render();break;
    case 'sv-filter':sumVayFilter=e.dataset.value==='todo'?'todo':'all';render();break;
    }
}
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target?.id==='sv-name'){ev.preventDefault();sumVayAction('sv-add',ev.target)}});
