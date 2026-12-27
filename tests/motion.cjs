const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync('web/volume.js','utf8')
for(const reduced of [false,true]){
 let draw,points=[],counter=0
 const toggle={setAttribute(){}}
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),lineTo(x,y){assert(Number.isFinite(x+y));points.push(x)}},{get:(o,k)=>o[k]??(()=>{})})
 const target={getContext:()=>ctx,addEventListener(){}}
 vm.runInNewContext(src,{window:{matchMedia:()=>({matches:reduced,addEventListener(){}})},devicePixelRatio:1,innerWidth:960,
  document:{querySelector:()=>target,getElementById:()=>toggle,addEventListener(){}},
  IntersectionObserver:class{observe(){}},cancelAnimationFrame(){},requestAnimationFrame:cb=>{draw=cb;return ++counter}})
 assert(points.length>500)
 if(reduced){assert.equal(counter,0);toggle.onclick()}
 const initial=points
 points=[];draw(10);draw(90)
 assert(points.length>500)
 assert.notDeepEqual(initial,points)
 toggle.onclick();assert.match(toggle.textContent,/Play motion/)
}
console.log('Initial draw, animation, pause and reduced motion passed')
