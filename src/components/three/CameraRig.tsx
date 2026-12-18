import {useEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import type {OrbitControls as Impl} from 'three-stdlib';
import * as T from 'three';
import type {SceneOptions} from './shared';
export function CameraRig({goal,autoRotate}:{goal:SceneOptions['camGoal'];autoRotate:boolean}){const controls=useRef<Impl>(null);const {camera,size}=useThree();const anim=useRef<{pos:T.Vector3;target:T.Vector3}|null>(null);const fit=Math.max(1,1.25/(size.width/size.height));useEffect(()=>{const target=new T.Vector3(...(goal?.target ?? [0,2.2,0]));const pos=new T.Vector3(...(goal?.pos ?? [5,5.2,13.8]));if(pos.distanceTo(target)>8)pos.sub(target).multiplyScalar(fit).add(target);if(goal)anim.current={pos,target};else {camera.position.copy(pos);controls.current?.target.copy(target);controls.current?.update();}},[goal,fit,camera]);useFrame((_,dt)=>{const c=controls.current;const a=anim.current;if(!c||!a)return;const k=1-Math.exp(-3*Math.min(dt,.05));camera.position.lerp(a.pos,k);c.target.lerp(a.target,k);c.update();if(camera.position.distanceTo(a.pos)<.02 && c.target.distanceTo(a.target)<.02)anim.current=null;});return <OrbitControls ref={controls} makeDefault enableDamping autoRotate={autoRotate} autoRotateSpeed={1.2} target={[0,2.2,0]} minDistance={1.5} maxDistance={60} onStart={()=>{anim.current=null;}}/>;}
