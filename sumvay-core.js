/* Xuân Sum Vầy: family list helpers (can chi, tuổi, validation). Pure functions, no I/O. */
(function(root, factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.SumVayCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const TET_YEAR=2027;
    const MAX=40;
    const STEMS=['Canh','Tân','Nhâm','Quý','Giáp','Ất','Bính','Đinh','Mậu','Kỷ'];
    const BRANCHES=['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
    const ANIMALS=['🐭','🐮','🐯','🐱','🐲','🐍','🐴','🐐','🐵','🐔','🐶','🐷'];
    // Relation → wish category used by the card studio (must exist in TET.wishes).
    const RELATIONS=Object.freeze([
        ['ong-ba','Ông bà','Ông bà'],['bo-me','Bố mẹ','Bố mẹ'],['vo-chong','Vợ / chồng','Vợ chồng'],
        ['con-chau','Con cháu','Con yêu'],['anh-chi-em','Anh chị em','Bạn bè'],['ho-hang','Họ hàng','Bố mẹ'],
        ['ban-be','Bạn bè','Bạn bè'],['dong-nghiep','Đồng nghiệp','Đồng nghiệp'],['thay-co','Thầy cô','Ông bà'],
        ['nguoi-nhat','Bạn Nhật','Việt–Nhật'],['xa-que','Người thân ở xa','Xa quê']
    ]);
    const relationIds=RELATIONS.map(r=>r[0]);
    const text=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
    const validYear=y=>Number.isInteger(y)&&y>=1900&&y<=TET_YEAR;
    function canChi(year){
        if(!validYear(year))return null;
        const b=((year-4)%12+12)%12;
        return {name:STEMS[year%10]+' '+BRANCHES[b],branch:BRANCHES[b],animal:ANIMALS[b]};
    }
    // Tuổi mụ (truyền thống) tính theo năm Tết; tuổi tròn tính theo năm dương lịch.
    function ages(year){
        if(!validYear(year))return null;
        return {mu:TET_YEAR-year+1,tron:TET_YEAR-year};
    }
    // Năm tuổi: cùng địa chi với năm Đinh Mùi 2027.
    const isBirthYearOfSheep=year=>validYear(year)&&canChi(year).branch==='Mùi';
    function relation(id){return RELATIONS.find(r=>r[0]===id)||RELATIONS[6]}
    function makeMember(input,now=Date.now()){
        const name=text(input?.name,40);
        if(!name)return null;
        const year=Number(input?.year);
        return {id:'m'+now.toString(36)+Math.random().toString(36).slice(2,6),name,
            rel:relationIds.includes(input?.rel)?input.rel:'ban-be',
            year:validYear(year)?year:0,wished:false,lixi:false,called:false};
    }
    function normalizeMembers(raw){
        if(!Array.isArray(raw))return [];
        const seen=new Set();
        return raw.filter(m=>m&&typeof m==='object'&&text(m.name,40)).slice(0,MAX).map((m,i)=>{
            let id=text(m.id,40)||'m-'+i;
            if(seen.has(id))id+='-'+i;
            seen.add(id);
            return {id,name:text(m.name,40),rel:relationIds.includes(m.rel)?m.rel:'ban-be',
                year:validYear(m.year)?m.year:0,wished:m.wished===true,lixi:m.lixi===true,called:m.called===true};
        });
    }
    function stats(members){
        const n=members.length;
        const count=k=>members.filter(m=>m[k]).length;
        return {total:n,wished:count('wished'),lixi:count('lixi'),called:count('called')};
    }
    return {TET_YEAR,MAX,RELATIONS,canChi,ages,isBirthYearOfSheep,relation,makeMember,normalizeMembers,stats};
});
