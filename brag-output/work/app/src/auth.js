const av=(a,b,t)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><text x="40" y="52" font-family="Helvetica Neue,sans-serif" font-weight="700" font-size="34" fill="#fff" text-anchor="middle">${t}</text></svg>`);
export const people={
 sam:{uid:'sam',displayName:'Sam',photoURL:av('#1d4f41','#11362c','S')},
 maya:{uid:'maya',displayName:'Maya',photoURL:av('#ff9a62','#f0603a','M')},
 leo:{uid:'leo',displayName:'Leo',photoURL:av('#6c8df5','#3f55c9','L')}};
const screen=new URLSearchParams(location.search).get('screen');
export function onAuthChange(cb){setTimeout(()=>cb(screen==='chat'?people.sam:null));}
export async function signInWithGoogle(){}
export async function signOut(){}
