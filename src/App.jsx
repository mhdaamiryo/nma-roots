import { useCallback, useEffect, useMemo, useState } from 'react'
import { ReactFlow, Background, Controls, MiniMap, Handle, Position, ReactFlowProvider, useReactFlow } from '@xyflow/react'
import { Search, LogOut, Users, Heart, ShieldCheck, X, Pencil, Save, Camera, TreePine, ZoomIn, Maximize2, Mail, Lock, CalendarDays, MapPin, ArrowUpRight } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'
import '@xyflow/react/dist/style.css'
import './App.css'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const adminEmail = (import.meta.env.VITE_ADMIN_EMAIL || '').toLowerCase()
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null

const starterMembers = [
  { id: 'root-1', name: 'Family Elder', relation: 'First generation', generation: 'I', parentId: null, birth: '', death: '', location: '', bio: 'The beginning of this family branch.', photo: '' },
  { id: 'member-2', name: 'Family Member 02', relation: 'Second generation', generation: 'II', parentId: 'root-1', birth: '', death: '', location: '', bio: '', photo: '' },
  { id: 'member-3', name: 'Family Member 03', relation: 'Second generation', generation: 'II', parentId: 'root-1', birth: '', death: '', location: '', bio: '', photo: '' },
  { id: 'member-4', name: 'Family Member 04', relation: 'Third generation', generation: 'III', parentId: 'member-2', birth: '', death: '', location: '', bio: '', photo: '' },
  { id: 'member-5', name: 'Family Member 05', relation: 'Third generation', generation: 'III', parentId: 'member-2', birth: '', death: '', location: '', bio: '', photo: '' },
  { id: 'member-6', name: 'Family Member 06', relation: 'Third generation', generation: 'III', parentId: 'member-3', birth: '', death: '', location: '', bio: '', photo: '' },
]

function readMembers() {
  try {
    const saved = localStorage.getItem('nma-roots-members')
    return saved ? JSON.parse(saved) : starterMembers
  } catch { return starterMembers }
}

function PersonNode({ data }) {
  return (
    <button className={`person-node ${data.selected ? 'is-selected' : ''}`} onClick={() => data.onOpen(data.member)}>
      <Handle type="target" position={Position.Top} />
      <div className="node-photo">
        {data.member.photo ? <img src={data.member.photo} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} /> : <span>{data.member.name.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase()}</span>}
      </div>
      <div className="node-copy"><strong>{data.member.name}</strong><small>{data.member.relation || 'Family member'}</small></div>
      <span className="node-generation">{data.member.generation || '—'}</span>
      <Handle type="source" position={Position.Bottom} />
    </button>
  )
}
const nodeTypes = { person: PersonNode }

function buildGraph(members, onOpen, selectedId) {
  const roots = members.filter(m => !m.parentId || !members.some(p => p.id === m.parentId))
  const children = id => members.filter(m => m.parentId === id)
  const countLeaves = (member) => Math.max(1, children(member.id).reduce((sum, child) => sum + countLeaves(child), 0))
  const nodes = []
  const edges = []
  const xGap = 250
  const yGap = 185
  let cursor = 0
  const place = (member, depth) => {
    const kids = children(member.id)
    const width = kids.length ? kids.reduce((sum, child) => sum + countLeaves(child), 0) : 1
    const x = (cursor + width / 2 - 0.5) * xGap
    if (kids.length) {
      const first = cursor
      kids.forEach(child => place(child, depth + 1))
      const last = cursor
      const center = (first + last) / 2 * xGap
      nodes.push({ id: member.id, type: 'person', position: { x: center, y: depth * yGap }, data: { member, onOpen, selected: member.id === selectedId } })
      kids.forEach(child => edges.push({ id: `${member.id}-${child.id}`, source: member.id, target: child.id, type: 'smoothstep', animated: false, style: { stroke: '#c8b28d', strokeWidth: 1.6 } }))
    } else {
      nodes.push({ id: member.id, type: 'person', position: { x, y: depth * yGap }, data: { member, onOpen, selected: member.id === selectedId } })
      cursor += 1
    }
  }
  roots.forEach(root => place(root, 0))
  return { nodes, edges }
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('')
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) setError(authError.message)
    setBusy(false)
  }
  return <main className="login-screen"><div className="login-art"><div className="login-mark"><TreePine size={27}/></div><span className="eyebrow">A FAMILY LEGACY</span><h1>Every branch<br/><em>has a story.</em></h1><p>A private place to explore the people, memories and connections that make your family.</p><div className="login-art-bottom"><span>ROOTED IN HISTORY</span><span>CONNECTED FOR GENERATIONS</span></div></div><div className="login-panel"><div className="login-form-wrap"><div className="mobile-mark"><TreePine/></div><span className="eyebrow">WELCOME BACK</span><h2>Sign in to your family tree</h2><p className="muted">This space is reserved for invited family members.</p><form onSubmit={submit}><label>Email address</label><div className="input-wrap"><Mail size={17}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></div><label>Password</label><div className="input-wrap"><Lock size={17}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/></div>{error && <div className="error-message">{error}</div>}<button className="primary-btn login-btn" disabled={busy}>{busy ? 'Signing in…' : 'Continue'}<ArrowUpRight size={17}/></button></form><div className="secure-note"><ShieldCheck size={15}/> Private family access</div></div><footer>© {new Date().getFullYear()} NMA Roots · A living family archive</footer></div></main>
}

function ProfileModal({ member, isAdmin, onClose, onSave }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(member)
  useEffect(() => { setForm(member); setEditing(false) }, [member])
  if (!member) return null
  const change = (key, value) => setForm(prev => ({ ...prev, [key]: value }))
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="profile-modal" onMouseDown={e=>e.stopPropagation()}><button className="icon-btn modal-close" onClick={onClose}><X size={19}/></button><div className="profile-cover"><span className="eyebrow">A MEMBER OF THE FAMILY</span><div className="profile-avatar">{form.photo ? <img src={form.photo} alt={form.name}/> : <span>{form.name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span>}</div></div><div className="profile-body">{editing ? <><label>Full name</label><input className="edit-input" value={form.name} onChange={e=>change('name',e.target.value)}/><label>Relationship / title</label><input className="edit-input" value={form.relation || ''} onChange={e=>change('relation',e.target.value)}/><div className="two-fields"><div><label>Born</label><input className="edit-input" value={form.birth || ''} onChange={e=>change('birth',e.target.value)} placeholder="e.g. 1945"/></div><div><label>Passed away</label><input className="edit-input" value={form.death || ''} onChange={e=>change('death',e.target.value)} placeholder="Optional"/></div></div><label>Location</label><input className="edit-input" value={form.location || ''} onChange={e=>change('location',e.target.value)}/><label>Photo path</label><input className="edit-input" value={form.photo || ''} onChange={e=>change('photo',e.target.value)} placeholder="/members/person-name.jpg"/><p className="field-hint">Add the image to public/members, then enter its path above.</p><label>Story / notes</label><textarea className="edit-input" rows="4" value={form.bio || ''} onChange={e=>change('bio',e.target.value)}/><div className="modal-actions"><button className="secondary-btn" onClick={()=>setEditing(false)}>Cancel</button><button className="primary-btn" onClick={()=>onSave(form)}><Save size={16}/> Save details</button></div></> : <><span className="eyebrow">{member.generation || 'FAMILY MEMBER'} · {member.relation || 'Family'}</span><h2>{member.name}</h2><div className="profile-facts">{member.birth && <span><CalendarDays size={15}/> Born {member.birth}</span>}{member.death && <span>Passed {member.death}</span>}{member.location && <span><MapPin size={15}/>{member.location}</span>}</div><p className="profile-bio">{member.bio || 'Their story is waiting to be added to the family archive.'}</p>{isAdmin && <button className="secondary-btn edit-profile-btn" onClick={()=>setEditing(true)}><Pencil size={15}/> Edit member details</button>}</>}</div></section></div>
}

function TreeWorkspace({ members, setMembers, user, isAdmin, onLogout }) {
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState('tree')
  const [showAdmin, setShowAdmin] = useState(false)
  const [newName, setNewName] = useState('')
  const [parentId, setParentId] = useState('')
  const [notice, setNotice] = useState('')
  const filtered = useMemo(() => members.filter(m => m.name.toLowerCase().includes(query.toLowerCase())), [members, query])
  const graph = useMemo(() => buildGraph(members, setSelected, selected?.id), [members, selected?.id])
  const saveMember = (updated) => { const next = members.map(m => m.id === updated.id ? updated : m); setMembers(next); localStorage.setItem('nma-roots-members', JSON.stringify(next)); setSelected(updated); setNotice('Member details saved on this device.'); setTimeout(()=>setNotice(''), 3000) }
  const addMember = (e) => { e.preventDefault(); if (!newName.trim()) return; const parent = members.find(m=>m.id===parentId); const generation = parent?.generation === 'I' ? 'II' : parent?.generation === 'II' ? 'III' : parent?.generation === 'III' ? 'IV' : 'I'; const next = [...members, { id: crypto.randomUUID(), name: newName.trim(), relation: 'Family member', generation, parentId: parentId || null, birth: '', death: '', location: '', bio: '', photo: '' }]; setMembers(next); localStorage.setItem('nma-roots-members', JSON.stringify(next)); setNewName(''); setNotice('New family member added.'); setTimeout(()=>setNotice(''),3000) }
  const openSearchResult = (member) => { setSelected(member); setActiveTab('tree') }
  return <div className="workspace"><header className="topbar"><a className="brand" href="#"><span className="brand-icon"><TreePine size={21}/></span><span>NMA <b>ROOTS</b><small>FAMILY ARCHIVE</small></span></a><nav><button className={activeTab==='tree'?'nav-active':''} onClick={()=>setActiveTab('tree')}>Family tree</button><button className={activeTab==='people'?'nav-active':''} onClick={()=>setActiveTab('people')}>People <span className="nav-count">{members.length}</span></button></nav><div className="top-actions">{isAdmin && <span className="admin-pill"><ShieldCheck size={14}/> Admin</span>}<span className="user-chip">{user.email?.slice(0,1).toUpperCase()}</span><button className="icon-btn" title="Sign out" onClick={onLogout}><LogOut size={17}/></button></div></header>
  <main className="main-content"><div className="page-heading"><div><span className="eyebrow">THE FAMILY ARCHIVE</span><h1>Our <em>roots.</em></h1><p>Explore the generations, discover connections and keep every story alive.</p></div><div className="family-stat"><Users size={18}/><div><strong>{members.length}</strong><span>People remembered</span></div></div></div>
  <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find someone in your family…"/>{query && <button onClick={()=>setQuery('')}><X size={15}/></button>}</div><div className="toolbar-right"><span className="private-label"><Heart size={14}/> Made of memories</span>{isAdmin && <button className="primary-btn add-btn" onClick={()=>setShowAdmin(v=>!v)}>+ Add member</button>}</div></div>
  {notice && <div className="notice">{notice}</div>}
  {activeTab==='tree' ? <section className="tree-shell"><div className="tree-label"><span>GENERATIONAL VIEW</span><span>Click any portrait to discover their story</span></div>{query ? <div className="search-results">{filtered.map(m=><button key={m.id} onClick={()=>openSearchResult(m)}><span className="result-avatar">{m.name.slice(0,1)}</span><span><b>{m.name}</b><small>{m.relation} · Generation {m.generation}</small></span><ArrowUpRight size={16}/></button>)}{!filtered.length && <p>No family members match “{query}”.</p>}</div> : <div className="flow-area"><ReactFlowProvider><TreeCanvas graph={graph}/></ReactFlowProvider></div>}<div className="tree-footer"><span><i/> Family connections</span><span>{members.length} profiles · {new Set(members.map(m=>m.generation)).size} generations</span></div></section> : <section className="people-grid">{members.filter(m=>m.name.toLowerCase().includes(query.toLowerCase())).map(m=><button className="member-tile" key={m.id} onClick={()=>setSelected(m)}><div className="tile-avatar">{m.photo?<img src={m.photo} alt=""/>:<span>{m.name.slice(0,1).toUpperCase()}</span>}</div><b>{m.name}</b><small>{m.relation}</small><span className="tile-gen">GEN {m.generation}</span></button>)}</section>}
  {showAdmin && <section className="admin-panel"><div><span className="eyebrow">FAMILY STEWARDS</span><h3>Add someone to the tree</h3><p>Connect a new profile to an existing family member.</p></div><form onSubmit={addMember}><input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Member's full name" required/><select value={parentId} onChange={e=>setParentId(e.target.value)}><option value="">Add as a new root</option>{members.map(m=><option key={m.id} value={m.id}>Child of {m.name}</option>)}</select><button className="primary-btn">Add person</button></form><p className="admin-help"><Camera size={15}/> To add a portrait, place it in <code>public/members/</code> and set its path in the member's Edit details window.</p></section>}
  <footer className="page-footer"><span>ROOTED IN HISTORY. CONNECTED BY LOVE.</span><span>Private family archive <ShieldCheck size={13}/></span></footer></main>
  {selected && <ProfileModal member={selected} isAdmin={isAdmin} onClose={()=>setSelected(null)} onSave={saveMember}/>}</div>
}

function TreeCanvas({ graph }) {
  const { fitView } = useReactFlow()
  useEffect(()=>{ const t=setTimeout(()=>fitView({padding:0.2,duration:450}),80); return ()=>clearTimeout(t) },[graph.nodes.length,fitView])
  return <><ReactFlow nodes={graph.nodes} edges={graph.edges} nodeTypes={nodeTypes} fitView minZoom={0.12} maxZoom={1.5} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} proOptions={{hideAttribution:true}}><Background color="#e8e0d3" gap={24} size={1}/><Controls showInteractive={false}/><MiniMap pannable zoomable nodeColor="#c7ad83" maskColor="rgba(248,246,241,.72)"/></ReactFlow><button className="fit-button" onClick={()=>fitView({padding:0.2,duration:450})}><Maximize2 size={15}/> Fit family</button></>
}

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [members, setMembers] = useState(readMembers)
  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setLoading(false)})
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, next)=>setSession(next))
    return ()=>subscription.unsubscribe()
  }, [])
  const logout = useCallback(async()=>{await supabase?.auth.signOut();setSession(null)},[])
  if (loading) return <div className="loading-screen"><TreePine size={28}/><span>Opening the family archive…</span></div>
  if (!supabase) return <div className="setup-screen"><div className="brand-icon"><TreePine/></div><span className="eyebrow">ONE-TIME SETUP REQUIRED</span><h1>Connect your family archive.</h1><p>Authentication is ready to use, but this project needs your Supabase project credentials.</p><ol><li>Create a project in Supabase.</li><li>Enable Email authentication and create invited family accounts.</li><li>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your local <code>.env</code> file.</li><li>Set <code>VITE_ADMIN_EMAIL</code> to the administrator's email.</li></ol><p className="muted">See the README for the full setup guide. Never put a service-role key in frontend code.</p></div>
  if (!session) return <Login/>
  const isAdmin = session.user.email?.toLowerCase() === adminEmail || session.user.app_metadata?.role === 'admin'
  return <TreeWorkspace members={members} setMembers={setMembers} user={session.user} isAdmin={isAdmin} onLogout={logout}/>
}
