'use strict';

/* Tết card studio. All illustrations and text stay on the device. */
const cardThemes = {
    gold: { name: 'Mai vàng may mắn', note: 'Tài lộc · may mắn', src: './assets/card-mai.webp', ink: '#72301d', accent: '#a3541b', center: 540 },
    red: { name: 'Đỏ son an khang', note: 'Thịnh vượng · như ý', src: './assets/card-red.webp', ink: '#fff4d5', accent: '#ffe09b', center: 540 },
    peach: { name: 'Hồng đào yêu thương', note: 'Yêu thương · hạnh phúc', src: './assets/card-peach.webp', ink: '#792f40', accent: '#a2474f', center: 540 },
    jade: { name: 'Xanh ngọc sum vầy', note: 'Bình an · đoàn viên', src: './assets/card-jade.webp', ink: '#263e29', accent: '#4b6236', center: 565 },
    night: { name: 'Đêm giao thừa', note: 'Pháo hoa · đoàn viên', src: './assets/card-night.webp', ink: '#fff1cf', accent: '#ffcf6e', center: 540 },
    tho: { name: 'Mừng thọ an khang', note: 'Phúc thọ · trường xuân', src: './assets/card-tho.webp', ink: '#7a1f22', accent: '#a8782a', center: 540 },
    lotus: { name: 'Sen hồng an nhiên', note: 'Thanh tịnh · an yên', src: './assets/card-lotus.webp', ink: '#2f4a3a', accent: '#b9506d', center: 540 },
    fuji: { name: 'Phú Sĩ mai vàng', note: 'Việt – Nhật · gần nhau', src: './assets/card-fuji.webp', ink: '#23324d', accent: '#b8402f', center: 540 }
};
const cardImages = new Map();
let cardRenderVersion = 0;
let preparedCard = null;

function cardScreen() {
    return head('Thiệp & lời chúc', 'Gửi một chút yêu thương đến những người thân yêu.') +
        `<div class="split card-studio">
        <section class="panel card-tpl">
            <div class="row between"><h3>Chọn mẫu thiệp</h3><span class="muted card-tpl-hint">Vuốt ngang xem ${Object.keys(cardThemes).length} mẫu →</span></div>
            <div class="card-template-grid" aria-label="Mẫu thiệp xuân">${Object.entries(cardThemes).map(([id,t])=>`<button type="button" class="card-template ${wish.theme===id?'selected':''}" data-action="theme" data-value="${id}" aria-pressed="${wish.theme===id}">
                <div class="card-thumb"><img src="${t.src}" alt="" loading="eager"><span style="color:${t.ink}">Xuân 2027<br><b>Tết an vui</b></span>${wish.theme===id?'<i aria-hidden="true">✓</i>':''}</div>
                <strong>${t.name}</strong><small>${t.note}</small></button>`).join('')}</div>
        </section>
        <section class="panel card-preview-panel">
            <div class="row between"><h3>Thiệp của bạn</h3><span class="muted card-image-size">1080 × 1350</span></div>
            <div class="card-preview-frame"><canvas id="card-canvas" width="1080" height="1350" role="img" aria-label="Ảnh xem trước thiệp Tết"></canvas></div>
            <p class="card-ready-status" id="card-ready" role="status" aria-live="polite">Đang tạo ảnh thiệp…</p>
            <div class="card-export-actions">${btn('share-card','Chia sẻ thiệp','', 'disabled data-card-export')}${btn('download-card','↓ Tải ảnh PNG','secondary', 'disabled data-card-export')}</div>
            <p class="muted card-share-tip">Gửi qua Messenger, Zalo, LINE… hoặc lưu vào Ảnh từ menu chia sẻ. Không thấy menu thì bấm “Tải ảnh PNG”.</p>
        </section>
        <section class="panel card-editor">
            <h3>Lời chúc của bạn</h3>
            <div class="field"><label for="wish-cat">Gửi tới</label><select id="wish-cat">${cats.map(c=>`<option ${c===wish.cat?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
            <div class="field"><label for="wish-template">Chọn mẫu lời chúc</label><select id="wish-template">${D.wishes[wish.cat].map((m,i)=>`<option value="${i}" ${i===wish.index?"selected":""}>${i+1}. ${esc(m.split("\n")[0].slice(0,82))}${m.length>82?"…":""}</option>`).join("")}</select></div><div class="row between"><span class="muted">Mẫu lời chúc ${wish.index+1}/${D.wishes[wish.cat].length}</span>${btn('next-wish','↻ Lời chúc khác','secondary small')}</div>
            <div class="field"><label for="card-heading">Tiêu đề thiệp</label><input id="card-heading" maxlength="48" value="${esc(wish.heading)}" placeholder="Chúc mừng năm mới"></div>
            <div class="field"><label for="recipient">Tên người nhận</label><input id="recipient" maxlength="60" value="${esc(wish.recipient)}" placeholder="Ví dụ: Ông bà"></div>
            <div class="field"><label for="message">Lời chúc</label><textarea id="message" rows="7" maxlength="1200" aria-describedby="message-count">${esc(wish.message)}</textarea></div>
            <div class="field"><label for="sender">Người gửi</label><input id="sender" maxlength="60" value="${esc(wish.sender)}" placeholder="Ví dụ: Gia đình con"></div>
            <div class="card-form-actions">${btn('copy-wish','⧉ Sao chép','secondary')}${btn('save-wish','♡ Lưu lời chúc','outline')}</div>
            ${btn('view-card','↑ Xem thiệp & chia sẻ','card-jump')}
        </section>

        </div>`+
        (S.favorites.length?`<section class="panel"><h2>Lời chúc yêu thích</h2>${S.favorites.map((x,i)=>`<div class="history-item"><span>${esc(x)}</span><div class="row">${btn('use-favorite','Dùng','secondary small',`data-id="${i}"`)}${btn('delete-favorite','×','outline small',`data-id="${i}"`)}</div></div>`).join('')}</section>`:'');
}
function getCardImage(src) {
    if (!cardImages.has(src)) {
        const promise = new Promise((resolve,reject)=>{
            const img = new Image();
            img.onload = ()=>resolve(img);
            img.onerror = ()=>reject(Error('Không tải được mẫu thiệp.'));
            img.src = src;
        });
        cardImages.set(src,promise);
        promise.catch(()=>cardImages.delete(src));
    }
    return cardImages.get(src);
}
function drawCard(canvas, image, data, theme) {
    const g = canvas.getContext('2d');
    const cx = theme.center;
    g.clearRect(0,0,1080,1350);
    g.drawImage(image,0,0,1080,1350);
    g.textAlign='center';
    g.textBaseline='top';
    // Chữ số lấy từ font có số thẳng hàng ("70" thay vì "7o" kiểu cổ của Playfair).
    const serif='"Playfair NoDigits", "Times New Roman", "Noto Serif", "Droid Serif", serif';
    const sans='-apple-system, BlinkMacSystemFont, Arial, sans-serif';
    function block(text, y, width, height, max, min, family, weight, color, spacing=1.28) {
        if (!text.trim()) return 0;
        const font=s=>weight+' '+s+'px '+family;
        const fitted=CardCore.fitBlock((t,s)=>{g.font=font(s);return g.measureText(t).width},text,width,height,max,min,spacing);
        g.font=font(fitted.size);
        g.fillStyle=color;
        fitted.lines.forEach((line,i)=>g.fillText(line,cx,y+i*fitted.lineHeight,width));
        return fitted.height;
    }
    block('XUÂN ĐINH MÙI  ·  2027', 132, 700, 40, 32, 24, sans, '600', theme.accent);
    let y=190;
    const heading=data.heading.trim()||'Chúc mừng năm mới';
    y+=block(heading,y,765,160,78,46,serif,'bold',theme.ink,1.15)+21;
    g.strokeStyle=theme.accent;g.lineWidth=2;
    g.beginPath();g.moveTo(cx-110,y+5);g.lineTo(cx-14,y+5);g.moveTo(cx+14,y+5);g.lineTo(cx+110,y+5);g.stroke();
    g.fillStyle=theme.accent;g.beginPath();g.moveTo(cx,y-3);g.lineTo(cx+8,y+5);g.lineTo(cx,y+13);g.lineTo(cx-8,y+5);g.fill();
    y+=35;
    if(data.recipient.trim()) y+=block('Thân gửi '+data.recipient.trim(),y,740,78,35,25,sans,'600',theme.ink)+12;
    // Keep the message and signature above the hand-painted sheep and decorations.
    const hasSender=!!data.sender.trim();
    const bottom=710;
    const area=Math.max(120,bottom-y-(hasSender?86:0));
    y+=block(data.message.trim(),y,740,area,41,15,sans,'400',theme.ink,1.30);
    if(hasSender) block('Thương gửi, '+data.sender.trim(),y+17,740,72,31,22,serif,'italic',theme.ink,1.22);
}
function setCardReady(status, enabled) {
    const el=document.querySelector('#card-ready');
    if(el)el.textContent=status;
    document.querySelectorAll('[data-card-export]').forEach(b=>b.disabled=!enabled);
}
async function updateCardPreview() {
    const canvas=document.querySelector('#card-canvas');
    const version=++cardRenderVersion;
    preparedCard=null;
    if(!canvas)return;
    setCardReady('Đang tạo ảnh thiệp…',false);
    const data={...wish};
    const theme=cardThemes[data.theme]||cardThemes.gold;
    try {
        const img=await getCardImage(theme.src);
        // Vietnamese headings need the bundled serif before drawing to canvas.
        try{if(document.fonts?.load)await Promise.race([Promise.all([document.fonts.load('bold 60px "Playfair NoDigits"','Tết Mừng Xuân'),document.fonts.load('italic 30px "Playfair NoDigits"','Thương gửi')]),new Promise(r=>setTimeout(r,1500))])}catch{}
        if(version!==cardRenderVersion||!canvas.isConnected)return;
        drawCard(canvas,img,data,theme);
        await new Promise(resolve=>setTimeout(resolve,120));
        if(version!==cardRenderVersion||!canvas.isConnected)return;
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
        if(version!==cardRenderVersion||!canvas.isConnected)return;
        if(!blob)throw Error('Không tạo được PNG.');
        preparedCard=new File([blob],'Thiep-Tet-Nha-Minn-2027.png',{type:'image/png'});
        setCardReady('Thiệp đã sẵn sàng để gửi!',true);
    }catch(e){
        if(version!==cardRenderVersion)return;
        console.warn(e);
        setCardReady('Chưa tạo được ảnh. Hãy thử chọn lại mẫu thiệp.',false);
    }
}
function downloadPreparedCard() {
    if(!preparedCard)return toast('Thiệp đang được tạo. Vui lòng đợi một chút.');
    download(preparedCard,preparedCard.name);
    toast('Đã tạo ảnh thiệp PNG');
}
function cardShareFallback() {
    modal('Gửi thiệp qua Messenger',`<p>1. Tải ảnh thiệp về điện thoại hoặc máy tính.</p><p>2. Mở Messenger, chọn người nhận và đính kèm ảnh vừa tải.</p><div class="card-export-actions">${btn('download-card','↓ Tải ảnh PNG')}<a class="btn secondary" href="https://www.messenger.com/" target="_blank" rel="noopener noreferrer">Mở Messenger ↗</a></div><p class="muted">Tạo thiệp không cần Internet sau khi ứng dụng đã lưu offline. Gửi ảnh qua Messenger cần kết nối mạng.</p>`);
}
async function sharePreparedCard() {
    const file=preparedCard;
    if(!file)return toast('Thiệp đang được tạo. Vui lòng đợi một chút.');
    try {
        if(typeof navigator.share==='function' && navigator.canShare?.({files:[file]})) {
            await navigator.share({files:[file],title:'Chúc mừng năm mới 2027'});
            return;
        }
    } catch(e) {
        if(e.name==='AbortError')return;
    }
    cardShareFallback();
}
