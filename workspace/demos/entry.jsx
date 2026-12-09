import React from 'react';
import {createRoot} from 'react-dom/client';
import {Particles} from '../../vendor/magicui/particles.tsx';
import {OrbitingCircles} from '../../vendor/magicui/orbiting-circles.tsx';
import {BlurFade} from '../../vendor/magicui/blur-fade.tsx';
const config=JSON.parse(document.getElementById('demo-config').textContent);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=createRoot(document.getElementById('root'));
let running=!reduced;
function render(){
  root.render(<div className="stage">
    {config.id==='magic-particles'&&running&&<Particles className="particle-layer" quantity={config.quantity||60} color={config.color||'#bcb2ff'} size={1} />}
    {config.id==='magic-orbiting-circles'&&running&&<OrbitingCircles radius={100} duration={config.duration||20}><span>✦</span><span>✧</span><span>✳</span></OrbitingCircles>}
    {config.id==='magic-blur-fade'?<BlurFade duration={running?(config.duration||0.5):0} blur={running?'6px':'0px'}><h1>A little wonder.</h1><p>一次轻柔而清晰的出现。</p></BlurFade>:<div className="caption"><h1>{config.id==='magic-particles'?'A sky of possibilities.':'Stories in orbit.'}</h1><p>移动鼠标或观察轨道，体验真实组件。</p></div>}
  </div>);
}
document.getElementById('pause').onclick=()=>{running=!running;document.getElementById('pause').textContent=running?'暂停动效':'播放动效';render();};
render();
