import {describe,it,expect} from 'vitest';
import {dynamicsTargets} from './dynamicsRules';
const r={flow:12,filterLoad:80,collectionLevel:35,turbidity:200,pressure:25,brushActive:true,state:'FILTER FULL'};
describe('scene dynamics',()=>{it.each(['offline','disconnected'])('%s remains calm without particles or brushing',status=>{expect(dynamicsTargets(r,status)).toMatchObject({offline:true,flowK:0,level:0,brush:0,full:0});});it('preserves live readings in normalized visual targets',()=>{expect(dynamicsTargets(r,'simulated')).toMatchObject({flowK:1,load:80,collection:35,turb:.5,pressure:25,brush:1,full:1});});});
