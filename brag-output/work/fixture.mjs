import {writeFileSync} from 'fs';
const A={name:'ECDSA',namedCurve:'P-256'},S={name:'ECDSA',hash:'SHA-256'};const keys={},priv={};
for(const w of['sam','maya','leo']){const k=await crypto.subtle.generateKey(A,true,['sign','verify']);keys[w]=await crypto.subtle.exportKey('jwk',k.publicKey);priv[w]=k.privateKey;}
const rows=[['leo',2,'Best dumplings in town.'],['maya',3,'So who owes me for lunch?'],['sam',4,'I owe you 50 for lunch.'],['sam',4,'I owe you 50 for lunch.','I owe you 5000 for lunch.'],['maya',6,'Nice try.']];
const messages=[];for(const[who,min,t,after]of rows){const s=await crypto.subtle.sign(S,priv[who],new TextEncoder().encode(t));messages.push({who,min,text:after||t,signature:Buffer.from(s).toString('base64')});}
messages[3].signature=messages[2].signature; // the edited record keeps the original signature
writeFileSync('fixture.json',JSON.stringify({keys,messages}));
