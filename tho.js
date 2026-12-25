'use strict';
/* Mừng thọ: kế hoạch buổi lễ, sổ lời chúc của con cháu, hành trình cuộc đời, thiệp mừng thọ. */
const TC=window.ThoCore;
let thoTab='prep';
const thoWishTemplates=()=>(D.wishes['Mừng thọ']||[]).map(w=>S.tho.name&&S.tho.name!=='Cha'?w.replace(/\bCha\b/g,S.tho.name):w);
function thoDays(){
    const d=TC.daysUntil(S.tho.date);
    if(d===null)return '<span class="tho-chip muted-chip">Chưa chọn ngày lễ</span>';
    if(d>0)return `<span class="tho-chip">Còn <b>${d}</b> ngày</span>`;
    if(d===0)return '<span class="tho-chip today">Hôm nay là ngày vui! 🎉</span>';
    return `<span class="tho-chip muted-chip">Đã diễn ra ${-d} ngày trước</span>`;
}
function thoScreen(){
    const t=S.tho,info=TC.ageInfo(t.year),done=t.tasks.filter(x=>x.done).length;
    const dateText=t.date?t.date.split('-').reverse().join('/'):'';
    let body='';
    if(thoTab==='prep')body=`<section class="panel"><div class="row between"><h2>Việc chuẩn bị</h2><span class="pill">${done}/${t.tasks.length} xong</span></div>
        <div class="progress"><span style="width:${t.tasks.length?done/t.tasks.length*100:0}%"></span></div>
        ${t.tasks.map(x=>`<div class="task ${x.done?'done':''}"><input type="checkbox" id="tt-${esc(x.id)}" data-action="tho-task" data-id="${esc(x.id)}" ${x.done?'checked':''}><label for="tt-${esc(x.id)}">${esc(x.text)}</label><button data-action="tho-task-del" data-id="${esc(x.id)}" aria-label="Xóa việc">×</button></div>`).join('')}
        <div class="row" style="margin-top:14px"><input class="text" id="tho-new-task" maxlength="100" placeholder="Thêm việc cần chuẩn bị" style="flex:1;min-width:150px;width:auto">${btn('tho-task-add','+ Thêm')}</div></section>`;
    if(thoTab==='wishes')body=`<section class="panel"><h2>Sổ lời chúc của con cháu</h2><p>Mỗi người viết một lời chúc cho ${esc(t.name)}. Đến ngày lễ có thể đọc to, in ra hoặc làm thành thiệp.</p>
        <div class="field"><label for="tho-from">Người chúc</label><input id="tho-from" maxlength="40" placeholder="Ví dụ: Con trưởng Minh, Cháu nội Bé Na" autocomplete="off"></div>
        <div class="field"><label for="tho-msg">Lời chúc</label><textarea id="tho-msg" rows="6" maxlength="2000" placeholder="Viết lời chúc, hoặc bấm “Gợi ý lời chúc”"></textarea></div>
        <div class="row">${btn('tho-suggest','✨ Gợi ý lời chúc','secondary')}${btn('tho-wish-add','+ Lưu vào sổ',t.wishes.length>=TC.MAX_WISHES?'':'',t.wishes.length>=TC.MAX_WISHES?'disabled':'')}</div></section>
        <section class="panel"><div class="row between"><h2>Đã có ${t.wishes.length} lời chúc</h2>${t.wishes.length?`<div class="row">${btn('tho-copy-all','Sao chép tất cả','outline small')}${btn('tho-download','↓ Tải sổ (.txt)','outline small')}</div>`:''}</div>
        ${t.wishes.length?t.wishes.map(w=>`<article class="tho-wish"><p>“${esc(w.text)}”</p>${w.from?`<small>— ${esc(w.from)}</small>`:''}<div class="row tho-wish-actions">${btn('tho-speak','🔊 Đọc','secondary small',`data-id="${esc(w.id)}"`)}${btn('tho-wish-card','💌 Làm thiệp','secondary small',`data-id="${esc(w.id)}"`)}<button class="btn outline small" data-action="tho-wish-del" data-id="${esc(w.id)}" aria-label="Xóa lời chúc">×</button></div></article>`).join(''):'<p class="empty">Chưa có lời chúc nào. Hãy là người đầu tiên!</p>'}</section>`;
    if(thoTab==='journey')body=`<section class="panel"><h2>Hành trình ${t.age} năm</h2><p>Ghi lại những mốc đáng nhớ trong cuộc đời ${esc(t.name)} để cả nhà cùng xem lại trong buổi lễ.</p>
        <div class="tho-form-row"><div class="field"><label for="tho-ev-year">Năm</label><input id="tho-ev-year" type="number" inputmode="numeric" min="1900" max="${TC.YEAR}" placeholder="${t.year||1958}"></div>
        <div class="field"><label for="tho-ev-text">Sự kiện</label><input id="tho-ev-text" maxlength="160" placeholder="Ví dụ: Cha Mẹ cưới nhau ở quê nội" autocomplete="off"></div></div>
        ${btn('tho-ev-add','+ Thêm mốc')}
        <div class="tho-ideas"><span class="muted">Gợi ý:</span>${D.thoTimelineIdeas.map(x=>`<button class="tho-idea" data-action="tho-idea" data-value="${esc(x)}">${esc(x)}</button>`).join('')}</div></section>
        <section class="panel">${t.timeline.length?`<ol class="tho-timeline">${TC.sortedTimeline(t.timeline).map(e=>`<li><b>${e.year}</b><div><p>${esc(e.text)}</p>${t.year&&e.year>t.year?`<small>${esc(t.name)} ${e.year-t.year} tuổi</small>`:t.year&&e.year===t.year?'<small>Năm sinh</small>':''}</div><button data-action="tho-ev-del" data-id="${esc(e.id)}" aria-label="Xóa mốc">×</button></li>`).join('')}</ol>`:'<p class="empty">Chưa có mốc nào. Bắt đầu từ năm sinh của '+esc(t.name)+' nhé.</p>'}</section>`;
    if(thoTab==='program')body=`<section class="panel"><h2>Gợi ý chương trình buổi lễ</h2><ol class="tho-program">${D.thoProgram.map(([a,b])=>`<li><b>${esc(a)}</b><p>${esc(b)}</p></li>`).join('')}</ol>
        <div class="notice">Phong tục mừng thọ mỗi vùng, mỗi nhà một khác. Hãy hỏi ý ${esc(t.name)} và người lớn trong họ, giữ buổi lễ vừa sức và ấm cúng.</div>
        <div class="notice">Nhiều nơi tính tuổi mừng thọ theo tuổi mụ: năm ${TC.YEAR}, người tròn ${t.age} tuổi mụ sinh năm ${TC.birthYearFor(t.age)}. Mừng thọ thường được tổ chức vào dịp đầu xuân hoặc đúng ngày sinh.</div></section>`;
    return head('Mừng thọ','Chuẩn bị ngày vui cho người thân lên tuổi thọ: kế hoạch buổi lễ, sổ lời chúc của con cháu và hành trình cuộc đời.')+
    `<section class="tho-hero"><div class="tho-seal" aria-hidden="true">壽</div><div class="tho-hero-text">
        <span class="eyebrow">${esc(TC.AGE_NAMES[t.age]||'Mừng thọ')}${t.age===70?' · Thất thập cổ lai hy':''}</span>
        <h2>${esc(TC.title(t))}</h2>
        <p>${t.full?esc(t.full)+' · ':''}${info?'Sinh năm '+t.year+' · '+info.mu+' tuổi mụ, '+info.tron+' tuổi tròn năm '+TC.YEAR:'Chưa nhập năm sinh'}</p>
        <p>${dateText?'📅 '+dateText:''}${t.place?' · 📍 '+esc(t.place):''}</p>
        <div class="row tho-hero-actions">${thoDays()}${btn('tho-card','💌 Tạo thiệp mừng thọ')}${btn('tho-edit','✎ Thông tin','secondary')}</div>
    </div></section>
    <div class="tho-stats"><div><b>${done}/${t.tasks.length}</b><span>Việc đã xong</span></div><div><b>${t.wishes.length}</b><span>Lời chúc</span></div><div><b>${t.timeline.length}</b><span>Mốc kỷ niệm</span></div></div>
    ${tabs([['prep','Chuẩn bị'],['wishes','Lời chúc'],['journey','Hành trình'],['program','Chương trình']],thoTab,'tho-tab')}${body}`;
}
function thoEditForm(){
    const t=S.tho;
    modal('Thông tin buổi mừng thọ',`<div class="field"><label for="tho-name">Gọi là</label><input id="tho-name" maxlength="30" value="${esc(t.name)}" placeholder="Cha, Bố, Ông, Bà…"></div>
    <div class="field"><label for="tho-full">Họ tên (tùy chọn)</label><input id="tho-full" maxlength="60" value="${esc(t.full)}"></div>
    <div class="tho-form-row"><div class="field"><label for="tho-year">Năm sinh</label><input id="tho-year" type="number" inputmode="numeric" min="1900" max="${TC.YEAR}" value="${t.year||''}" placeholder="${TC.birthYearFor(t.age)}"></div>
    <div class="field"><label for="tho-age">Mừng thọ</label><select id="tho-age">${TC.AGES.map(a=>`<option value="${a}" ${a===t.age?'selected':''}>${a} tuổi</option>`).join('')}</select></div></div>
    <div class="tho-form-row"><div class="field"><label for="tho-date">Ngày lễ</label><input id="tho-date" type="date" value="${esc(t.date)}"></div>
    <div class="field"><label for="tho-place">Địa điểm</label><input id="tho-place" maxlength="80" value="${esc(t.place)}" placeholder="Nhà nội, nhà hàng…"></div></div>
    ${btn('tho-save-info','Lưu thông tin')}`);
}
function thoMakeCard(message,sender){
    const t=S.tho;
    wish.theme='tho';wish.cat='Mừng thọ';
    const list=thoWishTemplates();
    wish.index=0;wish.message=message||list[0]||'';
    wish.heading=TC.title(t).slice(0,48);
    wish.recipient=t.name;wish.sender=sender||'';
    saveDraft();go('wishes');
}
function thoAction(a,e){
    const t=S.tho,id=e.dataset.id,val=id=>document.querySelector(id)?.value||'';
    switch(a){
    case 'tho-tab':thoTab=['prep','wishes','journey','program'].includes(e.dataset.value)?e.dataset.value:'prep';render();break;
    case 'tho-edit':thoEditForm();break;
    case 'tho-save-info':{
        const year=Number(val('#tho-year'));
        if(val('#tho-year')&&!TC.ageInfo(year))return toast('Năm sinh từ 1900 đến '+TC.YEAR+' nhé.');
        S.tho=TC.normalize({...t,name:val('#tho-name'),full:val('#tho-full'),year:val('#tho-year')?year:0,age:Number(val('#tho-age')),date:val('#tho-date'),place:val('#tho-place')},D.thoTasks);
        if(save()){$('#dialog').close();toast('Đã lưu thông tin')}render();break;
    }
    case 'tho-card':thoMakeCard();break;
    case 'tho-task':{const x=t.tasks.find(x=>x.id===id);if(x){x.done=!x.done;save();render()}break}
    case 'tho-task-del':t.tasks=t.tasks.filter(x=>x.id!==id);save();render();break;
    case 'tho-task-add':{if(t.tasks.length>=TC.MAX_TASKS)return toast('Danh sách đã đủ '+TC.MAX_TASKS+' việc');const x=TC.makeTask(val('#tho-new-task'));if(!x)return toast('Nhập việc cần chuẩn bị');t.tasks.push(x);save();render();break}
    case 'tho-suggest':{const list=thoWishTemplates();const box=document.querySelector('#tho-msg');if(box&&list.length){let next;do{next=list[L.randomIndex(list.length)]}while(list.length>1&&next===box.value);box.value=next}break}
    case 'tho-wish-add':{if(t.wishes.length>=TC.MAX_WISHES)return toast('Sổ đã đủ '+TC.MAX_WISHES+' lời chúc');const w=TC.makeWish(val('#tho-from'),val('#tho-msg'));if(!w)return toast('Viết lời chúc trước nhé');t.wishes.push(w);if(save()){toast('Đã lưu lời chúc'+(w.from?' của '+w.from:''));confetti()}render();break}
    case 'tho-wish-del':{const w=t.wishes.find(x=>x.id===id);if(w&&confirm('Xóa lời chúc này?')){t.wishes=t.wishes.filter(x=>x.id!==id);save();render()}break}
    case 'tho-speak':{const w=t.wishes.find(x=>x.id===id);if(w)speak(w.text+(w.from?'. '+w.from:''));break}
    case 'tho-wish-card':{const w=t.wishes.find(x=>x.id===id);if(w)thoMakeCard(w.text,w.from);break}
    case 'tho-copy-all':copyText(TC.exportText(t));break;
    case 'tho-download':download(new Blob(['﻿'+TC.exportText(t)],{type:'text/plain;charset=utf-8'}),'So-loi-chuc-mung-tho.txt');break;
    case 'tho-idea':{const box=document.querySelector('#tho-ev-text');if(box){box.value=e.dataset.value;box.focus()}break}
    case 'tho-ev-add':{if(t.timeline.length>=TC.MAX_TIMELINE)return toast('Đã đủ '+TC.MAX_TIMELINE+' mốc');const ev=TC.makeEvent(val('#tho-ev-year'),val('#tho-ev-text'));if(!ev)return toast('Nhập năm (1900–'+TC.YEAR+') và sự kiện');t.timeline.push(ev);save();render();break}
    case 'tho-ev-del':t.timeline=t.timeline.filter(x=>x.id!==id);save();render();break;
    }
}
