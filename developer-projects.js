'use strict'
// Developer access is explicit per project, independent of the sales lead assignee.
const developerRole='Developer'
const allowedProject=(r,leads,actor)=>r.kind==='Project'&&r.assignee===actor&&leads.some(l=>l.id===r.leadId&&!l.archived)
function developerProjects(records,leads,actor){
 return records.filter(r=>allowedProject(r,leads,actor)).map(r=>{
  const lead=leads.find(l=>l.id===r.leadId)
  return {id:r.id,kind:'Project',title:r.title,status:r.status,due:r.due,tasks:(r.tasks||[]).map(t=>({title:t.title,done:t.done===true})),note:r.note||'',clientLabel:lead.business||lead.name||'Assigned project'}
 })
}
function projectAssignee(old,input,team,restricted){
 const current=old?.assignee||''
 // Restricted content staff cannot assign developers; omission preserves assignment.
 if(restricted||input.assignee===undefined)return current
 if(typeof input.assignee!=='string'||(input.assignee&&!team.some(m=>m.id===input.assignee&&m.role===developerRole)))throw Error('400')
 return input.assignee
}
function developerUpdate(records,leads,actor,input){
 const old=records.find(r=>r.id===input?.id)
 if(!old||!allowedProject(old,leads,actor)||input?.kind!=='Project')throw Error('403')
 if(Object.keys(input).some(k=>!['id','kind','status','note','taskDone'].includes(k)))throw Error('403')
 if(!['Planned','In progress','On hold','Completed'].includes(input.status)||typeof input.note!=='string'||input.note.length>800||
 !Array.isArray(input.taskDone)||input.taskDone.length!==(old.tasks||[]).length||input.taskDone.some(done=>typeof done!=='boolean'))throw Error('400')
 if(input.status==='Completed'&&input.taskDone.some(done=>!done))throw Error('400')
 return {...old,status:input.status,note:input.note.trim(),tasks:(old.tasks||[]).map((t,i)=>({...t,done:input.taskDone[i]}))}
}
if(typeof module!=='undefined')module.exports={developerRole,developerProjects,developerUpdate,projectAssignee}
