import LogoLoop from './LogoLoop';
import {DiJava, DiPhotoshop, DiAws} from 'react-icons/di';
import {VscVscode, VscAzure} from 'react-icons/vsc';
import {TbBrandCSharp} from 'react-icons/tb';
import {FaDatabase,FaUnity} from 'react-icons/fa';
import {SiMongoose,SiGooglechrome,SiGooglemaps,SiSvg,SiJson,SiOpengl,SiReact, SiNextdotjs, SiTypescript, SiTailwindcss, SiJavascript, SiNodedotjs, SiHtml5, SiCss, SiBootstrap, SiExpress, SiFastapi, SiSpringboot, SiDotnet, SiPhp, SiCplusplus, SiGnubash, SiPostgresql, SiMongodb, SiMysql, SiFirebase, SiSupabase, SiSqlite, SiGit, SiGithub, SiDocker, SiKubernetes, SiGooglecloud, SiLinux, SiVercel, SiNpm, SiEsbuild, SiLeaflet, SiPython, SiPytorch, SiTensorflow, SiScikitlearn, SiOpencv, SiHuggingface, SiKeras, SiJupyter, SiPandas, SiNumpy, SiStreamlit, SiLangchain, SiLanggraph, SiMlflow, SiOnnx, SiMediapipe, SiYolo, SiPytest, SiPydantic, SiFlask, SiOpenapiinitiative, SiPostman, SiFigma, SiBlender, SiGodotengine, SiNotion, SiArduino, SiRaspberrypi, SiEspressif} from 'react-icons/si';

const development = [
 [SiReact,'React','61dafb','react'],[SiNextdotjs,'Next.js','fff'],[SiTypescript,'TypeScript','3178c6','typescript-icon'],
 [SiTailwindcss,'Tailwind CSS','38bdf8','tailwindcss-icon'],[SiJavascript,'JavaScript','f7df1e','javascript'],[SiNodedotjs,'Node.js','68ba55','nodejs-icon'],
 [SiHtml5,'HTML5','e34f26','html-5'],[SiCss,'CSS','5584ff','css-3'],[SiBootstrap,'Bootstrap','9959ff','bootstrap'],
 [SiExpress,'Express.js','fff'],[SiFastapi,'FastAPI','00bfa6','fastapi-icon'],[SiSpringboot,'Spring Boot','6db33f','spring-icon'],
 [SiDotnet,'.NET','9674ff','dotnet'],[SiPhp,'PHP','929bd0','php'],[DiJava,'Java','ff8241','java'],[SiCplusplus,'C++','479ce9','c-plusplus'],
 [TbBrandCSharp,'C#','be6eef','c-sharp'],[SiGnubash,'Bash','5bdb77','bash-icon'],[FaDatabase,'SQL','ffcc55'],
 [SiPostgresql,'PostgreSQL','5d99ce','postgresql'],[SiMongodb,'MongoDB','47a248','mongodb-icon'],[SiMysql,'MySQL','48a4df','mysql-icon'],
 [SiFirebase,'Firebase','ffca28','firebase-icon'],[SiSupabase,'Supabase','3ecf8e','supabase-icon'],[SiSqlite,'SQLite','4fb3eb','sqlite'],
 [SiGit,'Git','f05032','git-icon'],[SiGithub,'GitHub','fff'],[SiDocker,'Docker','2496ed','docker-icon'],
 [SiKubernetes,'Kubernetes','326ce5','kubernetes'],[DiAws,'AWS','f90','aws'],[VscAzure,'Microsoft Azure','0089d6','azure-icon'],
 [SiGooglecloud,'Google Cloud','4285f4','google-cloud'],[SiLinux,'Linux','fcc624','linux-tux'],[SiVercel,'Vercel','fff'],
 [SiNpm,'npm','ff4848','npm'],[SiEsbuild,'esbuild','ffcf00','esbuild'],[SiLeaflet,'Leaflet','98c758','leaflet']
];
const tools = [
 [SiPython,'Python','ffda4b','python'],[SiPytorch,'PyTorch','ee4c2c','pytorch-icon'],[SiTensorflow,'TensorFlow','ff9000','tensorflow'],
 [SiScikitlearn,'scikit-learn','f7931e','scikitlearn'],[SiOpencv,'OpenCV','59c754','opencv'],[SiHuggingface,'Hugging Face','ffd21e','hugging-face-icon'],
 [SiKeras,'Keras','f33','keras'],[SiJupyter,'Jupyter','f37626','jupyter'],[SiPandas,'pandas','9385ff','pandas-icon'],
 [SiNumpy,'NumPy','4dabcf','numpy'],[SiStreamlit,'Streamlit','ff4b4b','streamlit'],[SiLangchain,'LangChain','fff'],
 [SiLanggraph,'LangGraph','fff'],[SiMlflow,'MLflow','409cff'],[SiOnnx,'ONNX','fff'],
 [SiMediapipe,'MediaPipe','01b9c5'],[SiYolo,'YOLO','41e3ff'],[SiPytest,'pytest','489de6','pytest'],
 [SiPydantic,'Pydantic','e92063','pydantic-icon'],[SiFlask,'Flask','fff'],[SiOpenapiinitiative,'OpenAPI','85ea2d','openapi-icon'],
 [SiPostman,'Postman','ff6c37','postman-icon'],[VscVscode,'Visual Studio Code','38a6ef','visual-studio-code'],[SiFigma,'Figma','ff7262','figma'],
 [SiBlender,'Blender','f5792a','blender'],[FaUnity,'Unity','fff'],[SiGodotengine,'Godot Engine','5897ce','godot-icon'],
 [DiPhotoshop,'Photoshop','31a8ff','photoshop'],[SiNotion,'Notion','fff','notion-icon'],[SiArduino,'Arduino','00b7bd','arduino'],
 [SiRaspberrypi,'Raspberry Pi','ea4067','raspberry-pi'],[SiEspressif,'ESP32','ff4d43']
];
function icons(items){
 return items.map(([Icon,title,color,asset])=>({
   title,hoverColor:'#'+color,
   node:<span className={asset?'brand-mark':'single-mark'} title={title}>
     <Icon aria-label={title}/>
     {asset && <img src={`assets/skill-logos/${asset}.svg`} alt="" draggable={false}/>}
   </span>
 }));
}
const developmentIcons=icons(development);
const toolIcons=icons(tools);
export default function SkillLogos(){
 const options={speed:65,hoverSpeed:0,scaleOnHover:true,fadeOutWidth:.045};
 return <>
   <LogoLoop {...options} logos={developmentIcons} direction="left" ariaLabel="Languages, frameworks and infrastructure"/>
   <LogoLoop {...options} logos={toolIcons} direction="right" ariaLabel="AI, data, design and developer tools"/>
 </>;
}

// Reuse the banner glyphs at the pill's text color for contrast on pastel fills.
const marks = new Map([...development,...tools].map(([Icon,name])=>[name.toLowerCase(),Icon]));
for(const [name,Icon] of Object.entries({
  mongoose:SiMongoose, chrome:SiGooglechrome,'google maps api':SiGooglemaps,
  svg:SiSvg,json:SiJson,opengl:SiOpengl
})) marks.set(name,Icon);
const aliases = {
  'JavaScript (ES6+)':'JavaScript', 'HTML5 & CSS3':['HTML5','CSS'],
  'CSS Grid':'CSS',Flexbox:'CSS','React Hooks':'React','Context API':'React',
  'Next.js App Router':'Next.js','Firebase Auth':'Firebase','MongoDB Atlas':'MongoDB',
  'Git & GitHub':['Git','GitHub'],'Git Branching':'Git','SQL Joins':'SQL',
  'Linux Fundamentals & CLI':'Linux','Vercel & Cloud Deployments':'Vercel',
  Azure:'Microsoft Azure','VS Code':'Visual Studio Code','Python Automation':'Python',
  'Godot Engine (2D)':'Godot Engine',GDScript:'Godot Engine','GDScript Signals':'Godot Engine',
  'TensorFlow Lite':'TensorFlow',TorchVision:'PyTorch',GridSearchCV:'scikit-learn',
  'Chrome DevTools':'Chrome','SVG Animation':'SVG','JSON Serialization':'JSON',GLSL:'OpenGL'
};
const files = {
  'Manim Animation Engine':'manim.svg', 'Groq API':'groq.svg', 'Flower FL':'flower.png',
  'Evidently AI':'evidently.png', XGBoost:'xgboost.png',LightGBM:'lightgbm.png',
  Matplotlib:'matplotlib.svg',Seaborn:'seaborn.svg',SHAP:'shap.png'
};
export function toolLogo(label){
  const file=files[label];
  if(file)return <img className="skill-tool" alt="" draggable={false} src={'assets/skill-logos/'+file}/>;
  return [aliases[label]??label].flat().map(name=>{
    const Icon=marks.get(name.toLowerCase());
    return Icon && <Icon className="skill-tool" key={name} aria-hidden="true"/>;
  });
}
