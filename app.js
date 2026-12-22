const $=s=>document.querySelector(s), main=$('main'),world=$('#world'),pop=$('#popup'), paths={
logo:'M5 18V8a3 3 0 1 1 3 3H5m0 7h8a3 3 0 1 0-3 3v-6q0-9 8-9M15 3h5v5',
down:'M6 9l6 6 6-6',save:'M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9H6m3-5 2 2 4-4',
undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',out:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
arrow:'M4 3l16 8-8 2-3 8z',hand:'M7 13V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7a7 7 0 0 1-13 4l-4-6q-1-4 2-2L7 13',
plus:'M4 12h16M12 4v16',minus:'M5 12h14',edit:'M4 5V3h16v2M12 3v18m-4 0h8',color:'M12 22A10 10 0 1 1 22 12q0 4-5 4h-3q-2 0-1 3t-1 3M6 12h.6M9 7h.6M14 6h.6M18 10h.6',
layout:'M3 9h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3V6h3m-3 6v6h3',
fit:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
cap:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-1v7',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2q0-5 8-5t8 5v2M17 5q6 3 0 6m2 4q4 1 3 6',
cal:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15l3 3 5-5',del:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7'}
Object.assign(paths, {
  local: 'M4 5h16v12H4zM8 21h8m-4-4v4',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0m-1 5 5 5',
  moon: 'M20 15A8 8 0 0 1 9 4a9 9 0 1 0 11 11z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  font: 'M2 19 8 5l6 14M4 15h8m3 4 3.5-8 3.5 8M16 17h5',
  block: 'M3 3h18v18H3zM7 12h10M12 7v10',
  account: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  select: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5'
})
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>', colors=[['#709bff','#e1ecff','#3367e8'],['#ac87ed','#efe5ff','#8050cc'],['#56c7a6','#def7ef','#148365'],['#ffa760','#ffeddc','#d56a16'],['#fa849c','#ffe4ec','#ce416a'],['#4fc3e5','#dff7ff','#137fa4']]
function btn(parent,k,title,fn,label=''){let b=document.createElement('button');b.innerHTML=icon(k);b.append(label);b.title=title;b.ariaLabel=title;b.onclick=fn;parent.append(b);return b}
function blank(t){return [{t,p:-1,c:0,k:'cap'}]}
let demo=blank('Подготовка к ЕГЭ')
;[['Русский язык','book','Орфография','Пунктуация','Сочинение'],['Обществознание','people','Человек и общество','Экономика','Право'],['История','clock','Даты и события','Личности','Культура'],['План занятий','cal','Расписание','Пробники','Разбор ошибок']].forEach(([t,k,...a],i)=>{let p=demo.length;demo.push({t,k,c:i+1,p:0,d:i<2?-1:1});a.forEach(t=>demo.push({t,p,c:i+1}))})
let db={maps:[demo],id:0};try{db=JSON.parse(localStorage.vetvi1)||db}catch{}
db.folders ??= []
db.mapFolders ??= db.maps.map(() => '')
db.mapIds ??= db.maps.map(() => VetviSync.id())
let account = null
let accountBase = VetviSync.empty()
let syncTimer
let syncRunning = false
let pendingCloudSave = null
let syncStatus = 'Сохранено на этом устройстве'
let draftStatus = ''
let sessionChecked = false
const workspaceKey = () => account ? 'vetviWorkspace:' + account.id : 'vetviWorkspace'
const dbKey = () => account ? 'vetvi1:' + account.id : 'vetvi1'
let nodes=db.maps[db.id],sel=-1,z=1,x=0,y=0,hand=false,back=[],forward=[],els=[],bounds,drag,editBox
let group = new Set()
let areaMode = false
let inspectorDismissedFor = -1, inspectorOnPhone = false
const selectionBox = $('#selection-box')
const children=i=>nodes.flatMap((n,j)=>n.p===i?[j]:[]),active=()=>Math.max(0,sel),side=i=>nodes[i].p>0?side(nodes[i].p):nodes[i].d||1
// Keep working state separate so a large undo history cannot prevent saving maps.
const HISTORY_LIMIT = 30
let workspace = []
try { workspace = JSON.parse(localStorage[workspaceKey()]) || [] } catch {}
let viewTimer
function entry() { return workspace[db.id] ??= {} }
function saveWorkspace() {
  clearTimeout(viewTimer)
  const current = entry()
  if (current.layout !== 'vertical') current.layout = 'horizontal'
  current.viewport = {x, y, z, width: main.clientWidth, height: main.clientHeight}
  current.back = back.slice(-HISTORY_LIMIT)
  current.forward = forward.slice(-HISTORY_LIMIT)
  try {
    localStorage[workspaceKey()] = JSON.stringify(workspace)
  } catch {
    // Preserve each viewport if the browser runs out of space for history.
    try {
      localStorage[workspaceKey()] = JSON.stringify(workspace.map(item => item && {viewport: item.viewport}))
    } catch {}
  }
}
function restoreWorkspace() {
  linking=null
  const {viewport, back: previous = [], forward: next = [], layout} = entry()
  $('#map-layout').value = layout==='vertical'?'vertical':'horizontal'
  back = previous
  forward = next
  render()
  if (!viewport) {
    fit()
    return
  }
  z = viewport.z
  x = viewport.x + (main.clientWidth - viewport.width) / 2
  y = viewport.y + (main.clientHeight - viewport.height) / 2
  view()
}
function persistMaps() {
  try {
    const data=JSON.stringify(db)
    try {localStorage[dbKey()] = data} catch {
      localStorage.removeItem(workspaceKey())
      localStorage[dbKey()] = data
    }
    return true
  } catch {
    return false
  }
}
function setSyncStatus(message) {
  syncStatus = message
  renderSaveStatus()
}
function renderSaveStatus() {
  const message = draftStatus || syncStatus
  const label = $('#saved')
  label.replaceChildren()
  label.insertAdjacentHTML('beforeend', icon(account && message === 'Синхронизировано' ? 'save' : 'local'))
  const caption = document.createElement('span')
  caption.textContent = message
  label.append(caption)
  $('#account-status').textContent = message
}
function save() {
  const ok = persistMaps()
  if(ok)autoSnapshot()
  if (!account) {
    setSyncStatus(ok ? 'Сохранено на этом устройстве' : 'Сохранение недоступно')
    return ok
  }
  if (!VetviSync.same(cloudSnapshot(), accountBase)) {
    setSyncStatus(ok ? 'Сохранено здесь · ожидает синхронизации' : 'Ожидает синхронизации')
    scheduleSync()
  } else {
    setSyncStatus('Синхронизировано')
  }
  return ok
}
function change(fn, positions) {
  back.push(structuredClone(nodes))
  if (back.length > HISTORY_LIMIT) back.shift()
  forward = []
  fn()
  if (positions) renderAtPositions(positions)
  else render()
  const saved = save()
  saveWorkspace()
  return saved
}
function undo(a, b) {
  linking=null
  if (!a.length || gesture) return
  b.push(nodes)
  nodes = db.maps[db.id] = a.pop()
  sel = -1
  group.clear()
  render()
  save()
  saveWorkspace()
}
function view() {
  queueMini()
  previousFit=false
  world.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')'
  main.style.backgroundSize = 22*z + 'px ' + 22*z + 'px'
  main.style.backgroundPosition = x + 'px ' + y + 'px'
  percent.textContent = Math.round(z*100) + '%'
  percent.ariaLabel = 'Сбросить масштаб до 100%. Сейчас ' + percent.textContent
  clearTimeout(viewTimer)
  viewTimer = setTimeout(saveWorkspace, 180)
}
const cardPercentage = value => Number.isFinite(value) ? Math.min(200, Math.max(60, value)) : 100
function applyCardStyle(element, node, index) {
  const scale = cardPercentage(node.cardScale) / 100
  const font = cardPercentage(node.textScale) / 100
  const root = index === 0
  const major = node.p === 0
  element.style.setProperty('--pad-y', (root ? 21 : major ? 16 : 14) * scale + 'px')
  element.style.setProperty('--pad-x', (root ? 25 : major ? 21 : 18) * scale + 'px')
  element.style.setProperty('--card-width', (root ? 340 : 245) * scale + 'px')
  element.style.setProperty('--mobile-width', (root ? 250 : 200) * scale + 'px')
  element.style.setProperty('--text-size', (root ? 22 : major ? 18 : 16) * font + 'px')
  element.classList.toggle('custom-width', node.cardWidth !== undefined)
  element.style.setProperty('--manual-width', node.cardWidth === undefined ? '' : node.cardWidth + 'px')
  element.style.minHeight = node.cardHeight === undefined ? '' : node.cardHeight + 'px'
}
let previousFit=false
const clampScale=value=>Math.min(3,Math.max(.05,value))
function scale(v,a=main.clientWidth/2,b=main.clientHeight/2){let q=clampScale(v);x=a+(x-a)*q/z;y=b+(y-b)*q/z;z=q;view()}
function fit(){let [l,t,r,b]=bounds,w=main.clientWidth-(innerWidth>920&&!$('#inspector').hidden?$('#inspector').offsetWidth:0),h=main.clientHeight,m=w<=600?12:90;z=Math.min(1.15,(w-m-30)/(r-l),(h-168)/(b-t));z=Math.max(.05,z);x=(w+m-30-z*(l+r))/2;y=(h-z*(t+b))/2-(w<=600?0:10);view();previousFit=true}
// Keep explicitly turned subtrees oriented in the direction of their incoming branch.
// Default maps keep their original layout until a branch is turned.
const branchDirections = ['right','down','left','up']
const branchAxisSign = {right:1,down:-1,left:-1,up:1}
function directionFrom(parent, child, fallback=null) {
  if (!parent || !child) return fallback
  const dx=child.X-parent.X, dy=child.Y-parent.Y
  if (Math.max(Math.abs(dx),Math.abs(dy))<12) return fallback
  return Math.abs(dx)>=Math.abs(dy) ? (dx<0?'left':'right') : (dy<0?'up':'down')
}
function directedChildren(i) {
  return nodes[i].collapsed ? [] : children(i).filter(j=>els[j])
}
function placeDirectedBranch(root, direction, reversed, resetOffsets=false) {
  const vertical=direction==='up'||direction==='down'
  const sign=direction==='left'||direction==='up'?-1:1
  const crossSize=e=>vertical?e.offsetWidth:e.offsetHeight
  const depthSize=e=>vertical?e.offsetHeight:e.offsetWidth
  const span=new Map(), gap=30
  const measure=i=>{
    const a=directedChildren(i)
    const w=Math.max(crossSize(els[i]),a.reduce((s,j)=>s+measure(j),0)+Math.max(0,a.length-1)*gap)
    span.set(i,w)
    return w
  }
  measure(root)
  const place=i=>{
    const parent=els[i], a=directedChildren(i)
    if(reversed)a.reverse()
    const total=a.reduce((s,j)=>s+span.get(j),0)+Math.max(0,a.length-1)*gap
    let pos=(vertical?parent.X:parent.Y)-total/2
    for(const j of a){
      const e=els[j], cross=pos+span.get(j)/2
      const depth=(vertical?parent.Y:parent.X)+sign*((depthSize(parent)+depthSize(e))/2+66)
      e.X=(vertical?cross:depth)+(resetOffsets?0:(nodes[j].dx||0))
      e.Y=(vertical?depth:cross)+(resetOffsets?0:(nodes[j].dy||0))
      pos+=span.get(j)+gap
      place(j)
    }
  }
  place(root)
}
function branchTurn(state) {
  if(state.movingGroup||state.i<=0)return null
  const parent=nodes[state.i].p
  if(parent<0||!els[parent]||!els[state.i]||!state.pos[parent]||!state.pos[state.i])return null
  const old=state.pos[state.i], base=state.pos[parent]
  const before=directionFrom({X:base[0],Y:base[1]},{X:old[0],Y:old[1]})
  if(!before)return null
  const after=directionFrom(els[parent],els[state.i],before)
  if(before===after)return null
  const oldDir=branchDirections.includes(state.old[state.i].branchDir)?state.old[state.i].branchDir:before
  const reverse=Boolean(state.old[state.i].branchReverse)!==(branchAxisSign[oldDir]!==branchAxisSign[after])
  return {direction:after, reverse}
}
function persistBranchTurn(i, turn) {
  nodes[i].branchDir=turn.direction
  nodes[i].branchReverse=turn.reverse
  // Reflow only this subtree, including collapsed cards; all other offsets are untouched.
  for(const j of subtree(i).slice(1)){
    delete nodes[j].branchDir
    delete nodes[j].branchReverse
    nodes[j].dx=nodes[j].dy=0
  }
}
function applyDirectedLayouts(){
  nodes.forEach((n,i)=>{
    if(els[i]&&branchDirections.includes(n.branchDir))placeDirectedBranch(i,n.branchDir,Boolean(n.branchReverse))
  })
}

function render(){
world.querySelectorAll('.node').forEach(e=>e.remove());$('#maps').innerHTML='<span></span>'+icon('down');$('#maps span').textContent=nodes[0].t;$('#maps').ariaLabel='Мои карты · '+nodes[0].t;$('#maps').title='Мои карты'
fontButton.disabled=sel<0;trash.disabled=sel<1 && ![...group].some(index => index>0);un.disabled=!back.length;re.disabled=!forward.length
$('#hint').innerHTML=group.size>1?'Выделено карточек: '+group.size+' · Перетащи любую из них':sel<0?'Выбери карточку и начни печатать':'<kbd>Num +</kbd> Подтема　 <kbd>Enter</kbd> Соседняя тема　 <kbd>Del</kbd> Удалить'
const visible = nodes.map(()=>true)
for (let i=1; i<nodes.length; i++) {
  const parent = nodes[i].p
  if (parent >= 0) visible[i] = visible[parent] && !nodes[parent].collapsed
}
const visibleChildren = i => nodes[i].collapsed ? [] : children(i)
els=nodes.map((n,i)=>{if(!visible[i])return null;let e=document.createElement('div'),c=colors[n.c];e.className='node '+(!i?'root':n.p===0?'major':n.p<0?'free':'')+(sel===i?' selected':group.has(i)?' group-selected':'');e.style.cssText='--c:'+c[0]+';--bg:'+c[1]+';--ink:'+c[2];e.innerHTML=(Object.hasOwn(paths,n.k)?icon(n.k):'<i></i>')+'<span></span>';fillLabel(e.lastChild,n);e.dataset.id=i;if(Object.hasOwn(figures,n.figure))e.dataset.figure=n.figure;applyCardStyle(e,n,i);world.append(e)
const childCount = children(i).length
if (childCount) {
  e.classList.add('has-children')
  e.classList.toggle('collapsed', Boolean(n.collapsed))
  const controls = document.createElement('div')
  controls.className = 'branch-controls'
  e.append(controls)
  if (childCount) {
    const toggle = btn(controls, n.collapsed ? 'plus' : 'minus',
      (n.collapsed ? 'Развернуть: ' : 'Свернуть: ') + n.t, () => toggleBranch(i))
    toggle.setAttribute('aria-expanded', String(!n.collapsed))
    if (n.collapsed) {
      const count = document.createElement('small')
      count.textContent = subtree(i).length - 1
      toggle.append(count)
    }
  }
}
if(sel===i && group.size < 2){
  const addButton=btn(e,'plus','Добавить подтему',()=>add(i))
  addButton.className='add'
  if(side(i)<0)addButton.style.left='-31px'

}
return e})
const verticalLayout = entry().layout === 'vertical'
if (verticalLayout) {
  const span = i => {
    const a = visibleChildren(i)
    return els[i].treeWidth = Math.max(els[i].offsetWidth,a.reduce((sum,j)=>sum+span(j),0)+Math.max(0,a.length-1)*24)
  }
  const placeDown = i => {
    const parent = els[i], a = visibleChildren(i)
    const gap = nodes[i].p<0 ? 38 : 24
    const total = a.reduce((sum,j)=>sum+els[j].treeWidth,0)+Math.max(0,a.length-1)*gap
    let left = parent.X-total/2
    for (const j of a) {
      const e=els[j]
      e.X = left+e.treeWidth/2+(nodes[j].dx||0)
      e.Y = parent.Y+(parent.offsetHeight+e.offsetHeight)/2+(i?58:80)+(nodes[j].dy||0)
      left += e.treeWidth+gap
      placeDown(j)
    }
  }
  nodes.forEach((node,i)=>{
    if (node.p>=0) return
    span(i)
    els[i].X=(i?node.fx||0:0)+(node.dx||0)
    els[i].Y=(i?node.fy||0:0)+(node.dy||0)
    placeDown(i)
  })
} else {
let H=i=>{let a=visibleChildren(i);return els[i].h=Math.max(els[i].offsetHeight,a.reduce((s,j)=>s+H(j),0)+Math.max(0,a.length-1)*25)}
function place(i,a,d){let h=a.reduce((s,j)=>s+els[j].h,0)+Math.max(0,a.length-1)*(i?25:94),v=els[i].Y-h/2
for(let j of a){let e=els[j];e.X=els[i].X+d*((els[i].offsetWidth+e.offsetWidth)/2+(i?66:92))+(nodes[j].dx||0);e.Y=v+e.h/2+(nodes[j].dy||0);v+=e.h+(i?25:94);place(j,visibleChildren(j),d)}}
nodes.forEach((node, i) => {
  if (node.p >= 0) return
  H(i)
  els[i].X = (i ? node.fx || 0 : 0) + (node.dx || 0)
  els[i].Y = (i ? node.fy || 0 : 0) + (node.dy || 0)
  for (const direction of [-1, 1]) {
    place(i, visibleChildren(i).filter(child => side(child) === direction), direction)
  }
})
}
applyDirectedLayouts()
draw()
updateInspector()
}
function connectionPath(parent, child) {
  const dx = child.X - parent.X
  const dy = child.Y - parent.Y
  const horizontalOverlap = Math.abs(dx) <= parent.halfWidth + child.halfWidth
  const verticalGap = Math.abs(dy) - parent.halfHeight - child.halfHeight
  const vertical = verticalGap >= 0 && (entry().layout === 'vertical' || horizontalOverlap || Math.abs(dy) > Math.abs(dx))
  if (vertical) {
    const direction = dy < 0 ? -1 : 1
    const startY = parent.Y + direction * parent.halfHeight
    const endY = child.Y - direction * child.halfHeight
    const middleY = (startY + endY) / 2
    return `M${parent.X} ${startY} C${parent.X} ${middleY} ${child.X} ${middleY} ${child.X} ${endY}`
  }
  const direction = dx < 0 ? -1 : 1
  const startX = parent.X + direction * parent.halfWidth
  const endX = child.X - direction * child.halfWidth
  const middleX = (startX + endX) / 2
  return `M${startX} ${parent.Y} C${middleX} ${parent.Y} ${middleX} ${child.Y} ${endX} ${child.Y}`
}
function graphiteBranchColor(color) {
  const blend = document.documentElement.dataset.theme === 'dark' ? .42 : .53
  const neutral = document.documentElement.dataset.theme === 'dark' ? [166,171,160] : [116,128,113]
  const source = /^#[0-9a-f]{6}$/i.test(color) ? color.slice(1).match(/../g).map(x=>parseInt(x,16)) : neutral
  return '#' + source.map((v,i)=>Math.round(v*blend+neutral[i]*(1-blend)).toString(16).padStart(2,'0')).join('')
}
function draw() {
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  let lines = ''
  for (const element of els) {
    if (!element) continue
    element.halfWidth = element.offsetWidth / 2
    element.halfHeight = element.offsetHeight / 2
    element.style.left = element.X + 'px'
    element.style.top = element.Y + 'px'
    left = Math.min(left, element.X - element.halfWidth)
    top = Math.min(top, element.Y - element.halfHeight)
    right = Math.max(right, element.X + element.halfWidth)
    bottom = Math.max(bottom, element.Y + element.halfHeight)
  }
  els.forEach((element, index) => {
    if (!element || nodes[index].p < 0) return
    const node = nodes[index]
    const path = connectionPath(els[node.p], element)
    lines += `<path stroke="${graphiteBranchColor(colors[node.c][0])}" stroke-width="${node.p ? 1.7 : 2.2}" d="${path}"/>`
  })
  $('#lines').innerHTML = lines
  bounds = [left, top, right, bottom]
  drawLinks()
  renderInk()
}
function cardPositions() {
  return els.map(element => element && {x: element.X, y: element.Y})
}
function renderAtPositions(positions) {
  render()
  const shifts = []
  els.forEach((el, index) => {
    if (!el) return
    const node = nodes[index]
    const parentShift = shifts[node.p] || {x:0, y:0}
    const shift = shifts[index] = {x: positions[index].x - el.X, y: positions[index].y - el.Y}
    if (shift.x !== parentShift.x) node.dx = (node.dx || 0) + shift.x - parentShift.x
    if (shift.y !== parentShift.y) node.dy = (node.dy || 0) + shift.y - parentShift.y
    el.X = positions[index].x
    el.Y = positions[index].y
  })
  draw()
}
function focusNode(){let e=els[active()],w=main.clientWidth,h=main.clientHeight;if(z<.68)scale(.83);if(e.X*z+x<190||e.X*z+x>w-150||e.Y*z+y<100||e.Y*z+y>h-100){x=w/2-e.X*z;y=h/2-e.Y*z;view()}}
const draftKey = () => 'vetviDraft:' + dbKey() + ':' + db.mapIds[db.id]
function resumeDraft() {
  if (editBox) return
  const draft = readLocal(draftKey(), null)
  if (!draft || typeof draft.value !== 'string' ||
      !Number.isInteger(draft.index) || draft.index < 0 ||
      !nodes[draft.index] || nodes[draft.index].t !== draft.original ||
      nodes[draft.index].p !== draft.parent || !els[draft.index]) return
  edit(draft.index, draft.value)
}
function edit(i = active(), firstText) {
  if (editBox) return
  group.clear()
  sel = i
  render()
  focusNode()
  if(nodes[i].rich || nodes[i].t.length>160)return formatNode(i)
  const input = document.createElement('input')
  editBox = input
  input.id = 'edit'
  input.value = firstText ?? nodes[i].t
  input.maxLength = 160
  input.setAttribute('aria-label', 'Текст карточки')
  els[i].append(input)
  input.focus({preventScroll: true})
  if (firstText === undefined) input.select()
  else input.setSelectionRange(input.value.length, input.value.length)
  const key = draftKey()
  const original = nodes[i].t
  const parent = nodes[i].p
  function clearDraft() {
    try { localStorage.removeItem(key) } catch {}
  }
  function captureDraft() {
    if (input.value === original) {
      clearDraft()
      draftStatus = ''
    } else {
      try {
        localStorage.setItem(key, JSON.stringify({index: i, original, parent, value: input.value}))
        draftStatus = 'Черновик на устройстве'
      } catch {
        draftStatus = 'Черновик не сохранён'
      }
    }
    renderSaveStatus()
  }
  input.addEventListener('input', captureDraft)
  captureDraft()
  let cancel = false
  input.onkeydown = event => {
    event.stopPropagation()
    if (event.isComposing) return
    if (event.key === 'Escape' || event.key === 'Enter') {
      event.preventDefault()
      cancel = event.key === 'Escape'
      input.blur()
    }
  }
  input.onblur = () => {
    editBox = null
    input.remove()
    const title = input.value.trim()
    draftStatus = ''
    if (cancel || !title || title === original) clearDraft()
    else if (change(() => { nodes[i].t = title })) clearDraft()
    renderSaveStatus()
  }
}
function add(p=active()){let d=p?side(p):children(0).reduce((a,i)=>a+side(i),0)>0?-1:1;change(()=>{nodes[p].collapsed=false;sel=nodes.length;nodes.push({t:'Новая тема',p,d,c:p?nodes[p].c:children(0).length%5+1})});edit(sel)}
function subtree(i){return [i,...children(i).flatMap(subtree)]}
function remove() {
  linking=null
  const targets = group.size ? [...group].filter(index => index > 0) : sel > 0 ? [sel] : []
  if (!targets.length) return
  const deleted = new Set(targets.flatMap(subtree))
  const kept = nodes.map((_, index) => index).filter(index => !deleted.has(index))
  let nextSelection = sel
  while (deleted.has(nextSelection)) nextSelection = nodes[nextSelection].p
  change(() => {
    group.clear()
    sel = kept.indexOf(nextSelection)
    nodes = db.maps[db.id] = remap(nodes,kept)
  })
}

function closeMenu(){pop.style.display='none'}
function menu(e){pop.replaceChildren();let r=e.currentTarget.getBoundingClientRect();pop.style.display='flex';pop.style.left=Math.max(8,Math.min(innerWidth-248,r.left))+'px';pop.style.width='238px';pop.style.top='auto';pop.style.bottom='auto';if(r.top>innerHeight/2)pop.style.bottom=(innerHeight-r.top+6)+'px';else pop.style.top=(r.bottom+6)+'px'}
function item(k,t,fn){return btn(pop,k,t,()=>{closeMenu();fn()},t)}
function switchMap(i, leavingDeletedMap = false) {
  linking=null
  if (!leavingDeletedMap) { autoSnapshot(true); saveWorkspace() }
  setPen('')
  db.id = i
  noteMapOpened(i)
  inspectorDismissedFor=-1
  inspectorOnPhone=false
  nodes = db.maps[i]
  sel = -1
  group.clear()
  save()
  restoreWorkspace()
}
function create(map, folder = '') {
  db.mapFolders[db.maps.length] = folder
  db.mapIds.push(VetviSync.id())
  db.maps.push(map)
  switchMap(db.maps.length - 1)
}

const mapsDialog = $('#maps-dialog')
const mapQuery = $('#map-query')
const folderList = $('#folder-list')
const folderName = $('#folder-name')
const folderForm = $('#folder-form')
const newFolder = $('#new-folder')
const folderStatus = $('#folder-status')
function showFolderForm(show) {
  folderForm.hidden = !show
  newFolder.setAttribute('aria-expanded', String(show))
  if (show) folderName.focus()
}
newFolder.onclick = () => showFolderForm(folderForm.hidden)
const allFolders = '*'
const recentFolder = Symbol('recent')
let currentFolder = allFolders
const recentKey = () => 'vetviRecent:' + dbKey()
function mapRecency() {
  const opened = readLocal(recentKey(),{})
  return opened && typeof opened==='object' && !Array.isArray(opened) ? opened : {}
}
function noteMapOpened(index) {
  const updated=mapRecency()
  updated[db.mapIds[index]]=Date.now()
  const retained=Object.fromEntries(db.mapIds.filter(id=>Number.isFinite(updated[id])).map(id=>[id,updated[id]]))
  try{localStorage.setItem(recentKey(),JSON.stringify(retained))}catch{}
}
function chooseLibraryFolder(value) {
  currentFolder=value
  refreshFolders()
  refreshMapList()
}
for (const [id,value] of [['all-maps',allFolders],['recent-maps',recentFolder]]) {
  $( '#'+id ).onclick=()=>chooseLibraryFolder(value)
}
$('#map-sort').onchange=refreshMapList

function folderOption(value, label) {
  const option = document.createElement('option')
  option.value = value
  option.textContent = label
  return option
}
function populateFolders(select) {
  select.replaceChildren(folderOption('', 'Без папки'))
  for (const folder of db.folders) select.append(folderOption(folder, folder))
}
function removeFolder(folder) {
  if (!confirm('Удалить папку «' + folder + '»? Её карты перейдут в «Без папки».')) return
  db.folders = db.folders.filter(name => name !== folder)
  db.mapFolders = db.mapFolders.map(name => name === folder ? '' : name)
  if (currentFolder === folder) currentFolder = ''
  save()
  folderStatus.textContent = 'Папка «' + folder + '» удалена.'
  refreshFolders()
  refreshMapList()
}
function refreshFolders() {
  folderList.replaceChildren()
  for(const [id,value] of [['all-maps',allFolders],['recent-maps',recentFolder]]) {
    const button=$('#'+id)
    button.classList.toggle('on',currentFolder===value)
    button.setAttribute('aria-pressed',String(currentFolder===value))
  }
  for (const [value, label] of [...db.folders.map(name => [name, name]), ['', 'Без папки']]) {
    const entry = document.createElement('div')
    entry.className = 'folder-entry'
    const open = document.createElement('button')
    open.type = 'button'
    const marker=document.createElement('i')
    marker.style.setProperty('--folder-tone',folderTone(value))
    marker.setAttribute('aria-hidden','true')
    const name=document.createElement('span')
    name.textContent=label
    const count=document.createElement('small')
    count.textContent=db.maps.filter((_,i)=>(db.mapFolders[i]||'')===value).length
    open.append(marker,name,count)
    open.classList.toggle('on', currentFolder === value)
    open.setAttribute('aria-pressed', String(currentFolder === value))
    open.onclick = () => {
      currentFolder = value
      refreshFolders()
      refreshMapList()
    }
    entry.append(open)
    if (value !== allFolders && value !== '') {
      btn(entry, 'del', 'Удалить папку «' + label + '»', () => removeFolder(value)).className = 'trash-button'
    }
    folderList.append(entry)
  }
}
function removeMap(index) {
  if (!confirm('Удалить карту «' + db.maps[index][0].t + '»?')) return
  saveWorkspace()
  const removedActiveMap = index === db.id
  db.maps.splice(index, 1)
  db.mapFolders.splice(index, 1)
  const removedKey=db.mapIds[index]
  recorded.delete(removedKey)
  revisionTransaction(true,store=>{
    const cursor=store.index('map').openCursor(removedKey)
    cursor.onsuccess=()=>{const item=cursor.result;if(item){item.delete();item.continue()}}
  }).catch(()=>{})
  db.mapIds.splice(index, 1)
  workspace.splice(index, 1)
  if (!db.maps.length) {
    db.maps.push(blank('Новая карта'))
    db.mapFolders.push('')
    db.mapIds.push(VetviSync.id())
  }
  if (removedActiveMap) switchMap(Math.min(index, db.maps.length - 1), true)
  else {
    if (index < db.id) db.id--
    save()
  }
  saveWorkspace()
  refreshMapList()
}
function folderTone(name) {
  if(!name)return '#9d9e99'
  const palette=['#c5b1f7','#f4b9a0','#9dd4e7','#98d7b8','#f5b0c7']
  return palette[Array.from(name).reduce((sum,c)=>(sum+c.codePointAt(0))%palette.length,0)]
}
function mapMiniature(map) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns,'svg')
  svg.setAttribute('viewBox','0 0 210 78')
  svg.setAttribute('class','map-mini')
  svg.setAttribute('aria-hidden','true')
  const add = (tag, attrs) => {
    const node=document.createElementNS(ns,tag)
    for(const [name,value] of Object.entries(attrs)) node.setAttribute(name,String(value))
    svg.append(node)
  }
  const first = map.map((n,i)=>({n,i})).filter(x=>x.n.p===0).slice(0,3)
  const childrenAt = first.map((_,i)=>105+(i-(first.length-1)/2)*55)
  for(let i=0;i<first.length;i++){
    const xx=childrenAt[i],tone=graphiteBranchColor(colors[first[i].n.c][0])
    add('path',{d:`M105 22 V31 H${xx} V39`,stroke:tone})
    const leaves=map.filter(n=>n.p===first[i].i).slice(0,2)
    for(let j=0;j<leaves.length;j++){
      const tx=xx+(j-(leaves.length-1)/2)*19
      add('path',{d:`M${xx} 49 V54 H${tx} V60`,stroke:tone})
      add('rect',{x:tx-7,y:60,width:14,height:6,rx:2})
    }
  }
  add('rect',{class:'map-mini-root',x:82,y:first.length?11:30,width:46,height:12,rx:3})
  for(let i=0;i<childrenAt.length;i++) add('rect',{class:'map-mini-branch',x:childrenAt[i]-21,y:39,width:42,height:10,rx:3,style:'--mini-tone:'+graphiteBranchColor(colors[first[i].n.c][0])})
  return svg
}
function refreshMapList() {
  const results = $('#map-list')
  results.replaceChildren()
  const keyword = normalized(mapQuery.value.trim())
  const seen=mapRecency(),mode=currentFolder===recentFolder?'recent':$('#map-sort').value
  $('#library-section-title').textContent=currentFolder===allFolders?'Все карты':currentFolder===recentFolder?'Недавние':currentFolder||'Без папки'
  $('#library-location').textContent=account?'В облаке':'На устройстве'
  const matches=db.maps.map((map,i)=>({map,i,title:map[0].t,folder:db.mapFolders[i]||'',time:Number(seen[db.mapIds[i]])||0}))
    .filter(x=>normalized(x.title).includes(keyword) && (currentFolder===allFolders || (currentFolder===recentFolder ? x.time>0 || x.i===db.id : currentFolder===x.folder)))
  matches.sort((a,b)=>mode==='title'?a.title.localeCompare(b.title,'ru') : mode==='size'?b.map.length-a.map.length||b.time-a.time : b.time-a.time||Number(b.i===db.id)-Number(a.i===db.id)||b.i-a.i)
  $('#library-result-count').textContent='Карт: '+matches.length
  matches.forEach(({map,i,title,folder,time})=>{
    const row = document.createElement('div')
    row.className = 'map-list-row'
    const open = btn(row, 'layout', 'Открыть карту: ' + title, () => {
      mapsDialog.close()
      switchMap(i)
    })
    open.classList.add('map-open')
    open.replaceChildren(mapMiniature(map))
    const name=document.createElement('span')
    name.textContent=title
    const count=document.createElement('small')
    count.textContent='Карточек: '+map.length
    const meta=document.createElement('small')
    meta.className='map-folder-meta'
    const marker=document.createElement('i')
    marker.style.setProperty('--folder-tone',folderTone(folder))
    marker.setAttribute('aria-hidden','true')
    meta.append(marker,folder||'Без папки')
    const facts=document.createElement('small')
    facts.className='map-card-facts'
    facts.append(count)
    if(time){
      const when=document.createElement('span')
      when.textContent=new Intl.DateTimeFormat('ru',{day:'numeric',month:'short'}).format(time)
      when.title='Последнее открытие на этом устройстве'
      facts.append(when)
    }
    open.append(name,meta,facts)
    if (i === db.id) open.classList.add('on')
    const destination = document.createElement('select')
    destination.setAttribute('aria-label', 'Папка для карты: ' + title)
    populateFolders(destination)
    destination.value = folder
    destination.onchange = () => {
      db.mapFolders[i] = destination.value
      save()
      refreshFolders()
      refreshMapList()
    }
    const details=document.createElement('details')
    details.className='map-menu'
    const summary=document.createElement('summary')
    summary.textContent='⋯'
    summary.setAttribute('aria-label','Действия с картой: '+title)
    const commands=document.createElement('div')
    commands.className='map-menu-body'
    const moveLabel=document.createElement('label')
    moveLabel.textContent='Переместить в папку'
    moveLabel.append(destination)
    commands.append(moveLabel)
    btn(commands,'edit','Переименовать карту',()=>{
      mapsDialog.close()
      if(db.id!==i)switchMap(i)
      edit(0)
    },'Переименовать')
    btn(commands,'del','Удалить карту «'+title+'»',()=>removeMap(i),'Удалить карту').classList.add('map-menu-delete')
    details.append(summary,commands)
    row.append(details)
    results.append(row)
  })
  if (!results.childElementCount) results.textContent = keyword ? 'Карты не найдены' : currentFolder===recentFolder ? 'Пока нет открытых карт' : 'В этой папке пока нет карт'
}
$('#maps').onclick = () => {
  mapQuery.value = ''
  folderName.value = ''
  folderName.setCustomValidity('')
  folderStatus.textContent = ''
  showFolderForm(false)
  currentFolder = allFolders
  refreshFolders()
  refreshMapList()
  mapsDialog.showModal()
  mapQuery.focus()
}
mapQuery.oninput = refreshMapList
folderName.oninput = () => folderName.setCustomValidity('')
folderForm.onsubmit = event => {
  event.preventDefault()
  const name = folderName.value.trim()
  if (!name || name === allFolders || db.folders.some(folder => normalized(folder) === normalized(name))) {
    folderName.setCustomValidity('Введи новое название папки.')
    folderName.reportValidity()
    return
  }
  db.folders.push(name)
  save()
  folderName.value = ''
  showFolderForm(false)
  folderStatus.textContent = 'Папка «' + name + '» создана. Выбери её в списке рядом с нужной картой.'
  currentFolder = allFolders
  refreshFolders()
  mapQuery.value = ''
  refreshMapList()
  newFolder.focus()
}
$('#close-maps').onclick = () => mapsDialog.close()
$('#new-map').onclick = () => {
  mapsDialog.close()
  create(blank('Новая карта'), typeof currentFolder==='string' && currentFolder!==allFolders ? currentFolder : '')
  edit(0)
}
$('#manage-rename').onclick = () => { mapsDialog.close(); edit(0) }
$('#manage-import').onclick = () => { mapsDialog.close(); $('#file').click() }
function readMap(map) {
  if (!Array.isArray(map) || !map.length || map.length > 2000) throw Error()
  return map.map((node, i) => {
    if (!node || typeof node.t !== 'string' || node.t.length > 2000 ||
        !Number.isInteger(node.c) || !colors[node.c] || !Number.isInteger(node.p) ||
        (i === 0 ? node.p !== -1 : node.p < -1 || node.p >= i) ||
        ![node.dx, node.dy, node.fx, node.fy].every(value => value === undefined || Number.isFinite(value))) throw Error()
    return {
      figure:Object.hasOwn(figures,node.figure)?node.figure:undefined,
      strokes:i===0?validStrokes(node.strokes):undefined,
      rich:typeof node.rich==='string' && node.rich.length<=30000 ? cleanRich(node.rich):undefined,
      photo:validPhoto(node.photo)?node.photo:undefined,
      aspect:Number.isFinite(node.aspect)&&node.aspect>0?node.aspect:1,
      links:Array.isArray(node.links)?node.links.filter(l=>l && Number.isInteger(l.to)&&l.to>=0&&l.to<map.length&&l.to!==i&&typeof l.label==='string'&&['both','arrow','line'].includes(l.kind)).map(l=>({to:l.to,label:l.label.slice(0,60),kind:l.kind})):[],
      t: node.t, c: node.c, p: node.p, k: typeof node.k === 'string' ? node.k : '',
      d: node.d === -1 ? -1 : 1, dx: node.dx, dy: node.dy, fx: node.fx, fy: node.fy, collapsed: node.collapsed === true,
      branchDir: branchDirections.includes(node.branchDir)?node.branchDir:undefined,
      branchReverse: branchDirections.includes(node.branchDir)?Boolean(node.branchReverse):undefined,
      cardScale: cardPercentage(node.cardScale), textScale: cardPercentage(node.textScale),
      cardWidth: readCardDimension(node.cardWidth), cardHeight: readCardDimension(node.cardHeight),
      note: typeof node.note === 'string' ? node.note.slice(0, 12000) : ''}
  })
}
$('#file').onchange = async event => {
  try {
    const file = event.target.files[0]
    if (!file) return
    const data = JSON.parse(await file.text())
    const maps = data?.format === 'vetvi-backup-v1' ? data.maps.map(readMap) : [readMap(data)]
    if (!maps.length) throw Error()
    const first = db.maps.length
    const importedFolders = new Map()
    if (data?.format === 'vetvi-backup-v1' && Array.isArray(data.folders)) {
      for (const name of data.folders) {
        if (typeof name !== 'string' || !name.trim() || name.length > 60 || name === allFolders) continue
        const existing = db.folders.find(folder => normalized(folder) === normalized(name))
        importedFolders.set(name, existing || name)
        if (!existing) db.folders.push(name)
      }
    }
    maps.forEach((map, i) => {
      db.mapFolders[db.maps.length] = importedFolders.get(data?.mapFolders?.[i]) || ''
      db.mapIds.push(VetviSync.id())
      db.maps.push(map)
    })
    switchMap(first)
  } catch {
    alert('Выбери карту или резервную копию JSON из редактора «Ветви».')
  } finally {
    event.target.value = ''
  }
}
function download(blob, ext, title = nodes[0].t) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = title + '.' + ext
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 3000)
}
function downloadJson(value, title) {
  download(new Blob([JSON.stringify(value)], {type: 'application/json'}), 'json', title)
}
async function png(pdf=false){
await Promise.all([...world.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})))
let [l,t,r,b]=bounds,w=r-l+80,h=b-t+80,canvas=document.createElement('canvas'),q=Math.min(2,8192/w,8192/h);canvas.width=w*q;canvas.height=h*q;let g=canvas.getContext('2d');g.scale(q,q);g.fillStyle=getComputedStyle(main).backgroundColor;g.fillRect(0,0,w,h);g.translate(40-l,40-t);for(let p of $('#lines').children){if(p.classList.contains('link-hit'))continue;g.strokeStyle=p.getAttribute('stroke');g.lineWidth=+p.getAttribute('stroke-width');g.stroke(new Path2D(p.getAttribute('d')))}
els.forEach((e,i)=>{
  if(!e)return
  const n=nodes[i], style=getComputedStyle(e), label=e.querySelector(':scope > span')
  const W=e.offsetWidth,H=e.offsetHeight,radius=parseFloat(style.borderTopLeftRadius)
  g.fillStyle=style.backgroundColor;g.strokeStyle=style.borderTopColor;g.lineWidth=1
  g.save();g.translate(e.X,e.Y)
  if(n.figure){
    g.fillStyle=getComputedStyle(e,'::after').backgroundColor
    g.strokeStyle=colors[n.c][0];g.lineWidth=2
  }
  figurePath(g,n.figure,W,H,radius);g.fill();g.stroke();g.restore()
  g.fillStyle=style.color;g.textAlign='center';g.textBaseline='middle';g.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
  const rect=label.getBoundingClientRect(),base=e.getBoundingClientRect()
  paintText(g,label,e.X+(rect.left+rect.width/2-base.left-base.width/2)/z,e.Y+(rect.top+rect.height/2-base.top-base.height/2)/z)
})
for(const chip of world.querySelectorAll('.link-label')){
  const w=chip.offsetWidth,h=chip.offsetHeight
  g.fillStyle=getComputedStyle(chip).backgroundColor
  g.beginPath();g.roundRect(chip.X-w/2,chip.Y-h/2,w,h,8);g.fill()
  paintText(g,chip,chip.X,chip.Y)
}
g.lineCap='round';g.lineJoin='round'
for(const stroke of nodes[0].strokes||[]){
  g.lineWidth=stroke.width;g.strokeStyle=stroke.color;g.stroke(new Path2D(strokePath(stroke)))
}
if(pdf)return downloadPdf(canvas)
canvas.toBlob(b=>download(b,'png'))}
function toggleBranch(i) {
  change(() => {
    group.clear()
    nodes[i].collapsed = !nodes[i].collapsed
    if (nodes[i].collapsed && subtree(i).includes(sel)) sel = i
  })
}

const searchDialog = $('#search-dialog')
const query = $('#query')
const matches = $('#matches')
const normalized = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е')
function goToTopic(i) {
  searchDialog.close()
  const ancestors = []
  for (let parent = nodes[i].p; parent >= 0; parent = nodes[parent].p) {
    if (nodes[parent].collapsed) ancestors.push(parent)
  }
  group.clear()
  sel = i
  if (ancestors.length) change(() => ancestors.forEach(parent => { nodes[parent].collapsed = false }))
  else render()
  z = Math.max(.85, z)
  x = main.clientWidth / 2 - els[i].X * z
  y = main.clientHeight / 2 - els[i].Y * z
  view()
  saveWorkspace()
}
function updateSearch() {
  const keyword = normalized(query.value.trim())
  matches.replaceChildren()
  if (!keyword) return
  const indices = nodes.flatMap((node, i) => normalized(node.t).includes(keyword) ? [i] : [])
  if (!indices.length) {
    matches.textContent = 'Темы не найдены'
    return
  }
  for (const i of indices) {
    const button = document.createElement('button')
    button.textContent = nodes[i].t
    button.onclick = () => goToTopic(i)
    const parents = []
    for (let p = nodes[i].p; p >= 0; p = nodes[p].p) parents.unshift(nodes[p].t)
    if (parents.length) {
      const trail = document.createElement('span')
      trail.className = 'trail'
      trail.textContent = parents.join(' › ')
      button.append(trail)
    }
    matches.append(button)
  }
}
$('#search').innerHTML = icon('search') + '<span>Поиск</span>'
$('#search').onclick = () => {
  query.value = ''
  updateSearch()
  searchDialog.showModal()
  query.focus()
}
query.oninput = updateSearch
query.onkeydown = event => {
  if (event.key !== 'Enter') return
  event.preventDefault()
  event.stopPropagation()
  matches.querySelector('button')?.click()
}
$('#close-search').onclick = () => searchDialog.close()

const MAX_CARD_SIZE = 6000
function readCardDimension(value) {
  return Number.isFinite(value) && value >= 1 ? Math.min(MAX_CARD_SIZE, value) : undefined
}

function resizeEdge(event, element) {
  if (!element || hand || areaMode || event.shiftKey) return null
  const rect = element.getBoundingClientRect()
  const margin = event.pointerType === 'touch' ? 13 : 9
  const edge = (offset, length) => {
    const tolerance = Math.min(margin, length / 4)
    if (offset <= tolerance) return -1
    if (offset >= length - tolerance) return 1
    return 0
  }
  const horizontal = edge(event.clientX - rect.left, rect.width)
  const vertical = edge(event.clientY - rect.top, rect.height)
  return horizontal || vertical ? {horizontal, vertical} : null
}
function cardAtResizeEdge(event) {
  const target = event.target.closest('.node')
  if (target) return target
  if (hand || areaMode || event.shiftKey) return null
  // The rounded corners leave part of the card's rectangle outside its DOM hit area.
  const margin = event.pointerType === 'touch' ? 8 : 4
  const rect = main.getBoundingClientRect()
  const worldX = (event.clientX - rect.left - x) / z
  const worldY = (event.clientY - rect.top - y) / z
  const contains = element => element &&
    Math.abs(worldX - element.X) <= element.halfWidth + margin / z &&
    Math.abs(worldY - element.Y) <= element.halfHeight + margin / z
  if (contains(els[sel])) return els[sel]
  return els.findLast(contains) || null
}
function resizeCursor({horizontal, vertical}) {
  if (horizontal && vertical) return horizontal === vertical ? 'nwse-resize' : 'nesw-resize'
  return horizontal ? 'ew-resize' : 'ns-resize'
}

let resizeDrag
function startCardResize(event, index, edge) {
  event.preventDefault()
  editBox?.blur()
  if (sel !== index || group.size) {
    group.clear()
    sel = index
    render()
  }
  const element = els[index]
  const style = getComputedStyle(element)
  const decorations = [...element.children]
    .filter(child => !child.matches('span, .add'))
    .reduce((width, child) => width + child.offsetWidth + parseFloat(style.columnGap), 0)
  resizeDrag = {
    ...edge, i: index, pointerId: event.pointerId, initial: structuredClone(nodes),
    startX: event.clientX, startY: event.clientY,
    centerX: element.X, centerY: element.Y,
    width: element.offsetWidth, height: element.offsetHeight,
    minWidth: Math.max(decorations, 2 * parseFloat(style.getPropertyValue('--card-gutter') || '10')) +
      parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + 10 + 6 * parseFloat(style.fontSize),
    frame: 0, pending: null, changed: false
  }
  main.style.cursor = resizeCursor(edge)
  element.style.cursor = 'inherit'
  main.setPointerCapture(event.pointerId)
}

function moveCardResize(event) {
  const state = resizeDrag
  const {i, initial, width, height, horizontal, vertical, centerX, centerY} = state
  const dx = (event.clientX - state.startX) / z
  const dy = (event.clientY - state.startY) / z
  if (!state.changed && Math.hypot(dx, dy) * z < 2) return
  state.changed = true
  const node = nodes[i]
  if (horizontal && vertical) {
    const card = cardPercentage(initial[i].cardScale)
    const text = cardPercentage(initial[i].textScale)
    const factor = 1 + (dx * horizontal * width + dy * vertical * height) / (width ** 2 + height ** 2)
    const minFactor = Math.max(60 / Math.min(card, text), state.minWidth / width * .75)
    const maxFactor = Math.min(200 / Math.max(card, text), MAX_CARD_SIZE / Math.max(width, height))
    const ratio = Math.min(maxFactor, Math.max(minFactor, factor))
    node.cardScale = card * ratio
    node.textScale = text * ratio
    node.cardWidth = width * ratio
    node.cardHeight = height * ratio
  } else if (horizontal) {
    node.cardWidth = Math.min(MAX_CARD_SIZE, Math.max(state.minWidth, width + horizontal * dx))
  } else {
    node.cardHeight = Math.min(MAX_CARD_SIZE, Math.max(1, height + vertical * dy))
  }
  const element = els[i]
  applyCardStyle(element, node, i)
  element.X = centerX + horizontal * (element.offsetWidth - width) / 2
  element.Y = centerY + vertical * (element.offsetHeight - height) / 2
  draw()
}

function queueCardResize(event) {
  const state = resizeDrag
  state.pending = event
  if (state.frame) return
  state.frame = requestAnimationFrame(() => {
    state.frame = 0
    moveCardResize(state.pending)
    state.pending = null
  })
}

function finishCardResize(cancelled) {
  if (!resizeDrag) return
  const state = resizeDrag
  cancelAnimationFrame(state.frame)
  if (state.pending && !cancelled) moveCardResize(state.pending)
  resizeDrag = null
  main.style.cursor = ''
  const {i, initial, width, height} = state
  const element = els[i]
  const resized = Math.abs(element.offsetWidth - width) >= 1 ||
    Math.abs(element.offsetHeight - height) >= 1 ||
    Math.abs(cardPercentage(nodes[i].textScale) - cardPercentage(initial[i].textScale)) > .1
  if (cancelled || !resized) {
    nodes[i] = initial[i]
    render()
    return
  }
  renderAtPositions(cardPositions())
  back.push(initial)
  if (back.length > HISTORY_LIMIT) back.shift()
  forward = []
  un.disabled = false
  re.disabled = true
  save()
  saveWorkspace()
}

function addFreeBlock() {
  const centerX = (main.clientWidth / 2 - x) / z
  let centerY = (main.clientHeight / 2 - y) / z
  while (els.some(el => el && Math.abs(el.X - centerX) < el.offsetWidth / 2 + 95 &&
    Math.abs(el.Y - centerY) < el.offsetHeight / 2 + 42)) centerY += 84
  change(() => {
    sel = nodes.length
    nodes.push({t: 'Новый блок', p: -1, c: 0, fx: centerX, fy: centerY})
  })
  edit(sel)
}

const fontDialog = $('#font-dialog')
const fontInput = $('#font-scale')
const fontPreview = $('#font-preview')
let fontTargets = []
function previewFont() {
  $('#font-value').value = fontInput.value + '%'
  const node = nodes[sel]
  const base = sel === 0 ? 22 : node.p === 0 ? 18 : 16
  fontPreview.style.fontSize = base * Number(fontInput.value) / 100 + 'px'
}
function openFontDialog() {
  if (sel < 0) return
  fontTargets = group.size ? [...group] : [sel]
  fontInput.value = Math.round(cardPercentage(nodes[sel].textScale))
  fontPreview.textContent = nodes[sel].t
  previewFont()
  $('#card-size-reset').disabled = !fontTargets.some(i =>
    nodes[i].cardWidth !== undefined || nodes[i].cardHeight !== undefined || cardPercentage(nodes[i].cardScale) !== 100)
  fontDialog.showModal()
  fontInput.focus()
}
fontInput.oninput = previewFont
$('#font-reset').onclick = () => {
  fontInput.value = 100
  previewFont()
}
$('#card-size-reset').onclick = () => {
  fontDialog.close()
  change(() => fontTargets.forEach(i => {
    delete nodes[i].cardWidth
    delete nodes[i].cardHeight
    delete nodes[i].cardScale
  }), cardPositions())
}
$('#font-cancel').onclick = () => fontDialog.close()
$('#font-form').onsubmit = event => {
  event.preventDefault()
  const size = Number(fontInput.value)
  fontDialog.close()
  if (fontTargets.some(index => size !== cardPercentage(nodes[index].textScale))) {
    change(() => fontTargets.forEach(index => { nodes[index].textScale = size }), cardPositions())
  }
}

function updateInspector() {
  $('#canvas-count').textContent=nodes.length+' карт. · '+children(0).length+' ветв.'
  const index=sel, n=nodes[index], one=Boolean(n && els[index] && group.size<2)
  const phone=matchMedia('(max-width: 920px)').matches
  const panel=$('#inspector')
  if(!one){inspectorDismissedFor=-1;inspectorOnPhone=false}
  const wasHidden=panel.hidden
  $('#inspector-open').hidden=!one || (!phone && inspectorDismissedFor!==index)
  panel.hidden=!one || (phone ? !inspectorOnPhone : inspectorDismissedFor===index)
  if(!panel.hidden&&wasHidden&&!phone&&previousFit){
    fit()
  }
  if(!one) return
  $('#unphoto').hidden=!n.photo
  $('#paste-tree').hidden=!copiedBranch
  $('#inspector-text').textContent=n.t
  $('#inspector-status').textContent=index===0?'Центр карты':n.p<0?'Свободный блок':'Выбрана 1 карточка'
  const range=$('#inspector-size'),size=Math.round(cardPercentage(n.textScale))
  range.value=size
  range.dataset.selection=String(index)
  $('#inspector-value').value=range.value+'%'
  $('#inspector-reset').disabled=n.cardWidth===undefined && n.cardHeight===undefined && cardPercentage(n.cardScale)===100
  $('#inspector-collapse').hidden=!children(index).length
  $('#inspector-collapse').textContent=n.collapsed?'Развернуть подветви':'Свернуть подветви'
  $('#inspector-delete').hidden=index===0
  for(const button of $('#inspector-colors').children) button.setAttribute('aria-pressed',String(Number(button.dataset.color)===n.c))
}
$('#map-layout').onchange=event=>{
  entry().layout=event.target.value==='vertical'?'vertical':'horizontal'
  autoSnapshot()
  render()
  fit()
  saveWorkspace()
}
$('#inspector-open').onclick=()=>{inspectorOnPhone=true;inspectorDismissedFor=-1;updateInspector();$('#inspector-close').focus()}
$('#inspector-close').onclick=()=>{inspectorOnPhone=false;inspectorDismissedFor=sel;updateInspector();$('#inspector-open').focus()}
$('#inspector-edit').onclick=()=>{if(sel>=0){if(matchMedia('(max-width:920px)').matches){inspectorOnPhone=false;updateInspector()}edit(sel)}}
$('#inspector-add').onclick=()=>{if(sel>=0){inspectorOnPhone=false;add(sel)}}
for (const [i,color] of colors.entries()) {
  const b=document.createElement('button')
  b.type='button'
  b.dataset.color=i
  b.setAttribute('aria-label',['Синий','Сиреневый','Мятный','Персиковый','Розовый','Голубой'][i])
  b.style.setProperty('--swatch',color[0])
  b.onclick=()=>{
    if(sel<0)return
    const selected=$('#inspector-subtree').checked?subtree(sel):[sel]
    change(()=>selected.forEach(j=>nodes[j].c=i),cardPositions())
  }
  $('#inspector-colors').append(b)
}
$('#inspector-size').oninput=event=>$('#inspector-value').value=event.target.value+'%'
$('#inspector-size').onchange=event=>{
  const next=Number(event.target.value)
  if(sel>=0&&String(sel)===event.target.dataset.selection&&next!==cardPercentage(nodes[sel].textScale))
    change(()=>{nodes[sel].textScale=next},cardPositions())
}
$('#inspector-reset').onclick=()=>{if(sel>=0)change(()=>{
  delete nodes[sel].cardWidth
  delete nodes[sel].cardHeight
  delete nodes[sel].cardScale
},cardPositions())}
$('#inspector-collapse').onclick=()=>{if(sel>=0&&children(sel).length)toggleBranch(sel)}
$('#inspector-delete').onclick=()=>{if(sel>0)remove()}
matchMedia('(max-width:920px)').addEventListener('change',updateInspector)

const theme = $('#theme')
function applyTheme(isDark) {
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
  theme.innerHTML = icon(isDark ? 'sun' : 'moon') + '<span>Тема</span>'
  theme.title = theme.ariaLabel = isDark ? 'Светлая тема' : 'Тёмная тема'
  theme.setAttribute('aria-pressed', String(isDark))
  if (els.some(Boolean)) draw()
}
let savedTheme
try { savedTheme = localStorage.vetviTheme } catch {}
applyTheme(savedTheme ? savedTheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
theme.onclick = () => {
  applyTheme(document.documentElement.dataset.theme !== 'dark')
  try { localStorage.vetviTheme = document.documentElement.dataset.theme } catch {}
}
function downloadBackup() {
  downloadJson({format: 'vetvi-backup-v1', maps: db.maps, folders: db.folders, mapFolders: db.mapFolders}, 'Ветви — резервная копия')
}
$('#backup').innerHTML = icon('out') + '<span>Резервная копия</span>'
$('#backup').onclick = event => {
  menu(event)
  item('out', 'Скачать все карты (JSON)', downloadBackup)
  item('out', 'Импортировать JSON', () => $('#file').click())
  const help = document.createElement('p')
  help.textContent = 'Чтобы перенести карты, скачай копию и открой её через этот пункт на другом устройстве.'
  pop.append(help)
}
$('#exporter').innerHTML=icon('out')+'<span>Экспорт</span>';$('#exporter').title='Экспорт';$('#exporter').onclick=e=>{menu(e);item('out','Изображение PNG',()=>png());item('out','Скачать PDF',()=>png(true));item('out','Карта JSON',()=>downloadJson(nodes))}

const un=btn($('#history'),'undo','Отменить',()=>undo(back,forward)),re=btn($('#history'),'redo','Повторить',()=>undo(forward,back)),tools=$('#tools')
function mode(next) {
  hand = next === 'pan'
  areaMode = next === 'area'
  main.style.cursor = hand ? 'grab' : areaMode ? 'crosshair' : ''
  pointer.classList.toggle('on', next === 'pointer')
  palm.classList.toggle('on', hand)
  region.classList.toggle('on', areaMode)
  region.setAttribute('aria-pressed', String(areaMode))
}
const pointer = btn(tools,'arrow','Выбор',()=>mode('pointer'))
const region = btn(tools,'select','Выделить область',()=>mode(areaMode ? 'pointer' : 'area'))
const palm = btn(tools,'hand','Перемещение',()=>mode('pan'))
mode('pointer')
tools.append(document.createElement('hr'));btn(tools,'plus','Добавить подтему (Num +)',()=>add());btn(tools,'block','Свободный блок',addFreeBlock);btn(tools,'edit','Изменить текст',()=>edit());btn(tools,'color','Цвет ветки',e=>{menu(e);pop.innerHTML='<b>Цвет '+(active()?'ветки':'центра')+'</b><div class="row"></div>';colors.forEach((c,j)=>{let b=btn(pop.lastChild,'plus',['Синий','Сиреневый','Мятный','Оранжевый','Розовый','Голубой'][j],()=>{closeMenu();change(()=>{for(let i of active()?subtree(sel):[0])nodes[i].c=j})});b.innerHTML='<i style="background:'+c[0]+'"></i>';b.style.minWidth='32px';b.style.padding='4px'})})
tools.append(document.createElement('hr'));btn(tools,'layout','Выровнять ветки',()=>{change(()=>nodes.forEach(n=>{n.dx=n.dy=0;delete n.branchDir;delete n.branchReverse}));fit()})
const trash=btn(tools,'del','Удалить ветку',remove)
const fontButton = btn(tools,'font','Размер текста',openFontDialog)
const mobileLabels = ['Выбор','Рамка','Двигать','Подтема','Блок','Заголовок','Цвет','Ровнять','Удалить','Шрифт']
tools.querySelectorAll('button').forEach((button, i) => {
  const caption = document.createElement('span')
  caption.textContent = mobileLabels[i]
  button.append(caption)
})
let zoom=$('#zoom');btn(zoom,'minus','Уменьшить',()=>scale(z/1.2));let percent=btn(zoom,'plus','Сбросить масштаб до 100%',()=>scale(1));btn(zoom,'plus','Увеличить',()=>scale(z*1.2));zoom.insertAdjacentHTML('beforeend','<div class="sep"></div>');btn(zoom,'fit','Показать всю карту',fit)
$('#help button').onclick=e=>{menu(e);pop.innerHTML='<b>Как работать с картой</b><p>В меню «Холст» доступны фигуры, рисование, мини-карта, шаблоны и история версий. Ластик стирает штрих целиком. Нажми Esc, чтобы выйти из рисования. Перетащи рамку на мини-карте для навигации.</p><p>Выбери тему и нажми + для добавления подтемы. Выбери карточку и начни печатать. На телефоне коснись карточки для ввода. Потяни за сторону карточки, чтобы изменить ширину или высоту. Потяни за угол, чтобы вместе с карточкой изменить размер текста. Кнопка «Шрифт» меняет только масштаб текста. Кнопка «Свободный блок» создаёт карточку без связи с центром.</p><p>Потяни тему, чтобы перенести ветку. Выбери «Рамка» и обведи нужные карточки, затем перетащи любую из выделенных. Потяни фон, чтобы сдвинуть карту. Разведи или сведи два пальца, чтобы изменить масштаб.</p><p>Num + — подтема<br>Enter — соседняя тема<br>Delete — удалить ветку<br>Ctrl + Z — отменить</p><p>Карты хранятся в этом браузере. Для переноса карт открой «Резервная копия».</p>'}
document.addEventListener('pointerdown',e=>{if(!pop.contains(e.target))closeMenu()})
const touches = new Map()
let pinch = null
let ignoreTouchUntilRelease = false
let last = 0

function touchGeometry() {
  const [first, second] = touches.values()
  const rect = main.getBoundingClientRect()
  return {
    centerX: (first.clientX + second.clientX) / 2 - rect.left,
    centerY: (first.clientY + second.clientY) / 2 - rect.top,
    distance: Math.max(1, Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY))
  }
}

function selectionRect(state, event) {
  const rect = main.getBoundingClientRect()
  return {
    left: Math.min(state.X, event.clientX) - rect.left,
    top: Math.min(state.Y, event.clientY) - rect.top,
    right: Math.max(state.X, event.clientX) - rect.left,
    bottom: Math.max(state.Y, event.clientY) - rect.top
  }
}
function drawSelection(state, event) {
  const {left, top, right, bottom} = selectionRect(state, event)
  selectionBox.hidden = false
  Object.assign(selectionBox.style, {
    left: left + 'px', top: top + 'px', width: right - left + 'px', height: bottom - top + 'px'
  })
}
function selectCards(rect) {
  group = new Set()
  els.forEach((element, index) => {
    if (!element) return
    const centerX = element.X * z + x
    const centerY = element.Y * z + y
    const halfWidth = element.offsetWidth * z / 2
    const halfHeight = element.offsetHeight * z / 2
    if (centerX + halfWidth >= rect.left && centerX - halfWidth <= rect.right &&
        centerY + halfHeight >= rect.top && centerY - halfHeight <= rect.bottom) group.add(index)
  })
  sel = group.values().next().value ?? -1
  render()
}
function dragCards(state, dx, dy) {
  nodes.forEach((node, index) => {
    const moves = state.moving.has(index)
    const parentMoves = state.moving.has(node.p)
    // Keep unselected children in place when their parent is in the selection.
    if (moves !== parentMoves) {
      const multiplier = moves ? 1 : -1
      node.dx = (state.old[index].dx || 0) + multiplier * dx
      node.dy = (state.old[index].dy || 0) + multiplier * dy
    }
    const element = els[index]
    if (moves && element) {
      element.X = state.pos[index][0] + dx
      element.Y = state.pos[index][1] + dy
    }
  })
  state.turn=branchTurn(state)
  if(state.turn)placeDirectedBranch(state.i,state.turn.direction,state.turn.reverse,true)
  draw()
}
function cancelDrag() {
  selectionBox.hidden = true
  if (drag?.moved && drag.moving) {
    nodes = db.maps[db.id] = drag.old
    render()
  }
  drag = null
}

main.onpointerdown = event => {
  if (event.target.closest('button,input,a,.link-hit')) return
  if(linking!==null){
    const target=event.target.closest('.node')
    if(target)editLink(linking,Number(target.dataset.id))
    else linking=null
    return
  }
  if (event.pointerType === 'touch') {
    touches.set(event.pointerId, event)
    main.setPointerCapture(event.pointerId)
    if (touches.size >= 2) {
      finishCardResize(true)
      cancelDrag()
      last = 0
      ignoreTouchUntilRelease = true
      if (touches.size === 2) {
        const {centerX, centerY, distance} = touchGeometry()
        pinch = {distance, zoom: z, worldX: (centerX - x) / z, worldY: (centerY - y) / z}
      }
      return
    }
    if (ignoreTouchUntilRelease) return
  }
  if (drag || resizeDrag) return
  const card = cardAtResizeEdge(event)
  const cardIndex = Number(card?.dataset.id ?? -1)
  const edge = resizeEdge(event, card)
  if (edge) {
    startCardResize(event, cardIndex, edge)
    return
  }
  const i = hand ? -1 : cardIndex
  const movingGroup = group.has(i)
  const selecting = event.shiftKey || (areaMode && !movingGroup)
  const moving = selecting ? null : movingGroup ? new Set(group) : i > 0 ? new Set(subtree(i)) : null
  drag = {
    pointerId: event.pointerId, i, X: event.clientX, Y: event.clientY, x, y,
    selecting, moving, movingGroup,
    old: moving ? structuredClone(nodes) : null,
    pos: moving ? els.map(element => element && [element.X, element.Y]) : null
  }
  main.setPointerCapture(event.pointerId)
}

main.onpointermove = event => {
  if (touches.has(event.pointerId)) {
    touches.set(event.pointerId, event)
    if (pinch) {
      const {centerX, centerY, distance} = touchGeometry()
      z = clampScale(pinch.zoom * distance / pinch.distance)
      x = centerX - pinch.worldX * z
      y = centerY - pinch.worldY * z
      view()
    }
    if (ignoreTouchUntilRelease) return
  }
  if (resizeDrag?.pointerId === event.pointerId) {
    queueCardResize(event)
    return
  }
  if (!drag && event.pointerType !== 'touch') {
    const card = cardAtResizeEdge(event)
    const edge = event.target.closest('button,input') ? null : resizeEdge(event, card)
    main.style.cursor = edge ? resizeCursor(edge) : hand ? 'grab' : areaMode ? 'crosshair' : ''
    if (card) card.style.cursor = edge ? 'inherit' : hand ? 'grab' : ''
  }
  if (drag?.pointerId !== event.pointerId) return
  const dx = event.clientX - drag.X
  const dy = event.clientY - drag.Y
  if (!drag.moved && Math.hypot(dx, dy) < 4) return
  drag.moved = true
  if (drag.selecting) drawSelection(drag, event)
  else if (drag.moving) {
    dragCards(drag, dx / z, dy / z)
    const target=dropTarget(drag,event)
    els.forEach((el,i)=>el?.classList.toggle('drop-target',i===target))
  }
  else {
    x = drag.x + dx
    y = drag.y + dy
    view()
  }
}

main.onpointerup = main.onpointercancel = main.onlostpointercapture = event => {
  if (touches.delete(event.pointerId) && ignoreTouchUntilRelease) {
    if (touches.size >= 2) {
      const {centerX, centerY, distance} = touchGeometry()
      pinch = {distance, zoom: z, worldX: (centerX - x) / z, worldY: (centerY - y) / z}
    } else {
      pinch = null
    }
    if (!touches.size) ignoreTouchUntilRelease = false
    return
  }
  if (resizeDrag?.pointerId === event.pointerId) {
    finishCardResize(event.type !== 'pointerup')
    return
  }
  if (drag?.pointerId !== event.pointerId) return
  if (event.type !== 'pointerup') {
    cancelDrag()
    return
  }
  const state = drag
  const {i, moved, old, moving, movingGroup, selecting} = state
  drag = null
  if (selecting) {
    selectionBox.hidden = true
    if (moved) selectCards(selectionRect(state, event))
    else {
      group.clear()
      sel = i
      render()
    }
    return
  }
  if (moved) {
    if (moving) {
      back.push(old)
      if (back.length > HISTORY_LIMIT) back.shift()
      forward = []
      if (!movingGroup) group.clear()
      const target=dropTarget(state,event)
      sel = target<0?i:attach(i,target)
      if(target<0&&state.turn)persistBranchTurn(i,state.turn)
      save()
      render()
      if(target>=0)fit()
      saveWorkspace()
    }
    return
  }
  if (hand || movingGroup) return
  const now = Date.now()
  if (i >= 0 && (event.pointerType === 'touch' || (i === sel && now - last < 380))) edit(i)
  else {
    group.clear()
    sel = i
    render()
  }
  last = now
}
main.onwheel=e=>{e.preventDefault();if(resizeDrag||drag)return;scale(z*Math.exp(-e.deltaY*.0015),e.clientX,e.clientY-main.offsetTop)}
document.addEventListener('keydown', event => {
  if (editBox || document.querySelector('dialog[open]') || event.defaultPrevented || event.target.closest('.link-hit')) return
  if (event.ctrlKey || event.metaKey) {
    if (event.code === 'KeyZ' || event.code === 'KeyY') {
      event.preventDefault()
      const redo = event.shiftKey || event.code === 'KeyY'
      ;(redo ? re : un).click()
    }
    return
  }
  if (event.key === 'Escape') {
    closeMenu()
    group.clear()
    sel = -1
    render()
    return
  }
  if (sel < 0 || event.altKey || event.isComposing) return
  const key = event.key
  if (event.code === 'NumpadAdd') {
    event.preventDefault()
    add(sel)
  } else if (key === 'Tab' || key === 'Enter') {
    if (event.target.closest('button')) return
    event.preventDefault()
    if (key === 'Enter' && sel > 0 && nodes[sel].p < 0) addFreeBlock()
    else add(key === 'Tab' ? sel : Math.max(nodes[sel].p, 0))
  } else if (key === 'Delete' || key === 'Backspace') {
    event.preventDefault()
    remove()
  } else if (key === 'F2') {
    event.preventDefault()
    edit()
  } else if ([...key].length === 1 && key.trim()) {
    event.preventDefault()
    edit(sel, key)
  }
})
window.addEventListener('pagehide', saveWorkspace)
let viewportWidth = main.clientWidth
let viewportHeight = main.clientHeight
window.addEventListener('resize', () => {
  x += (main.clientWidth - viewportWidth) / 2
  y += (main.clientHeight - viewportHeight) / 2
  viewportWidth = main.clientWidth
  viewportHeight = main.clientHeight
  if (!editBox) render()
  view()
})
function cloudSnapshot(state = db) {
  return {
    folders: state.folders,
    maps: state.maps.map((map, i) => ({
      id: state.mapIds[i], nodes: map, folder: state.mapFolders[i] || ''
    }))
  }
}

function readLocal(key, fallback) {
  try { return JSON.parse(localStorage[key]) ?? fallback } catch { return fallback }
}

function replaceFromCloud(snapshot, copies = new Map(), initialLoad = false) {
  const previous = cloudSnapshot()
  if (VetviSync.same(previous, snapshot)) {
    if (initialLoad) restoreWorkspace()
    return
  }
  if (!initialLoad) saveWorkspace()
  const currentId = db.mapIds[db.id]
  const targetId = copies.get(currentId) || currentId
  const previousWorkspace = new Map(db.mapIds.map((id, i) => [id, workspace[i]]))
  const previousMaps = new Map(previous.maps.map(map => [map.id, map.nodes]))
  const next = snapshot.maps.length
    ? snapshot.maps
    : [{id: VetviSync.id(), folder: '', nodes: blank('Новая карта')}]
  workspace = next.map(map => {
    const old = previousWorkspace.get(map.id)
    return old && VetviSync.same(previousMaps.get(map.id), map.nodes) ? old : old && {viewport: old.viewport}
  })
  db = {
    maps: next.map(map => structuredClone(map.nodes)),
    mapIds: next.map(map => map.id),
    mapFolders: next.map(map => map.folder),
    folders: [...snapshot.folders],
    id: Math.max(0, next.findIndex(map => map.id === targetId))
  }
  nodes = db.maps[db.id]
  group.clear()
  sel = -1
  restoreWorkspace()
  saveWorkspace()
  persistMaps()
  if (mapsDialog.open) {
    if (currentFolder && currentFolder !== allFolders && !db.folders.includes(currentFolder)) currentFolder = allFolders
    refreshFolders()
    refreshMapList()
  }
}

function accountUI() {
  const links = $('#account-links')
  links.replaceChildren()
  const link = document.createElement('a')
  link.target = '_top'
  link.href = account ? '/signout-with-chatgpt?return_to=%2F' : '/signin-with-chatgpt?return_to=%2F'
  link.textContent = account ? 'Выйти' : 'Войти через ChatGPT'
  links.append(link)
  $('#account-info').textContent = account
    ? account.email
    : 'Войди через один и тот же аккаунт ChatGPT на компьютере и телефоне. Карты из браузера можно перенести после входа.'
  $('#sync-now').hidden = !account
  $('#import-local').hidden = !account || !readLocal('vetvi1', null)?.maps?.length
  $('#account-button span').textContent = account ? 'Аккаунт' : 'Войти'
}

async function requestAccount() {
  try {
    const response = await fetch('/api/session', {cache: 'no-store'})
    if (!response.ok) return
    const {account: signedIn} = await response.json()
    sessionChecked = true
    if (!signedIn) return
    const responseWorkspace = await fetch('/api/workspace', {cache: 'no-store'})
    if (!responseWorkspace.ok) {
      $('#account-info').textContent = 'Аккаунт распознан. Не удалось загрузить карты. Обнови страницу, чтобы повторить.'
      return
    }
    const {snapshot} = await responseWorkspace.json()
    if (editBox || richDialog.open || $('#connection').open || linking!==null || drag || resizeDrag) {
      setTimeout(requestAccount, 700)
      return
    }
    saveWorkspace()
    const saved = readLocal('vetvi1:' + signedIn.id, null)
    const base = readLocal('vetviBase:' + signedIn.id, VetviSync.empty())
    account = signedIn
    accountBase = snapshot
    workspace = readLocal(workspaceKey(), [])
    db = saved || {maps: [], mapIds: [], mapFolders: [], folders: [], id: 0}
    const local = saved ? cloudSnapshot(saved) : VetviSync.empty()
    // New accounts start with a blank map. Guest maps can be imported explicitly.
    const {snapshot: joined, copies} = VetviSync.merge(base, local, snapshot)
    if (!saved) {
      db.maps.push(blank('Новая карта'))
      db.mapIds.push(VetviSync.id())
      db.mapFolders.push('')
    }
    nodes = db.maps[db.id]
    group.clear()
    sel = -1
    replaceFromCloud(joined, copies, true)
    try { localStorage['vetviBase:' + account.id] = JSON.stringify(accountBase) } catch {}
    accountUI()
    save()
  } catch {
    // The local editor remains usable when the account endpoint is unavailable.
  }
}

function scheduleSync(delay = 600) {
  clearTimeout(syncTimer)
  syncTimer = setTimeout(syncWorkspace, delay)
}

function applyCloudSave({sentLocal, joined}) {
  const latest = cloudSnapshot()
  const reconciled = VetviSync.merge(sentLocal, latest, joined.snapshot)
  for (const [source, copy] of joined.copies) {
    if (!reconciled.copies.has(source)) reconciled.copies.set(source, copy)
  }
  accountBase = joined.snapshot
  try { localStorage['vetviBase:' + account.id] = JSON.stringify(accountBase) } catch {}
  replaceFromCloud(reconciled.snapshot, reconciled.copies)
  save()
}
async function syncWorkspace() {
  if (!account || syncRunning) return
  if (editBox || drag || resizeDrag) {
    scheduleSync()
    return
  }
  syncRunning = true
  try {
    if (pendingCloudSave) {
      applyCloudSave(pendingCloudSave)
      pendingCloudSave = null
    }
    const response = await fetch('/api/workspace', {cache: 'no-store'})
    if (!response.ok) throw Error()
    const remote = await response.json()
    if (editBox || drag || resizeDrag) { scheduleSync(); return }
    const sentLocal = structuredClone(cloudSnapshot())
    const joined = VetviSync.merge(accountBase, sentLocal, remote.snapshot)
    if (!VetviSync.same(joined.snapshot, remote.snapshot)) {
      const update = await fetch('/api/workspace', {
        method: 'PUT', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({revision: remote.revision, snapshot: joined.snapshot})
      })
      if (update.status === 409) { scheduleSync(); return }
      if (!update.ok) {
        setSyncStatus(update.status === 413 ? 'Карты превышают лимит синхронизации' : 'Синхронизация недоступна · карты сохранены здесь')
        return
      }
    }
    if (editBox || drag || resizeDrag) {
      pendingCloudSave = {sentLocal, joined}
      scheduleSync()
      return
    }
    applyCloudSave({sentLocal, joined})
  } catch {
    setSyncStatus('Синхронизация недоступна · карты сохранены здесь')
  } finally {
    syncRunning = false
  }
}

// Branch operations use the same index remapping for parents and cross-links.
let copiedBranch, linking = null, noticeTimer
function notice(message) {
  const toast = $('#feedback')
  toast.textContent = message
  toast.hidden = false
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(()=>toast.hidden=true, 3600)
}
function remap(map, order, offset=0) {
  const ids = new Map(order.map((id,i)=>[id,i+offset]))
  return order.map(id=>{
    const n = {...map[id], p:ids.get(map[id].p) ?? -1}
    if(n.links) n.links=n.links.filter(l=>ids.has(l.to)).map(l=>({...l,to:ids.get(l.to)}))
    return n
  })
}
function dropTarget(state,event) {
  if(nodes[state.i]?.figure || state.movingGroup || event.ctrlKey || event.metaKey) return -1
  return els.findIndex((e,i)=>{
    if(!e || state.moving.has(i) || i===nodes[state.i].p)return false
    const r=e.getBoundingClientRect()
    return event.clientX>=r.left && event.clientX<=r.right && event.clientY>=r.top && event.clientY<=r.bottom
  })
}
function attach(i,parent) {
  const moving=new Set(subtree(i))
  if(moving.has(parent)||!i)return
  const order=nodes.map((_,j)=>j).filter(j=>!moving.has(j)).concat([...moving])
  nodes[parent].collapsed=false
  Object.assign(nodes[i],{p:parent,dx:0,dy:0,d:side(parent)})
  nodes=db.maps[db.id]=remap(nodes,order)
  return order.indexOf(i)
}
function copyTree(){
  copiedBranch=structuredClone(remap(nodes,subtree(sel)))
  updateInspector()
  notice('Ветка скопирована. Выбери карточку и нажми Ctrl + V')
}
function pasteTree(tree,parent){
  if(!tree || nodes.length+tree.length>2000)return notice('В карте может быть до 2000 карточек')
  const copy=remap(structuredClone(tree),tree.map((_,i)=>i),nodes.length)
  Object.assign(copy[0],{p:parent,dx:0,dy:0})
  delete copy[0].strokes
  if(parent<0)copy[0].fy=(copy[0].fy||0)+180
  if(!fitsWorkspace([...nodes,...copy]))return notice('Недостаточно места для копии')
  change(()=>{
    group.clear()
    if(parent>=0)nodes[parent].collapsed=false
    sel=nodes.length
    nodes.push(...copy)
  })
  focusNode()
}
function duplicateTree(){
  pasteTree(remap(nodes,subtree(sel)),sel===0?0:nodes[sel].p)
}
$('#duplicate').onclick=duplicateTree
$('#copy-tree').onclick=()=>{copyTree();navigator.clipboard?.writeText(copiedBranch.map(n=>n.t).join('\n')).catch(()=>{})}
$('#paste-tree').onclick=()=>pasteTree(copiedBranch,sel)
document.addEventListener('keydown',e=>{
  if(editBox||$('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return
  if(e.key==='Escape')linking=null
  if(sel<0||!(e.ctrlKey||e.metaKey))return
  if(e.code==='KeyD'){e.preventDefault();duplicateTree()}
})
document.addEventListener('copy',e=>{
  if(sel<0||editBox||$('dialog[open]')||e.target.closest('input,textarea,[contenteditable]'))return
  e.preventDefault()
  copyTree()
  e.clipboardData.setData('text/plain',copiedBranch.map(n=>n.t).join('\n'))
  e.clipboardData.setData('application/x-vetvi','branch')
})
function fitsWorkspace(map){
  const snapshot=cloudSnapshot()
  snapshot.maps[db.id].nodes=map
  return new Blob([JSON.stringify(snapshot)]).size<1750000
}
const validPhoto=s=>typeof s==='string'&&s.length<200000&&/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(s)
async function insertPhoto(file){
  const map=nodes, id=sel, node=nodes[id]
  if(!node)return notice('Сначала выбери карточку')
  try{
    const bitmap=await createImageBitmap(file)
    const canvas=document.createElement('canvas')
    let photo
    for(let limit=1024;limit>=256;limit/=2){
      const ratio=Math.min(1,limit/Math.max(bitmap.width,bitmap.height))
      canvas.width=Math.max(1,Math.round(bitmap.width*ratio))
      canvas.height=Math.max(1,Math.round(bitmap.height*ratio))
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
      photo=canvas.toDataURL('image/webp',.82)
      if(photo.length<160000)break
    }
    bitmap.close()
    if(nodes!==map||nodes[id]!==node||!validPhoto(photo))return notice('Выбери карточку и повтори вставку')
    const patch={photo,aspect:canvas.width/canvas.height}
    if(!fitsWorkspace(nodes.map((n,i)=>i===id?{...n,...patch}:n)))return notice('Нет места для изображения. Уменьши размер карты')
    change(()=>Object.assign(node,patch))
  }catch{notice('Не удалось открыть изображение')}
}
$('#photo').onclick=()=>$('#picture').click()
$('#picture').onchange=e=>{if(e.target.files.length)insertPhoto(e.target.files[0]);e.target.value=''}
$('#unphoto').onclick=()=>change(()=>{delete nodes[sel].photo;delete nodes[sel].aspect})
document.addEventListener('paste',e=>{
  if(editBox||$('dialog[open]')||e.target.closest('input,textarea,[contenteditable]'))return
  const image=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'))
  if(image){e.preventDefault();insertPhoto(image)}
  else if(copiedBranch&&sel>=0&&(e.clipboardData.getData('application/x-vetvi')||e.clipboardData.getData('text/plain')===copiedBranch.map(n=>n.t).join('\n'))){e.preventDefault();pasteTree(copiedBranch,sel)}
})
// Store only whitelisted formatting, never paste arbitrary HTML onto the canvas.
function cleanRich(html){
  const template=document.createElement('template')
  template.innerHTML=html
  function visit(src,out,depth){
    if(depth>32)return
    for(const child of src.childNodes){
      if(child.nodeType===3){out.append(child.data);continue}
      if(child.nodeType!==1)continue
      const tag=child.localName
      const el=document.createElement(['b','i','u','strong','em','strike','s','br','div','p','sub','sup','ol','ul','li','a'].includes(tag)?tag:'span')
      if(tag==='a'&&/^https?:\/\//i.test(child.getAttribute('href')||'')){
        el.href=child.getAttribute('href');el.target='_blank';el.rel='noopener noreferrer'
      }
      el.style.color=child.style?.color||child.getAttribute('color')||''
      for(const prop of ['backgroundColor','fontWeight','fontStyle','textDecorationLine'])el.style[prop]=child.style?.[prop]||''
      visit(child,el,depth+1)
      out.append(el)
    }
  }
  const out=document.createElement('div')
  visit(template.content,out,0)
  return out.innerHTML
}
function fillLabel(el,n){
  if(n.rich)el.innerHTML=cleanRich(n.rich)
  else el.textContent=n.t
  if(validPhoto(n.photo)){
    const img=document.createElement('img')
    img.src=n.photo;img.draggable=false;img.alt='Иллюстрация'
    img.style.aspectRatio=String(n.aspect||1)
    el.prepend(img)
  }
}
const richBox=$('#rich-box'), richDialog=$('#rich')
function formatNode(i){
  sel=i
  if(nodes[i].rich)richBox.innerHTML=cleanRich(nodes[i].rich)
  else richBox.textContent=nodes[i].t
  richDialog.showModal()
  richBox.focus()
}
$('#format').onclick=()=>formatNode(sel)
richBox.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}
richBox.ondrop=e=>e.preventDefault()
$('#formats').onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}
$('#formats').onclick=e=>{
  const cmd=e.target.closest('button')?.dataset.cmd
  if(!cmd)return
  let value=cmd==='hiliteColor'?'#be8526':null
  if(cmd==='createLink'){
    value=prompt('Ссылка на сайт','https://')
    if(!/^https?:\/\//i.test(value))return
  }
  richBox.focus()
  document.execCommand(cmd,false,value)
}
$('#ink').oninput=e=>{richBox.focus();document.execCommand('foreColor',false,e.target.value)}
$('#rich-ok').onclick=()=>{
  const t=richBox.innerText.trim(),rich=cleanRich(richBox.innerHTML)
  if(!t||t.length>2000||rich.length>30000)return alert('Введи от 1 до 2000 символов или сократи форматирование')
  if(!fitsWorkspace(nodes.map((n,i)=>i===sel?{...n,t,rich}:n)))return alert('Недостаточно места для этого текста')
  richDialog.close()
  change(()=>Object.assign(nodes[sel],{t,rich}))
}
$('#connect').onclick=()=>{
  linking=sel
  inspectorOnPhone=false
  updateInspector()
  notice('Выбери вторую карточку · Esc для отмены')
}
function editLink(from,to){
  linking=null
  if(!nodes[from]||!nodes[to]||from===to)return notice('Выбери другую карточку')
  const dialog=$('#connection'), label=$('#caption'), kind=$('#direction')
  const existing=nodes[from].links?.find(l=>l.to===to)
  label.value=existing?.label||''
  kind.value=existing?.kind||'arrow'
  $('#unlink').hidden=!existing
  function commit(remove){
    dialog.close()
    change(()=>{
      const links=(nodes[from].links||[]).filter(l=>l.to!==to)
      if(!remove)links.push({to,label:label.value.trim(),kind:kind.value})
      nodes[from].links=links
    })
  }
  $('#unlink').onclick=()=>commit(true)
  $('#link-ok').onclick=()=>commit(false)
  dialog.showModal()
  label.focus()
}
function drawLinks(){
  world.querySelectorAll('.link-label').forEach(el=>el.remove())
  nodes.forEach((n,i)=>n.links?.forEach(({to,label,kind})=>{
    const a=els[i],b=els[to]
    if(!a||!b||a===b)return
    const dx=b.X-a.X,dy=b.Y-a.Y,len=Math.hypot(dx,dy)||1
    const cx=(a.X+b.X)/2-dy/len*76,cy=(a.Y+b.Y)/2+dx/len*76
    function end(el){
      const u=cx-el.X,v=cy-el.Y
      const k=1/Math.max(Math.abs(u)/(el.halfWidth+5),Math.abs(v)/(el.halfHeight+5),1)
      return [el.X+u*k,el.Y+v*k]
    }
    const [sx,sy]=end(a),[tx,ty]=end(b)
    function arrow(x,y){
      const angle=Math.atan2(y-cy,x-cx)
      return [-.5,.5].map(d=>' M'+x+' '+y+' l'+(-12*Math.cos(angle+d))+' '+(-12*Math.sin(angle+d))).join('')
    }
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    path.setAttribute('d','M'+sx+' '+sy+' Q'+cx+' '+cy+' '+tx+' '+ty+(kind==='line'?'':arrow(tx,ty))+(kind==='both'?arrow(sx,sy):''))
    path.setAttribute('stroke','#a68be2');path.setAttribute('stroke-width','2')
    $('#lines').append(path)
    // An unlabeled connection has no placeholder chip. Its invisible stroke still opens editing.
    const hit=document.createElementNS('http://www.w3.org/2000/svg','path')
    hit.classList.add('link-hit')
    hit.setAttribute('d',path.getAttribute('d'))
    hit.setAttribute('stroke','transparent');hit.setAttribute('stroke-width','18')
    hit.setAttribute('tabindex','0');hit.setAttribute('role','button')
    hit.setAttribute('aria-label','Изменить связь: '+n.t+' — '+nodes[to].t)
    hit.onclick=event=>{event.stopPropagation();editLink(i,to)}
    hit.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();editLink(i,to)}}
    $('#lines').append(hit)
    bounds=[Math.min(bounds[0],cx),Math.min(bounds[1],cy),Math.max(bounds[2],cx),Math.max(bounds[3],cy)]
    if(!label?.trim())return
    const chip=document.createElement('button')
    chip.className='link-label';chip.title='Изменить связь';chip.textContent=label
    chip.onclick=()=>editLink(i,to)
    chip.X=(sx+2*cx+tx)/4;chip.Y=(sy+2*cy+ty)/4
    chip.style.left=chip.X+'px';chip.style.top=chip.Y+'px'
    world.append(chip)
    bounds=[Math.min(bounds[0],chip.X-chip.offsetWidth/2),Math.min(bounds[1],chip.Y-chip.offsetHeight/2),Math.max(bounds[2],chip.X+chip.offsetWidth/2),Math.max(bounds[3],chip.Y+chip.offsetHeight/2)]
  }))
}
// Use DOM line breaks and glyph positions, including inline styles, in both exports.
function paintText(g,label,cx,cy){
  const box=label.getBoundingClientRect()
  const left=cx-box.width/(2*z),top=cy-box.height/(2*z)
  const pos=r=>[left+(r.left-box.left)/z,top+(r.top-box.top)/z]
  const img=label.querySelector('img')
  if(img?.naturalWidth){
    const r=img.getBoundingClientRect(),[x,y]=pos(r)
    const scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight)/z
    const w=img.naturalWidth*scale,h=img.naturalHeight*scale
    g.drawImage(img,x+(r.width/z-w)/2,y+(r.height/z-h)/2,w,h)
  }
  g.textAlign='left';g.textBaseline='middle'
  const walk=document.createTreeWalker(label,NodeFilter.SHOW_TEXT),range=document.createRange()
  for(let node;node=walk.nextNode();){
    const style=getComputedStyle(node.parentElement)
    g.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ')
    let offset=0
    for(const ch of node.data){
      range.setStart(node,offset);offset+=ch.length;range.setEnd(node,offset)
      const r=range.getBoundingClientRect(),[x,y]=pos(r),h=r.height/z,w=r.width/z
      if(!w)continue
      g.fillStyle=style.backgroundColor;g.fillRect(x,y,w,h)
      g.fillStyle=style.color;g.fillText(ch,x,y+h/2)
      if(node.parentElement.closest('u,a'))g.fillRect(x,y+h*.94,w,1)
      if(node.parentElement.closest('s,strike'))g.fillRect(x,y+h*.5,w,1)
    }
  }
  for(const item of label.querySelectorAll('li')){
    const s=getComputedStyle(item),[x,y]=pos(item.getBoundingClientRect())
    g.fillStyle=s.color;g.font=s.fontSize+' '+s.fontFamily;g.textAlign='right'
    g.fillText(item.parentElement.tagName==='OL'?([...item.parentElement.children].indexOf(item)+1)+'.':'•',x-5,y+parseFloat(s.lineHeight)/2)
  }
}
function downloadPdf(canvas){
  const bytes=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.95).split(',')[1]),c=>c.charCodeAt(0))
  const w=canvas.width,h=canvas.height
  const content='q '+w+' 0 0 '+h+' 0 0 cm /Map Do Q'
  const parts=['%PDF-1.4\n'],offsets=[]
  function obj(...body){
    offsets.push(new Blob(parts).size)
    parts.push(offsets.length+' 0 obj\n',...body,'\nendobj\n')
  }
  obj('<< /Type /Catalog /Pages 2 0 R >>')
  obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Map 4 0 R >> >> /Contents 5 0 R >>')
  obj('<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n',bytes,'\nendstream')
  obj('<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream')
  const start=new Blob(parts).size
  parts.push('xref\n0 6\n0000000000 65535 f \n',...offsets.map(v=>String(v).padStart(10,'0')+' 00000 n \n'),'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
  download(new Blob(parts,{type:'application/pdf'}),'pdf')
}

// Canvas tools. Shapes use normal nodes; ink lives once on the map root.
const figures={
  rect:['Прямоугольник','M3 5H21V19H3Z'],oval:['Овал','M2 12a10 7 0 1 0 20 0a10 7 0 1 0-20 0'],
  diamond:['Ромб','M12 2 22 12 12 22 2 12Z'],hex:['Шестиугольник','M7 4H17L22 12 17 20H7L2 12Z']
}
const boardMenu=$('#board-menu'),boardToggle=$('#board-toggle'),overview=$('#overview')
const paintLayer=$('#paint-layer'),brushbar=$('#brushbar')
let penMode='',gesture=null,miniFrame=0,miniTransform
function hideBoard(){
  boardMenu.hidden=true
  boardToggle.setAttribute('aria-expanded','false')
}
boardToggle.onclick=()=>{
  if(!boardMenu.hidden)return hideBoard()
  boardMenu.hidden=false
  boardToggle.setAttribute('aria-expanded','true')
  const r=boardToggle.getBoundingClientRect()
  boardMenu.style.top=r.bottom+6+'px'
  boardMenu.style.right=Math.max(6,Math.min(innerWidth-r.right,innerWidth-boardMenu.offsetWidth-6))+'px'
  boardMenu.style.maxHeight=innerHeight-r.bottom-16+'px'
}
document.addEventListener('pointerdown',e=>{
  if(!boardMenu.contains(e.target)&&!boardToggle.contains(e.target))hideBoard()
})
boardMenu.addEventListener('click',e=>{if(e.target.closest('button'))hideBoard()})
for(const [key,[name,path]] of Object.entries(figures)){
  paths['figure_'+key]=path
  btn($('#shape-grid'),'figure_'+key,name,()=>{
    setPen('')
    mode('pointer')
    group.clear()
    if(nodes.length>=2000)return notice('В карте уже 2000 карточек')
    let fx=(main.clientWidth/2-x)/z,fy=(main.clientHeight/2-y)/z
    while(els.some(e=>e&&Math.abs(e.X-fx)<e.halfWidth+100&&Math.abs(e.Y-fy)<e.halfHeight+64))fy+=104
    change(()=>{
      sel=nodes.length
      nodes.push({p:-1,t:name,c:1,fx,fy,figure:key,cardWidth:210,cardHeight:key==='diamond'?138:102})
    })
    focusNode()
    edit(sel)
  },name)
}
function figurePath(g,key,w,h,radius){
  g.beginPath()
  if(key==='oval')g.ellipse(0,0,w/2,h/2,0,0,2*Math.PI)
  else if(key==='diamond'||key==='hex'){
    const points=key==='diamond'?[[0,-.5],[.5,0],[0,.5],[-.5,0]]:[[-.32,-.5],[.32,-.5],[.5,0],[.32,.5],[-.32,.5],[-.5,0]]
    points.forEach(([a,b],i)=>i?g.lineTo(a*w,b*h):g.moveTo(a*w,b*h))
    g.closePath()
  }else g.roundRect(-w/2,-h/2,w,h,radius)
}
function validStrokes(list){
  if(!Array.isArray(list))return undefined
  let points=0
  return list.filter(s=>s&&/^#[0-9a-f]{6}$/i.test(s.color)&&Number.isFinite(s.width)&&s.width>=1&&s.width<=24&&
    Array.isArray(s.xy)&&s.xy.length>=2&&s.xy.length%2===0&&(points+=s.xy.length)<=400000&&
    s.xy.every(v=>Number.isFinite(v)&&Math.abs(v)<1e8))
}
function strokePath(s){
  return 'M'+s.xy[0]+' '+s.xy[1]+(s.xy.length===2?'l.01 0':'L'+s.xy.slice(2).join(' '))
}
function paintStroke(s){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  for(const [key,value] of Object.entries({d:strokePath(s),stroke:s.color,'stroke-width':s.width,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}))path.setAttribute(key,value)
  paintLayer.append(path)
  return path
}
let lastInk
function renderInk(){
  const strokes=nodes[0].strokes
  if(lastInk!==strokes){
    paintLayer.replaceChildren()
    strokes?.forEach(paintStroke)
    lastInk=strokes
  }
  for(const {xy,width} of strokes||[]){
    for(let j=0;j<xy.length;j+=2){
      bounds[0]=Math.min(bounds[0],xy[j]-width)
      bounds[1]=Math.min(bounds[1],xy[j+1]-width)
      bounds[2]=Math.max(bounds[2],xy[j]+width)
      bounds[3]=Math.max(bounds[3],xy[j+1]+width)
    }
  }
  queueMini()
}
function setPen(next){
  if(gesture)finishInk(false)
  penMode=next
  brushbar.hidden=!next
  main.classList.toggle('painting',!!next)
  $('#pen').classList.toggle('on',next==='pen')
  $('#eraser').classList.toggle('on',next==='eraser')
}
$('#draw-mode').onclick=()=>{
  linking=null
  mode('pointer')
  sel=-1;group.clear();render()
  setPen('pen')
}
$('#pen').onclick=()=>setPen('pen')
$('#eraser').onclick=()=>setPen('eraser')
$('#finish-pen').onclick=()=>setPen('')
$('#pen-size').oninput=e=>$('#pen-width').textContent=e.target.value+' px'
$('#pen-color').oninput=()=>setPen('pen')
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){hideBoard();setPen('')}
  if(gesture&&e.key!=='Escape'){e.stopImmediatePropagation();e.preventDefault()}
},true)
document.addEventListener('pointerdown',e=>{
  if(penMode&&!main.contains(e.target)&&!brushbar.contains(e.target)&&!overview.contains(e.target)&&!$('#history').contains(e.target)&&!$('#zoom').contains(e.target))setPen('')
},true)
function inkMove(e){
  const r=main.getBoundingClientRect()
  const u=Math.round((e.clientX-r.left-x)/z*10)/10,v=Math.round((e.clientY-r.top-y)/z*10)/10
  if(penMode==='eraser'){
    ;(nodes[0].strokes||[]).forEach(({xy,width},i)=>{
      if(gesture.deleted.has(i))return
      for(let j=0;j<xy.length;j+=2){
        const a=xy[j],b=xy[j+1],dx=(xy[j+2]??a)-a,dy=(xy[j+3]??b)-b
        const k=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy||1)))
        if(Math.hypot(u-a-k*dx,v-b-k*dy)<=width/2+8/z){
          gesture.deleted.add(i)
          paintLayer.children[i].style.display='none'
          break
        }
      }
    })
  }else{
    const {stroke,path}=gesture,xy=stroke.xy
    if(xy.length&&Math.hypot(u-xy.at(-2),v-xy.at(-1))*z<1.8)return
    xy.push(u,v)
    if(!path)gesture.path=paintStroke(stroke)
    else path.setAttribute('d',strokePath(stroke))
  }
}
function finishInk(commit){
  const state=gesture
  gesture=null
  lastInk=null
  const old=nodes[0].strokes||[]
  if(commit&&(state.deleted.size||state.stroke.xy.length)){
    const strokes=state.deleted.size?old.filter((_,i)=>!state.deleted.has(i)):[...old,state.stroke]
    if(state.deleted.size||fitsWorkspace([{...nodes[0],strokes},...nodes.slice(1)])){
      change(()=>nodes[0].strokes=strokes)
      return
    }
    notice('Недостаточно места для штриха')
  }
  draw()
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']){
  main.addEventListener(type,e=>{
    if(!penMode)return
    e.stopImmediatePropagation()
    e.preventDefault()
    if(type==='pointerdown'&&!gesture&&e.button===0){
      main.setPointerCapture(e.pointerId)
      gesture={id:e.pointerId,deleted:new Set(),stroke:{color:$('#pen-color').value,width:+$('#pen-size').value,xy:[]}}
      inkMove(e)
    }else if(gesture?.id===e.pointerId){
      if(type==='pointermove')inkMove(e)
      else if(type!=='pointerdown')finishInk(type==='pointerup')
    }
  },true)
}
function queueMini(){
  if(overview.hidden||miniFrame)return
  miniFrame=requestAnimationFrame(()=>{miniFrame=0;drawMini()})
}
function drawMini(){
  const canvas=$('#overview canvas'),ctx=canvas.getContext('2d')
  const [l,t,r,b]=bounds,w=canvas.width,h=canvas.height
  const ratio=Math.min((w-36)/Math.max(1,r-l),(h-36)/Math.max(1,b-t))
  const ox=(w-(l+r)*ratio)/2,oy=(h-(t+b)*ratio)/2
  miniTransform={ox,oy,ratio}
  ctx.resetTransform();ctx.clearRect(0,0,w,h)
  ctx.setTransform(ratio,0,0,ratio,ox,oy)
  ctx.lineWidth=3/ratio
  for(const line of $('#lines').children){
    ctx.strokeStyle=line.getAttribute('stroke');ctx.stroke(new Path2D(line.getAttribute('d')))
  }
  for(const s of nodes[0].strokes||[]){
    ctx.strokeStyle=s.color;ctx.stroke(new Path2D(strokePath(s)))
  }
  els.forEach((el,i)=>{
    if(!el)return
    ctx.fillStyle=colors[nodes[i].c][0]
    ctx.fillRect(el.X-el.halfWidth,el.Y-el.halfHeight,Math.max(6/ratio,el.offsetWidth),Math.max(6/ratio,el.offsetHeight))
  })
  const right=innerWidth>920&&!$('#inspector').hidden?$('#inspector').offsetWidth:0
  const a=Math.min(w-8,Math.max(8,ox-x*ratio/z)),c=Math.min(h-8,Math.max(8,oy-y*ratio/z))
  const endX=Math.min(w-8,ox+(main.clientWidth-right-x)*ratio/z),endY=Math.min(h-8,oy+(main.clientHeight-y)*ratio/z)
  ctx.resetTransform()
  ctx.strokeStyle=getComputedStyle(main).getPropertyValue('--select').trim()
  ctx.fillStyle='rgba(90,170,136,.1)';ctx.lineWidth=4
  ctx.fillRect(a,c,Math.max(4,endX-a),Math.max(4,endY-c));ctx.strokeRect(a,c,Math.max(4,endX-a),Math.max(4,endY-c))
}
function jumpMini(e){
  const canvas=e.currentTarget,r=canvas.getBoundingClientRect(),{ox,oy,ratio}=miniTransform
  const right=innerWidth>920&&!$('#inspector').hidden?$('#inspector').offsetWidth:0
  x=(main.clientWidth-right)/2-((e.clientX-r.left)*canvas.width/r.width-ox)*z/ratio
  y=main.clientHeight/2-((e.clientY-r.top)*canvas.height/r.height-oy)*z/ratio
  view()
}
$('#overview canvas').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);drawMini();jumpMini(e)}
$('#overview canvas').onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))jumpMini(e)}
function showOverview(on){
  overview.hidden=!on
  $('#overview-toggle').textContent=on?'Скрыть мини-карту':'Показать мини-карту'
  if(on)queueMini()
}
$('#overview-toggle').onclick=$('#overview button').onclick=()=>{
  showOverview(overview.hidden)
  try{localStorage.vetviMini=JSON.stringify(overview.hidden?'off':'on')}catch{}
}
// Local revisions are independent from the small localStorage undo stack.
const versionsDialog=$('#versions-dialog'),versionsList=$('#versions-list')
const revisions=new Promise((resolve,reject)=>{
  const open=indexedDB.open('vetvi-revisions',1)
  open.onupgradeneeded=()=>{
    const store=open.result.createObjectStore('versions',{keyPath:'id',autoIncrement:true})
    store.createIndex('map','map')
  }
  open.onsuccess=()=>resolve(open.result)
  open.onerror=()=>reject(open.error)
}).catch(()=>null)
const recorded=new Map()
async function revisionTransaction(write,action){
  const database=await revisions
  if(!database)throw Error('storage')
  return new Promise((resolve,reject)=>{
    const tx=database.transaction('versions',write?'readwrite':'readonly')
    const store=tx.objectStore('versions')
    let value
    tx.oncomplete=()=>resolve(value)
    tx.onabort=tx.onerror=()=>reject(tx.error)
    action(store,result=>value=result)
  })
}
function mapKey(){return db.mapIds[db.id]}
function versionsFor(key){
  return revisionTransaction(false,(store,done)=>{
    const request=store.index('map').getAll(key)
    request.onsuccess=()=>done(request.result.reverse())
  })
}
let revisionTimer
async function snapshot(name='',force=false,flush=false){
  clearTimeout(revisionTimer)
  const key=mapKey(),content=JSON.stringify(nodes),time=Date.now(),last=recorded.get(key)
  if(!force&&last&&last.layout===(entry().layout||'horizontal')){
    if(last.content===content)return
    if(!flush&&time-last.time<60000){
      revisionTimer=setTimeout(()=>autoSnapshot(true),Math.min(5000,60000-(time-last.time)))
      return
    }
  }
  const record={time,name,map:key,nodes:structuredClone(nodes),layout:entry().layout||'horizontal'}
  recorded.set(key,{content,time,layout:record.layout})
  try{
    await revisionTransaction(true,store=>{
      const request=store.index('map').openCursor(key,'prev')
      let count=0,first=true
      request.onsuccess=()=>{
        const cursor=request.result
        if(!cursor){
          store.add(record)
          return
        }
        if(first&&!force&&cursor.value.layout===record.layout&&JSON.stringify(cursor.value.nodes)===content)return
        first=false
        if(!cursor.value.name&&++count>(name?30:29))cursor.delete()
        cursor.continue()
      }
    })
  }catch(error){
    recorded.delete(key)
    throw error
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoSnapshot(true)})
function autoSnapshot(flush=false){
  snapshot('',false,flush).catch(()=>{ if(!versionsDialog.open)$('#timeline').title='Хранилище версий недоступно' })
}
function revisionButton(row,title,action){
  const button=document.createElement('button')
  button.textContent=title
  button.onclick=async()=>{
    button.disabled=true
    try{await action()}catch{noticeHistoryError()}
    finally{button.disabled=false}
  }
  row.append(button)
}
function noticeHistoryError(){
  versionsList.textContent='Версии недоступны. Проверь свободное место и разрешение браузера на хранение данных.'
}
async function displayVersions(){
  const key=mapKey()
  const records=await versionsFor(key)
  if(key!==mapKey())return
  versionsList.replaceChildren()
  if(!records.length)versionsList.textContent='Пока нет сохранённых версий.'
  for(const record of records){
    const row=document.createElement('div'),info=document.createElement('div'),label=document.createElement('b'),meta=document.createElement('small')
    row.className='revision'
    label.textContent=record.name||'Автосохранение'
    meta.textContent=new Date(record.time).toLocaleString('ru-RU')+' · '+record.nodes.length+' карт. · '+record.nodes[0].t.slice(0,48)
    info.append(label,meta);row.append(info)
    revisionButton(row,'Копия',()=>{
      const copy=structuredClone(record.nodes)
      if(!canAddMap(copy))return alert('Недостаточно места для копии')
      if(copy[0].t.length<1990){
        copy[0].t+=' (копия)'
        if(copy[0].rich)copy[0].rich+=' (копия)'
      }
      versionsDialog.close()
      create(copy,db.mapFolders[db.id])
      entry().layout=record.layout
      $('#map-layout').value=record.layout
      render();fit();saveWorkspace()
    })
    revisionButton(row,'Восстановить',async()=>{
      if(!confirm('Вернуть эту версию? Перед восстановлением сохраним текущее состояние карты.'))return
      if(!fitsWorkspace(record.nodes))return alert('Недостаточно места для восстановления')
      await snapshot('Перед восстановлением',true)
      if(key!==mapKey())return
      versionsDialog.close()
      change(()=>{
        nodes=db.maps[db.id]=structuredClone(record.nodes)
        entry().layout=record.layout
        $('#map-layout').value=record.layout
        sel=-1;group.clear();linking=null
      })
      fit()
      notice('Версия восстановлена')
    })
    if(record.name)revisionButton(row,'Удалить',async()=>{
      if(!confirm('Удалить только эту сохранённую версию?'))return
      await revisionTransaction(true,store=>store.delete(record.id))
      await displayVersions()
    })
    versionsList.append(row)
  }
}
$('#timeline').onclick=async()=>{
  versionsDialog.showModal()
  versionsList.textContent='Загружаю версии…'
  try{await snapshot('',false,true);await displayVersions()}catch{noticeHistoryError()}
}
$('#versions-dialog form').onsubmit=async e=>{
  e.preventDefault()
  try{
    await snapshot($('#snapshot-name').value.trim()||'Сохранённая версия',true)
    $('#snapshot-name').value=''
    await displayVersions()
  }catch{noticeHistoryError()}
}
function canAddMap(map){
  const data=cloudSnapshot()
  data.maps.push({id:VetviSync.id(),folder:'',nodes:map})
  return new Blob([JSON.stringify(data)]).size<1750000
}
const templates=[
  ['Историческое событие',['Причины','Предпосылки','Повод'],['Ход событий','Дата и место','Участники','Основные этапы'],['Итоги','Последствия','Историческое значение']],
  ['Реформы правителя',['Эпоха','Годы правления','Проблемы страны'],['Реформа','Цель','Меры','Дата'],['Оценка','Результаты','Противоречия'],['Практика ЕГЭ','Термины','Персоналии']],
  ['Понятие по обществознанию',['Определение','Родовое понятие','Отличительные признаки'],['Классификация','Основание деления','Виды'],['Функции','Функция 1','Функция 2'],['Примеры','Ситуация','Пояснение']],
  ['Сочинение ЕГЭ',['Проблема','Вопрос','Позиция автора'],['Комментарий','Пример 1 и пояснение','Пример 2 и пояснение','Связь и её анализ'],['Моя позиция','Отношение','Аргумент'],['Финал','Вывод','Проверка текста']],
  ['Разбор ошибок',['Задание','Условие','Мой ответ'],['Причина','Что упустил','Правило'],['Закрепление','Верное решение','Похожее задание','Дата повторения']],
  ['План на неделю',['Приоритеты','Главная цель','Сроки'],['Учёба','Вебинары','Домашние задания','Повторение'],['Отдых','Спорт','Свободное время'],['Итоги','Что получилось','Что перенести']]
]
for(const [title,...sections] of templates){
  const button=document.createElement('button'),label=document.createElement('b'),desc=document.createElement('small')
  label.textContent=title;desc.textContent=sections.map(a=>a[0]).join(' · ')
  const map=blank(title)
  let preview='<rect x="76" y="31" width="48" height="18" rx="4" fill="currentColor" opacity=".68"/>'
  sections.forEach(([name,...leaves],j)=>{
    const p=map.length,d=j%2?1:-1,c=j+1
    map.push({t:name,p:0,d,c})
    leaves.forEach(t=>map.push({t,p,c}))
    const y=j<2?16:64,x=100+54*d,color=colors[c][0]
    preview+='<path d="M100 40 Q'+x+' 40 '+x+' '+y+'" stroke="'+color+'" stroke-width="2" fill="none"/><rect x="'+(x-18)+'" y="'+(y-6)+'" width="36" height="12" rx="3" fill="'+color+'"/>'
    leaves.forEach((_,k)=>{preview+='<rect x="'+(x+32*d-8)+'" y="'+(y-2+(k-(leaves.length-1)/2)*8)+'" width="16" height="4" rx="2" fill="'+color+'" opacity=".7"/>'})
  })
  button.innerHTML='<svg aria-hidden="true" viewBox="0 0 200 80">'+preview+'</svg>'
  button.append(label,desc)
  button.onclick=()=>{
    if(!canAddMap(map))return alert('Недостаточно места для карты')
    $('#templates-dialog').close()
    create(structuredClone(map),typeof currentFolder==='string'&&currentFolder!==allFolders&&db.folders.includes(currentFolder)?currentFolder:'')
    fit()
  }
  $('#gallery').append(button)
}
$('#library-templates').onclick=$('#browse-templates').onclick=()=>{
  if(mapsDialog.open)mapsDialog.close()
  $('#templates-dialog').showModal()
}

const accountButton = $('#account-button')
accountButton.innerHTML = icon('account') + '<span></span>'
accountButton.ariaLabel = accountButton.title = 'Аккаунт и синхронизация'
accountButton.onclick = () => {
  accountUI()
  $('#account-panel').showModal()
  if (!sessionChecked) requestAccount()
}
$('#account-close').onclick = () => $('#account-panel').close()
$('#sync-now').onclick = () => scheduleSync(0)
$('#import-local').onclick = () => {
  if (!account) return
  const guest = readLocal('vetvi1', null)
  if (!guest?.maps?.length) return
  const imported = readLocal('vetviImported:' + account.id, [])
  const known = new Set(imported)
  const pending = guest.maps.flatMap((map, i) => {
    const guestId = guest.mapIds?.[i] || 'guest-' + i
    return known.has(guestId) ? [] : [{guestId, map, folder: guest.mapFolders?.[i] || ''}]
  })
  if (!pending.length) { $('#account-info').textContent = 'Карты из этого браузера уже добавлены.'; return }
  saveWorkspace()
  for (const {guestId, map, folder} of pending) {
    if (folder && !db.folders.includes(folder)) db.folders.push(folder)
    db.maps.push(map)
    db.mapIds.push(VetviSync.id())
    db.mapFolders.push(folder)
    known.add(guestId)
  }
  if (persistMaps()) {
    try { localStorage['vetviImported:' + account.id] = JSON.stringify([...known]) } catch {}
  }
  switchMap(db.maps.length - pending.length)
  $('#account-panel').close()
}
window.addEventListener('focus', () => { if (account) scheduleSync(0) })
window.addEventListener('online', () => { if (account) scheduleSync(0) })
setInterval(() => { if (account && !document.hidden) scheduleSync(0) }, 10000)
accountUI()
save()
restoreWorkspace()
showOverview(readLocal('vetviMini',innerWidth>920?'on':'off')==='on')
resumeDraft()
accountButton.querySelector('span').textContent = 'Перенос в облако'
accountButton.ariaLabel = accountButton.title = 'Перенести карты в облачную версию'
accountButton.onclick = () => {
  $('#account-title').textContent = 'Перенос карт в облако'
  $('#account-info').textContent = 'Карты GitHub Pages хранятся в этом браузере и не переносятся сами. Скачай JSON, открой облачную версию, войди в ChatGPT, затем выбери «Мои карты → Импорт JSON». Повторный импорт создаст копии.'
  $('#account-status').textContent = ''
  const link = $('#account-links a')
  link.href = 'https://vetvi-maps-7216.sedateghost64.chatgpt.site/'
  link.target = '_blank'
  link.rel = 'noopener'
  link.textContent = 'Открыть облачную версию'
  const exportButton = document.createElement('button')
  exportButton.textContent = 'Скачать все карты (JSON)'
  exportButton.onclick = downloadBackup
  $('#account-links').replaceChildren(exportButton, link)
  $('#account-panel').showModal()
}

