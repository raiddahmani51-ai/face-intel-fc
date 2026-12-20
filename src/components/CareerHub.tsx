import { useMemo, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRightLeft, Award, Banknote, Dumbbell, Search, Shield, Users, X } from 'lucide-react';
import {
  CareerPlayer, CareerSave, PlayerPosition, loadCareerSave,
  resolveTransferOffer, saveCareerSave, sellSquadPlayer, submitTransferOffer,
} from '../game/career';

type Tab = 'overview' | 'squad' | 'market';
const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const posName: Record<PlayerPosition, string> = { GK:'GK',CB:'CB',LB:'LB',RB:'RB',CDM:'CDM',CM:'CM',CAM:'CAM',LW:'LW',RW:'RW',ST:'ST' };

interface Props { onClose: () => void; onPlayMatch: () => void; }
export function CareerHub({ onClose, onPlayMatch }: Props) {
  const [save, setSave] = useState<CareerSave>(() => loadCareerSave());
  const [tab, setTab] = useState<Tab>('overview');
  const [query, setQuery] = useState('');
  const [position, setPosition] = useState('ALL');
  const [selected, setSelected] = useState<CareerPlayer | null>(null);
  const [fee, setFee] = useState('');
  const [wage, setWage] = useState('');
  const [years, setYears] = useState('3');
  const [notice, setNotice] = useState('');
  const update = (next: CareerSave) => setSave(saveCareerSave(next));
  const filteredMarket = useMemo(() => save.market.filter(p => p.status === 'listed' && p.name.toLowerCase().includes(query.toLowerCase()) && (position === 'ALL' || p.position === position)), [save.market, query, position]);
  const avg = Math.round(save.squad.reduce((sum,p)=>sum+p.overall,0) / Math.max(1,save.squad.length));
  const openOffer = (p: CareerPlayer) => { setSelected(p); setFee(String(p.value)); setWage(String(p.wage)); setYears('3'); };
  const makeOffer = () => {
    if (!selected) return;
    const next = submitTransferOffer(save, selected.id, Number(fee), Number(wage), Number(years));
    if (!next) { setNotice('العرض غير صالح أو الميزانية غير كافية.'); return; }
    const offer = next.offers[next.offers.length - 1];
    const resolved = resolveTransferOffer(next, offer.id);
    if (!resolved) { setNotice('تعذر معالجة العرض.'); return; }
    update(resolved);
    const accepted = resolved.offers.find(o=>o.id===offer.id)?.status === 'accepted';
    setNotice(accepted ? `تم التعاقد مع ${selected.name}!` : 'رفض النادي العرض. جرّب رفع قيمة الصفقة أو الراتب.');
    setSelected(null);
  };
  const train = (p: CareerPlayer) => {
    if (save.budget < 150_000 || p.overall >= Math.min(99, p.potential)) { setNotice('لا توجد ميزانية كافية أو وصل اللاعب لأقصى تقييم.'); return; }
    const squad = save.squad.map(x => x.id === p.id ? { ...x, overall: Math.min(99, x.potential, x.overall+1), value: Math.round(x.value*1.08) } : x);
    update({ ...save, budget: save.budget-150_000, squad });
    setNotice(`تم تدريب ${p.name} ورفع تقييمه نقطة واحدة.`);
  };
  const sell = (p: CareerPlayer) => {
    const next = sellSquadPlayer(save,p.id,Math.round(p.value*0.9));
    if (!next) { setNotice('يجب الاحتفاظ بـ11 لاعبًا على الأقل.'); return; }
    update(next); setNotice(`تم بيع ${p.name}.`);
  };
  return <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#090611] text-white" dir="rtl">
    <div className="min-h-full bg-[radial-gradient(ellipse_at_top,#174b35_0%,#07170f_48%,#030907_100%)]">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#090611]/90 px-4 py-3 backdrop-blur-xl">
        <button onClick={onClose} className="flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm"><ArrowLeft size={17}/> رجوع</button>
        <div className="text-center"><div className="text-xs font-bold tracking-[.25em] text-violet-300">FACE INTEL</div><div className="font-black">نمط المسيرة المهنية</div></div>
        <div className="w-20"/>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 p-4 pb-12">
        <section className="overflow-hidden rounded-3xl border border-violet-300/20 bg-gradient-to-br from-violet-900/80 to-slate-950 p-5 shadow-2xl">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="text-xs font-bold tracking-widest text-violet-300">CAREER MODE · SEASON {save.season}</div><h1 className="mt-2 text-3xl font-black">{save.clubName}</h1><p className="mt-1 text-sm text-slate-300">ابنِ فريقك، طوّر اللاعبين، واصنع تاريخ النادي.</p></div><div className="rounded-2xl bg-white/10 p-3 text-center"><Award className="mx-auto text-amber-300"/><div className="mt-1 text-2xl font-black">{avg}</div><div className="text-[10px] text-slate-300">قوة الفريق</div></div></div>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"><Stat icon={<Banknote size={17}/>} label="ميزانية الانتقالات" value={money(save.budget)}/><Stat icon={<Users size={17}/>} label="عدد اللاعبين" value={`${save.squad.length} لاعب`}/><Stat icon={<Shield size={17}/>} label="قوة التشكيلة" value={`${avg} OVR`}/><Stat icon={<Dumbbell size={17}/>} label="ميزانية الرواتب" value={money(save.weeklyWageBudget)}/></div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-300/20 bg-violet-300/10 px-4 py-3"><div><div className="text-sm font-bold text-violet-100">مباراة تجريبية 11 ضد 11</div><div className="mt-1 text-xs text-violet-100/70">جرّب الملعب ثلاثي الأبعاد والتحكم والتمرير والتسديد والكاميرا الديناميكية.</div></div><button onClick={onPlayMatch} className="rounded-xl bg-violet-400 px-5 py-3 text-sm font-black text-slate-950">ابدأ المباراة</button></div>
        </section>
        <nav className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-black/20 p-1">{(['overview','squad','market'] as Tab[]).map((t,i)=><button key={t} onClick={()=>setTab(t)} className={`rounded-xl py-3 text-sm font-bold ${tab===t?'bg-violet-400 text-slate-950':'text-slate-300'}`}>{['الرئيسية','الفريق','سوق الانتقالات'][i]}</button>)}</nav>
        {notice && <div className="flex items-center justify-between rounded-xl border border-violet-300/20 bg-violet-950/60 px-4 py-3 text-sm text-violet-100"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}
        {tab==='overview' && <div className="grid gap-3 sm:grid-cols-2"><Panel title="آخر أخبار النادي"><p className="text-sm text-slate-300">بدأت موسمك الأول. لديك {save.squad.length} لاعبًا وميزانية انتقالات قدرها {money(save.budget)}.</p><p className="mt-3 text-xs text-slate-400">نصيحة المدرب: قوِّ خط الدفاع وابحث عن لاعب شاب بإمكانات عالية.</p></Panel><Panel title="آخر العروض"><p className="text-sm text-slate-300">{save.offers.length ? `${save.offers.length} عرض مسجل في سجل الانتقالات.` : 'لا توجد عروض انتقالات حتى الآن.'}</p>{save.offers.slice(-3).reverse().map(o=><div key={o.id} className="mt-2 flex justify-between text-xs text-slate-300"><span>{save.market.find(p=>p.id===o.playerId)?.name ?? 'لاعب'}</span><span>{o.status==='accepted'?'مقبول':o.status==='rejected'?'مرفوض':'قيد الانتظار'}</span></div>)}</Panel><Panel title="إدارة الموسم"><p className="text-sm text-slate-300">الموسم {save.season} · تشكيلتك الحالية تضم {save.squad.length} لاعبًا.</p><button onClick={()=>setTab('squad')} className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-sm">إدارة التشكيلة</button></Panel><Panel title="الكشافة"><p className="text-sm text-slate-300">ابحث في السوق عن المواهب الشابة واللاعبين المناسبين لخطتك.</p><button onClick={()=>setTab('market')} className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-sm">استكشاف السوق</button></Panel></div>}
        {tab==='squad' && <section className="space-y-2"><div className="flex items-center justify-between"><h2 className="text-xl font-black">قائمة الفريق</h2><span className="text-xs text-slate-400">{save.squad.length} لاعبًا · لا يمكن البيع تحت 11</span></div>{save.squad.map(p=><PlayerRow key={p.id} player={p}><button onClick={()=>train(p)} className="rounded-lg bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-200">تدريب 150K</button><button onClick={()=>sell(p)} disabled={save.squad.length<=11} className="rounded-lg bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200 disabled:opacity-30">بيع</button></PlayerRow>)}</section>}
        {tab==='market' && <section className="space-y-3"><h2 className="text-xl font-black">سوق الانتقالات</h2><div className="grid gap-2 sm:grid-cols-[1fr_150px]"><label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3"><Search size={17} className="text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث عن لاعب..." className="w-full bg-transparent py-3 text-sm outline-none"/></label><select value={position} onChange={e=>setPosition(e.target.value)} className="rounded-xl border border-white/10 bg-[#1a1230] px-3 py-3 text-sm"><option value="ALL">كل المراكز</option>{Object.keys(posName).map(p=><option key={p} value={p}>{p}</option>)}</select></div>{filteredMarket.length ? filteredMarket.map(p=><PlayerRow key={p.id} player={p}><button onClick={()=>openOffer(p)} className="flex items-center gap-1 rounded-lg bg-violet-400 px-3 py-2 text-xs font-black text-slate-950"><ArrowRightLeft size={14}/> تقديم عرض</button></PlayerRow>) : <p className="rounded-xl bg-white/5 p-5 text-center text-sm text-slate-400">لا يوجد لاعبون مطابقون.</p>}</section>}
      </main>
      {selected && <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/70 p-3 sm:items-center"><div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#110b1d] p-5 shadow-2xl"><div className="flex items-center justify-between"><h3 className="text-lg font-black">عرض انتقال — {selected.name}</h3><button onClick={()=>setSelected(null)}><X/></button></div><p className="mt-1 text-xs text-slate-400">قيمة اللاعب: {money(selected.value)} · الراتب الحالي: {money(selected.wage)} / أسبوع</p><label className="mt-4 block text-xs text-slate-300">قيمة العرض (€)<input type="number" value={fee} onChange={e=>setFee(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 p-3 text-base text-white"/></label><label className="mt-3 block text-xs text-slate-300">الراتب الأسبوعي (€)<input type="number" value={wage} onChange={e=>setWage(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 p-3 text-base text-white"/></label><label className="mt-3 block text-xs text-slate-300">مدة العقد<select value={years} onChange={e=>setYears(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-[#1a1230] p-3 text-white">{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label><button onClick={makeOffer} className="mt-5 w-full rounded-xl bg-violet-400 p-3 font-black text-slate-950">إرسال العرض للنادي</button></div></div>}
    </div>
  </div>;
}
function Stat({icon,label,value}:{icon:ReactNode;label:string;value:string}) { return <div className="rounded-xl border border-white/10 bg-black/20 p-3"><div className="flex items-center gap-2 text-violet-300">{icon}<span className="text-[10px] text-slate-300">{label}</span></div><div className="mt-1 truncate text-sm font-black">{value}</div></div>; }
function Panel({title,children}:{title:string;children:ReactNode}) { return <div className="rounded-2xl border border-white/10 bg-white/[.04] p-4"><h3 className="mb-3 font-black">{title}</h3>{children}</div>; }
function PlayerRow({player,children}:{player:CareerPlayer;children:ReactNode}) { return <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.045] p-3"><div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-violet-400/15"><b className="text-lg leading-none text-violet-300">{player.overall}</b><span className="mt-1 text-[9px] text-slate-300">{posName[player.position]}</span></div><div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{player.name}</div><div className="mt-1 text-[10px] text-slate-400">{player.age} سنة · {player.club} · POT {player.potential}</div><div className="mt-1 text-[10px] text-slate-300">القيمة {money(player.value)} · الأجر {money(player.wage)}/أسبوع</div></div><div className="flex shrink-0 flex-col gap-1.5">{children}</div></div>; }
