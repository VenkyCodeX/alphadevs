;(()=>{
 const q=s=>document.querySelector(s)
 const board=q('#board'), channel=q('#channel'), filter=q('#filter'), entry=q('#entry'), detail=q('#detail')
 const stats=[...document.querySelectorAll('.stats button')]
 const labels=['New','Callback','Booked']
 const log=new WeakMap()
 let stage=-1,drag=null,current=null,total=0
 const make=(tag,value,css)=>{
   const el=document.createElement(tag)
   el.textContent=value
   if(css)el.className=css
   return el
 }
 function move(select,i){
   select.value=i
   select.dispatchEvent(new Event('change'))
 }
 function inspect(select){
   current=select
   const row=select.demoRow
   q('#customer').textContent=row[0]
   q('#origin').textContent=row[1]+' · '+labels[row[2]]
   q('#change').value=row[2]
   q('#detail ol').replaceChildren(...log.get(row).map(x=>make('li',x)))
   detail.showModal()
 }
 q('#apply').onclick=()=>{
   detail.close()
   if(current.value!==q('#change').value)move(current,q('#change').value)
 }
 function refresh(){filter.dispatchEvent(new Event('input'))}
 function clearFilters(){filter.value='';channel.value='';stage=-1}
 board.addEventListener('demo-render',e=>{
   const rows=e.detail
   total=rows.length
   let updated=null
   for(const row of rows){
     if(!log.has(row))log.set(row,labels.slice(0,row[2]+1))
     const history=log.get(row)
     if(history.at(-1)!==labels[row[2]]){
       history.push(labels[row[2]])
       updated=row
     }
   }
   if(updated&&stage!==-1)stage=updated[2]
   stats.forEach((button,i)=>{
     button.querySelector('b').textContent=i?rows.filter(row=>row[2]===i-1).length:rows.length
     button.setAttribute('aria-pressed',String(stage===i-1))
   })
   let visible=0,focus
   board.classList.toggle('single',stage!==-1)
   Array.from(board.children).forEach((column,i)=>{
     column.hidden=stage!==-1&&stage!==i
     const cards=[]
     for(const select of column.querySelectorAll('select')){
       const row=select.demoRow
       if(channel.value&&channel.value!==row[1])continue
       if(!column.hidden)visible++
       const card=make('div','','lead-card')
       const open=make('button','','inspect')
       const initials=row[0].split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase()
       open.append(make('span',initials,'avatar'),make('span',row[0],'name'))
       open.onclick=()=>inspect(select)
       const bottom=make('div','','meta')
       bottom.append(make('span',row[1]),select)
       card.append(open,bottom)
       card.draggable=true
       card.ondragstart=event=>{drag=select;event.dataTransfer.setData('text/plain','lead');event.dataTransfer.effectAllowed='move'}
       card.ondragend=()=>{drag=null;board.querySelectorAll('.over').forEach(el=>el.classList.remove('over'))}
       if(row===updated){focus=select;card.classList.add('changed')}
       cards.push(card)
     }
     const heading=make('h3',labels[i])
     heading.append(make('span',cards.length))
     column.replaceChildren(heading,...cards)
     if(!cards.length)column.append(make('div','No leads','empty'))
     column.ondragover=event=>{if(drag){event.preventDefault();column.classList.add('over')}}
     column.ondragleave=event=>{if(!column.contains(event.relatedTarget))column.classList.remove('over')}
     column.ondrop=event=>{event.preventDefault();if(drag){const target=drag;drag=null;move(target,i)}}
   })
   q('#status').textContent=updated?updated[0]+' moved to '+labels[updated[2]]:visible+' of '+total+' leads'
   if(focus){focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest'})}
 })
 stats.forEach((button,i)=>button.onclick=()=>{stage=i-1;refresh()})
 const views=document.querySelectorAll('.mode button')
 views.forEach((button,i)=>button.onclick=()=>{
   views.forEach(item=>item.setAttribute('aria-pressed',String(item===button)))
   board.classList.toggle('list-view',!!i)
 })
 channel.onchange=refresh
 q('#add').onclick=()=>{q('#lead').reset();entry.showModal()}
 document.querySelectorAll('.close').forEach(button=>button.onclick=()=>button.closest('dialog').close())
 q('#lead').addEventListener('submit',event=>{
   if(total>=50){event.preventDefault();event.stopImmediatePropagation();entry.querySelector('p').textContent='Demo limit reached. Reset to start again.';return}
   clearFilters()
   entry.close()
 },true)
 q('#reset').addEventListener('click',()=>{clearFilters();views[0].click();entry.querySelector('p').textContent='Use fictional details only.'},true)
 refresh()
})()