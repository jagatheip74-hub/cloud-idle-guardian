import express from 'express'
import cors from 'cors'
import { createServer } from 'node:http'
import { Server as SocketServer } from 'socket.io'
import { randomBytes, randomUUID } from 'node:crypto'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import 'dotenv/config'

const app = express()
const httpServer = createServer(app)
const io = new SocketServer(httpServer, { cors: { origin: '*' } })
const PORT = Number(process.env.PORT || 3001)
const JWT_SECRET = process.env.JWT_SECRET || 'local-development-secret-change-me'

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }))
app.use(express.json())

const users = [{ id: 'admin-1', name: 'Administrator', email: 'admin@cloudguardian.local', role: 'admin', passwordHash: bcrypt.hashSync('admin123', 10) }]
const servers = [
  { id:'srv-001', name:'Production Server', ip:'10.0.1.10', location:'US East', os:'Ubuntu 22.04', cores:16, cpu:85, ramCapacity:64, ram:78, storageCapacity:2000, storage:71, networkUp:18.2, networkDown:54.8, uptime:'18d 4h', status:'Active', applications:['Commerce API'], source:'demo', updatedAt:new Date().toISOString() },
  { id:'srv-002', name:'Development Server', ip:'10.0.2.14', location:'EU West', os:'Ubuntu 24.04', cores:8, cpu:8, ramCapacity:32, ram:18, storageCapacity:1000, storage:34, networkUp:2.1, networkDown:4.6, uptime:'8d 12h', status:'Underutilized', applications:['Dev Portal'], source:'demo', updatedAt:new Date().toISOString() },
  { id:'srv-003', name:'Database Server', ip:'10.0.3.20', location:'US East', os:'Rocky Linux 9', cores:24, cpu:65, ramCapacity:128, ram:82, storageCapacity:4000, storage:68, networkUp:12.4, networkDown:42.1, uptime:'42d 1h', status:'Active', applications:['Customer Database'], source:'demo', updatedAt:new Date().toISOString() },
  { id:'srv-004', name:'Testing Server', ip:'10.0.4.32', location:'AP Southeast', os:'Windows Server 2022', cores:8, cpu:3, ramCapacity:32, ram:10, storageCapacity:750, storage:22, networkUp:0.4, networkDown:1.2, uptime:'2d 7h', status:'Idle', applications:[], source:'demo', updatedAt:new Date().toISOString() },
  { id:'srv-005', name:'Application Server', ip:'10.0.5.18', location:'EU Central', os:'Ubuntu 22.04', cores:32, cpu:95, ramCapacity:128, ram:91, storageCapacity:2500, storage:88, networkUp:48.6, networkDown:88.3, uptime:'31d 9h', status:'Overloaded', applications:['Public Web', 'Auth Service'], source:'demo', updatedAt:new Date().toISOString() }
]
const applications = [
  { id:'app-001', name:'Commerce API', type:'E-commerce', serverId:'srv-001', cpu:38, ram:42, storage:120, status:'Healthy', processes:18, responseTime:86 },
  { id:'app-002', name:'Dev Portal', type:'Internal', serverId:'srv-002', cpu:6, ram:8, storage:35, status:'Idle', processes:4, responseTime:210 },
  { id:'app-003', name:'Customer Database', type:'Database', serverId:'srv-003', cpu:52, ram:68, storage:820, status:'Healthy', processes:12, responseTime:18 },
  { id:'app-004', name:'Public Web', type:'Web', serverId:'srv-005', cpu:61, ram:54, storage:95, status:'Degraded', processes:24, responseTime:340 },
  { id:'app-005', name:'Auth Service', type:'API', serverId:'srv-005', cpu:28, ram:31, storage:20, status:'Healthy', processes:9, responseTime:64 }
]
const alerts = [
  { id:'alert-001', severity:'critical', title:'Server overload detected', message:'Application Server exceeded 90% CPU utilization.', time:'2 min ago', resolved:false },
  { id:'alert-002', severity:'warning', title:'Storage nearing capacity', message:'Application Server storage is at 88%.', time:'18 min ago', resolved:false },
  { id:'alert-003', severity:'info', title:'Idle resource detected', message:'Testing Server has been idle for 2 hours.', time:'1 hour ago', resolved:false }
]
const recommendations = [
  { id:'opt-001', source:'srv-004', target:'srv-005', workload:'Test Worker Pool', expectedCpuReduction:38, expectedCost:280, risk:'Low', status:'pending' },
  { id:'opt-002', source:'srv-002', target:'srv-005', workload:'Authentication Scaling', expectedCpuReduction:22, expectedCost:175, risk:'Medium', status:'pending' }
]
const credentials = new Map()
const history = new Map(servers.map(s => [s.id, Array.from({length:24}, (_, i) => ({ time:`${String(i).padStart(2,'0')}:00`, cpu:Math.max(2, s.cpu + Math.sin(i/3)*12 + (Math.random()*8-4)), ram:Math.max(5, s.ram + Math.cos(i/4)*7) }))]))

function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error:'Authentication required' })
  try { req.user = jwt.verify(token, JWT_SECRET); next() } catch { res.status(401).json({ error:'Invalid or expired token' }) }
}

app.post('/api/auth/login', async (req, res) => {
  const user = users.find(u => u.email === req.body.email)
  if (!user || !bcrypt.compareSync(req.body.password || '', user.passwordHash)) return res.status(401).json({ error:'Invalid credentials' })
  const token = jwt.sign({ id:user.id, role:user.role, name:user.name }, JWT_SECRET, { expiresIn:'8h' })
  res.json({ token, user:{ id:user.id, name:user.name, email:user.email, role:user.role } })
})

app.get('/api/health', (_, res) => res.json({ status:'ok', mode:'demo', time:new Date().toISOString() }))
app.get('/api/servers', (req, res) => res.json(servers))
app.get('/api/servers/:id', (req, res) => {
  const server = servers.find(s => s.id === req.params.id)
  server ? res.json({ ...server, history:history.get(server.id) }) : res.status(404).json({ error:'Server not found' })
})
app.post('/api/servers', (req, res) => {
  const id = `srv-${randomUUID().slice(0,8)}`
  const token = randomBytes(24).toString('hex')
  const server = { id, name:req.body.name, ip:req.body.ip, location:req.body.location || 'Unassigned', os:req.body.os || 'Unknown', cores:Number(req.body.cores)||1, cpu:0, ramCapacity:Number(req.body.ramCapacity)||1, ram:0, storageCapacity:Number(req.body.storageCapacity)||1, storage:0, networkUp:0, networkDown:0, uptime:'0h', status:'Offline', applications:[], source:'real', updatedAt:new Date().toISOString() }
  servers.push(server); history.set(id, [])
  credentials.set(id, token)
  res.status(201).json({ server, agentCredential:token })
})
app.post('/api/servers/:id/metrics', (req, res) => {
  const auth = req.headers['x-agent-token']
  if (!credentials.has(req.params.id) || auth !== credentials.get(req.params.id)) return res.status(401).json({ error:'Invalid agent credential' })
  const server = servers.find(s => s.id === req.params.id)
  if (!server) return res.status(404).json({ error:'Server not found' })
  Object.assign(server, req.body, { source:'real', status:classify(req.body.cpu, req.body.ram), updatedAt:new Date().toISOString() })
  history.get(server.id)?.push({ time:new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), cpu:server.cpu, ram:server.ram })
  io.emit('metrics:update', server)
  res.json({ received:true })
})
app.delete('/api/servers/:id', authenticate, (req, res) => {
  const index = servers.findIndex(s => s.id === req.params.id)
  if (index < 0) return res.status(404).json({ error:'Server not found' })
  servers.splice(index, 1); credentials.delete(req.params.id)
  res.json({ deleted:true })
})
app.get('/api/applications', (_, res) => res.json(applications))
app.post('/api/applications', authenticate, (req, res) => {
  const appItem = { id:`app-${randomUUID().slice(0,8)}`, cpu:0, ram:0, storage:0, status:'Registered', processes:0, responseTime:null, ...req.body }
  applications.push(appItem); res.status(201).json(appItem)
})
app.get('/api/guardian', (_, res) => res.json(servers.filter(s => ['Idle','Underutilized'].includes(s.status)).map(s => ({ ...s, idleDuration:s.status === 'Idle' ? '2h 18m' : '48m', wastedCpu:Math.round(100-s.cpu), wastedRam:Math.round(s.ramCapacity*(100-s.ram)/100), suggestedOptimization:s.status === 'Idle' ? 'Stop or schedule server shutdown' : 'Consolidate workloads' }))))
app.get('/api/recommendations', (_, res) => res.json(recommendations))
app.post('/api/recommendations/:id/simulate', authenticate, (req, res) => {
  const item = recommendations.find(r => r.id === req.params.id)
  if (!item) return res.status(404).json({ error:'Recommendation not found' })
  item.status='simulated'
  res.json({ ...item, simulated:true, message:'Workload migration simulation completed. No infrastructure was changed.' })
})
app.get('/api/alerts', (_, res) => res.json(alerts))
app.get('/api/analytics', (_, res) => res.json({ history, servers:servers.map(s => ({ id:s.id, name:s.name, cpu:s.cpu, ram:s.ram, storage:s.storage })) }))
app.get('/api/reports/csv', (_, res) => {
  const csv = 'server_id,name,status,cpu_percent,ram_percent,storage_percent,source\n' + servers.map(s => [s.id,s.name,s.status,s.cpu,s.ram,s.storage,s.source].join(',')).join('\n')
  res.setHeader('Content-Type','text/csv'); res.setHeader('Content-Disposition','attachment; filename="cloudguard-report.csv"'); res.send(csv)
})

function classify(cpu=0, ram=0) {
  if (cpu >= 90 || ram >= 90) return 'Overloaded'
  if (cpu < 10 && ram < 20) return 'Idle'
  if (cpu < 25 && ram < 35) return 'Underutilized'
  return 'Active'
}

setInterval(() => {
  servers.filter(s => s.source === 'demo').forEach(s => {
    const drift = s.status === 'Overloaded' ? 2 : s.status === 'Idle' ? 0.5 : 1
    s.cpu = Math.min(99, Math.max(2, s.cpu + (Math.random()-0.5)*drift*3))
    s.ram = Math.min(99, Math.max(5, s.ram + (Math.random()-0.5)*drift*2))
    s.networkUp = Math.max(0, s.networkUp + (Math.random()-0.5)*3)
    s.networkDown = Math.max(0, s.networkDown + (Math.random()-0.5)*5)
    s.status = classify(s.cpu, s.ram)
    s.updatedAt = new Date().toISOString()
  })
  io.emit('metrics:update:demo', servers)
}, 3000)

httpServer.listen(PORT, () => console.log(`Cloud Idle Guardian API listening on http://localhost:${PORT}`))
