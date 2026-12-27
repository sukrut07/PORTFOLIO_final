import {createRoot} from 'react-dom/client';
import {FiPhone,FiBookOpen,FiMail} from 'react-icons/fi';
import {FaLinkedin,FaGithub} from 'react-icons/fa';
import SourceStack from './SourceStack';
import './Contact.css';

const linkedin='https://www.linkedin.com/in/sukrut-dusane-b44813386/';
const contacts=[
  {publisher:'Phone',title:'+91 91751 17543',href:'tel:+919175117543',color:'#20684e',icon:<FiPhone/>},
  {publisher:'LinkedIn',title:'Sukrut Dusane',href:linkedin,color:'#126ac4',icon:<FaLinkedin/>},
  {publisher:'GitHub',title:'@sukrut07',href:'https://github.com/sukrut07',color:'#42424c',icon:<FaGithub/>},
  {publisher:'Personal email',title:'sukrut.dusane@gmail.com',href:'mailto:sukrut.dusane@gmail.com',color:'#a23e42',icon:<FiMail/>},
  {publisher:'College email',title:'202501110114@mitaoe.ac.in',href:'mailto:202501110114@mitaoe.ac.in',color:'#6845aa',icon:<FiBookOpen/>}
];


const dialog=document.createElement('dialog');
dialog.className='profile-popup';
dialog.setAttribute('aria-label','Contact Sukrut Dusane');
document.body.append(dialog);
const root=createRoot(dialog);
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
export function openContact(){
  if(dialog.open)return;
  root.render(<div>
    <button type="button" aria-label="Close contact details" onClick={()=>dialog.close()}>×</button>
    <h2>Get in touch</h2>
    <SourceStack sources={contacts} label="Contacts" defaultOpen showExcerpt={false} surfaceColor="#19191b" color="#fafafa"/>
  </div>);
  dialog.showModal();
}
dialog.onclose=()=>{if(!dialog.open)root.render(null)};
