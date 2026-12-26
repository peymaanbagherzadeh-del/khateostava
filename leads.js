const endpoint = "https://script.google.com/macros/s/AKfycbzb1IYg-QPntNUzgf4jdszdeA5mvCXODZVoWTJapJPwYqtrktes_7lYIWyo5cC9ZpjVGg/exec";
const params=new URLSearchParams(location.search);
const tracking={};
for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
 const v=params.get(key); if(v)tracking[key]=v.slice(0,100);
}
for(const a of document.querySelectorAll('a[href^="/contact/"],a[href^="/raymand/"]')){
 const url=new URL(a.href);for(const [k,v] of Object.entries(tracking))url.searchParams.set(k,v);
 a.href=url;
}
const form=document.querySelector('form.panel');
if(form){
 const btn=form.querySelector('button'),msg=form.querySelector('output'),sel=form.elements.topic;
 if([...sel.options].some(o=>o.value===params.get('topic')))sel.value=params.get('topic');
 if(!endpoint){
 document.querySelector('#notice').textContent='ثبت آنلاین هنوز فعال نیست. برای پیگیری، متن آماده را در واتساپ ارسال کنید.';
 btn.textContent='ادامه در واتساپ';
 }
 let id='';
 form.oninput=()=>{id='';msg.textContent=''};
 form.onsubmit=async e=>{
 e.preventDefault();
 const d=Object.fromEntries(new FormData(form));
 d.full=d.full.trim();d.topic=sel.selectedOptions[0].textContent;
 d.mobile=d.mobile.replace(/[۰-۹٠-٩]/g,c=>c.charCodeAt(0)%16).replace(/[\s()-]/g,'').replace(/^(?:\+98|0098|98)/,'0');
 if(d.full.length<2||!/^09\d{9}$/.test(d.mobile)){msg.textContent='نام و شماره موبایل ۱۱ رقمی را بررسی کنید.';return}
 if(!endpoint){location.href='https://wa.me/989117439309?text='+encodeURIComponent(['درخواست تماس',d.full,d.mobile,d.topic,d.city,d.note].filter(Boolean).join('\n'));return}
 id=id||crypto.randomUUID();
 const inputs=[...form.querySelectorAll('input,select,textarea,button')];inputs.forEach(i=>i.disabled=true);msg.textContent='در حال ثبت…';
 try{
 const res=await fetch(endpoint,{method:'POST',credentials:'omit',body:JSON.stringify({...d,...tracking,id}),signal:AbortSignal.timeout(25000)});
 const result=await res.json();if(!res.ok||!result.ok||result.id!==id)throw Error();
 msg.textContent='درخواست ثبت شد. کد پیگیری: '+id.slice(0,8);form.reset();id='';
 }catch{msg.textContent='ثبت تأیید نشد. دوباره تلاش کنید یا با ما تماس بگیرید.'}
 finally{inputs.forEach(i=>i.disabled=false)}
 };
 btn.disabled=false;
}
