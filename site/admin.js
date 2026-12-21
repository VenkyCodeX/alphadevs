'use strict';
const ui = id => document.getElementById(id);
const status = msg => { ui('admin-status').textContent = msg; };
const login = ui('admin-login'), dashboard = ui('admin-dashboard'), edit = ui('admin-entry-form');
const fields = form => Object.fromEntries(new FormData(form));
function display(signedIn) { login.hidden=signedIn; dashboard.hidden=!signedIn; }
async function api(path, method='GET', body) {
  const isFile=body instanceof File;
  const response=await fetch('/api/cms/'+path,{method,headers:isFile?{'Content-Type':body.type,'X-Image-Title':encodeURIComponent(ui('admin-upload').elements.title.value)}:body?{'Content-Type':'application/json'}:undefined, body:isFile?body:body?JSON.stringify(body):undefined,cache:'no-store'});
  const data=await response.json();
  if (!response.ok) {
    if (response.status===401) display(false);
    throw Error(data.message || 'The request could not be completed.');
  }
  return data;
}
function append(list, description, label, action) {
  const li=document.createElement('li');
  li.textContent=description;
  if (label) {
    const button=document.createElement('button');button.type='button';button.className='ad-btn';
    button.textContent=label;button.addEventListener('click',()=>run(action));li.append(' ',button);
  }
  list.append(li);
}
function run(fn) { return Promise.resolve().then(fn).catch(e=>status(e.message)); }
function resetEntry(){ edit.reset(); edit.elements.id.value=''; }
edit.addEventListener('reset',()=>{edit.elements.id.value='';});
async function refresh() {
  const [overview,entries,enquiries,reviews,media,settings]=await Promise.all(['overview','entries','enquiries','reviews','media','settings'].map(path=>api(path)));
  for (const id of ['audit','entries','enquiries','reviews','media']) ui('admin-'+id).replaceChildren();
  ui('admin-overview').textContent=overview.projects+' published projects · '+overview.blogs+' published articles · '+overview.enquiries+' enquiries';
  overview.activity.forEach(row=>append(ui('admin-audit'),new Date(row.createdAt).toLocaleString()+' · '+row.action+' · '+row.resource));
  const cover=edit.elements.coverId;
  const selected=cover.value;
  cover.replaceChildren(new Option('None',''));
  media.forEach(image=>{
    cover.add(new Option(image.title,image._id));
    append(ui('admin-media'),image.title,'Remove',async()=>{
      if (!window.confirm('Remove this image?')) return;
      await api('media/'+image._id,'DELETE',{confirm:true});
      await refresh();status('Image removed.');
    });
  });
  cover.value=selected;
  entries.forEach(row=>append(ui('admin-entries'),row.title+' · '+row.kind+' · '+row.state,'Edit',()=>{
    resetEntry();
    const data={...row,id:row._id,technologies:row.technologies.join(', ')};
    for (const [key,value] of Object.entries(data)) if (edit.elements.namedItem(key)) {
      const input=edit.elements.namedItem(key);
      if(input.type==='checkbox') input.checked=value===true; else input.value=value||'';
    }
    edit.elements.title.focus();
  }));
  enquiries.forEach(row=>append(ui('admin-enquiries'),new Date(row.createdAt).toLocaleDateString()+' · '+[row.name,row.business,row.email,row.phone,row.industry,row.subject,row.message].filter(Boolean).join(' · ')));
  reviews.forEach(row=>append(ui('admin-reviews'),[row.name,row.comment||row.message,row.approved?'Published':'Not published'].filter(Boolean).join(' · '),row.approved?'Unpublish':'Approve',async()=>{
    if (!window.confirm('Change review visibility?')) return;
    await api('reviews/'+row._id+'/toggle','PATCH',{});
    await refresh();status('Review updated.');
  }));
  for(const field of ui('admin-settings').elements) if(field.name) field.value=settings[field.name]||'';
}
function bind(form, fn){
  form.addEventListener('submit',event=>{
    event.preventDefault();const button=form.querySelector('button[type=submit],button:not([type])');if(button)button.disabled=true;
    run(()=>fn(fields(form))).finally(()=>{if(button)button.disabled=false;});
  });
}
bind(login,async data=>{await api('login','POST',data);login.reset();display(true);await refresh();status('Signed in.');});
ui('admin-signout').addEventListener('click',()=>run(async()=>{await api('logout','POST',{});display(false);status('Signed out.');}));
bind(edit,async data=>{
  if(data.state==='archived'&&!window.confirm('Archive this entry?')) return;
  await api('entries'+(data.id?'/'+data.id:''),data.id?'PATCH':'POST',{...data,featured:data.featured==='on',confirmPublish:data.confirmPublish==='on'});
  resetEntry();await refresh();status('Content saved.');
});
bind(ui('admin-upload'),async data=>{if(data.file.size>1000000)throw Error('Please choose an image under 1 MB.');await api('media','POST',data.file);ui('admin-upload').reset();await refresh();status('Image uploaded.');});
bind(ui('admin-settings'),async data=>{await api('settings','PATCH',data);await refresh();status('Settings saved.');});
api('session').then(()=>{display(true);return refresh();}).catch(()=>display(false));
