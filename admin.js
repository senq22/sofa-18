'use strict';
const $=id=>document.getElementById(id);
const base='https://vwvymxufnuxcpxnwqprr.supabase.co',key='sb_publishable_z3V5Fz5tgG6n9DhjHo9g6A_bH_hV0Vz';
const hash=new URLSearchParams(location.hash.slice(1));
history.replaceState(null,'',location.pathname);
let token=hash.get('access_token'),limit=25;
const note=t=>$('info').textContent=t;
async function api(path,method='GET',data){
 const headers={apikey:key,'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 if(path.startsWith('/rest/'))headers.Prefer=method==='GET'?'count=exact':'return=representation';
 const r=await fetch(base+path,{method,headers,cache:'no-store',signal:AbortSignal.timeout(20000),body:data?JSON.stringify(data):undefined});
 if(!r.ok){if(token&&r.status===401){token=null;location.reload()}throw Error()}
 return r;
}
const auth='/auth/v1/',db='/rest/v1/dreams';
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
function card(row){
 const a=node('article',''),detail=node('details',''),summary=node('summary',''),stamp=node('time',new Date(row.created_at).toLocaleString('ru-RU')),mark=node('strong',row.is_read?'':'  ✦ Новое'),del=node('button','Удалить письмо');
 if(!row.is_read)a.className='unread';
 summary.append(stamp,mark,node('span',row.message.slice(0,55)+(row.message.length>55?'…':'')));
 detail.append(summary,node('p',row.message),del);a.append(detail);
 const path=db+'?id=eq.'+encodeURIComponent(row.id)+'&select=id';
 detail.ontoggle=async()=>{
 if(!detail.open||row.is_read)return;
 try{const rows=await(await api(path,'PATCH',{is_read:true})).json();if(!rows.length)throw Error();row.is_read=true;mark.textContent='';a.className='';count()}catch{note('Не удалось отметить письмо прочитанным.')}
 };
 del.onclick=async()=>{
 if(!confirm('Удалить это письмо навсегда?'))return;
 del.disabled=true;
 try{const rows=await(await api(path,'DELETE')).json();if(!rows.length)throw Error();a.remove();await load()}catch{note('Проверь список после обновления.');del.disabled=false}
 };
 return a
}
function count(){$('total').textContent=$('list').childElementCount?'На странице новых писем — '+document.querySelectorAll('article.unread').length:'Писем пока нет'}
async function load(){
 note('Загрузка…');
 try{
 const r=await api(db+'?select=id,created_at,message,is_read&order=created_at.desc&limit='+limit);
 const rows=await r.json();if(!token)return;
 $('list').replaceChildren(...rows.map(card));count();$('more').hidden=rows.length>=Number(r.headers.get('content-range')?.split('/')[1]||0);
 $('box').hidden=false;$('gate').hidden=true;note('');
 }catch{note('Не удалось открыть письма. Проверь подключение и доступ.')}
}
$('refresh').onclick=load;
$('more').onclick=()=>{limit+=25;load()};
$('exit').onclick=async()=>{$('list').replaceChildren();$('box').hidden=true;try{await api(auth+'logout?scope=local','POST')}finally{token=null;location.reload()}};
if(hash.has('error'))note('Ссылка больше не действует. Запроси новую ссылку по почте.');
if(token){
 $('address').hidden=$('email').disabled=$('recover').hidden=true;
 $('title').textContent='Новый пароль';$('label').textContent='Придумай пароль от 7 символов';
 $('pass').autocomplete='new-password';$('enter').textContent='Сохранить и войти';
}
$('recover').onclick=async()=>{
 if(!$('email').reportValidity())return;
 $('recover').disabled=true;
 try{await api(auth+'recover','POST',{email:$('email').value.trim()});note('Проверь почту владельца, включая папку «Спам».')}catch{note('Не удалось запросить ссылку. Повтори позже.')}finally{$('recover').disabled=false}
};
$('login').onsubmit=async e=>{
 e.preventDefault();$('enter').disabled=true;note('Входим…');
 const password=$('pass').value;
 try{
 if(token){await api(auth+'user','PUT',{password})}
 else{const r=await api(auth+'token?grant_type=password','POST',{email:$('email').value.trim(),password});token=(await r.json()).access_token}
 $('pass').value='';$('gate').hidden=true;$('box').hidden=false;await load()
 }catch{note(token?'Не удалось задать пароль. Проверь ссылку и попробуй другой пароль.':'Проверь почту и пароль.')}finally{$('enter').disabled=false}
};

