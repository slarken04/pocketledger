"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  LayoutDashboard, ReceiptText, Wallet, ChartNoAxesCombined, Settings,
  Plus, Search, MoreHorizontal, House, CarFront, ShoppingBasket, Target,
  Sun, Moon, Monitor, ShieldCheck, Users, Trash2, Pencil, X, Check,
  CalendarDays, ChevronDown, Languages
} from "lucide-react";

type Tab = "Overview" | "Payments" | "Accounts" | "History" | "Settings";
type Theme = "system" | "light" | "dark";
type Lang = "en" | "sv";
type Account = { id: string; name: string };
type Payment = {
  id: string; name: string; category: string; planned: number; actual: number;
  accountId: string; type: "Fixed" | "Variable" | "One-off";
  reset: "Same amount" | "Reset to zero" | "Carry over" | "One-off";
  dueDay: number; recurringBase?: number; paid: boolean; paidDate?: string; reminderAfterDays: number; repeatReminderDays: number;
};

type Ledger = { accounts: Account[]; payments: Payment[]; income: number; extraIncome: number };
type WidgetKind = "balance" | "accounts" | "payments" | "savings" | "progress" | "category" | "note";
type Widget = { id: string; kind: WidgetKind; wide: boolean; title?: string; filter?: string; note?: string };
const defaultWidgets: Widget[] = [
  {id:"balance",kind:"balance",wide:true}, {id:"accounts",kind:"accounts",wide:true},
  {id:"payments",kind:"payments",wide:false}, {id:"savings",kind:"savings",wide:false}
];
const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
const monthDate = (key: string) => new Date(Number(key.slice(0,4)), Number(key.slice(5,7))-1, 1);
const shiftMonth = (key: string, delta: number) => {const d=monthDate(key);d.setMonth(d.getMonth()+delta);return monthKey(d);};
const nextLedger = (old: Ledger): Ledger => ({accounts:old.accounts.map(a=>({...a})),income:old.income,extraIncome:0,payments:old.payments.filter(p=>p.type!=="One-off"&&p.reset!=="One-off").map(p=>({...p,planned:p.reset==="Reset to zero"?0:p.reset==="Carry over"?Math.max(0,p.planned-p.actual)+(p.recurringBase??p.planned):p.planned,recurringBase:p.recurringBase??p.planned,actual:0,paid:false,paidDate:undefined}))});

const initialAccounts: Account[] = [
  { id: "bills", name: "Bills account" },
  { id: "car", name: "Car account" },
  { id: "daily", name: "Everyday account" },
  { id: "savings", name: "Savings account" }
];
const initialPayments: Payment[] = [
  { id: "p1", name: "Rent + parking", category: "Home", planned: 5470, actual: 5470, accountId: "bills", type: "Fixed", reset: "Same amount", dueDay: 1, paid: true, paidDate: "2026-12-01", reminderAfterDays: 0, repeatReminderDays: 2 },
  { id: "p2", name: "Gym", category: "Health", planned: 350, actual: 350, accountId: "bills", type: "Fixed", reset: "Same amount", dueDay: 3, paid: true, paidDate: "2026-12-01", reminderAfterDays: 0, repeatReminderDays: 2 },
  { id: "p3", name: "Telia", category: "Phone", planned: 299, actual: 0, accountId: "bills", type: "Fixed", reset: "Same amount", dueDay: 12, paid: false, paidDate: undefined, reminderAfterDays: 0, repeatReminderDays: 2 },
  { id: "p4", name: "House insurance", category: "Insurance", planned: 120, actual: 0, accountId: "bills", type: "Fixed", reset: "Same amount", dueDay: 15, paid: false, paidDate: undefined, reminderAfterDays: 0, repeatReminderDays: 2 },
  { id: "p5", name: "Klarna", category: "Credit", planned: 3400, actual: 0, accountId: "bills", type: "Variable", reset: "Reset to zero", dueDay: 20, paid: false, paidDate: undefined, reminderAfterDays: 0, repeatReminderDays: 2 },
  { id: "p6", name: "Fuel", category: "Car", planned: 1500, actual: 640, accountId: "car", type: "Variable", reset: "Reset to zero", dueDay: 25, paid: false, paidDate: undefined, reminderAfterDays: 0, repeatReminderDays: 2 },
  { id: "p7", name: "Groceries", category: "Food", planned: 4000, actual: 1850, accountId: "daily", type: "Variable", reset: "Reset to zero", dueDay: 30, paid: false, paidDate: undefined, reminderAfterDays: 0, repeatReminderDays: 2 },
  { id: "p8", name: "Monthly savings", category: "Savings", planned: 4000, actual: 4000, accountId: "savings", type: "Fixed", reset: "Same amount", dueDay: 1, paid: true, paidDate: "2026-12-01", reminderAfterDays: 0, repeatReminderDays: 2 }
];

const t = {
  en: {
    overview: "Home", payments: "Payments", accounts: "My accounts", history: "Insights", settings: "Settings",
    greeting: "Your monthly overview", month: "DECEMBER 2026", available: "LEFT TO ALLOCATE",
    after: "Remaining after planned allocations", income: "Income", allocated: "Planned",
    allocation: "Account allocation", allocationSub: "Where your money is planned to go",
    viewAccounts: "View accounts", paymentOverview: "Payments overview", paymentSub: "Planned versus actual spending",
    allPayments: "All payments", savings: "Savings goals", savingsSub: "Keep an eye on what matters",
    plannedThisMonth: "planned this month", preview: "Preview data", previewText: "Fictional figures to demonstrate the app.",
    addItem: "Add item", newPayment: "New payment", search: "Search payments", name: "Payment name",
    category: "Category", plannedAmount: "Planned amount", actualAmount: "Actual amount",
    account: "Paid from account", paymentType: "Payment type", resetRule: "Monthly reset rule",
    dueDay: "Due day", save: "Save payment", cancel: "Cancel", edit: "Edit", delete: "Delete",
    paid: "Paid", unpaid: "Upcoming", markPaid: "Mark paid", markUnpaid: "Mark unpaid",
    private: "Private by default", privateText: "New items are visible only to you. You choose what to share.",
    appearance: "Appearance", language: "Language", currency: "Currency", privacy: "Privacy and sharing",
    personal: "Personal space", noHistory: "Your history starts here",
    historyText: "Monthly snapshots will appear here when you close a month.",
    totalPlanned: "Total planned", actualSpend: "Actual spending", accountTotal: "Planned payments",
    fixed: "Fixed", variable: "Variable", oneoff: "One-off", same: "Same amount",
    reset: "Reset to zero", carry: "Carry over", saveSettings: "Settings are saved on this device.",
    chooseAccount: "Choose account", empty: "No payments match your search."
  },
  sv: {
    overview: "Hem", payments: "Betalningar", accounts: "Mina konton", history: "Insikter", settings: "Inställningar",
    greeting: "Din månadsöversikt", month: "DECEMBER 2026", available: "KVAR ATT FÖRDELA",
    after: "Kvar efter planerade fördelningar", income: "Månadsinkomst", allocated: "Fördelat",
    allocation: "Kontofördelning", allocationSub: "Så här planeras dina pengar att fördelas",
    viewAccounts: "Visa konton", paymentOverview: "Betalningsöversikt", paymentSub: "Planerat jämfört med faktiskt",
    allPayments: "Alla betalningar", savings: "Sparmål", savingsSub: "Håll koll på det som är viktigt",
    plannedThisMonth: "planerat denna månad", preview: "Förhandsvisning", previewText: "Exempelsiffror som visar hur appen fungerar.",
    addItem: "Lägg till", newPayment: "Ny betalning", search: "Sök betalningar", name: "Betalningsnamn",
    category: "Kategori", plannedAmount: "Planerat belopp", actualAmount: "Faktiskt belopp",
    account: "Betalas från konto", paymentType: "Betalningstyp", resetRule: "Månatlig återställning",
    dueDay: "Förfallodag", save: "Spara betalning", cancel: "Avbryt", edit: "Ändra", delete: "Ta bort",
    paid: "Betald", unpaid: "Kommande", markPaid: "Markera betald", markUnpaid: "Markera obetald",
    private: "Privat som standard", privateText: "Nya poster är bara synliga för dig. Du väljer vad du delar.",
    appearance: "Utseende", language: "Språk", currency: "Valuta", privacy: "Integritet och delning",
    personal: "Personligt utrymme", noHistory: "Din historik börjar här",
    historyText: "Månadsöversikter visas här när du avslutar en månad.",
    totalPlanned: "Totalt planerat", actualSpend: "Faktiska utgifter", accountTotal: "Planerade betalningar",
    fixed: "Fast", variable: "Rörlig", oneoff: "Engångs", same: "Samma belopp",
    reset: "Nollställ", carry: "För över", saveSettings: "Inställningarna sparas på den här enheten.",
    chooseAccount: "Välj konto", empty: "Inga betalningar matchar din sökning."
  }
};

const money = (n: number) => new Intl.NumberFormat("sv-SE", { style: "currency", currency: "SEK", maximumFractionDigits: 0 }).format(n);
const blankPayment = (): Payment => ({ id: "", name: "", category: "", planned: 0, actual: 0, accountId: "bills", type: "Fixed", reset: "Same amount", dueDay: 1, paid: false, paidDate: undefined, reminderAfterDays: 0, repeatReminderDays: 2 });

export default function PocketLedger() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [theme, setTheme] = useState<Theme>("system");
  const [lang, setLang] = useState<Lang>("en");
  const [income, setIncome] = useState(42000);
  const [extraIncome, setExtraIncome] = useState(0);
  const [incomeDraft, setIncomeDraft] = useState({base: 0, extra: 0});
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [search, setSearch] = useState("");
  const [showPreview, setShowPreview] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showIncomeEdit, setShowIncomeEdit] = useState(false);

  const [month, setMonth] = useState(monthKey);
  const [months, setMonths] = useState<Record<string,Ledger>>({});
  const [widgets, setWidgets] = useState<Widget[]>(defaultWidgets);
  const [editDashboard, setEditDashboard] = useState(false);
  const [widgetKind, setWidgetKind] = useState<WidgetKind>("progress");
  const [dragId, setDragId] = useState<string|null>(null);
  const [accent,setAccent] = useState("");
  const [payday,setPayday] = useState(25);
  const [categories,setCategories] = useState<string[]>([]);
  const tr = (en:string,sv:string) => lang === "sv" ? sv : en;
  const widgetNames: Record<WidgetKind,string> = {balance:tr("Monthly overview","Månadsöversikt"),accounts:tr("Account allocation","Kontofördelning"),payments:tr("Upcoming payments","Kommande betalningar"),savings:tr("Savings","Sparande"),progress:tr("Payment progress","Betalningsstatus"),category:tr("Category total","Kategorisumma"),note:tr("Notes","Anteckningar")};
  const ledger: Ledger = {accounts,payments,income,extraIncome};
  const words = t[lang];
  const newPayment = (): Payment => ({ ...blankPayment(), accountId: accounts[0]?.id ?? "" });
  const nav: { key: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { key: "Overview", label: words.overview, icon: LayoutDashboard },
    { key: "Payments", label: words.payments, icon: ReceiptText },
    { key: "Accounts", label: words.accounts, icon: Wallet },
    { key: "History", label: words.history, icon: ChartNoAxesCombined },
    { key: "Settings", label: words.settings, icon: Settings }
  ];
  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem("pocketledger-demo-v1");
      if (raw) {
        const data = JSON.parse(raw);
        if (data.accounts) setAccounts(data.accounts);
        if (data.payments) setPayments(data.payments.map((p: any) => ({ reminderAfterDays: 0, repeatReminderDays: 2, ...p })));
        if (typeof data.income === "number") setIncome(data.income);
        if (typeof data.extraIncome === "number") setExtraIncome(data.extraIncome);
        if (data.theme) setTheme(data.theme);
        if (data.lang) setLang(data.lang);
        if (typeof data.month === "string") setMonth(data.month);
        if (data.months) setMonths(data.months);
        if (Array.isArray(data.widgets)) setWidgets(data.widgets);
        if (typeof data.accent === "string") setAccent(data.accent);
        if (typeof data.payday === "number") setPayday(data.payday);
        if (Array.isArray(data.categories)) setCategories(data.categories);
      }
    } catch {}
  }, []);
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("pocketledger-demo-v1", JSON.stringify({ accounts, payments, income, extraIncome, theme, lang, month, months, widgets, accent, payday, categories }));
  }, [mounted, accounts, payments, income, extraIncome, theme, lang, month, months, widgets, accent, payday, categories]);

  const allocated = accounts.reduce((sum, a) => sum + payments.filter(p => p.accountId === a.id).reduce((s,p) => s + p.planned, 0), 0);
  const totalIncome = income + extraIncome;
  const remaining = totalIncome - allocated;
  const actualSpend = payments.reduce((sum,p) => sum + p.actual, 0);
  const pageTitle = nav.find(n => n.key === tab)?.label ?? words.overview;
  const filtered = useMemo(() => payments.filter(p => (p.name + " " + p.category).toLowerCase().includes(search.toLowerCase())), [payments, search]);

  function switchMonth(target:string) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(target)||target===month) return;
    const saved={...months,[month]:ledger};
    let dest=saved[target];
    if (!dest) {
      const earlier=Object.keys(saved).filter(k=>k<target).sort().pop();
      if (earlier) {dest=saved[earlier];let key=earlier;while(key<target){key=shiftMonth(key,1);dest=saved[key]??nextLedger(dest);saved[key]=dest;}}
      else dest={accounts:accounts.map(a=>({...a})),payments:[],income:0,extraIncome:0};
    }
    setMonths(saved);setMonth(target);setAccounts(dest.accounts);setPayments(dest.payments);setIncome(dest.income);setExtraIncome(dest.extraIncome);setEditing(null);setShowIncomeEdit(false);
  }
  function updateWidget(id:string,patch:Partial<Widget>){setWidgets(old=>old.map(w=>w.id===id?{...w,...patch}:w));}
  function moveWidget(id:string,target:string){if(id===target)return;setWidgets(old=>{const from=old.findIndex(w=>w.id===id),to=old.findIndex(w=>w.id===target);if(from<0||to<0)return old;const next=[...old];const [item]=next.splice(from,1);next.splice(to,0,item);return next;});}
  function exportBackup(){const data=localStorage.getItem("pocketledger-demo-v1");if(!data)return;const url=URL.createObjectURL(new Blob([data],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=`PocketLedger-${month}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function savePayment() {
    if (!editing || !editing.name.trim() || !accounts.some(a => a.id === editing.accountId)) return;
    const previous = payments.find(p=>p.id===editing.id);
    const record = { ...editing, recurringBase: previous && previous.planned===editing.planned ? (previous.recurringBase??editing.planned) : editing.planned, id: editing.id || crypto.randomUUID() };
    setPayments(old => editing.id ? old.map(p => p.id === editing.id ? record : p) : [...old, record]);
    setEditing(null);
  }
  function deletePayment(id: string) {
    if (confirm(lang === "sv" ? "Ta bort betalningen?" : "Delete this payment?")) setPayments(old => old.filter(p => p.id !== id));
  }
  function updatePayment(id: string, patch: Partial<Payment>) {
    setPayments(old => old.map(p => p.id === id ? { ...p, ...patch, ...(patch.paid === true ? { paidDate: new Date().toISOString().slice(0,10) } : patch.paid === false ? { paidDate: undefined } : {}) } : p));
  }
  function dueDateFor(p: Payment) {
    const now = monthDate(month); const day = Math.min(Math.max(1, p.dueDay), new Date(now.getFullYear(), now.getMonth()+1, 0).getDate());
    return new Date(now.getFullYear(), now.getMonth(), day, 12);
  }
  function paymentStatus(p: Payment) {
    if (p.paid) return lang === "sv" ? "Betald" : "Paid";
    const due = dueDateFor(p); const today = new Date(); today.setHours(0,0,0,0); due.setHours(0,0,0,0);
    return due < today ? (lang === "sv" ? "Försenad" : "Overdue") : due.getTime() === today.getTime() ? (lang === "sv" ? "Förfaller idag" : "Due today") : (lang === "sv" ? "Kommande" : "Upcoming");
  }
  const dueLabel = (p: Payment) => dueDateFor(p).toLocaleDateString(lang === "sv" ? "sv-SE" : "en-GB", { day: "numeric", month: "short" });
  function addAccount() {
    const name = prompt(lang === "sv" ? "Kontonamn" : "Account name");
    if (name?.trim()) setAccounts(old => [...old, { id: crypto.randomUUID(), name: name.trim() }]);
  }
  function renameAccount(a: Account) {
    const name = prompt(lang === "sv" ? "Ändra kontonamn" : "Rename account", a.name);
    if (name?.trim()) setAccounts(old => old.map(item => item.id === a.id ? {...item, name: name.trim()} : item));
  }
  function deleteAccount(a: Account) {
    if (payments.some(p => p.accountId === a.id)) { alert(lang === "sv" ? "Flytta kontots betalningar först." : "Move this account’s payments to another account first."); return; }
    if (accounts.length <= 1) { alert(lang === "sv" ? "Behåll minst ett konto." : "Keep at least one account."); return; }
    if (confirm(lang === "sv" ? "Ta bort kontot?" : "Delete this account?")) setAccounts(old => old.filter(item => item.id !== a.id));
  }
  const accountIcon = (id: string) => id === "car" ? CarFront : id === "daily" ? ShoppingBasket : id === "savings" ? Target : House;

  return (
    <main className={`app ${theme}`} style={accent?({"--blue":accent,"--bluebg":`color-mix(in srgb, ${accent} 12%, var(--surface))`} as CSSProperties):undefined}>
      <aside className="sidebar">
        <div className="brand"><div className="brand-icon"><Wallet size={20}/></div><span>PocketLedger</span></div>
        <div className="nav-caption">{words.personal.toUpperCase()}</div>
        <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.key} className={tab===item.key?"nav-link selected":"nav-link"} onClick={()=>setTab(item.key)}><Icon size={18}/>{item.label}</button>; })}</nav>
        <div className="sidebar-foot"><div className="privacy-note"><ShieldCheck size={18}/><div><b>{words.private}</b><span>{words.privateText}</span></div></div><div className="profile"><div className="avatar">Y</div><div><b>{words.personal}</b><span>SEK · {lang.toUpperCase()}</span></div><MoreHorizontal size={17}/></div></div>
      </aside>

      <section className="main">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-icon"><Wallet size={18}/></div><b>PocketLedger</b></div>
          <div className="crumb">{words.personal} <span>/</span> {pageTitle}</div>
          <div className="top-actions"><button className="icon-btn" title="Toggle theme" onClick={()=>setTheme(theme==="dark"?"light":"dark")}>{theme==="dark"?<Sun size={17}/>:<Moon size={17}/>}</button><div className="avatar small">Y</div></div>
        </header>

        <div className="content">
          <div className="page-head"><div><div className="eyebrow">{monthDate(month).toLocaleDateString(lang === "sv" ? "sv-SE" : "en-GB", {month:"long",year:"numeric"}).toUpperCase()}</div><h1>{tab==="Overview"?words.greeting:pageTitle}</h1><p>{tab==="Overview"?(lang === "sv" ? "Planera vad som kommer in och vart pengarna ska." : "Plan what comes in and where it goes."):words.privateText}</p></div><button className="primary-btn" onClick={()=>{setEditing(newPayment());setTab("Payments");}}><Plus size={17}/>{words.addItem}</button></div>

          {showPreview && <div className="preview-banner"><span>✦</span><div><b>{words.preview}</b> · {words.previewText}</div><button onClick={()=>setShowPreview(false)}><X size={15}/></button></div>}

          <div className="month-tools"><button className="choice" aria-label="Previous month" onClick={()=>switchMonth(shiftMonth(month,-1))}>‹</button><input aria-label={tr("Budget month","Budgetmånad")} type="month" value={month} onChange={e=>switchMonth(e.target.value)}/><button className="choice" aria-label="Next month" onClick={()=>switchMonth(shiftMonth(month,1))}>›</button><button className="link-btn" onClick={()=>switchMonth(monthKey())}>{tr("This month","Denna månad")}</button><span className="muted">{tr("Payday","Lönedag")}: {Math.min(payday,new Date(monthDate(month).getFullYear(),monthDate(month).getMonth()+1,0).getDate())}</span></div>
          {tab==="Overview" && <>
            <div className="widget-toolbar"><button className="secondary-btn" onClick={()=>setEditDashboard(!editDashboard)}>{editDashboard?tr("Done","Klar"):tr("Edit dashboard","Ändra översikt")}</button>{editDashboard&&<><select aria-label={tr("Widget type","Widgettyp")} value={widgetKind} onChange={e=>setWidgetKind(e.target.value as WidgetKind)}>{Object.entries(widgetNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><button className="primary-btn" onClick={()=>setWidgets(old=>[...old,{id:crypto.randomUUID(),kind:widgetKind,wide:false}])}><Plus size={15}/>{tr("Add widget","Lägg till widget")}</button><button className="link-btn" onClick={()=>{if(confirm(tr("Reset dashboard layout?","Återställ översikten?")))setWidgets(defaultWidgets);}}>{tr("Reset layout","Återställ")}</button></>}</div>
            <div className="widget-grid">{widgets.map((w,i)=><div key={w.id} className={`widget-slot ${w.wide?"wide":""} ${editDashboard?"editing":""}`} onDragOver={e=>{if(editDashboard)e.preventDefault();}} onDrop={e=>{e.preventDefault();if(dragId)moveWidget(dragId,w.id);setDragId(null);}}>
              {editDashboard&&<div className="widget-controls"><span draggable onDragStart={e=>{setDragId(w.id);e.dataTransfer.setData("text/plain",w.id);e.dataTransfer.effectAllowed="move";}} onDragEnd={()=>setDragId(null)} className="drag-handle" title={tr("Drag to move","Dra för att flytta")}>⠿ {widgetNames[w.kind]}</span><button aria-label="Move up" disabled={i===0} onClick={()=>moveWidget(w.id,widgets[i-1].id)}>↑</button><button aria-label="Move down" disabled={i===widgets.length-1} onClick={()=>moveWidget(w.id,widgets[i+1].id)}>↓</button><button onClick={()=>updateWidget(w.id,{wide:!w.wide})}>{w.wide?tr("Compact","Liten"):tr("Wide","Bred")}</button><button aria-label="Remove widget" onClick={()=>setWidgets(old=>old.filter(x=>x.id!==w.id))}><X size={15}/></button><input aria-label="Custom widget title" placeholder={tr("Custom title","Egen rubrik")} value={w.title??""} onChange={e=>updateWidget(w.id,{title:e.target.value})}/>{w.kind==="savings"&&<select aria-label="Savings account" value={w.filter||"savings"} onChange={e=>updateWidget(w.id,{filter:e.target.value})}>{accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>}{w.kind==="category"&&<select aria-label="Category" value={w.filter??""} onChange={e=>updateWidget(w.id,{filter:e.target.value})}><option value="">{tr("All categories","Alla kategorier")}</option>{[...new Set([...categories,...payments.map(p=>p.category)])].filter(Boolean).map(c=><option key={c}>{c}</option>)}</select>}</div>}
              {w.title&&<h2 className="widget-title">{w.title}</h2>}
              {w.kind==="balance"&&(<section className="hero">
              <div><div className="hero-label">{words.available}</div><div className="hero-number">{money(remaining)}</div><div className="hero-sub"><i/> {words.after}</div></div>
              <div className="hero-stats"><div><span>{words.income}</span><b>{money(totalIncome)}</b><button onClick={()=>{setIncomeDraft({base:income,extra:extraIncome});setShowIncomeEdit(true);}}>{lang==="sv"?"Ändra":"Edit income"}</button></div><div><span>{words.allocated}</span><b>{money(allocated)}</b></div><div className="progress"><div style={{width:`${totalIncome>0?Math.min(100,allocated/totalIncome*100):0}%`}}/></div><small>{totalIncome>0?Math.round(allocated/totalIncome*100):0}% {lang==="sv"?"av inkomsten fördelad":"of income allocated"}</small></div>
            </section>)}
              {w.kind==="accounts"&&<><div className="section-head"><div><h2>{words.allocation}</h2><p>{words.allocationSub}</p></div><button className="link-btn" onClick={()=>setTab("Accounts")}>{words.viewAccounts} ↗</button></div>
            <div className="account-grid">{accounts.map(a=>{const Icon=accountIcon(a.id);const total=payments.filter(p=>p.accountId===a.id).reduce((s,p)=>s+p.planned,0);return <article className="account-card" key={a.id}><div className="account-icon"><Icon size={19}/></div><div className="account-name">{a.name}</div><div className="account-amount">{money(total)}</div><div className="account-foot">{payments.filter(p=>p.accountId===a.id).length} {lang==="sv"?"betalningar":"payments"}</div></article>;})}</div></>}
              {w.kind==="payments"&&(<section className="card"><div className="section-head compact"><div><h2>{words.paymentOverview}</h2><p>{words.paymentSub}</p></div><button className="link-btn" onClick={()=>setTab("Payments")}>{words.allPayments} ↗</button></div><div className="summary-row"><div><span>{words.actualSpend}</span><b>{money(actualSpend)}</b></div><div><span>{words.totalPlanned}</span><b>{money(payments.reduce((s,p)=>s+p.planned,0))}</b></div></div>{[...payments].filter(p=>!p.paid).sort((a,b)=>a.dueDay-b.dueDay).slice(0,5).map(p=><div className="payment-line" key={p.id}><div className="payment-dot">{p.paid?<Check size={14}/>:<CalendarDays size={14}/>}</div><div className="payment-title"><b>{p.name}</b><span>{dueLabel(p)} · {paymentStatus(p)}</span></div><div className="payment-money"><b>{money(p.planned)}</b><span>{lang==="sv"?"planerat":"planned"}</span></div></div>)}</section>)}
              {w.kind==="savings"&&(<section className="card savings-card"><div className="section-head compact"><div><h2>{words.savings}</h2><p>{words.savingsSub}</p></div><Target size={19} className="muted"/></div><div className="savings-number">{money(payments.filter(p=>p.accountId===(w.filter||"savings")).reduce((s,p)=>s+p.planned,0))}</div><span className="muted small-text">{words.plannedThisMonth}</span><div className="savings-foot"><span>{lang==="sv"?"Ändra sparbelopp under betalningar":"Edit savings amounts in Payments"}</span><button className="link-btn" onClick={()=>setTab("Payments")}>{words.edit}</button></div><div className="privacy-callout"><ShieldCheck size={17}/>{lang==="sv"?"Dina sparmål är privata om du inte väljer att dela dem.":"Your savings goals stay private unless you choose to share them."}</div></section>)}
              {w.kind==="progress"&&<section className="card"><h2>{widgetNames.progress}</h2><div className="savings-number">{payments.filter(p=>p.paid).length} / {payments.length}</div><div className="goal-progress"><div style={{width:`${payments.length?100*payments.filter(p=>p.paid).length/payments.length:0}%`}}/></div><p>{tr("Confirmed payments","Bekräftade betalningar")}</p></section>}
              {w.kind==="category"&&<section className="card"><h2>{w.filter||widgetNames.category}</h2><div className="savings-number">{money(payments.filter(p=>!w.filter||p.category===w.filter).reduce((a,p)=>a+p.planned,0))}</div><p>{words.totalPlanned}</p><p>{words.actualSpend}: {money(payments.filter(p=>!w.filter||p.category===w.filter).reduce((a,p)=>a+p.actual,0))}</p></section>}
              {w.kind==="note"&&<section className="card"><h2>{widgetNames.note}</h2><textarea aria-label={widgetNames.note} value={w.note??""} onChange={e=>updateWidget(w.id,{note:e.target.value})} placeholder={tr("Write a note…","Skriv en anteckning…")}/></section>}
            </div>)}</div>
          </>}

          {tab==="Payments" && <section className="card full-card"><div className="section-head"><div><h2>{words.payments}</h2><p>{words.paymentSub}</p></div><button className="primary-btn" onClick={()=>setEditing(newPayment())}><Plus size={16}/>{words.newPayment}</button></div><div className="searchbox"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={words.search}/></div><div className="table-scroll"><table><thead><tr><th>{words.name}</th><th>{words.account}</th><th>{words.plannedAmount}</th><th>{words.actualAmount}</th><th>{lang==="sv"?"Förfallodatum":"Due date"}</th><th>{words.paid}</th><th></th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td><b>{p.name}</b><small>{p.category} · {p.type}</small></td><td>{accounts.find(a=>a.id===p.accountId)?.name??"—"}</td><td>{money(p.planned)}</td><td>{money(p.actual)}</td><td><span className={paymentStatus(p)===(lang==="sv"?"Försenad":"Overdue")?"overdue-text":""}>{dueLabel(p)}</span><small>{paymentStatus(p)}{p.paidDate?` · ${lang==="sv"?"Bekräftad":"Checked"} ${p.paidDate}`:""}</small></td><td><label className="paid-check"><input type="checkbox" checked={p.paid} onChange={e=>updatePayment(p.id,{paid:e.target.checked})}/><span>{p.paid?words.paid:(lang==="sv"?"Obekräftad":"Unchecked")}</span></label></td><td><button className="row-action" onClick={()=>setEditing({...p})} title={words.edit}><Pencil size={15}/></button><button className="row-action danger" onClick={()=>deletePayment(p.id)} title={words.delete}><Trash2 size={15}/></button></td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty">{words.empty}</div>}</div></section>}

          {tab==="Accounts" && <section className="card full-card"><div className="section-head"><div><h2>{words.accounts}</h2><p>{words.allocationSub}</p></div><button className="primary-btn" onClick={addAccount}><Plus size={16}/>{lang==="sv"?"Nytt konto":"Add account"}</button></div>{accounts.map(a=>{const total=payments.filter(p=>p.accountId===a.id).reduce((s,p)=>s+p.planned,0);return <div className="account-row" key={a.id}><div className="account-icon"><Wallet size={18}/></div><div className="account-row-main"><b>{a.name}</b><span>{payments.filter(p=>p.accountId===a.id).length} {lang==="sv"?"kopplade betalningar":"assigned payments"}</span></div><b>{money(total)}</b><button className="row-action" title={words.edit} onClick={()=>renameAccount(a)}><Pencil size={16}/></button><button className="row-action danger" title={words.delete} onClick={()=>deleteAccount(a)}><Trash2 size={16}/></button></div>;})}</section>}

          {tab==="History" && <section className="card full-card"><h2>{words.history}</h2><p>{tr("Saved monthly budgets on this device. Select a month to view or edit it.","Sparade månadsbudgetar på den här enheten. Välj månad för att visa eller ändra.")}</p>{Object.entries({...months,[month]:ledger}).sort(([a],[b])=>b.localeCompare(a)).map(([key,l])=><div className="account-row" key={key}><div className="account-row-main"><b>{key}</b><span>{words.income}: {money(l.income+l.extraIncome)} · {words.actualSpend}: {money(l.payments.reduce((n,p)=>n+p.actual,0))}</span></div><b>{money(l.payments.reduce((n,p)=>n+p.planned,0))}</b><button className="choice" onClick={()=>{switchMonth(key);setTab("Overview");}}>{tr("Open","Öppna")}</button></div>)}</section>}

          {tab==="Settings" && <section className="card full-card settings"><div className="section-head"><div><h2>{words.settings}</h2><p>{words.saveSettings}</p></div></div><div className="setting-group"><h3>{words.appearance}</h3><div className="choice-row">{(["system","light","dark"] as Theme[]).map(v=><button key={v} className={theme===v?"choice active":"choice"} onClick={()=>setTheme(v)}>{v==="system"?<Monitor size={17}/>:v==="light"?<Sun size={17}/>:<Moon size={17}/>}<span>{v==="system"?"System":v==="light"?"Light":"Dark"}</span></button>)}</div></div><div className="setting-group"><h3>{words.language}</h3><div className="choice-row"><button className={lang==="en"?"choice active":"choice"} onClick={()=>setLang("en")}><Languages size={17}/>English</button><button className={lang==="sv"?"choice active":"choice"} onClick={()=>setLang("sv")}><Languages size={17}/>Svenska</button></div></div><div className="setting-group"><h3>{words.currency}</h3><div className="setting-info"><b>SEK · Swedish krona</b><span>Amounts use Swedish number formatting.</span></div></div><div className="setting-group"><h3>{tr("Budget preferences","Budgetinställningar")}</h3><div className="choice-row"><label>{tr("Payday (day of month)","Lönedag (dag i månaden)")} <input type="number" min="1" max="31" value={payday} onChange={e=>setPayday(Math.max(1,Math.min(31,Number(e.target.value)||1)))}/></label></div><p className="muted">{tr("Payday is displayed as a reference; budgets currently follow calendar months.","Lönedagen visas som referens; budgeten följer kalendermånader.")}</p></div><div className="setting-group"><h3>{tr("Accent colour","Accentfärg")}</h3><div className="choice-row">{["","#4266c8","#16845c","#8056c2","#b85732"].map(c=><button key={c} className={accent===c?"choice active":"choice"} onClick={()=>setAccent(c)}>{c?<span style={{background:c,width:16,height:16,borderRadius:"50%"}}/>:tr("Default","Standard")}{accent===c&&<Check size={14}/>}</button>)}<input aria-label="Custom accent colour" type="color" value={accent||"#4266c8"} onChange={e=>setAccent(e.target.value)}/></div></div><div className="setting-group"><h3>{tr("Custom categories","Egna kategorier")}</h3><div className="choice-row">{categories.map(c=><button className="choice" key={c} onClick={()=>{if(confirm(tr("Remove category from suggestions?","Ta bort kategoriförslaget?")))setCategories(old=>old.filter(x=>x!==c));}}>{c} ×</button>)}<button className="choice" onClick={()=>{const c=prompt(tr("Category name","Kategorinamn"))?.trim();if(c)setCategories(old=>[...new Set([...old,c])]);}}><Plus size={15}/>{tr("Add category","Ny kategori")}</button></div></div><div className="setting-group"><h3>{tr("Data backup","Säkerhetskopia")}</h3><button className="choice" onClick={exportBackup}>{tr("Export JSON backup","Exportera JSON")}</button><p className="muted">{tr("Contains private budget data. Keep it safe. Restore/import is not available yet.","Innehåller privata budgetdata. Förvara säkert. Import är inte tillgänglig ännu.")}</p></div><div className="setting-group"><h3>{words.privacy}</h3><div className="privacy-setting"><ShieldCheck size={20}/><div><b>{words.private}</b><span>{words.privateText}</span></div></div><div className="privacy-setting"><Users size={20}/><div><b>{lang==="sv"?"Delning med partner":"Partner sharing"}</b><span>{lang==="sv"?"Delning per post kommer när konton och säkerhetsregler är anslutna.":"Item-by-item sharing will be enabled after accounts and security rules are connected."}</span></div></div></div></section>}
        </div>
      </section>

      <nav className="mobile-nav">{nav.map(item=>{const Icon=item.icon;return <button key={item.key} className={tab===item.key?"mobile-item active":"mobile-item"} onClick={()=>setTab(item.key)}><Icon size={19}/><span>{item.label}</span></button>;})}</nav>

      {editing && <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setEditing(null);}}><form className="dialog" onSubmit={e=>{e.preventDefault();savePayment();}}><div className="dialog-head"><div><h2>{editing.id?words.edit:words.newPayment}</h2><p>{words.private} · {lang==="sv"?"Bara du kan se den här posten.":"Only you can see this item."}</p></div><button type="button" className="close" onClick={()=>setEditing(null)}><X size={18}/></button></div><label>{words.name}<input required value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})}/></label><label>{words.category}<input list="category-options" value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value})}/><datalist id="category-options">{[...new Set([...categories,...payments.map(p=>p.category)])].filter(Boolean).map(c=><option key={c} value={c}/>)}</datalist></label><div className="form-grid"><label>{words.plannedAmount}<input type="number" min="0" step="1" value={editing.planned} onChange={e=>setEditing({...editing,planned:Number(e.target.value)})}/></label><label>{words.actualAmount}<input type="number" min="0" step="1" value={editing.actual} onChange={e=>setEditing({...editing,actual:Number(e.target.value)})}/></label></div><label>{words.account}<select value={editing.accountId} onChange={e=>setEditing({...editing,accountId:e.target.value})}>{accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label><div className="form-grid"><label>{words.paymentType}<select value={editing.type} onChange={e=>setEditing({...editing,type:e.target.value as Payment["type"]})}><option>Fixed</option><option>Variable</option><option>One-off</option></select></label><label>{words.resetRule}<select value={editing.reset} onChange={e=>setEditing({...editing,reset:e.target.value as Payment["reset"]})}><option>Same amount</option><option>Reset to zero</option><option>Carry over</option><option>One-off</option></select></label></div><label>{lang==="sv"?"Förfallodag varje månad":"Due day each month"}<input type="number" min="1" max="31" value={editing.dueDay} onChange={e=>setEditing({...editing,dueDay:Number(e.target.value)})}/></label><div className="form-grid"><label>{lang==="sv"?"Påminn efter (dagar)":"Remind after (days)"}<input type="number" min="0" max="30" value={editing.reminderAfterDays} onChange={e=>setEditing({...editing,reminderAfterDays:Number(e.target.value)})}/></label><label>{lang==="sv"?"Upprepa var (dagar)":"Repeat every (days)"}<input type="number" min="1" max="30" value={editing.repeatReminderDays} onChange={e=>setEditing({...editing,repeatReminderDays:Number(e.target.value)})}/></label></div><p className="form-note">{lang==="sv"?"Påminnelseinställningarna sparas. iPhone-notiser kräver att notisfunktionen aktiveras i en senare version.":"Reminder preferences are saved. Actual iPhone notifications will be enabled in a later notification setup."}</p><div className="dialog-actions"><button type="button" className="secondary-btn" onClick={()=>setEditing(null)}>{words.cancel}</button><button className="primary-btn" type="submit">{words.save}</button></div></form></div>}

      {showIncomeEdit && <div className="overlay"><form className="dialog compact-dialog" onSubmit={e=>{e.preventDefault();setIncome(incomeDraft.base);setExtraIncome(incomeDraft.extra);setShowIncomeEdit(false);}}><div className="dialog-head"><h2>{words.income}</h2><button type="button" className="close" onClick={()=>setShowIncomeEdit(false)}><X size={18}/></button></div><label>{lang==="sv"?"Nettoinkomst":"Base take-home income"} (SEK)<input type="number" min="0" value={incomeDraft.base} onChange={e=>setIncomeDraft({...incomeDraft,base:Number(e.target.value)})}/></label><label>{lang==="sv"?"Extra inkomst efter skatt":"Extra income after tax"} (SEK)<input type="number" min="0" value={incomeDraft.extra} onChange={e=>setIncomeDraft({...incomeDraft,extra:Number(e.target.value)})}/></label><p>{lang==="sv"?"Totalt":"Total"}: {money(incomeDraft.base+incomeDraft.extra)}</p><div className="dialog-actions"><button type="button" className="choice" onClick={()=>setShowIncomeEdit(false)}>{words.cancel}</button><button className="primary-btn">{lang==="sv"?"Spara":"Save"}</button></div></form></div>}
    </main>
  );
}
