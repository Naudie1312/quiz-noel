// Paillettes, étoiles qui scintillent et serpentins dorés en fond
(function(){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv=document.createElement("canvas");cv.id="fete";document.body.prepend(cv);
  const x=cv.getContext("2d");let W,H,D=Math.min(devicePixelRatio||1,2);
  const host=document.body.classList.contains("hostpage")||/animatrice/.test(location.pathname);
  const COL=host?["#f7c948","#fff3c4","#e2a72e","#ffffff","#ff6fb5","#9b5cff","#5ce1e6"]:["#e2a72e","#c48a12","#f7c948","#d4a017","#ff6fb5","#9b5cff","#2bb5c0"];
  let stars=[],bits=[];
  function size(){W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;cv.style.width=W+"px";cv.style.height=H+"px";x.setTransform(D,0,0,D,0,0);
    const n=Math.round(W*H/(host?9000:16000));stars=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.6+.4,p:Math.random()*6.3,s:Math.random()*.03+.01,c:COL[Math.random()*4|0]}));
    bits=Array.from({length:host?70:28},nb);}
  function nb(){return{x:Math.random()*W,y:Math.random()*-H,w:Math.random()*5+3,h:Math.random()*9+4,a:Math.random()*6.3,va:(Math.random()-.5)*.12,vy:Math.random()*.7+.35,vx:(Math.random()-.5)*.4,c:COL[Math.random()*COL.length|0],k:Math.random()<.35}}
  function spark(X,Y,r,c,o){x.globalAlpha=o;x.fillStyle=c;x.beginPath();x.moveTo(X,Y-r*3);x.quadraticCurveTo(X,Y,X+r*3,Y);x.quadraticCurveTo(X,Y,X,Y+r*3);x.quadraticCurveTo(X,Y,X-r*3,Y);x.quadraticCurveTo(X,Y,X,Y-r*3);x.fill()}
  function loop(){x.clearRect(0,0,W,H);
    for(const s of stars){s.p+=s.s;const o=(Math.sin(s.p)+1)/2;if(s.r>1.5)spark(s.x,s.y,s.r,s.c,o*.9);else{x.globalAlpha=o*.8;x.fillStyle=s.c;x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill()}}
    for(const b of bits){b.y+=b.vy;b.x+=b.vx+Math.sin(b.y/40)*.3;b.a+=b.va;if(b.y>H+20)Object.assign(b,nb(),{y:-20});
      x.save();x.translate(b.x,b.y);x.rotate(b.a);x.globalAlpha=.85;x.fillStyle=b.c;
      if(b.k){x.beginPath();x.arc(0,0,b.w/2,0,7);x.fill()}else{x.scale(1,Math.cos(b.a*2));x.fillRect(-b.w/2,-b.h/2,b.w,b.h)}x.restore()}
    x.globalAlpha=1;requestAnimationFrame(loop)}
  addEventListener("resize",size);size();loop();
})();
