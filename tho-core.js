/* Mừng thọ: dữ liệu buổi lễ, tuổi, đếm ngày. Hàm thuần, không I/O. */
(function(root, factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.ThoCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const YEAR=2027;
    const AGES=[60,70,75,80,85,90,100];
    const AGE_NAMES={60:'Lục tuần',70:'Thất tuần',75:'Mừng thọ 75',80:'Bát tuần',85:'Mừng thọ 85',90:'Cửu tuần',100:'Bách niên'};
    const MAX_TASKS=40, MAX_WISHES=60, MAX_TIMELINE=40;
    const text=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
    const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
    const validYear=y=>Number.isInteger(y)&&y>=1900&&y<=YEAR;
    const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T00:00:00'));
    let counter=0;
    const newId=p=>p+Date.now().toString(36)+(counter++).toString(36)+Math.random().toString(36).slice(2,5);
    function defaults(taskTexts){
        return {name:'Cha',full:'',year:0,age:70,date:'',place:'',
            tasks:(taskTexts||[]).map((t,i)=>({id:'tt'+i,text:t,done:false})),wishes:[],timeline:[]};
    }
    function normalize(raw,taskTexts){
        const base=defaults(taskTexts);
        if(!obj(raw))return base;
        const ids=new Set();
        const uid=(id,p,i)=>{let v=text(id,40)||p+i;if(ids.has(v))v+='-'+i;ids.add(v);return v};
        const out={
            name:text(raw.name,30)||base.name,full:text(raw.full,60),
            year:validYear(raw.year)?raw.year:0,
            age:AGES.includes(raw.age)?raw.age:70,
            date:validDate(raw.date)?raw.date:'',place:text(raw.place,80),
            tasks:Array.isArray(raw.tasks)?raw.tasks.filter(t=>obj(t)&&text(t.text,100)).slice(0,MAX_TASKS).map((t,i)=>({id:uid(t.id,'tt',i),text:text(t.text,100),done:t.done===true})):base.tasks,
            wishes:Array.isArray(raw.wishes)?raw.wishes.filter(w=>obj(w)&&text(w.text,2000)).slice(0,MAX_WISHES).map((w,i)=>({id:uid(w.id,'tw',i),from:text(w.from,40),text:text(w.text,2000)})):[],
            timeline:Array.isArray(raw.timeline)?raw.timeline.filter(t=>obj(t)&&validYear(t.year)&&text(t.text,160)).slice(0,MAX_TIMELINE).map((t,i)=>({id:uid(t.id,'tl',i),year:t.year,text:text(t.text,160)})):[]
        };
        return out;
    }
    function ageInfo(year){
        if(!validYear(year))return null;
        return {mu:YEAR-year+1,tron:YEAR-year};
    }
    // Năm sinh gợi ý cho mốc tuổi theo tuổi mụ (cách tính mừng thọ phổ biến) trong năm 2027.
    const birthYearFor=age=>YEAR-age+1;
    function daysUntil(date,now=new Date()){
        if(!validDate(date))return null;
        const [y,m,d]=date.split('-').map(Number);
        const target=Date.UTC(y,m-1,d);
        const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
        return Math.round((target-today)/86400000);
    }
    function sortedTimeline(list){return [...list].sort((a,b)=>a.year-b.year)}
    function makeWish(from,msg){const t=text(msg,2000);return t?{id:newId('tw'),from:text(from,40),text:t}:null}
    function makeEvent(year,msg){const y=Number(year),t=text(msg,160);return validYear(y)&&t?{id:newId('tl'),year:y,text:t}:null}
    function makeTask(msg){const t=text(msg,100);return t?{id:newId('tt'),text:t,done:false}:null}
    function title(tho){return 'Mừng thọ '+(tho.name||'Cha')+' '+tho.age+' tuổi'}
    function exportText(tho){
        const lines=[title(tho).toUpperCase()];
        if(tho.full)lines.push(tho.full+(tho.year?' (sinh năm '+tho.year+')':''));
        if(tho.date)lines.push('Ngày '+tho.date.split('-').reverse().join('/')+(tho.place?' · '+tho.place:''));
        if(tho.wishes.length){lines.push('','LỜI CHÚC CỦA CON CHÁU');tho.wishes.forEach(w=>lines.push('','“'+w.text+'”',w.from?'— '+w.from:''))}
        if(tho.timeline.length){lines.push('','HÀNH TRÌNH');sortedTimeline(tho.timeline).forEach(t=>lines.push(t.year+': '+t.text))}
        return lines.filter((l,i,a)=>!(l===''&&a[i-1]==='')).join('\n');
    }
    return {YEAR,AGES,AGE_NAMES,MAX_TASKS,MAX_WISHES,MAX_TIMELINE,defaults,normalize,ageInfo,birthYearFor,daysUntil,sortedTimeline,makeWish,makeEvent,makeTask,title,exportText};
});
