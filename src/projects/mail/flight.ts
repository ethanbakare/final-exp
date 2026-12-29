/* eslint-disable */
/** The letter's way into the envelope. Movement and times are the design's own. */
/* one clock for everything: each part has one track per property, from 0 to the end, so nothing can drift apart or overrule another. Times in milliseconds */
type Frame = Keyframe & { at: number };
const mix=(a: number,b: number,p: number)=>a+(b-a)*p,soft=(p: number)=>p*p*(3-2*p),END=2240;
const pictures=()=>Promise.all(['rest','body','flap'].map(n=>{const i=new Image();i.src=`/images/mail/envelope-${n}.webp`;return i.decode().catch(()=>undefined)}));
/** Loaded with the window, so that they are there when the letter flies. */
const ready=pictures();
const wait=(ms: number)=>new Promise<void>(done=>setTimeout(done,ms));

/** The letter goes into its envelope and comes back empty. emptied: nobody sees the fields now; landed: the empty letter is back. */
export async function flight(root: HTMLElement,{emptied,landed}: {emptied: () => void; landed: () => void}){
 await Promise.race([ready,wait(500)]);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){emptied();landed();return}
 const part=(name: string)=>root.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
 const sheet=part('sheet'),all: Animation[]=[];
 const track=(q: HTMLElement,...frames: (Frame | Frame[])[])=>{const k=frames.flat();if(k[0].at>0)k.unshift({...k[0],at:0,easing:'linear'});if(k[k.length-1].at<END)k.push({...k[k.length-1],at:END});
  const a=q.animate(k.map(({at,...r})=>({...r,offset:at/END})),{duration:END,fill:'both'});all.push(a);return a};
 const run=(from: number,to: number,f: (p: number) => Keyframe): Frame[]=>Array.from({length:Math.round((to-from)/(1000/60))+1},(_,i,n=Math.round((to-from)/(1000/60)))=>({at:mix(from,to,i/n),...f(i/n)}));
 const s=sheet.getBoundingClientRect(),q=part('paper').getBoundingClientRect();
 /* no envelope to be seen (the keyboard is still there, or a phone on its side): the letter only fades */
 if(!q.width||!s.width){await sheet.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}).finished.catch(()=>undefined);emptied();landed();sheet.getAnimations().forEach(a=>a.cancel());await sheet.animate([{opacity:0},{opacity:1}],260).finished.catch(()=>undefined);return}
 const dark=matchMedia('(prefers-color-scheme: dark)').matches;
 const OPEN=0,OPENED=390,TAKE=230,LAND=780,DROP=870,IN=1270,SHUT=1230,CLOSED=1560,PRESS=1530,BACK=1770;
 /* the flap: which of the 37 pictures at which moment; past the upright it is behind the letter, before it in front */
 const turn=(p: number,front: boolean)=>{const n=Math.round(36*p);return{n,opacity:(n<18)===front?1:0,easing:'steps(1,end)'}};
for(const [c,front] of [['flap-before',true],['flap-behind',false]] as const){
  const k=[...run(OPEN,OPENED,p=>turn(soft(p),front)),...run(SHUT,CLOSED,p=>turn(1-soft(p),front))];
  track(part(c),k.map(({at,opacity,easing})=>({at,opacity,easing}) as Frame));track(part(c).querySelector('b')!,k.map(({at,n,easing})=>({at,easing,transform:`translate(${-(n as number)%8*48}px,${-((n as number)>>3)*60}px)`}) as Frame));
 }
 track(part('rest'),{at:0,opacity:0,easing:'steps(1,end)'},{at:CLOSED+20,opacity:1});track(part('cell'),{at:0,opacity:1,easing:'steps(1,end)'},{at:CLOSED+20,opacity:.004});
 /* the letter: gets as small as the paper and lands above the pocket. It rises first, then goes across */
 const kx=q.width/s.width,ky=q.height/(s.height+5.853),dx=q.left+q.width/2-s.left-s.width/2,dy=q.top+q.height/2-(s.top-5.853)-(s.height+5.853)/2;
 sheet.style.transformOrigin='50% calc(50% - 2.93px)';
 const shrink=run(TAKE,LAND,p=>{const m=soft(p),y=soft(Math.min(1,p*1.18)),z=1-Math.pow(1-m,1.5);return{transform:`translate(${dx*m}px,${dy*y}px) scale(${mix(1,kx,z)},${mix(1,ky,z)})`}});
 /* and at the end the message comes forward again, empty, from tiny to full size in its own place */
 track(sheet,shrink,{at:BACK-20,transform:shrink[shrink.length-1].transform,easing:'steps(1,end)'},{at:BACK,transform:'translate(0px,0px) scale(.08)',easing:'cubic-bezier(.2,.75,.3,1)'},{at:BACK+320,transform:'translate(0px,0px) scale(1.018)',easing:'ease-in-out'},{at:BACK+460,transform:'translate(0px,0px) scale(1)'});
 for(const c of sheet.children)track(c as HTMLElement,{at:TAKE+20,opacity:1},{at:TAKE+240,opacity:0,easing:'steps(1,end)'},{at:BACK-20,opacity:1});
 if(dark)track(sheet,{at:TAKE,backgroundColor:'#232221',easing:'ease-in'},{at:TAKE+380,backgroundColor:'#ffffff',easing:'steps(1,end)'},{at:BACK-20,backgroundColor:'#232221'});
 track(sheet,{at:LAND,opacity:1},{at:LAND+80,opacity:0},{at:BACK,opacity:0},{at:BACK+110,opacity:1});
 /* the empty place shows as the letter leaves it, and goes when the letter fills it again */
 track(part('slot'),{at:TAKE+70,opacity:0},{at:TAKE+330,opacity:1},{at:BACK+110,opacity:1},{at:BACK+330,opacity:0});
 track(part('paper'),{at:LAND-30,opacity:0,easing:'steps(1,end)'},{at:LAND-10,opacity:1});
 /* a small lift, then down into the pocket */
 track(part('paper'),{at:DROP,transform:'translateY(0px)',easing:'cubic-bezier(.3,0,.6,1)'},{at:DROP+100,transform:'translateY(-3px)',easing:'cubic-bezier(.6,0,.35,1)'},{at:IN,transform:'translateY(33px)'});
 /* closed: the envelope goes down and comes back up, like a button */
 track(part('fly'),{at:PRESS,transform:'scale(1)',easing:'cubic-bezier(.3,0,.5,1)'},{at:PRESS+130,transform:'scale(.8)',easing:'cubic-bezier(.3,0,.3,1)'},{at:PRESS+310,transform:'scale(1.07)',easing:'ease-in-out'},{at:PRESS+440,transform:'scale(1)'});
 const last=track(part('pocket'),{at:0,opacity:1},{at:END,opacity:1});
 const soon=[setTimeout(emptied,1290),setTimeout(landed,BACK+300)];
 await last.finished.catch(()=>soon.forEach(clearTimeout));
 all.forEach(a=>a.cancel());sheet.style.transformOrigin='';
}
