const BASE=import.meta.env.VITE_API_URL||'http://localhost:8080/api';
export function getToken(){return localStorage.getItem('anywhere_token')}
export function setSession(token,user){localStorage.setItem('anywhere_token',token);localStorage.setItem('anywhere_user',JSON.stringify(user))}
export function clearSession(){localStorage.removeItem('anywhere_token');localStorage.removeItem('anywhere_user')}
export function getUser(){try{return JSON.parse(localStorage.getItem('anywhere_user'))}catch{return null}}
export async function api(path,options={}){
 const headers={'Content-Type':'application/json',...(options.headers||{})};const token=getToken();if(token)headers.Authorization=`Bearer ${token}`;
 const res=await fetch(BASE+path,{...options,headers});
 if(res.status===401){clearSession();if(!path.includes('/auth/login'))window.dispatchEvent(new Event('auth-expired'))}
 if(!res.ok){let msg=`Request failed (${res.status})`;try{msg=(await res.json()).message||msg}catch{}throw new Error(msg)}
 if(res.status===204)return null;return res.json();
}
