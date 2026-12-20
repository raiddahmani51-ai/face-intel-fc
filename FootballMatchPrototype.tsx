import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, X } from 'lucide-react';

type Props = { onClose: () => void };
type Footballer = { mesh: THREE.Group; team: 0 | 1; number: number; home: THREE.Vector3; speed: number };

const HOME = [
  [0,-49],[-24,-34],[-8,-34],[8,-34],[24,-34],[-18,-15],[0,-13],[18,-15],[-22,3],[0,7],[22,3],
] as const;
const AWAY = HOME.map(([x,z]) => [-x,-z] as const);

export function FootballMatchPrototype({ onClose }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const actions = useRef({ up:false, down:false, left:false, right:false, sprint:false, paused:false });
  const [score, setScore] = useState([0,0]);
  const [clock, setClock] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState(10);
  const selectedRef = useRef(10);
  useEffect(() => { selectedRef.current = selected; }, [selected]);
  const [message, setMessage] = useState('انطلقت المباراة');

  useEffect(() => {
    const mount = host.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#9bc8e8');
    scene.fog = new THREE.Fog('#9bc8e8', 85, 180);
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 260);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x34543b, 2.1));
    const sun = new THREE.DirectionalLight(0xffffff, 2.3);
    sun.position.set(-35, 65, -15); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024);
    sun.shadow.camera.left=-75; sun.shadow.camera.right=75; sun.shadow.camera.top=90; sun.shadow.camera.bottom=-90;
    scene.add(sun);

    const grass = new THREE.Mesh(new THREE.PlaneGeometry(72,112), new THREE.MeshStandardMaterial({color:0x237a43, roughness:0.94}));
    grass.rotation.x=-Math.PI/2; grass.receiveShadow=true; scene.add(grass);
    const stripeMat = new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.8});
    const line = (x:number,z:number,w:number,d:number) => { const m=new THREE.Mesh(new THREE.BoxGeometry(w,0.025,d),stripeMat); m.position.set(x,0.018,z); scene.add(m); };
    line(0,0,68,0.16); line(0,-56,68,0.16); line(0,56,68,0.16); line(-34,0,0.16,112); line(34,0,0.16,112);
    const circle = new THREE.Mesh(new THREE.RingGeometry(9.12,9.3,64),stripeMat); circle.rotation.x=-Math.PI/2; circle.position.y=0.025; scene.add(circle);
    const centerDot = new THREE.Mesh(new THREE.CircleGeometry(0.25,20),stripeMat); centerDot.rotation.x=-Math.PI/2; centerDot.position.y=0.03; scene.add(centerDot);
    for (const z of [-56,56]) {
      line(0,z+(z<0?5:-5),40,0.15); line(-20,z+(z<0?5:-5),0.15,10); line(20,z+(z<0?5:-5),0.15,10);
      line(0,z+(z<0?16:-16),20,0.15); line(-10,z+(z<0?16:-16),0.15,22); line(10,z+(z<0?16:-16),0.15,22);
      const goal = new THREE.Group(); const gz=z<0?-56:56; const inward=z<0?1:-1;
      const postMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.5});
      for (const x of [-3.7,3.7]) { const p=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,2.5,10),postMat); p.position.set(x,1.25,gz); goal.add(p); }
      const bar=new THREE.Mesh(new THREE.BoxGeometry(7.4,0.18,0.18),postMat); bar.position.set(0,2.5,gz); goal.add(bar);
      const net=new THREE.Mesh(new THREE.BoxGeometry(7.2,2.3,2.2),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.22})); net.position.set(0,1.2,gz+inward*1.1); goal.add(net); scene.add(goal);
    }
    const standMat=new THREE.MeshStandardMaterial({color:0x263b50,roughness:1});
    for (const side of [-1,1]) { const stand=new THREE.Mesh(new THREE.BoxGeometry(13,5,118),standMat); stand.position.set(side*43,2.2,0); scene.add(stand); }

    const players: Footballer[]=[];
    const makePlayer=(team:0|1,index:number,x:number,z:number)=>{
      const group=new THREE.Group();
      const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(0.62,0.85,4,8),new THREE.MeshStandardMaterial({color:team===0?0x1d55db:0xd83b35,roughness:.72}));
      shirt.position.y=1.28; shirt.castShadow=true; group.add(shirt);
      const head=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),new THREE.MeshStandardMaterial({color:0xc58d68,roughness:.8})); head.position.y=2.12; head.castShadow=true; group.add(head);
      const shorts=new THREE.Mesh(new THREE.BoxGeometry(.85,.38,.58),new THREE.MeshStandardMaterial({color:team===0?0xf3f5fa:0x22252a})); shorts.position.y=.72; group.add(shorts);
      const labelCanvas=document.createElement('canvas'); labelCanvas.width=128; labelCanvas.height=64; const ctx=labelCanvas.getContext('2d');
      if(ctx){ctx.fillStyle='white';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.fillText(String(index+1),64,46);}
      const tex=new THREE.CanvasTexture(labelCanvas); const number=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true})); number.scale.set(.7,.35,1); number.position.y=1.35; group.add(number);
      group.position.set(x,0,z); scene.add(group);
      players.push({mesh:group,team,number:index+1,home:new THREE.Vector3(x,0,z),speed:team===0?7.2:6.4});
    };
    HOME.forEach(([x,z],i)=>makePlayer(0,i,x,z)); AWAY.forEach(([x,z],i)=>makePlayer(1,i,x,z));
    const ball=new THREE.Mesh(new THREE.SphereGeometry(.48,18,14),new THREE.MeshStandardMaterial({color:0xf7f7f2,roughness:.48})); ball.position.set(0,.5,0); ball.castShadow=true; scene.add(ball);
    const ballLines=new THREE.Mesh(new THREE.TorusGeometry(.32,.025,4,12),new THREE.MeshStandardMaterial({color:0x202020})); ballLines.position.copy(ball.position); scene.add(ballLines);
    const controlled=()=>players[selectedRef.current];
    let ballVelocity=new THREE.Vector3(); let last=performance.now(); let elapsed=0; let raf=0; let localScore=[0,0]; let shownSecond=-1; let tackleCooldown=0;
    const resetAfterGoal=(team:0|1)=>{
      localScore[team]++; setScore([...localScore]); setMessage(team===0?'هدف لصالح FACE INTEL FC!':'هدف للفريق المنافس!');
      ball.position.set(0,.5,0); ballVelocity.set(0,0,0);
      players.forEach(p=>p.mesh.position.copy(p.home));
    };
    const pass=()=>{
      const p=controlled(); const candidates=players.filter(q=>q.team===0&&q!==p).sort((a,b)=>a.mesh.position.distanceToSquared(p.mesh.position)-b.mesh.position.distanceToSquared(p.mesh.position));
      const target=candidates.find(q=>q.mesh.position.z>p.mesh.position.z-3)??candidates[0];
      if(ball.position.distanceTo(p.mesh.position)<4.4){const dir=target.mesh.position.clone().sub(ball.position).setY(0).normalize();ballVelocity.copy(dir.multiplyScalar(20));setMessage('تمريرة إلى زميلك');}
      else {setMessage('اقترب من الكرة للتمرير');}
    };
    const shoot=()=>{const p=controlled(); if(ball.position.distanceTo(p.mesh.position)<4.8){const dir=new THREE.Vector3(-p.mesh.position.x*.015,0.05,1).normalize();ballVelocity.copy(dir.multiplyScalar(31));setMessage('تسديدة قوية!');}else setMessage('اقترب من الكرة للتسديد');};
    const switchPlayer=()=>{const nearest=players.map((p,i)=>({p,i})).filter(x=>x.p.team===0).sort((a,b)=>a.p.mesh.position.distanceToSquared(ball.position)-b.p.mesh.position.distanceToSquared(ball.position))[0];if(nearest)setSelected(nearest.i);};
    const tackle=()=>{if(tackleCooldown>0){setMessage('انتظر لحظة قبل محاولة افتكاك أخرى');return;}const p=controlled();const carrier=players.filter(q=>q.team===1&&q.number!==1).sort((a,b)=>a.mesh.position.distanceToSquared(p.mesh.position)-b.mesh.position.distanceToSquared(p.mesh.position))[0];if(!carrier||carrier.mesh.position.distanceTo(p.mesh.position)>3.5){setMessage('اقترب من المنافس لافتكاك الكرة');return;}const away=ball.position.clone().sub(p.mesh.position).setY(0).normalize();ballVelocity.copy(away.multiplyScalar(12));ballVelocity.y=2.1;tackleCooldown=0.85;setMessage('افتكاك الكرة!');};
    const keydown=(e:KeyboardEvent)=>{const a=actions.current;if(['ArrowUp','KeyW'].includes(e.code))a.up=true;if(['ArrowDown','KeyS'].includes(e.code))a.down=true;if(['ArrowLeft','KeyA'].includes(e.code))a.left=true;if(['ArrowRight','KeyD'].includes(e.code))a.right=true;if(e.code==='ShiftLeft')a.sprint=true;if(e.code==='Space'){e.preventDefault();shoot();}if(e.code==='KeyJ')pass();if(e.code==='KeyK')switchPlayer();};
    const keyup=(e:KeyboardEvent)=>{const a=actions.current;if(['ArrowUp','KeyW'].includes(e.code))a.up=false;if(['ArrowDown','KeyS'].includes(e.code))a.down=false;if(['ArrowLeft','KeyA'].includes(e.code))a.left=false;if(['ArrowRight','KeyD'].includes(e.code))a.right=false;if(e.code==='ShiftLeft')a.sprint=false;};
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
    const resize=()=>{const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
    const observer=new ResizeObserver(resize);observer.observe(mount);resize();
    const animate=(now:number)=>{
      raf=requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
      if(!actions.current.paused){tackleCooldown=Math.max(0,tackleCooldown-dt);elapsed+=dt;
        if(Math.floor(elapsed)!==shownSecond){shownSecond=Math.floor(elapsed);setClock(shownSecond);}
        const user=controlled(); const a=actions.current; const move=new THREE.Vector3((a.right?1:0)-(a.left?1:0),0,(a.down?1:0)-(a.up?1:0));
        if(move.lengthSq()>0){move.normalize();user.mesh.position.addScaledVector(move,dt*(a.sprint?10:7));user.mesh.position.x=THREE.MathUtils.clamp(user.mesh.position.x,-32,32);user.mesh.position.z=THREE.MathUtils.clamp(user.mesh.position.z,-52,52);user.mesh.rotation.y=Math.atan2(move.x,move.z);}
        // Keep close control when the selected footballer reaches the ball.
        const userBallDistance=user.mesh.position.distanceTo(ball.position);
        if(userBallDistance<1.75 && ballVelocity.length()<5){
          const forward=new THREE.Vector3(Math.sin(user.mesh.rotation.y),0,Math.cos(user.mesh.rotation.y));
          const dribbleTarget=user.mesh.position.clone().addScaledVector(forward,1.05);
          dribbleTarget.y=.48;
          ball.position.lerp(dribbleTarget,Math.min(1,dt*12));
          ballVelocity.multiplyScalar(.35);
        }
        // Tactical AI: one opponent presses the ball, teammates preserve their lanes,
        // and goalkeepers stay in their penalty area instead of joining the chase.
        const opponents=players.filter(p=>p.team===1);
        const pressing=opponents.filter(p=>p.number!==1).reduce<Footballer|null>((best,p)=>!best||p.mesh.position.distanceToSquared(ball.position)<best.mesh.position.distanceToSquared(ball.position)?p:best,null);
        players.forEach((p,i)=>{
          if(p===user)return;
          const pos=p.mesh.position;
          let target=p.home.clone();
          const ballOffset=ball.position.clone().sub(p.home);
          if(p.number===1){
            // Goalkeeper tracks the ball laterally but remains close to goal.
            target.x=THREE.MathUtils.clamp(ball.position.x*.42,-5.2,5.2);
            target.z=p.team===0?-49:49;
          } else if(p.team===1 && p===pressing){
            target.copy(ball.position).add(new THREE.Vector3(0,0,p.team===1?1.25:-1.25));
          } else if(p.team===1){
            target.x+=THREE.MathUtils.clamp(ballOffset.x*.16,-5,5);
            target.z+=THREE.MathUtils.clamp(ballOffset.z*.12,-7,7);
          } else {
            // Home-team support runs are limited to nearby midfield/forward players.
            if(p.number>=7 && Math.abs(ballOffset.z)<22){
              target.x+=THREE.MathUtils.clamp(ballOffset.x*.18,-4,4);
              target.z+=THREE.MathUtils.clamp(ballOffset.z*.14,-5,5);
            }
          }
          const delta=target.sub(pos);
          if(delta.length()>0.4){delta.normalize();pos.addScaledVector(delta,dt*p.speed*(p.team===1?1:.78));}
          pos.x=THREE.MathUtils.clamp(pos.x,-33,33);
          pos.z=THREE.MathUtils.clamp(pos.z,-54,54);
        });
        const carrier=players.filter(p=>p.team===1).sort((a,b)=>a.mesh.position.distanceToSquared(ball.position)-b.mesh.position.distanceToSquared(ball.position))[0];
        if(carrier&&ball.position.distanceTo(carrier.mesh.position)<1.65&&ballVelocity.length()<2){const toward=new THREE.Vector3(-carrier.mesh.position.x*.015,0,-1).normalize();ballVelocity.copy(toward.multiplyScalar(9));}
        ballVelocity.y-=17*dt;ball.position.addScaledVector(ballVelocity,dt);if(ball.position.y<.48){ball.position.y=.48;if(ballVelocity.y<0)ballVelocity.y*=-.38;ballVelocity.x*=.985;ballVelocity.z*=.985;}else{ballVelocity.multiplyScalar(.998);}
        if(ball.position.x<-33||ball.position.x>33)ballVelocity.x*=-.65;
        if(ball.position.y<2.45&&ball.position.z>55&&Math.abs(ball.position.x)<3.8)resetAfterGoal(0);else if(ball.position.y<2.45&&ball.position.z< -55&&Math.abs(ball.position.x)<3.8)resetAfterGoal(1);else if(Math.abs(ball.position.z)>55)ballVelocity.z*=-.55;
        ballLines.position.copy(ball.position);ballLines.rotation.x+=dt*4;ballLines.rotation.z+=dt*3;
        const focus=user.mesh.position.clone().lerp(ball.position,.28);const desired=new THREE.Vector3(focus.x*.48,11,focus.z-17);camera.position.lerp(desired,1-Math.exp(-dt*2.8));camera.lookAt(focus.x,0,focus.z+5);
      }
      renderer.render(scene,camera);
    };
    raf=requestAnimationFrame(animate);
    const onAction=(ev:Event)=>{const type=(ev as CustomEvent).detail;if(type==='pass')pass();if(type==='shoot')shoot();if(type==='switch')switchPlayer();if(type==='tackle')tackle();};
    window.addEventListener('ficf-action',onAction);
    return ()=>{cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('ficf-action',onAction);scene.traverse(o=>{if(o instanceof THREE.Mesh || o instanceof THREE.Sprite){if('geometry' in o) o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose();}});renderer.dispose();renderer.domElement.remove();};
  },[]);

  const hold=(key:keyof typeof actions.current,value:boolean)=>{actions.current[key]=value;};
  const action=(type:string)=>window.dispatchEvent(new CustomEvent('ficf-action',{detail:type}));
  return <div className="fixed inset-0 z-[100] bg-slate-950 text-white">
    <div ref={host} className="absolute inset-0" />
    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between bg-gradient-to-b from-black/70 to-transparent p-3">
      <div className="pointer-events-auto"><button onClick={onClose} className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/45 px-3 py-2 text-sm"><X size={16}/> خروج</button></div>
      <div className="rounded-2xl border border-white/20 bg-black/55 px-5 py-2 text-center backdrop-blur"><div className="text-[10px] font-bold tracking-[.22em] text-emerald-300">FACE INTEL FC</div><div className="text-2xl font-black tabular-nums">{score[0]} - {score[1]}</div><div className="text-xs text-slate-200">{String(Math.floor(clock/60)).padStart(2,'0')}:{String(clock%60).padStart(2,'0')}</div></div>
      <button className="pointer-events-auto rounded-xl border border-white/20 bg-black/45 p-2" onClick={()=>{setPaused(v=>{actions.current.paused=!v;return !v;});}}>{paused?<Play size={18}/>:<Pause size={18}/>}</button>
    </div>
    <div className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 rounded-full bg-black/45 px-4 py-1.5 text-xs text-white/90">{message}</div>
    {paused&&<div className="absolute inset-0 flex items-center justify-center bg-black/55"><div className="rounded-2xl border border-white/20 bg-slate-900/90 p-6 text-center"><Pause className="mx-auto mb-2"/><div className="text-xl font-black">المباراة متوقفة</div><button onClick={()=>{setPaused(false);actions.current.paused=false;}} className="mt-4 rounded-xl bg-emerald-400 px-6 py-3 font-black text-slate-950">متابعة المباراة</button></div></div>}
    <div style={{touchAction:"none"}} className="absolute bottom-4 left-4 flex flex-col items-center gap-1 select-none">
      <button onPointerDown={()=>hold('up',true)} onPointerUp={()=>hold('up',false)} onPointerLeave={()=>hold('up',false)} onPointerCancel={()=>hold('up',false)} className="rounded-xl border border-white/20 bg-black/50 p-3"><ArrowUp/></button>
      <div className="flex gap-1"><button onPointerDown={()=>hold('left',true)} onPointerUp={()=>hold('left',false)} onPointerLeave={()=>hold('left',false)} onPointerCancel={()=>hold('left',false)} className="rounded-xl border border-white/20 bg-black/50 p-3"><ArrowLeft/></button><button onPointerDown={()=>hold('down',true)} onPointerUp={()=>hold('down',false)} onPointerLeave={()=>hold('down',false)} onPointerCancel={()=>hold('down',false)} className="rounded-xl border border-white/20 bg-black/50 p-3"><ArrowDown/></button><button onPointerDown={()=>hold('right',true)} onPointerUp={()=>hold('right',false)} onPointerLeave={()=>hold('right',false)} onPointerCancel={()=>hold('right',false)} className="rounded-xl border border-white/20 bg-black/50 p-3"><ArrowRight/></button></div>
    </div>
    <div style={{touchAction:"none"}} className="absolute bottom-6 right-4 grid grid-cols-2 gap-2"><button onPointerDown={()=>hold('sprint',true)} onPointerUp={()=>hold('sprint',false)} onPointerLeave={()=>hold('sprint',false)} onPointerCancel={()=>hold('sprint',false)} className="rounded-full border border-white/20 bg-sky-600/80 px-4 py-4 text-xs font-black">سرعة</button><button onClick={()=>action('shoot')} className="rounded-full border border-white/20 bg-rose-600/90 px-4 py-4 text-xs font-black">تسديد</button><button onClick={()=>action('pass')} className="rounded-full border border-white/20 bg-emerald-600/90 px-4 py-4 text-xs font-black">تمرير</button><button onClick={()=>action('switch')} className="rounded-full border border-white/20 bg-amber-500/90 px-4 py-4 text-xs font-black">تبديل لاعب</button><button onClick={()=>action('tackle')} className="rounded-full border border-white/20 bg-violet-600/90 px-4 py-4 text-xs font-black">افتكاك</button></div>
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 text-[9px] text-white/70">22 لاعبًا · 11 ضد 11 · نموذج أولي قيد التطوير</div>
  </div>;
}
