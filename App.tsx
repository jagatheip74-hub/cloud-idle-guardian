import { useEffect, useState } from 'react'
import type { ReactNode, FormEvent } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import {
  Activity, AppWindow, Bell, Boxes, ChevronRight, Cpu, Database, Gauge,
  HardDrive, LayoutDashboard, Leaf, Menu, Network, Plus, Settings as SettingsIcon, ShieldCheck,
  Server, TrendingDown, Zap, X
} from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './App.css'

type ServerItem = { id:string; name:string; ip:string; location:string; os:string; cores:number; cpu:number; ramCapacity:number; ram:number; storageCapacity:number; storage:number; networkUp:number; networkDown:number; uptime:string; status:string; applications:string[]; source:string; updatedAt:string }
type AppItem = { id:string; name:string; type:string; serverId:string; cpu:number; ram:number; storage:number; status:string; processes:number; responseTime:number }

const API = 'http://localhost:3001'
const nav = [
  ['Overview','/','overview'], ['Server Management','/servers','servers'], ['Applications','/applications','applications'],
  ['Idle Guardian','/guardian','guardian'], ['Smart Optimization','/optimization','optimization'],
  ['Energy & Cost','/energy','energy'], ['Analytics','/analytics','analytics'], ['Alerts','/alerts','alerts'],
  ['Add Server','/add-server','add'], ['API Integration','/api','api'], ['Settings','/settings','settings']
] as const
const icons: Record<string, ReactNode> = {
  overview:<LayoutDashboard size={18}/>, servers:<Server size={18}/>, applications:<AppWindow size={18}/>,
  guardian:<ShieldCheck size={18}/>, optimization:<Zap size={18}/>, energy:<Leaf size={18}/>,
  analytics:<Activity size={18}/>, alerts:<Bell size={18}/>, add:<Plus size={18}/>, api:<Boxes size={18}/>, settings:<SettingsIcon size={18}/>
}

function useApi<T>(path:string) {
  const [data,setData]=useState<T|null>(null)
  const [loading,setLoading]=useState(true)
  useEffect(() => { fetch(API+path).then(r=>r.json()).then(setData).finally(()=>setLoading(false)).catch(()=>setLoading(false)) }, [path])
  return {data,loading}
}

function Layout({children}:{children:ReactNode}) {
  const [open,setOpen]=useState(false)
  const [demo,setDemo]=useState(true)
  return <div className="app-shell">
    <aside className={`sidebar ${open?'open':''}`}>
      <div className="brand"><div className="brand-mark"><ShieldCheck size={22}/></div><div><strong>CloudGuard</strong><span>AI Infrastructure</span></div><button className="mobile-close" onClick={()=>setOpen(false)}><X size={18}/></button></div>
      <nav>{nav.map(([label,path,key])=> <NavLink key={path} to={path} end={path==='/' } onClick={()=>setOpen(false)}><span>{icons[key]}</span>{label}</NavLink>)}</nav>
      <div className="mode-card"><div><span className="status-dot"/></div><p><strong>{demo?'DEMO MODE':'LIVE MODE'}</strong><small>{demo?'5 simulated servers':'Real agent telemetry'}</small></p><button onClick={()=>setDemo(!demo)}>{demo?'Switch Live':'Switch Demo'}</button></div>
      <div className="profile"><div className="avatar">AD</div><div><strong>Admin User</strong><small>Administrator</small></div></div>
    </aside>
    <main><header className="topbar"><button className="menu-button" onClick={()=>setOpen(true)}><Menu size={20}/></button><div><span>Infrastructure</span><ChevronRight size={14}/><strong>{nav.find(n=>n[1]==location.pathname)?.[0] || 'Overview'}</strong></div><div className="top-actions"><div className="live"><span/>Live</div><button aria-label="Notifications"><Bell size={18}/><b>3</b></button></div></header><div className="content">{children}</div></main>
  </div>
}

function StatusBadge({status}:{status:string}) {
  const cls=status.toLowerCase().replace(' ','-')
  return <span className={`badge ${cls}`}><i/> {status}</span>
}
function MetricCard({title,value,icon,change,accent='blue'}:{title:string;value:string|number;icon:ReactNode;change:string;accent?:string}) {
  return <div className="metric-card"><div className={`metric-icon ${accent}`}>{icon}</div><div><span>{title}</span><strong>{value}</strong><small>{change}</small></div></div>
}
function PageTitle({title,subtitle,action}:{title:string;subtitle:string;action?:ReactNode}) {
  return <div className="page-title"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}

function Overview(){
  const [servers,setServers]=useState<ServerItem[]>([])
  useEffect(()=>{fetch(API+'/api/servers').then(r=>r.json()).then(setServers)},[])
  useEffect(()=>{const socket=io(API); socket.on('metrics:update:demo',(items)=>setServers(items)); return()=>{socket.disconnect()}},[])
  const active=servers.filter(s=>['Active','Overloaded'].includes(s.status)).length
  const idle=servers.filter(s=>['Idle','Underutilized'].includes(s.status)).length
  const avg=(key:'cpu'|'ram'|'storage')=>servers.length?Math.round(servers.reduce((a,s)=>a+s[key],0)/servers.length):0
  return <>
    <PageTitle title="Infrastructure Overview" subtitle="Real-time health and resource utilization across your cloud"/>
    <div className="metrics-grid">
      <MetricCard title="Total Servers" value={servers.length} icon={<Server/>} change="+1 this month"/>
      <MetricCard title="Active Servers" value={active} icon={<Activity/>} change="Healthy" accent="cyan"/>
      <MetricCard title="Idle Resources" value={idle} icon={<Gauge/>} change="Potential savings" accent="purple"/>
      <MetricCard title="Offline" value={servers.filter(s=>s.status==='Offline').length} icon={<Network/>} change="All connections" accent="red"/>
      <MetricCard title="CPU Utilization" value={`${avg('cpu')}%`} icon={<Cpu/>} change="+4.2% today" accent="cyan"/>
      <MetricCard title="RAM Utilization" value={`${avg('ram')}%`} icon={<Database/>} change="+2.8% today" accent="purple"/>
      <MetricCard title="Storage Used" value={`${avg('storage')}%`} icon={<HardDrive/>} change="7.2 TB total" accent="blue"/>
      <MetricCard title="Est. Cost Savings" value="$1,248" icon={<TrendingDown/>} change="Monthly" accent="green"/>
    </div>
    <div className="grid-2">
      <section className="panel"><div className="panel-head"><div><h2>Infrastructure Health</h2><p>Live status</p></div><span className="health-score">92%</span></div><div className="health-wrap"><div className="health-ring">92<small>Health</small></div><div className="health-list"><div><span className="dot green"/>Healthy <strong>{active}</strong></div><div><span className="dot yellow"/>Warnings <strong>{idle}</strong></div><div><span className="dot red"/>Critical <strong>{servers.filter(s=>s.status==='Overloaded').length}</strong></div></div></div></section>
      <section className="panel"><div className="panel-head"><div><h2>Resource Utilization</h2><p>Average across servers</p></div></div><div className="chart-260"><ResponsiveContainer><AreaChart data={servers.map(s=>({name:s.name.split(' ')[0],cpu:s.cpu,ram:s.ram}))}><defs><linearGradient id="cpu" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#38bdf8" stopOpacity={.4}/><stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#1d2940" strokeDasharray="3 3"/><XAxis dataKey="name" stroke="#718096"/><YAxis stroke="#718096"/><Tooltip/><Area type="monotone" dataKey="cpu" stroke="#38bdf8" fill="url(#cpu)"/><Area type="monotone" dataKey="ram" stroke="#8b5cf6" fill="#8b5cf622"/></AreaChart></ResponsiveContainer></div></section>
    </div>
  </>
}

function Servers(){
  const {data,loading}=useApi<ServerItem[]>('/api/servers')
  const navigate=useNavigate()
  if(loading)return <div className="loading">Loading infrastructure…</div>
  return <><PageTitle title="Server Management" subtitle={`${data?.length||0} registered servers`} action={<button className="primary" onClick={()=>navigate('/add-server')}><Plus size={16}/>Add Server</button>}/><div className="server-grid">{data?.map(s=><article className="server-card" key={s.id}><div className="server-card-head"><div className="server-icon"><Server/></div><div><h3>{s.name}</h3><p>{s.ip} · {s.location}</p></div><StatusBadge status={s.status}/></div><div className="resource-row"><span>CPU <strong>{Math.round(s.cpu)}%</strong></span><div><i style={{width:`${s.cpu}%`}}/></div></div><div className="resource-row purple-bar"><span>RAM <strong>{Math.round(s.ram)}%</strong></span><div><i style={{width:`${s.ram}%`}}/></div></div><div className="server-meta"><span><Cpu/> {s.cores} cores</span><span><HardDrive/> {s.storageCapacity} GB</span><span><Activity/> {s.uptime}</span></div><button className="text-button" onClick={()=>navigate(`/servers/${s.id}`)}>View details <ChevronRight size={15}/></button></article>)}</div></>
}

function ServerDetail(){
  const id=location.pathname.split('/').pop()
  const {data}=useApi<{history:{time:string;cpu:number;ram:number}[]} & ServerItem>(`/api/servers/${id}`)
  if(!data)return <div className="loading">Loading server…</div>
  return <><PageTitle title={data.name} subtitle={`${data.ip} · ${data.location}`} action={<StatusBadge status={data.status}/>}/><div className="metrics-grid three"><MetricCard title="CPU" value={`${Math.round(data.cpu)}%`} icon={<Cpu/>} change={`${data.cores} cores`} accent="cyan"/><MetricCard title="RAM" value={`${Math.round(data.ram)}%`} icon={<Database/>} change={`${data.ramCapacity} GB`} accent="purple"/><MetricCard title="Storage" value={`${Math.round(data.storage)}%`} icon={<HardDrive/>} change={`${data.storageCapacity} GB`} accent="blue"/></div><section className="panel"><div className="panel-head"><div><h2>Live performance</h2><p>{data.source==='demo'?'Simulated demo metrics':'Agent telemetry'} · Updated {new Date(data.updatedAt).toLocaleTimeString()}</p></div></div><div className="chart-320"><ResponsiveContainer><LineChart data={data.history}><CartesianGrid stroke="#1d2940" strokeDasharray="3 3"/><XAxis dataKey="time" stroke="#718096"/><YAxis stroke="#718096"/><Tooltip/><Legend/><Line type="monotone" dataKey="cpu" stroke="#38bdf8" dot={false}/><Line type="monotone" dataKey="ram" stroke="#8b5cf6" dot={false}/></LineChart></ResponsiveContainer></div></section></>
}

function Applications(){
  const {data}=useApi<AppItem[]>('/api/applications')
  return <><PageTitle title="Application Management" subtitle="Authorized workloads connected to infrastructure"/><section className="table-panel"><table><thead><tr><th>Application</th><th>Type</th><th>Server</th><th>CPU</th><th>RAM</th><th>Status</th><th>Response</th></tr></thead><tbody>{data?.map(a=><tr key={a.id}><td><strong>{a.name}</strong><small>{a.id}</small></td><td>{a.type}</td><td>{a.serverId}</td><td>{a.cpu}%</td><td>{a.ram}%</td><td><StatusBadge status={a.status}/></td><td>{a.responseTime ? `${a.responseTime} ms` : 'N/A'}</td></tr>)}</tbody></table></section></>
}

function Guardian(){
  const {data}=useApi<ServerItem[]>('/api/guardian')
  return <><PageTitle title="Idle Resources Guardian" subtitle="Configurable detection for wasted capacity"/><div className="guardian-banner"><div className="guardian-icon"><ShieldCheck/></div><div><strong>Guardian is actively monitoring</strong><p>CPU &lt;10%, RAM &lt;20%, and low network activity for configurable time windows</p></div><span>Monitoring 5 servers</span></div><section className="table-panel"><table><thead><tr><th>Server</th><th>Available CPU</th><th>Available RAM</th><th>Idle Duration</th><th>Optimization</th></tr></thead><tbody>{data?.map((s:any)=><tr key={s.id}><td><strong>{s.name}</strong><small>{s.id}</small></td><td>{s.wastedCpu}%</td><td>{s.wastedRam} GB</td><td>{s.idleDuration}</td><td>{s.suggestedOptimization}</td></tr>)}</tbody></table></section></>
}

function Optimization(){
  const [items,setItems]=useState<any[]>([])
  const [result,setResult]=useState('')
  useEffect(()=>{fetch(API+'/api/recommendations').then(r=>r.json()).then(setItems)},[])
  const simulate=async(id:string)=>{const r=await fetch(API+'/api/recommendations/'+id+'/simulate',{method:'POST',headers:{'Content-Type':'application/json'}}); const j=await r.json(); setResult(j.message)}
  return <><PageTitle title="Smart Resource Optimization" subtitle="Human-approved recommendations with simulated execution"/>{result&&<div className="notice"><ShieldCheck size={18}/>{result}</div>}<div className="optimization-grid">{items.map(i=><article className="optimization-card" key={i.id}><div className="flow"><span><strong>Source</strong>{i.source}</span><ChevronRight/><span><strong>Target</strong>{i.target}</span></div><h3>{i.workload}</h3><div className="benefit-grid"><div><span>Expected CPU reduction</span><strong>{i.expectedCpuReduction}%</strong></div><div><span>Estimated monthly savings</span><strong>${i.expectedCost}</strong></div><div><span>Migration risk</span><strong>{i.risk}</strong></div></div><button className="primary" onClick={()=>simulate(i.id)}>Review & Simulate</button></article>)}</div></>
}

function Energy(){
  const cost=[{month:'Jan',before:9200,after:7100},{month:'Feb',before:8800,after:6500},{month:'Mar',before:9600,after:6800},{month:'Apr',before:9100,after:6200},{month:'May',before:8700,after:5900},{month:'Jun',before:8400,after:5700}]
  return <><PageTitle title="Energy & Cost Savings" subtitle="Estimates based on configurable rates and utilization assumptions"/><div className="metrics-grid four"><MetricCard title="Monthly Electricity" value="8.4 MWh" icon={<Zap/>} change="Estimated" accent="cyan"/><MetricCard title="Energy Wasted" value="1.8 MWh" icon={<Leaf/>} change="Idle resources" accent="green"/><MetricCard title="Cloud Operating Cost" value="$8,420" icon={<Gauge/>} change="This month" accent="purple"/><MetricCard title="Monthly Savings" value="$1,248" icon={<TrendingDown/>} change="14.8% reduction" accent="green"/></div><section className="panel"><div className="panel-head"><div><h2>Cost comparison</h2><p>Before and after optimization</p></div></div><div className="chart-320"><ResponsiveContainer><BarChart data={cost}><CartesianGrid stroke="#1d2940" strokeDasharray="3 3"/><XAxis dataKey="month" stroke="#718096"/><YAxis stroke="#718096"/><Tooltip/><Legend/><Bar dataKey="before" fill="#334155"/><Bar dataKey="after" fill="#38bdf8"/></BarChart></ResponsiveContainer></div></section></>
}

function Analytics(){
  const {data}=useApi<any>('/api/analytics')
  const line=(data?.servers||[]).map((s:any)=>({name:s.name.replace(' Server',''),cpu:s.cpu,ram:s.ram}))
  const pie=[{name:'Active',value:3},{name:'Idle',value:1},{name:'Overloaded',value:1}]
  return <><PageTitle title="Analytics & Reports" subtitle="Historical utilization and downloadable exports" action={<a className="primary" href={API+'/api/reports/csv'}><Activity size={16}/>Download CSV</a>}/><div className="grid-2"><section className="panel"><div className="panel-head"><h2>Server utilization</h2></div><div className="chart-300"><ResponsiveContainer><BarChart data={line}><CartesianGrid stroke="#1d2940" strokeDasharray="3 3"/><XAxis dataKey="name" stroke="#718096"/><YAxis/><Tooltip/><Legend/><Bar dataKey="cpu" fill="#38bdf8"/><Bar dataKey="ram" fill="#8b5cf6"/></BarChart></ResponsiveContainer></div></section><section className="panel"><div className="panel-head"><h2>Resource distribution</h2></div><div className="chart-300"><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={4} fill="#38bdf8"/><Tooltip/></PieChart></ResponsiveContainer></div></section></div></>
}

function Alerts(){
  const {data}=useApi<any[]>('/api/alerts')
  return <><PageTitle title="Alerts & Notifications" subtitle="Operational events requiring attention"/><div className="alert-list">{data?.map(a=><article className={`alert-item ${a.severity}`} key={a.id}><div className="alert-icon"><Bell/></div><div><strong>{a.title}</strong><p>{a.message}</p><small>{a.time}</small></div><button className="text-button">Acknowledge</button></article>)}</div></>
}

function AddServer(){
  const [message,setMessage]=useState('')
  const [credential,setCredential]=useState('')
  const submit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault(); const f=new FormData(e.currentTarget); const body=Object.fromEntries(f.entries()); const r=await fetch(API+'/api/servers',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); if(r.ok){const j=await r.json();setCredential(j.agentCredential);setMessage('Server registered successfully. Use the credential below with your Python agent.')}else setMessage('Server registration failed. Check the backend API and try again.')}
  return <><PageTitle title="Add New Server" subtitle="Register infrastructure and generate an agent credential"/><section className="form-panel"><form onSubmit={submit}><div className="form-grid"><label>Server name<input name="name" required placeholder="Analytics Server"/></label><label>IP address<input name="ip" required placeholder="10.0.6.25"/></label><label>Location<input name="location" placeholder="US West"/></label><label>Operating system<input name="os" placeholder="Ubuntu 24.04"/></label><label>CPU cores<input name="cores" type="number" defaultValue="8"/></label><label>RAM capacity (GB)<input name="ramCapacity" type="number" defaultValue="32"/></label><label>Storage capacity (GB)<input name="storageCapacity" type="number" defaultValue="1000"/></label></div><button className="primary" type="submit"><Plus size={16}/>Register Server</button></form>{message&&<div className="notice"><ShieldCheck size={18}/><div>{message}{credential&&<code>{credential}</code>}</div></div>}</section></>
}

function ApiDocs(){
  return <><PageTitle title="API Integration" subtitle="Secure endpoints for external applications and monitoring agents"/><section className="panel"><div className="panel-head"><h2>Agent metrics</h2></div><pre>{`POST /api/servers/:id/metrics
Header: X-Agent-Token: <agent credential>

{
  "cpu": 42.5,
  "ram": 68.2,
  "storage": 54.1,
  "networkUp": 12.4,
  "networkDown": 38.2
}`}</pre></section><section className="panel"><div className="panel-head"><h2>REST endpoints</h2></div><div className="endpoint-grid">{['GET /api/servers','POST /api/servers','GET /api/applications','GET /api/guardian','GET /api/recommendations','GET /api/alerts','GET /api/analytics','GET /api/reports/csv'].map(e=><code key={e}>{e}</code>)}</div></section></>
}

function Settings(){
  return <><PageTitle title="Settings" subtitle="Monitoring thresholds and cost assumptions"/><section className="form-panel"><div className="form-grid"><label>CPU idle threshold (%)<input type="number" defaultValue="10"/></label><label>RAM idle threshold (%)<input type="number" defaultValue="20"/></label><label>Idle time window (minutes)<input type="number" defaultValue="30"/></label><label>Agent timeout (seconds)<input type="number" defaultValue="60"/></label><label>Electricity rate ($/kWh)<input type="number" step="0.01" defaultValue="0.14"/></label><label>Cloud cost multiplier<input type="number" step="0.1" defaultValue="1.0"/></label></div><button className="primary" onClick={()=>alert('Settings saved locally')}>Save Settings</button></section></>
}

function App(){
  return <BrowserRouter><Layout><Routes><Route path="/" element={<Overview/>}/><Route path="/servers" element={<Servers/>}/><Route path="/servers/:id" element={<ServerDetail/>}/><Route path="/applications" element={<Applications/>}/><Route path="/guardian" element={<Guardian/>}/><Route path="/optimization" element={<Optimization/>}/><Route path="/energy" element={<Energy/>}/><Route path="/analytics" element={<Analytics/>}/><Route path="/alerts" element={<Alerts/>}/><Route path="/add-server" element={<AddServer/>}/><Route path="/api" element={<ApiDocs/>}/><Route path="/settings" element={<Settings/>}/></Routes></Layout></BrowserRouter>
}

export default App
