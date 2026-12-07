import * as THREE from 'three';

// Cut-paper silhouettes on separate planes behind Rex. Units in the artwork are 1/1000 of the view height.
const cloud = '<path fill="#fffef0" d="M-132 0Q-155-4-145-19T-102-35C-107-73-69-93-40-74C-18-164 113-143 96-53Q145-57 149-20Q153-2 123 0Z"/>';
const flock = '<path d="M-54-14Q-20-17 0 5Q20-19 57-12Q20-8 1 17Q-18-5-54-14Z" fill="#549499"/>';
const sprout = '<path d="M0 0Q-24-3-32-27Q-6-23-5-9Q-13-45 4-53Q15-36 6-11Q17-30 33-25Q26-3 0 0"/>';
function at(x,y,s,art,r=0){return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')">'+art+'</g>'}
function palm(hue){
  let f='<path d="M-9 0Q-37-106 2-226L12-221Q-15-110 10 0Z" fill="'+hue+'"/>';
  for(let i=0;i<6;i++)f+=at(6,-218,(i%2?.85:1),'<path fill="'+hue+'" d="M-6 6C21-77 101-66 132-2Q99-23 78-16L66-33L68-15Q23-17-6 6Z"/>',i*60-30);
  return f;
}
function foliage(){
  const leaf=(c,v)=>'<path fill="'+c+'" d="M0 3C-70-44-61-144 0-226C62-153 61-58 0 3Z"/><path fill="'+v+'" d="M0 0Q-11-107 0-195Q2-61 8-3Z"/>';
  let f='';
  for(const [x,y,s,r,c,v] of [[-12,4,1.38,-22,'#328f79','#64b28a'],[0,10,1.48,15,'#208574','#52ae80'],[0,0,1.13,48,'#4eaf78','#92ce77'],[0,0,1.32,73,'#17796a','#4ea575'],[2,25,1.15,32,'#146958','#348c63'],[20,15,.83,60,'#66ba69','#b4d972']]) f+=at(x,y,s,leaf(c,v),r);
  return f;
}
function blossom(){
  let f='';for(let i=0;i<5;i++) f+='<ellipse cx="0" cy="-11" rx="7.5" ry="11" fill="#fff9d6" transform="rotate('+i*72+')"/>';
  return f+'<circle r="6.5" fill="#ffb740"/>';
}
function landscape(w){
  const a=w/2, k=Math.min(1,w/1150), p=Math.min(1,w/900);
  let back='<defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x2="0" y1="0" y2="1000"><stop stop-color="#82d3ed"/><stop offset=".62" stop-color="#fff5c9"/></linearGradient><linearGradient id="grass" gradientUnits="userSpaceOnUse" x2="0" y1="645" y2="1020"><stop stop-color="#bee88b"/><stop offset="1" stop-color="#68bd78"/></linearGradient></defs><path fill="url(#sky)" d="M-500-500H'+(w+500)+'V1400H-500Z"/>';
  back+='<path fill="url(#sky)" d="M-500 0H'+(w+500)+'V1000H-500Z"/>';
  back+=at(w*.81,295,Math.max(.56,k),'<circle r="91" fill="#ffeda1"/><circle r="104" fill="#fff9b2" opacity=".32"/>');
  back+=at(w*.165,258,.91*k,cloud)+at(w*.941,358,1.18*k,cloud)+at(w*.02,423,.72*k,cloud)+at(w*.745,386,.51*k,cloud);
  back+=at(.24*w,352,.40*k,flock,-9)+at(.29*w,326,.255*k,flock,9)+at(.21*w,388,.205*k,flock,-8);
  back+='<g transform="scale('+(w/1600)+' 1)"><path fill="#95d6bd" d="M-500 510 Q-100 360 110 519 T370 500 Q459 372 552 493 T850 601 Q968 482 1097 543 Q1303 370 1430 493 Q1601 383 2100 426 V910 H-500Z"/><path fill="#75c6a0" d="M-500 562 Q65 417 330 600 T842 662 Q1000 529 1200 580 T1610 512 H2100V900H-500Z"/></g>';
  back+=at(.11*w,686,k*1.01,palm('#55b391'),-9)+at(.18*w,691,k*.62,palm('#60b995'),13)+at(.88*w,692,k*.93,palm('#4eaf8d'),10);
  back+='<path fill="#62bb80" d="M-500 568 Q0 543 '+w*.21+' 656 T'+w*.72+' 656 T'+(w+500)+' 550V950H-500Z"/>';
  back+='<path fill="url(#grass)" d="M-500 757Q'+a+' 565 '+(w+500)+' 757V1500H-500Z"/>';
  for(let j=0;j<55;j++){
    const x=((j*137.51)%997)/997*w,y=690+((j*67)%340);
    if(Math.abs(x-a)<Math.min(248,w*.34)&&y<860)continue;
    back+=at(x,y,(.24+(j%4)*.067)*p,j%3===0?'<g fill="#79c96d">'+sprout+'</g>':'<ellipse fill="#dbef92" rx="27" ry="6"/>');
  }
  let edge='';
  for(let side=0;side<2;side++){
    edge+='<g transform="translate('+(side?w:0)+' 0) scale('+(side?-1:1)+' 1)">';
    edge+=at(26*p,1040,(side?1.18:1.04)*p,foliage(),side?-4:4);
    edge+=at(245*p,995,.58*p,'<g fill="#469f60">'+sprout+'</g>',16);
    edge+=at(142*p,side?909:936,p*.9,blossom(),18)+at(177*p,side?933:964,p*.61,blossom(),-18);
    edge+='</g>';
  }
  return [back,edge];
}
export function makeValley(scene){
  const tiles=[-.086,-.026].map((z,i)=>{
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1,24,16),new THREE.MeshBasicMaterial({transparent:!!i,depthWrite:!i}));
    mesh.frustumCulled=false;mesh.position.z=z;mesh.visible=false;mesh.renderOrder=-5+i;scene.add(mesh);return mesh
  });
  let generation=0;
  return aspect=>{
    const w=Math.round(1000*aspect), n=++generation;
    landscape(w).forEach((art,i)=>{
      const mesh=tiles[i],margin=350;
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+(w+700)+'" height="1700" viewBox="-350 -350 '+(w+700)+' 1700">'+art+'</svg>';
      const loader=new THREE.TextureLoader();
      loader.load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),tex=>{
        if(generation!==n){tex.dispose();return}
        tex.colorSpace=THREE.SRGBColorSpace;
        mesh.material.map?.dispose();mesh.material.map=tex;mesh.material.needsUpdate=true;
        const scale=.24*(1-mesh.position.z/.46);
        mesh.scale.set((aspect+2*margin/1000)*scale,1.7*scale,1);
        mesh.visible=true;
      });
    });
  }
}
