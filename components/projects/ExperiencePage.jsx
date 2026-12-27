import {createRoot} from 'react-dom/client';
import {createDirectory} from './directory';
import Experience from './Experience';

const directory = document.querySelector('.section-reader') ? createDirectory() : undefined;
createRoot(document.getElementById('project-gallery')).render(<Experience directory={directory}/>);
