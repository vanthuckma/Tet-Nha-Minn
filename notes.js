'use strict';
/* Sổ thơ & lời chúc: cả nhà tự viết thơ, lời chúc, kỷ niệm dài; lưu trên máy, dùng offline, có trong bản sao lưu JSON. */
const NC=window.NotesCore;
const NOTE_DRAFT_KEY='tet-nha-minn-note-draft';
let notesFilter='all', notesEdit=null;

function noteDraft(){try{return JSON.parse(localStorage.getItem(NOTE_DRAFT_KEY)||'null')||{}}catch{return {}}}
function noteDraftSave(){
    const d=noteFormRead();
    try{if(d.body||d.title)localStorage.setItem(NOTE_DRAFT_KEY,JSON.stringify({...d,edit:notesEdit}));else localStorage.removeItem(NOTE_DRAFT_KEY)}catch{}
}
function noteFormRead(){
    const v=id=>document.querySelector(id)?.value||'';
    return {kind:v('#note-kind'),title:v('#note-title'),author:v('#note-author'),body:v('#note-body')};
}
function notesScreen(){
    const notes=NC.sort(S.notes||[]);
    const draft=noteDraft();
    if(!notesEdit&&draft.edit&&notes.some(n=>n.id===draft.edit))notesEdit=draft.edit;
    const editing=notesEdit&&notes.find(n=>n.id===notesEdit);
    // Bản nháp chưa lưu (kể cả khi đang sửa một bài) được giữ lại nếu lỡ thoát app.
    const d=(draft.body&&(draft.edit||null)===(notesEdit||null))?draft:editing||{};
    const st=NC.stats(notes);
    const shown=notes.filter(n=>notesFilter==='all'||n.kind===notesFilter);
    const len=(d.body||'').length;
    return head('Sổ thơ & lời chúc','Nơi cả nhà viết thơ, lời chúc và những câu chuyện Tết của riêng mình, dài bao nhiêu tùy thích. Lưu ngay trên máy, viết được cả khi không có mạng.')+
    `<div class="split notes-split">
    <section class="panel notes-editor" id="notes-editor">
        <h2>${editing?'✏️ Sửa bài':'✍️ Viết bài mới'}</h2>
        <div class="notes-form-row">
            <div class="field"><label for="note-kind">Loại</label><select id="note-kind">${NC.KINDS.map(k=>`<option value="${k[0]}" ${(d.kind||'tho')===k[0]?'selected':''}>${k[2]} ${esc(k[1])}</option>`).join('')}</select></div>
            <div class="field"><label for="note-author">Người viết</label><input id="note-author" maxlength="${NC.AUTHOR}" value="${esc(d.author||S.name||'')}" placeholder="Ví dụ: Con Minh" autocomplete="off"></div>
        </div>
        <div class="field"><label for="note-title">Tên bài (không bắt buộc)</label><input id="note-title" maxlength="${NC.TITLE}" value="${esc(d.title||'')}" placeholder="Ví dụ: Xuân về nhà nội" autocomplete="off"></div>
        <div class="field"><label for="note-body">Nội dung</label><textarea id="note-body" rows="12" maxlength="${NC.BODY}" placeholder="Viết bài thơ, lời chúc hay câu chuyện Tết… Xuống dòng thoải mái, dài bao nhiêu cũng được.">${esc(d.body||'')}</textarea>
        <div class="notes-count"><span id="note-count">${len.toLocaleString('vi-VN')}</span>/${NC.BODY.toLocaleString('vi-VN')} ký tự · tự lưu bản nháp</div></div>
        <div class="row">${btn('note-save',editing?'Lưu thay đổi':'Lưu vào sổ')}${editing||len?btn('note-cancel',editing?'Hủy sửa':'Xóa bản nháp','outline'):''}</div>
    </section>
    <section class="panel notes-list-panel">
        <div class="row between"><h2>Sổ của nhà mình</h2><span class="pill">${notes.length} bài</span></div>
        ${tabs([['all','Tất cả'],...NC.KINDS.map(k=>[k[0],k[1]+(st[k[0]]?' '+st[k[0]]:'')])],notesFilter,'note-filter')}
        ${shown.length?`<div class="notes-list">${shown.map(n=>{const k=NC.kind(n.kind);return `<button class="note-card" data-action="note-open" data-id="${esc(n.id)}"><span class="note-icon">${k[2]}</span><span class="note-main"><b>${esc(NC.displayTitle(n))}</b><small>${esc(k[1])}${n.author?' · '+esc(n.author):''} · ${new Date(n.updated||n.created||Date.now()).toLocaleDateString('vi-VN')}</small><span class="note-excerpt">${esc(NC.excerpt(n))}</span></span></button>`}).join('')}</div>`
            :`<p class="empty">${notes.length?'Chưa có bài nào ở mục này.':'Sổ còn trống. Hãy viết bài thơ hay lời chúc đầu tiên cho mùa xuân này nhé!'}</p>`}
    </section></div>`;
}
function noteFind(id){return (S.notes||[]).find(n=>n.id===id)}
function noteOpen(n){
    const k=NC.kind(n.kind);
    modal(k[2]+' '+k[1],`<article class="note-read"><h3>${esc(NC.displayTitle(n))}</h3>${n.author?`<p class="note-by">— ${esc(n.author)}</p>`:''}<div class="note-body">${esc(n.body)}</div></article>
    <div class="row note-actions">${btn('note-edit','✏️ Sửa','secondary small',`data-id="${esc(n.id)}"`)}${btn('note-copy','Sao chép','secondary small',`data-id="${esc(n.id)}"`)}${btn('note-share','Chia sẻ','secondary small',`data-id="${esc(n.id)}"`)}${btn('note-card','💌 Làm thiệp','secondary small',`data-id="${esc(n.id)}"`)}${btn('note-delete','Xóa','outline small danger',`data-id="${esc(n.id)}"`)}</div>`);
}
async function notesAction(a,e){
    const id=e.dataset.id;
    switch(a){
    case 'note-save':{
        const input=noteFormRead();
        if(!NC.body(input.body))return toast('Hãy viết nội dung trước nhé.');
        const list=S.notes||[];
        let next;
        if(notesEdit&&noteFind(notesEdit)){next=list.map(n=>n.id===notesEdit?NC.update(n,input):n)}
        else{
            if(list.length>=NC.MAX)return toast('Sổ đã đủ '+NC.MAX+' bài. Hãy xóa bớt bài cũ.');
            next=[NC.make(input),...list];
        }
        const wasEdit=!!notesEdit;
        if(save({...S,notes:next})){
            notesEdit=null;try{localStorage.removeItem(NOTE_DRAFT_KEY)}catch{}
            notesFilter='all';render();toast(wasEdit?'Đã lưu thay đổi':'Đã lưu vào sổ ✍️');
        }
        break;
    }
    case 'note-cancel':
        if(!notesEdit&&!confirm('Xóa bản nháp đang viết?'))return;
        notesEdit=null;try{localStorage.removeItem(NOTE_DRAFT_KEY)}catch{}render();break;
    case 'note-filter':notesFilter=NC.KINDS.some(k=>k[0]===e.dataset.value)?e.dataset.value:'all';render();break;
    case 'note-open':{const n=noteFind(id);if(n)noteOpen(n);break}
    case 'note-edit':{
        const n=noteFind(id);if(!n)return;
        notesEdit=n.id;document.querySelector('#dialog')?.close();render();
        document.querySelector('#notes-editor')?.scrollIntoView({block:'start',behavior:'smooth'});
        break;
    }
    case 'note-copy':{const n=noteFind(id);if(n)await copyText(NC.plainText(n));break}
    case 'note-share':{
        const n=noteFind(id);if(!n)return;
        const text=NC.plainText(n);
        try{if(navigator.share){await navigator.share({title:NC.displayTitle(n),text});return}}catch(err){if(err?.name==='AbortError')return}
        await copyText(text);
        break;
    }
    case 'note-card':{
        const n=noteFind(id);if(!n)return;
        wish.message=n.body.slice(0,1200);
        if(n.title)wish.heading=n.title.slice(0,48);
        if(n.author)wish.sender=n.author.slice(0,60);
        saveDraft();document.querySelector('#dialog')?.close();go('wishes');
        toast(n.body.length>1200?'Thiệp lấy 1.200 ký tự đầu của bài.':'Đã đưa bài vào thiệp');
        break;
    }
    case 'note-delete':{
        const n=noteFind(id);if(!n)return;
        if(!confirm('Xóa “'+NC.displayTitle(n)+'” khỏi sổ?'))return;
        if(save({...S,notes:(S.notes||[]).filter(x=>x.id!==id)})){if(notesEdit===id)notesEdit=null;document.querySelector('#dialog')?.close();render();toast('Đã xóa bài')}
        break;
    }
    }
}
document.addEventListener('input',e=>{
    if(!['note-body','note-title','note-author'].includes(e.target.id))return;
    if(e.target.id==='note-body'){const c=document.querySelector('#note-count');if(c)c.textContent=e.target.value.length.toLocaleString('vi-VN')}
    clearTimeout(notesAction.t);notesAction.t=setTimeout(noteDraftSave,400);
});
document.addEventListener('change',e=>{if(e.target.id==='note-kind')noteDraftSave()});
