import { useCallback, useEffect, useMemo, useState } from 'react'
import { ReactFlow, Background, Controls, MiniMap, Handle, Position, ReactFlowProvider, useReactFlow } from '@xyflow/react'
import { Search, LogOut, Users, Heart, ShieldCheck, X, Pencil, Save, Camera, TreePine, Maximize2, Mail, Lock, CalendarDays, MapPin, ArrowUpRight, Plus, Trash2, Upload, UserPlus } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'
import { starterMembers } from './familyData'
import '@xyflow/react/dist/style.css'
import './App.css'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const adminEmail = (import.meta.env.VITE_ADMIN_EMAIL || '').toLowerCase()
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null

function readMembers() {
  try {
    const saved = localStorage.getItem('nma-roots-members')
    if (!saved) return starterMembers
    const parsed = JSON.parse(saved)
    // Replace the original demo placeholders with the supplied family tree once.
    if (parsed.some(m => /^Family Member 0?\d+$|^Family Elder$/.test(m.name))) {
      localStorage.removeItem('nma-roots-members')
      return starterMembers
    }
    if (!Array.isArray(parsed)) return starterMembers
    // Migrate the original root placeholder to the family's correct name.
    const migrated = parsed.map(m => {
      if (m.id === 'root-father' && m.name === 'My Father') return { ...m, name: 'Makkar' }
      if (m.relation === 'Child of My Father & Pathumma') return { ...m, relation: 'Child of Makkar & Pathumma' }
      return m
    })
    if (migrated.some((m, i) => m !== parsed[i])) localStorage.setItem('nma-roots-members', JSON.stringify(migrated))
    return migrated
  } catch { return starterMembers }
}

const displayName = m => [m.name, m.surname].filter(Boolean).join(' ')
const initials = name => (name || '?').split(/\s+/).map(x => x[0]).slice(0,2).join('').toUpperCase()

const memberToRow = member => ({
  id: member.id, name: member.name || '', surname: member.surname || '', spouse: member.spouse || '',
  relation: member.relation || '', generation: member.generation || '', parent_id: member.parentId || null,
  birth: member.birth || '', death: member.death || '', location: member.location || '',
  bio: member.bio || '', photo: member.photo || '', details: member.details || {}
})
const rowToMember = row => ({
  id: row.id, name: row.name, surname: row.surname || '', spouse: row.spouse || '',
  relation: row.relation || '', generation: row.generation || '', parentId: row.parent_id || null,
  birth: row.birth || '', death: row.death || '', location: row.location || '',
  bio: row.bio || '', photo: row.photo || '', details: row.details || {}
})

function PersonNode({ data }) {
  const member = data.member
  return <button className={`person-node ${data.selected ? 'is-selected' : ''}`} onClick={() => data.onOpen(member)}>
    <Handle type="target" position={Position.Top}/>
    <div className="node-photo">{member.photo ? <img src={member.photo} alt="" onError={e=>{e.currentTarget.style.display='none'}}/> : <span>{initials(member.name)}</span>}</div>
    <div className="node-copy"><strong>{displayName(member)}</strong><small>{member.spouse ? `+ ${member.spouse}` : (member.relation || 'Family member')}</small></div>
    <span className="node-generation">{member.generation || '—'}</span>
    <Handle type="source" position={Position.Bottom}/>
  </button>
}
const nodeTypes = { person: PersonNode }

function buildGraph(members, onOpen, selectedId) {
  const roots = members.filter(m => !m.parentId || !members.some(p => p.id === m.parentId))
  const children = id => members.filter(m => m.parentId === id)
  const leafCount = m => { const kids=children(m.id); return kids.length ? kids.reduce((n,k)=>n+leafCount(k),0) : 1 }
  const nodes=[], edges=[]
  const xGap=270, yGap=215
  let cursor=0
  const place=(member,depth)=>{
    const kids=children(member.id)
    if (kids.length) {
      const start=cursor
      kids.forEach(child=>place(child,depth+1))
      const end=cursor
      nodes.push({id:member.id,type:'person',position:{x:((start+end-1)/2)*xGap,y:depth*yGap},data:{member,onOpen,selected:member.id===selectedId}})
      kids.forEach(child=>edges.push({id:`${member.id}-${child.id}`,source:member.id,target:child.id,type:'smoothstep',style:{stroke:'#c6a45f',strokeWidth:2,opacity:.9}}))
    } else {
      nodes.push({id:member.id,type:'person',position:{x:cursor*xGap,y:depth*yGap},data:{member,onOpen,selected:member.id===selectedId}})
      cursor+=1
    }
  }
  roots.forEach(root=>place(root,0))
  return {nodes,edges}
}

function Login() {
  const [email,setEmail]=useState(''), [password,setPassword]=useState(''), [busy,setBusy]=useState(false), [error,setError]=useState(''), [mode,setMode]=useState('login'), [sent,setSent]=useState(false)
  const submit=async e=>{e.preventDefault();setBusy(true);setError('');if(mode==='signup'){const {error}=await supabase.auth.signUp({email,password});if(error)setError(error.message);else setSent(true)}else{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message)}setBusy(false)}
  if(sent)return <main className="login-screen"><div className="login-panel"><div className="login-form-wrap"><div className="mobile-mark"><TreePine/></div><span className="eyebrow">REQUEST RECEIVED</span><h2>Thanks for joining the family.</h2><p className="muted">Your account has been created. Please wait while the family administrator reviews and approves your access. You can sign in after approval.</p><button className="secondary-btn" onClick={()=>{setSent(false);setMode('login')}}>Back to sign in</button></div></div></main>
  return <main className="login-screen"><div className="login-art"><div className="login-mark"><TreePine size={27}/></div><span className="eyebrow">A FAMILY LEGACY</span><h1>Every branch<br/><em>has a story.</em></h1><p>A private place to explore the people, memories and connections that make your family.</p><div className="login-art-bottom"><span>ROOTED IN HISTORY</span><span>CONNECTED FOR GENERATIONS</span></div></div><div className="login-panel"><div className="login-form-wrap"><div className="mobile-mark"><TreePine/></div><span className="eyebrow">{mode==='signup'?'JOIN THE FAMILY':'WELCOME BACK'}</span><h2>{mode==='signup'?'Create your family account':'Sign in to your family tree'}</h2><p className="muted">{mode==='signup'?'Create an account, then wait for admin approval.':'This space is reserved for approved family members.'}</p><form onSubmit={submit}><label>Email address</label><div className="input-wrap"><Mail size={17}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></div><label>Password</label><div className="input-wrap"><Lock size={17}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/></div>{error&&<div className="error-message">{error}</div>}<button className="primary-btn login-btn" disabled={busy}>{busy?(mode==='signup'?'Creating account…':'Signing in…'):(mode==='signup'?'Create account':'Continue')}<ArrowUpRight size={17}/></button></form><button className="auth-switch" onClick={()=>{setMode(mode==='signup'?'login':'signup');setError('')}}>{mode==='signup'?'Already have an account? Sign in':'New to NMA Roots? Create an account'}</button><div className="secure-note"><ShieldCheck size={15}/> Private family access · Admin approval required</div></div><footer>© {new Date().getFullYear()} NMA Roots · A living family archive</footer></div></main>
}

function ProfileModal({member,isAdmin,onClose,onSave,onDelete,onAddChild,childCount}) {
  const [editing,setEditing]=useState(false), [form,setForm]=useState(member), [newKey,setNewKey]=useState(''), [uploading,setUploading]=useState(false), [uploadError,setUploadError]=useState('')
  useEffect(()=>{setForm(member);setEditing(false)},[member])
  if(!member)return null
  const change=(key,value)=>setForm(p=>({...p,[key]:value}))
  const changeDetail=(key,value)=>setForm(p=>({...p,details:{...(p.details||{}),[key]:value}}))
  const addDetail=()=>{const key=newKey.trim();if(!key)return;changeDetail(key,'');setNewKey('')}
  const uploadPhoto=async e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){setUploadError('Choose an image file.');return}setUploading(true);setUploadError('');try{const ext=(file.name.split('.').pop()||'jpg').toLowerCase();const path=`${member.id}/${Date.now()}.${ext}`;const {error}=await supabase.storage.from('family-photos').upload(path,file,{upsert:true,contentType:file.type});if(error)throw error;const {data}=supabase.storage.from('family-photos').getPublicUrl(path);change('photo',data.publicUrl)}catch(err){setUploadError(err.message||'Photo upload failed. Check the family-photos bucket and its policies.')}finally{setUploading(false);e.target.value=''}}
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="profile-modal" onMouseDown={e=>e.stopPropagation()}><button className="icon-btn modal-close" onClick={onClose}><X size={19}/></button><div className="profile-cover"><span className="eyebrow">A MEMBER OF THE FAMILY</span><div className="profile-avatar">{form.photo?<img src={form.photo} alt={displayName(form)}/>:<span>{initials(form.name)}</span>}</div></div><div className="profile-body">
  {editing ? <>
    <label>First / display name</label><input className="edit-input" value={form.name||''} onChange={e=>change('name',e.target.value)}/>
    <label>Surname</label><input className="edit-input" value={form.surname||''} onChange={e=>change('surname',e.target.value)} placeholder="Optional surname"/>
    <label>Spouse / partner</label><input className="edit-input" value={form.spouse||''} onChange={e=>change('spouse',e.target.value)} placeholder="Spouse or partner name"/>
    <label>Relationship / title</label><input className="edit-input" value={form.relation||''} onChange={e=>change('relation',e.target.value)}/>
    <label>Generation</label><select className="edit-input" value={form.generation||'III'} onChange={e=>change('generation',e.target.value)}><option value="I">I</option><option value="II">II</option><option value="III">III</option><option value="IV">IV</option><option value="V">V</option></select>
    <div className="two-fields"><div><label>Born</label><input className="edit-input" value={form.birth||''} onChange={e=>change('birth',e.target.value)} placeholder="Year / date"/></div><div><label>Passed away</label><input className="edit-input" value={form.death||''} onChange={e=>change('death',e.target.value)} placeholder="Optional"/></div></div>
    <label>Location</label><input className="edit-input" value={form.location||''} onChange={e=>change('location',e.target.value)}/>
    <label>Member photo</label><input className="edit-input" value={form.photo||''} onChange={e=>change('photo',e.target.value)} placeholder="Photo URL (or upload below)"/><label className="secondary-btn photo-upload-btn"><Upload size={15}/>{uploading?'Uploading…':'Upload photo'}<input type="file" accept="image/*" onChange={uploadPhoto} disabled={uploading} hidden/></label>{uploadError&&<p className="error-message">{uploadError}</p>}
    <label>Story / biography</label><textarea className="edit-input" rows="4" value={form.bio||''} onChange={e=>change('bio',e.target.value)}/>
    <div className="custom-details"><div className="custom-details-heading"><b>Additional details</b><span>Add any fields you need</span></div>{Object.entries(form.details||{}).map(([key,value])=><div className="custom-detail-row" key={key}><div><label>{key}</label><input className="edit-input" value={value||''} onChange={e=>changeDetail(key,e.target.value)}/></div><button type="button" className="icon-btn" title="Remove field" onClick={()=>{const next={...(form.details||{})};delete next[key];change('details',next)}}><Trash2 size={15}/></button></div>)}<div className="add-detail-row"><input className="edit-input" value={newKey} onChange={e=>setNewKey(e.target.value)} placeholder="New field name (e.g. Occupation)"/><button type="button" className="secondary-btn" onClick={addDetail}><Plus size={14}/> Add field</button></div></div>
    <div className="modal-actions"><button className="secondary-btn" onClick={()=>setEditing(false)}>Cancel</button><button className="primary-btn" onClick={()=>onSave(form)}><Save size={16}/> Save details</button></div>
  </> : <>
    <span className="eyebrow">{member.generation||'FAMILY MEMBER'} · {member.relation||'Family'}</span><h2>{displayName(member)}</h2>
    {member.spouse&&<p className="spouse-line"><Heart size={14}/> Spouse / partner: <b>{member.spouse}</b></p>}
    <div className="profile-facts">{member.birth&&<span><CalendarDays size={15}/> Born {member.birth}</span>}{member.death&&<span>Passed {member.death}</span>}{member.location&&<span><MapPin size={15}/>{member.location}</span>}</div>
    <p className="profile-bio">{member.bio||'Their story is waiting to be added to the family archive.'}</p>
    {Object.entries(member.details||{}).filter(([,v])=>v).map(([k,v])=><div className="detail-display" key={k}><small>{k}</small><b>{v}</b></div>)}
    {isAdmin&&<div className="profile-admin-actions"><button className="secondary-btn edit-profile-btn" onClick={()=>setEditing(true)}><Pencil size={15}/> Edit details</button><button className="secondary-btn" onClick={()=>onAddChild(member)}><UserPlus size={15}/> Add child</button><button className="danger-btn" onClick={()=>onDelete(member,childCount)}><Trash2 size={15}/> Delete</button></div>}
  </>}
  </div></section></div>
}

function TreeCanvas({graph}) {
  const {fitView}=useReactFlow()
  useEffect(()=>{const t=setTimeout(()=>fitView({padding:.2,duration:450}),100);return()=>clearTimeout(t)},[graph.nodes.length,fitView])
  return <><ReactFlow nodes={graph.nodes} edges={graph.edges} nodeTypes={nodeTypes} fitView minZoom={.12} maxZoom={1.5} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} proOptions={{hideAttribution:true}}><Background color="#51452f" gap={30} size={1}/><Controls showInteractive={false}/><MiniMap pannable zoomable nodeColor="#c6a45f" maskColor="rgba(8,8,8,.72)"/></ReactFlow><button className="fit-button" onClick={()=>fitView({padding:.2,duration:450})}><Maximize2 size={15}/> Fit family</button></>
}

function TreeWorkspace({members,setMembers,user,isAdmin,onLogout}) {
  const [selected,setSelected]=useState(null),[query,setQuery]=useState(''),[activeTab,setActiveTab]=useState('tree'),[showAdmin,setShowAdmin]=useState(false),[focusBranch,setFocusBranch]=useState('')
  const [newName,setNewName]=useState(''),[newSurname,setNewSurname]=useState(''),[newSpouse,setNewSpouse]=useState(''),[parentId,setParentId]=useState('root-father'),[notice,setNotice]=useState('')
  const filtered=useMemo(()=>members.filter(m=>[m.name,m.surname,m.spouse].filter(Boolean).join(' ').toLowerCase().includes(query.toLowerCase())),[members,query])
  const branchRoots=members.filter(m=>m.generation==='II');
  const descendantsOf=id=>{const found=new Set([id]);let changed=true;while(changed){changed=false;members.forEach(m=>{if(m.parentId&&found.has(m.parentId)&&!found.has(m.id)){found.add(m.id);changed=true}})}return found};
  const visibleMembers=focusBranch?members.filter(m=>descendantsOf(focusBranch).has(m.id)):members;
  const graph=useMemo(()=>buildGraph(visibleMembers,setSelected,selected?.id),[visibleMembers,selected?.id]);
  const branchFor=member=>{let current=member;while(current&&current.generation!=='II'){current=members.find(p=>p.id===current.parentId)}return current};
  const peopleByBranch=branchRoots.map(branch=>({branch,people:members.filter(m=>branchFor(m)?.id===branch.id)}));
  const childrenCount=id=>members.filter(m=>m.parentId===id).length;
  const persist=async next=>{
    const {error}=await supabase.from('family_members').upsert(next.map(memberToRow),{onConflict:'id'})
    if(error) throw error
    setMembers(next)
  }
  const flash=msg=>{setNotice(msg);setTimeout(()=>setNotice(''),3500)}
  const saveMember=async updated=>{
    try { await persist(members.map(m=>m.id===updated.id?updated:m));setSelected(updated);flash('Changes saved and shared with the family.') }
    catch(error){flash(`Could not save changes: ${error.message}`)}
  }
  const addMember=async e=>{
    e.preventDefault();if(!newName.trim())return
    const parent=members.find(m=>m.id===parentId)
    const generation=parent?.generation==='I'?'II':parent?.generation==='II'?'III':parent?.generation==='III'?'IV':parent?.generation==='IV'?'V':'I'
    const person={id:crypto.randomUUID(),name:newName.trim(),surname:newSurname.trim(),spouse:newSpouse.trim(),relation:parent?`Child of ${displayName(parent)}`:'Family member',generation,parentId:parentId||null,birth:'',death:'',location:'',bio:'',photo:'',details:{}}
    try { await persist([...members,person]);setNewName('');setNewSurname('');setNewSpouse('');setShowAdmin(false);flash(parent?`Added ${person.name} as a child of ${displayName(parent)}. Shared with the family.`:'New family root added and shared with the family.') }
    catch(error){flash(`Could not add person: ${error.message}`)}
  };
  const startAddChild=parent=>{setParentId(parent.id);setNewName('');setNewSurname('');setNewSpouse('');setShowAdmin(true);setSelected(null);setActiveTab('people');window.setTimeout(()=>document.querySelector('.admin-panel')?.scrollIntoView({behavior:'smooth',block:'center'}),80)};
  const deleteMember=async member=>{
    const removeIds=new Set([member.id]);let changed=true
    while(changed){changed=false;members.forEach(m=>{if(m.parentId&&removeIds.has(m.parentId)&&!removeIds.has(m.id)){removeIds.add(m.id);changed=true}})}
    const descendants=removeIds.size-1;const warning=descendants?` and ${descendants} descendant${descendants===1?'':'s'}`:''
    if(!window.confirm(`Delete ${displayName(member)}${warning}? This cannot be undone.`))return
    const {error}=await supabase.from('family_members').delete().in('id',[...removeIds])
    if(error){flash(`Could not delete person: ${error.message}`);return}
    setMembers(members.filter(m=>!removeIds.has(m.id)));setSelected(null);flash(`${displayName(member)} and their subtree were deleted for everyone.`)
  }
  const openSearch=m=>{setSelected(m);setActiveTab('tree')}
  return <div className="workspace"><header className="topbar"><a className="brand" href="#"><span className="brand-icon"><TreePine size={21}/></span><span>NMA <b>ROOTS</b><small>FAMILY ARCHIVE</small></span></a><nav><button className={activeTab==='tree'?'nav-active':''} onClick={()=>setActiveTab('tree')}>Family tree</button><button className={activeTab==='people'?'nav-active':''} onClick={()=>setActiveTab('people')}>People <span className="nav-count">{members.length}</span></button><button className={activeTab==='branches'?'nav-active':''} onClick={()=>{setFocusBranch('');setActiveTab('branches')}}>Family branches</button></nav><div className="top-actions">{isAdmin&&<span className="admin-pill"><ShieldCheck size={14}/> Admin</span>}<span className="user-chip">{user.email?.slice(0,1).toUpperCase()}</span><button className="icon-btn" title="Sign out" onClick={onLogout}><LogOut size={17}/></button></div></header>
  <main className="main-content"><div className="page-heading"><div><span className="eyebrow">THE FAMILY ARCHIVE</span><h1>Our <em>roots.</em></h1><p>Explore the generations, discover connections and keep every story alive.</p></div><div className="family-stat"><Users size={18}/><div><strong>{members.length}</strong><span>People remembered</span></div></div></div>
  <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find someone in your family…"/>{query&&<button onClick={()=>setQuery('')}><X size={15}/></button>}</div><div className="toolbar-right"><span className="private-label"><Heart size={14}/> Made of memories</span>{isAdmin&&<button className="primary-btn add-btn" onClick={()=>setShowAdmin(v=>!v)}><Plus size={15}/> Add member</button>}</div></div>
  {notice&&<div className="notice">{notice}</div>}
  {activeTab==='tree'?<section className="tree-shell"><div className="tree-label"><span>{focusBranch?`SUBTREE · ${displayName(members.find(m=>m.id===focusBranch)||{})}`:'GENERATIONAL VIEW'}</span><span>{focusBranch&&<button className="text-button" onClick={()=>setFocusBranch('')}>Show full family</button>} Click any portrait to discover their story</span></div>{query?<div className="search-results">{filtered.map(m=><button key={m.id} onClick={()=>openSearch(m)}><span className="result-avatar">{initials(m.name)}</span><span><b>{displayName(m)}</b><small>{m.spouse?`Spouse: ${m.spouse} · `:''}Generation {m.generation}</small></span><ArrowUpRight size={16}/></button>)}{!filtered.length&&<p>No family members match “{query}”.</p>}</div>:<div className="flow-area"><ReactFlowProvider><TreeCanvas graph={graph}/></ReactFlowProvider></div>}<div className="tree-footer"><span><i/> Family connections</span><span>{members.length} profiles · {new Set(members.map(m=>m.generation)).size} generations</span></div></section>:activeTab==='branches'?<section className="branch-grid">{peopleByBranch.map(({branch,people})=><button className="branch-card" key={branch.id} onClick={()=>{setFocusBranch(branch.id);setActiveTab('tree');setQuery('')}}><span className="eyebrow">FAMILY BRANCH</span><h3>{displayName(branch)}</h3><p>With {branch.spouse||'family'} · {people.length} people</p><span className="branch-open">Explore this subtree <ArrowUpRight size={15}/></span></button>)}</section>:<section className="people-groups">{members.filter(m=>m.generation==='I').map(root=><div className="people-group" key={root.id}><div className="people-group-heading"><div><span className="eyebrow">FAMILY ROOT</span><h3>{displayName(root)} <small>{root.spouse&&`+ ${root.spouse}`}</small></h3></div><span>Founding generation</span></div><div className="people-grid"><button className="member-tile" onClick={()=>setSelected(root)}><div className="tile-avatar">{root.photo?<img src={root.photo} alt=""/>:<span>{initials(root.name)}</span>}</div><b>{displayName(root)}</b><small>{root.spouse? `+ ${root.spouse}`:root.relation}</small><span className="tile-gen">GEN {root.generation}</span></button></div></div>)}{peopleByBranch.map(({branch,people})=><div className="people-group" key={branch.id}><div className="people-group-heading"><div><span className="eyebrow">FAMILY OF</span><h3>{displayName(branch)} <small>+ {branch.spouse}</small></h3></div><span>{people.length} members</span><button className="text-button" onClick={()=>{setFocusBranch(branch.id);setActiveTab('tree')}}>View subtree <ArrowUpRight size={14}/></button></div><div className="people-grid">{people.filter(m=>!query||[m.name,m.surname,m.spouse].filter(Boolean).join(' ').toLowerCase().includes(query.toLowerCase())).map(m=><button className="member-tile" key={m.id} onClick={()=>setSelected(m)}><div className="tile-avatar">{m.photo?<img src={m.photo} alt=""/>:<span>{initials(m.name)}</span>}</div><b>{displayName(m)}</b><small>{m.spouse?`+ ${m.spouse}`:m.relation}</small><span className="tile-gen">GEN {m.generation}</span></button>)}</div></div>)}</section>}
  {showAdmin&&<section className="admin-panel"><div><span className="eyebrow">FAMILY STEWARDS</span><h3>Add someone to the tree</h3><p>Create a member, connect them to a parent, and optionally add their spouse.</p></div><form onSubmit={addMember}><input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="First / display name" required/><input value={newSurname} onChange={e=>setNewSurname(e.target.value)} placeholder="Surname (optional)"/><input value={newSpouse} onChange={e=>setNewSpouse(e.target.value)} placeholder="Spouse / partner (optional)"/><select value={parentId} onChange={e=>setParentId(e.target.value)}><option value="">Add as a new root</option>{members.map(m=><option key={m.id} value={m.id}>Child of {displayName(m)}</option>)}</select><button className="primary-btn">Add person</button></form><p className="admin-help"><Camera size={15}/> Edit a profile to add a photo, biography, dates, location and unlimited custom detail fields.</p></section>}
  <footer className="page-footer"><span>ROOTED IN HISTORY. CONNECTED BY LOVE.</span><span>Private family archive <ShieldCheck size={13}/></span></footer></main>
  {selected&&<ProfileModal member={selected} isAdmin={isAdmin} onClose={()=>setSelected(null)} onSave={saveMember} onDelete={deleteMember} onAddChild={startAddChild} childCount={childrenCount(selected.id)}/>}</div>
}

export default function App() {
  const [session,setSession]=useState(null),[loading,setLoading]=useState(true),[members,setMembers]=useState(starterMembers),[dataLoading,setDataLoading]=useState(false),[dataError,setDataError]=useState('')
  useEffect(()=>{if(!supabase){setLoading(false);return}supabase.auth.getSession().then(({data})=>{setSession(data.session);setLoading(false)});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));return()=>subscription.unsubscribe()},[])
  const logout=useCallback(async()=>{await supabase?.auth.signOut();setSession(null)},[])
  const isAdmin=!!session&&(session.user.email?.toLowerCase()===adminEmail||session.user.app_metadata?.role==='admin')
  const isApproved=!!session&&(isAdmin||session.user.app_metadata?.approved===true)

  const refreshSharedMembers=useCallback(async({seedIfEmpty=false}={})=>{
    if(!supabase)return
    const {data,error}=await supabase.from('family_members').select('*')
    if(error)throw error
    if(data?.length){setMembers(data.map(rowToMember));return}
    if(seedIfEmpty&&isAdmin){
      const legacy=readMembers()
      const {error:seedError}=await supabase.from('family_members').upsert(legacy.map(memberToRow),{onConflict:'id'})
      if(seedError)throw seedError
      setMembers(legacy)
    }else{
      setMembers(starterMembers)
    }
  },[isAdmin])

  useEffect(()=>{
    if(!session||!isApproved)return
    let active=true
    setDataLoading(true);setDataError('')
    const load=async()=>{
      try{await refreshSharedMembers({seedIfEmpty:true})}
      catch(error){if(active)setDataError(error.message||'Could not load the shared family tree.')}
      finally{if(active)setDataLoading(false)}
    }
    load()
    const channel=supabase.channel('family-members-live')
      .on('postgres_changes',{event:'*',schema:'public',table:'family_members'},()=>{
        refreshSharedMembers().catch(error=>{if(active)setDataError(error.message||'Live update failed.')})
      }).subscribe()
    return()=>{active=false;supabase.removeChannel(channel)}
  },[session?.user?.id,isApproved,refreshSharedMembers])

  if(loading)return <div className="loading-screen"><TreePine size={28}/><span>Opening the family archive…</span></div>
  if(!supabase)return <div className="setup-screen"><div className="brand-icon"><TreePine/></div><span className="eyebrow">ONE-TIME SETUP REQUIRED</span><h1>Connect your family archive.</h1><p>Authentication is ready to use, but this project needs your Supabase project credentials.</p><ol><li>Create a project in Supabase.</li><li>Enable Email authentication and create invited family accounts.</li><li>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your local <code>.env</code> file.</li><li>Set <code>VITE_ADMIN_EMAIL</code> to the administrator's email.</li></ol><p className="muted">See the README for the full setup guide. Never put a service-role key in frontend code.</p></div>
  if(!session)return <Login/>
  if (!isApproved) return <main className="login-screen"><div className="login-panel"><div className="login-form-wrap"><div className="mobile-mark"><TreePine/></div><span className="eyebrow">ACCESS PENDING</span><h2>Your account is awaiting approval.</h2><p className="muted">The family administrator must approve your account before you can view the family tree. Once approved, sign out and sign in again.</p><button className="secondary-btn" onClick={logout}>Sign out</button></div></div></main>
  if(dataLoading)return <div className="loading-screen"><TreePine size={28}/><span>Syncing the family archive…</span></div>
  if(dataError)return <div className="setup-screen"><div className="brand-icon"><TreePine/></div><span className="eyebrow">DATABASE SETUP REQUIRED</span><h1>Finish connecting the family archive.</h1><p>{dataError}</p><p className="muted">Open the Supabase SQL Editor and run the setup script in <code>supabase/schema.sql</code> from the GitHub repository, then refresh this page.</p></div>
  return <TreeWorkspace members={members} setMembers={setMembers} user={session.user} isAdmin={isAdmin} onLogout={logout}/>
}
