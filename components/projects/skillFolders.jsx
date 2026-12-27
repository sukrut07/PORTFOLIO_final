import SkillLogos, {toolLogo} from './SkillLogos';
import Antigravity from "./Antigravity";
import {createRoot} from 'react-dom/client';
import FolderFloat from './FolderFloat';
import './skillFolders.css';

// IDs reuse the portfolio data. Plain labels cover the additional tools in the stack sheet.
const byId = new Map(skillsData.map(s=>[s.id.slice(6),s.name]));
const groups = [
 ['Languages','#ff5943','#481327','python cpp javascript typescript sql gdscript C# Java PHP Bash GLSL'],
 ['Frontend','#ffb4dc','#8034b9','html-css react nextjs tailwind Bootstrap responsive-design state-management CSS_Grid React_Hooks Leaflet Flexbox Context_API Next.js_App_Router'],
 ['Backend & APIs','#56d6f7','#163996','nodejs expressjs fastapi Flask Spring_Boot .NET api-integration Pydantic OpenAPI Firebase_Auth Google_Maps_API CRUD JSON_Serialization Async_IO'],
 ['Architecture','#ffcc32','#e54218','REST_API_Architecture rest-apis auth websockets oop db-design multi-agent Clean_Architecture Server-Side_Rendering Middleware API_Contracts Role-Based_Access_Control'],
 ['Databases','#78e3b1','#00564e','mongodb mysql PostgreSQL Firebase Supabase SQLite Mongoose Indexing Normalization SQL_Joins Aggregations Foreign_Keys'],
 ['Cloud & DevOps','#9980ff','#321980','AWS Azure Google_Cloud Docker Kubernetes git-github linux vercel CI/CD DNS'],
 ['Machine learning','#ff9268','#962246','machine-learning scikit-learn xgboost lightgbm anomaly-detection Supervised_Classification supervised-learning unsupervised-learning Isolation_Forest Gradient_Boosting GridSearchCV Regression Clustering ML_Pipelines Fraud_Detection Risk_Scoring'],
 ['Deep learning','#b8ed50','#175839','deep-learning neural-networks pytorch TensorFlow Keras SHAP Explainable_AI CNNs Backpropagation Autograd Transformers Tensors Activation_Functions Softmax'],
 ['Generative AI','#ff75ac','#68143d','rag prompt-engineering llms embeddings-vector-search agent-workflows Hugging_Face LangChain LangGraph Groq_API Tool_Calling Semantic_Search Structured_Outputs Agent_Routing Context_Grounding Cosine_Similarity'],
 ['Data science','#5da1ff','#122976','pandas numpy eda data-cleaning statistics data-visualization feature-engineering Streamlit Jupyter Matplotlib Seaborn Imputation Feature_Scaling Vectorization'],
 ['Vision & OCR','#ffd567','#993127','computer-vision opencv mediapipe deepfake-detection image-analysis image-processing image-classification TorchVision YOLO OCR Document_Intelligence Gesture_Recognition Face_Landmarks Document_Verification Hand_Tracking Thresholding'],
 ['MLOps & testing','#4de1c9','#08516a','model-evaluation MLflow Evidently_AI pytest Benchmarking Piston debugging ROC-AUC F1_Score Confusion_Matrix Cross-Validation Precision–Recall Endpoint_Testing'],
 ['Edge AI & IoT','#d99dff','#5e2a88','Flower_FL ONNX TensorFlow_Lite Arduino Raspberry_Pi ESP32 Telemetry Real-Time_Inference'],
 ['Systems & networks','#fb7457','#782039','networking tcp-ip sockets os dsa ast Routing Subnetting UDP_Sockets Concurrency Big_O Graphs Sorting Virtual_Memory'],
 ['Game development','#86ddff','#2241bb','godot 2d-game-dev Unity 2D_Physics Collision_Layers Scene_Trees Particle_Systems GDScript_Signals'],
 ['Design & motion','#ef8dcc','#9e2149','manim Blender Photoshop Figma Math_Visualization Parametric_Curves SVG_Animation'],
 ['Developer tools','#ffc734','#854400','vscode postman python-automation Notion npm Chrome_DevTools esbuild Code_Optimization Static_Analysis'],
 ['Team workflows','#99e668','#145348','code-reviews documentation Git_Branching Pull_Requests Commit_Standards System_Specifications Open_Source_Development Technical_Presentations']
].map(([label,base,ink,keys])=>({
 label,base,ink,items:keys.split(' ').map(key=>{
   const name=byId.get(key)??key.replaceAll('_',' ');
   return {label:name,value:name,icon:toolLogo(name)};
 })
}));

function Skills(){
 return <section className="skill-drawers" aria-label="Skill folders">
   {groups.map(g=><div className="skill-slot" key={g.label}>
      <FolderFloat label={g.label} items={g.items} trigger="click" drift={0} tilt={5} closeOnSelect={false}
        folderColor={g.ink} frontColor={g.base} labelColor="#121216"/>
   </div>)}
 </section>
}
createRoot(document.getElementById("skills-background")).render(<Antigravity/>);
createRoot(document.getElementById('project-gallery')).render(<Skills/>);

createRoot(document.getElementById('skill-logos')).render(<SkillLogos/>);
