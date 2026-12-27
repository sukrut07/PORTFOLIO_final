import BranchedMenu from './BranchedMenu';
import './ProjectIndex.css';

export function ProjectIndex({noun, categories, filter, query, count, onFilter, onSearch, open, setOpen}) {
  return <>
    <div className="project-menu">
      <button type="button" aria-label={(open?'Close ':'Open ')+noun+' filters'}
        aria-expanded={open} aria-controls="project-categories" onClick={()=>setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/>
        </svg>
      </button>
      <div id="project-categories" inert={!open} aria-hidden={!open}>
        <div className="branch-scroll">
        <BranchedMenu noun={noun} items={categories} defaultOpen={[]} accentColor="#ceff00" indent={30} trunk={9}
          rowHeight={34} fontSize={14} activeValue={filter}
          onSelect={onFilter}/>
        </div>
      </div>
    </div>
    <label className="project-search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
      <input type="search" aria-label={'Search '+noun+'s'} placeholder={'Search '+noun+'s'}
        value={query} onChange={e=>onSearch(e.target.value)}
        onKeyDown={e=>{
          if(e.key==='Enter' && count) document.querySelector('#project-gallery .circular-carousel')?.focus();
        }}/>
    </label>
  </>;
}
