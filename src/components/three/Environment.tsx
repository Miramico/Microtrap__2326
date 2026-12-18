import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment as IBL, Lightformer, ContactShadows, RoundedBox } from '@react-three/drei';
import { Bloom, Vignette, EffectComposer, N8AO } from '@react-three/postprocessing';
import * as T from 'three';
import { makeGradientBg, makeGrid, useCanvasTexture, useFX, type QualityParams } from './shared';
import { MAT } from './Engineering';
export function Environment({q}:{q:QualityParams}) {
 const bg=useCanvasTexture(makeGradientBg);const grid=useCanvasTexture(makeGrid,[3,1.5]); const fx=useFX();const shader=useRef<T.ShaderMaterial>(null);
 const uniforms=useMemo(()=>({time:{value:0},strength:{value:0}}),[]);
 useFrame((_,dt)=>{if(shader.current){uniforms.time.value+=Math.min(dt,.05)*fx.timeScale;uniforms.strength.value=fx.level*.17;}});
 return <><primitive attach="background" object={bg}/><hemisphereLight args={['#eaf7ff','#89a4a0',1.1]}/><directionalLight position={[-3,9,6]} intensity={2.1} castShadow shadow-mapSize-width={q.shadow} shadow-mapSize-height={q.shadow} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={8} shadow-camera-bottom={-5}/><directionalLight position={[5,4,-4]} intensity={1.7} color="#c5f1ef"/><IBL resolution={64} frames={1}><Lightformer position={[0,7,3]} rotation-x={-Math.PI/2} scale={[12,6,1]} intensity={2}/><Lightformer position={[-7,3,0]} rotation-y={Math.PI/2} scale={[4,7,1]} intensity={2}/><Lightformer position={[6,4,-3]} scale={[8,3,1]} intensity={1.5}/></IBL>
 <RoundedBox args={[18,.32,8]} radius={.16} smoothness={3} position={[0,-.2,0]} receiveShadow><meshStandardMaterial map={grid} color={MAT.pvc} roughness={.73}/></RoundedBox>
 <mesh position={[0,-.027,0]} rotation-x={-Math.PI/2}><planeGeometry args={[4,4]}/><shaderMaterial ref={shader} uniforms={uniforms} transparent depthWrite={false} vertexShader={'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'} fragmentShader={'varying vec2 v; uniform float time; uniform float strength; void main(){vec2 p=(v-.5)*8.; float a=sin(p.x*8.+sin(p.y*6.+time)*2.+time); float b=sin(p.y*9.-cos(p.x*5.-time)*2.);float c=pow(max(0.,a*b),4.);float fade=max(0.,1.-length(v-.5)*2.);gl_FragColor=vec4(.1,.65,.78,c*fade*strength);}'}/></mesh>
 {q.post && <ContactShadows position={[0,-.02,0]} opacity={.28} scale={19} blur={2.8} far={6} resolution={q.shadow} frames={1}/>}</>;
}
export function Effects({q}:{q:QualityParams}) { if(!q.post)return null;return <EffectComposer multisampling={0}>{q.ao ? <N8AO aoRadius={.4} intensity={.65} halfRes/> : <></>}<Bloom intensity={.18} luminanceThreshold={1.2} mipmapBlur/><Vignette darkness={.12} offset={.35}/></EffectComposer>; }
