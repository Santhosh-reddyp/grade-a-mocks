"use strict";
/* The papers are stored encrypted. The passcode opens them in this browser and the key is remembered here. */
const WRAP=Uint8Array.from(atob('PHQTrAM6zbxD4K2hA6GpD4E2LgDtKZxnWIc5pVYjY2IVX0q4qsiJbmgcg7fIkm00U1LFZ6Akj/SGqmkrhJYpZXUZgZMp7ynhTDMTAA=='),c=>c.charCodeAt(0));
let PACK=null;const pics={};
const PIC=n=>pics[n]||=URL.createObjectURL(new Blob([Uint8Array.from(atob(PACK.img[n]),c=>c.charCodeAt(0))],{type:'image/webp'}));
async function openPack(key,buf){const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(16,28)},key,buf.slice(28));
  PACK=JSON.parse(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
async function unlock(){
  show('lock','<p>Loading…</p>');let buf;
  try{const r=await fetch('papers.bin');if(!r.ok)throw 0;buf=await r.arrayBuffer()}catch{return show('lock','<h1>Grade A mock papers</h1><p>The papers did not load. Check your connection and refresh.</p>')}
  const salt=new Uint8Array(buf.slice(0,16)),tag=btoa(String.fromCharCode(...salt)),kept=store.get('key',null);
  if(kept?.t===tag)try{await openPack(await crypto.subtle.importKey('jwk',kept.k,'AES-GCM',false,['decrypt']),buf);return home()}catch{}
  show('lock','<h1>Grade A mock papers</h1><p>Enter the passcode once. This browser will remember it.</p><form id="lf"><label for="lc"><b>Passcode</b></label><br><input id="lc" type="text" inputmode="numeric" autocomplete="off" autocapitalize="none" spellcheck="false" style="font:inherit;padding:10px 12px;min-height:44px;width:min(320px,100%);border:1px solid #8d99a5;border-radius:4px;margin:6px 8px 8px 0"><button class="p">Open</button><p id="lm" role="alert"></p></form>');
  $('lf').onsubmit=async e=>{e.preventDefault();$('lm').textContent='Opening…';
    try{const base=await crypto.subtle.importKey('raw',new TextEncoder().encode($('lc').value.trim().toLowerCase()),'PBKDF2',false,['deriveKey']);
      const pin=await crypto.subtle.deriveKey({name:'PBKDF2',salt:WRAP.slice(0,16),iterations:2000000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
      const key=await crypto.subtle.importKey('raw',await crypto.subtle.decrypt({name:'AES-GCM',iv:WRAP.slice(16,28)},pin,WRAP.slice(28)),'AES-GCM',true,['decrypt']);
      await openPack(key,buf);store.set('key',{t:tag,k:await crypto.subtle.exportKey('jwk',key)});home()}
    catch{$('lm').textContent='That passcode is not right.'}}}
