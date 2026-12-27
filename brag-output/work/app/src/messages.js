import { verifyMessage } from './crypto.js';
import { people } from './auth.js';
export async function publishPublicKey(){}
export async function sendMessage(){}
export function subscribeToMessages(handler){(async()=>{
 const fx=await (await fetch('/fixture.json')).json();
 for(const m of fx.messages){const p=people[m.who];
  const status=(await verifyMessage(fx.keys[m.who],m.signature,m.text))?'valid':'invalid';
  handler({uid:p.uid,name:p.displayName,photoUrl:p.photoURL,text:m.text,status,createdAt:new Date().setHours(13,m.min,0,0)});}
 window.ready=true;})();return()=>{};}
