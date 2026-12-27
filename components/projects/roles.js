export function experienceGallery(items) {
  const roles=items.map(role=>{
    const [organization]=role.organization.split(' · ');
    const categories=[role.date.includes('Present')?'current':'past',role.mode.toLowerCase()];
    return {...role, categories, summary:organization, description:role.summary,
      scope:[role.date,role.organization,role.typeLabel,...role.bullets],stack:role.tags};
  });
  const groups=[['current','Current'],['past','Past'],['remote','Remote'],['on-site','On-site']];
  const categories=[{id:'all',value:'all',label:'All'},...groups.map(([id,label])=>({
    id,label,children:[{label:'All '+label,value:id},...roles.filter(r=>r.categories.includes(id))
      .map(r=>({label:r.summary,value:id+'/'+r.id,projectId:r.id}))]
  }))];
  return {roles,categories};
}
