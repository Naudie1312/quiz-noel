/* Avatars de la famille (repris de la page Secret Santa) */
(function(){
const P=[
 {n:"Jacky",f:1,bg:"#f6c945",sk:"#7a4a2c",hb:"crop",hat:"none",m:"smile",x:["shades","hoops","tafia"],s:"Trop la classe… avec son tafia"},
 {n:"Enora",f:1,bg:"#8fd3c1",sk:"#c48d62",hb:"none",hat:"swim",m:"grin",x:["clip"],s:"Sirène synchronisée"},
 {n:"Lucas",f:0,bg:"#f4a6a0",sk:"#f3d2b8",hc:"#5a3a22",hb:"short",hat:"grad",m:"laugh",x:["stubble"],s:"Monsieur le Master"},
 {n:"Renaude",f:1,bg:"#b9c6ff",sk:"#5e3622",hb:"curls",hat:"toque",m:"grin",x:["hoops","oyster"],s:"Celle qui sait ouvrir les huîtres"},
 {n:"Gérald",f:0,bg:"#ffd39a",sk:"#6a3d25",hb:"short",hat:"beret",m:"smile",x:["mustache","beard"],s:"L'amoureux du saucisson"},
 {n:"Arnaud",f:0,bg:"#c9f0b0",sk:"#4a2a18",hb:"short",hat:"none",m:"laugh",x:["beard","glasses","bolt"],s:"L’électricien qui met le courant"},
 {n:"Vanessa",f:1,bg:"#ffc0d9",sk:"#5a3420",hb:"braids",hat:"none",m:"smile",x:["hoops"],s:"Invitée VIP du réveillon"},
 {n:"Carole",f:1,bg:"#b8e3ff",sk:"#f5d3bd",hc:"#dcb468",hb:"wavy",hat:"none",m:"smile",x:[],s:"Invitée surprise du réveillon"},
 {n:"Urbain",f:0,bg:"#ffd1a6",sk:"#4f2c1a",hb:"short",hat:"fedora",m:"smile",x:["beard"],s:"L’homme au chapeau"},
 {n:"Noémie",f:1,bg:"#c8e6a0",sk:"#845232",hb:"puffs",hat:"none",m:"tongue",x:["choco"],s:"Reine du fondant au chocolat"},
 {n:"Huguette",f:1,bg:"#ffb3d1",sk:"#734429",hb:"braids",hat:"party",m:"laugh",x:["glasses"],s:"La reine de la fête"},
 {n:"Marie",f:1,bg:"#e3c6ff",sk:"#5a3421",hb:"grey",hat:"crown",m:"smile",x:["pearls"],s:"La reine mère"}
];
const GUEST={n:"Aïdan",f:0,bg:"#ffe08a",sk:"#8a5634",hb:"short",hat:"santa",m:"laugh",x:["ball"]};
const ABS=[
 {n:"Aline",f:1,bg:"#ffc2a8",sk:"#6a3d25",hb:"bun",hat:"muffs",m:"smile",x:[],s:"Allergique au rap et aux gros mots",q:"Wesh ma race, bien ou bien ?! … Oups. Pardon. Je ne sais pas ce qui m'a pris. 😳"},
 {n:"Cédric",f:0,bg:"#a8d8f0",sk:"#f1cfb4",hc:"#6b4a2e",hb:"short",hat:"none",m:"grin",x:["stubble","pencil","hammer"],s:"Le bricoleur infatigable",q:"Noël ? J'arrive dès que j'ai fini de poser le placo… et le carrelage… et la terrasse. Gardez-moi une part de bûche pour 2027 !"},
 {n:"Nathanaël",f:0,kid:1,bg:"#cfe8a8",sk:"#b47a4e",hb:"curlytop",hat:"none",m:"laugh",x:["top"],s:"10 ans, fan absolu de Beyblade",q:"Hajime ! Si je viens à Noël, c'est ippon pour tout le monde sous le sapin ! 🥋"}
];
const H="#1a110d";
/* cheveux derrière la tête */
const HAIR_BACK={
 none:"",short:"",crop:"",curlytop:"",
 bun:`<circle cx="60" cy="22" r="17" fill="${H}"/>`,
 afro:`<g fill="${H}"><circle cx="60" cy="58" r="44"/><circle cx="24" cy="50" r="16"/><circle cx="96" cy="50" r="16"/><circle cx="40" cy="22" r="16"/><circle cx="80" cy="22" r="16"/><circle cx="60" cy="16" r="16"/></g>`,
 puffs:`<g fill="${H}"><circle cx="26" cy="32" r="19"/><circle cx="94" cy="32" r="19"/></g>`,
 braids:`<g fill="${H}"><path d="M26 64 Q24 36 60 34 Q96 36 94 64 Z"/>${[0,1,2,3,4,5].map(i=>`<ellipse cx="25" cy="${70+i*8}" rx="6" ry="5"/><ellipse cx="95" cy="${70+i*8}" rx="6" ry="5"/>`).join("")}</g><circle cx="25" cy="117" r="3" fill="#f2b632"/><circle cx="95" cy="117" r="3" fill="#f2b632"/>`,
 wavy:`<g fill="${H}"><path d="M24 62 Q22 32 60 30 Q98 32 96 62 L98 92 Q90 100 84 94 L84 62 L36 62 L36 94 Q30 100 22 92 Z"/>${[0,1,2,3].map(i=>`<circle cx="${i%2?20:24}" cy="${66+i*9}" r="7"/><circle cx="${i%2?100:96}" cy="${66+i*9}" r="7"/>`).join("")}<circle cx="30" cy="98" r="6"/><circle cx="90" cy="98" r="6"/></g>`,
 curls:`<g fill="${H}"><circle cx="30" cy="56" r="10"/><circle cx="90" cy="56" r="10"/><circle cx="28" cy="70" r="8"/><circle cx="92" cy="70" r="8"/></g>`,
 grey:`<g fill="#d8d4ce"><circle cx="30" cy="56" r="13"/><circle cx="90" cy="56" r="13"/><circle cx="40" cy="44" r="13"/><circle cx="80" cy="44" r="13"/><circle cx="60" cy="40" r="14"/></g>`
};
/* cheveux devant (frange / ligne de cheveux) */
const HAIR_FRONT={
 short:`<path d="M27 66 Q25 34 60 33 Q95 34 93 66 Q90 48 60 46 Q30 48 27 66Z" fill="${H}"/>`,
 afro:`<path d="M28 60 Q30 38 60 38 Q90 38 92 60 Q84 46 60 46 Q36 46 28 60Z" fill="${H}"/>`,
 puffs:`<path d="M27 62 Q28 36 60 36 Q92 36 93 62 Q86 46 60 46 Q34 46 27 62Z" fill="${H}"/><path d="M14 22 l10 6 -10 6Z M106 22 l-10 6 10 6Z" fill="#c0263a"/>`,
 braids:`<path d="M27 62 Q28 36 60 36 Q92 36 93 62 Q84 44 60 47 Q36 44 27 62Z" fill="${H}"/>`,
 wavy:`<g fill="${H}"><path d="M27 64 Q26 36 60 34 Q94 36 93 64 Q88 48 72 46 Q60 52 46 46 Q32 48 27 64Z"/><circle cx="40" cy="42" r="8"/><circle cx="54" cy="38" r="8"/><circle cx="68" cy="38" r="8"/><circle cx="81" cy="43" r="8"/></g>`,
 curls:"",none:"",
 bun:`<path d="M27 64 Q27 36 60 35 Q93 36 93 64 Q86 46 60 45 Q34 46 27 64Z" fill="${H}"/>`,
 curlytop:`<g fill="${H}"><circle cx="34" cy="50" r="9"/><circle cx="44" cy="40" r="10"/><circle cx="58" cy="36" r="10"/><circle cx="72" cy="38" r="10"/><circle cx="84" cy="46" r="9"/><circle cx="88" cy="56" r="7"/><circle cx="31" cy="60" r="7"/></g>`,
 crop:`<path d="M29 62 Q27 36 60 35 Q93 36 91 62 Q88 48 60 47 Q32 48 29 62Z" fill="${H}"/><g fill="${H}"><circle cx="38" cy="42" r="6"/><circle cx="50" cy="37" r="6"/><circle cx="62" cy="36" r="6"/><circle cx="74" cy="38" r="6"/><circle cx="84" cy="44" r="6"/></g>`,
 grey:`<path d="M30 58 Q34 42 60 42 Q86 42 90 58 Q80 50 60 50 Q40 50 30 58Z" fill="#d8d4ce"/>`
};
const HATS={
 bandana:`<path d="M25 62 Q22 28 60 27 Q98 28 95 62 Q88 44 60 43 Q32 44 25 62Z" fill="#d42a35"/><g fill="#fff" opacity=".8"><circle cx="44" cy="36" r="2.2"/><circle cx="60" cy="32" r="2.2"/><circle cx="76" cy="36" r="2.2"/><circle cx="52" cy="40" r="1.8"/><circle cx="68" cy="40" r="1.8"/></g><g transform="translate(94 52)"><path d="M0 0 Q12 -6 14 4 Q6 4 0 0Z M0 0 Q10 8 4 16 Q0 8 0 0Z" fill="#d42a35"/><circle r="4" fill="#b01e2a"/></g>`,
 none:"",
 muffs:`<path d="M24 64 Q24 26 60 26 Q96 26 96 64" fill="none" stroke="#7a5af8" stroke-width="6"/><circle cx="24" cy="70" r="13" fill="#fff" stroke="#d9d0ff" stroke-width="3"/><circle cx="96" cy="70" r="13" fill="#fff" stroke="#d9d0ff" stroke-width="3"/><path d="M19 66 l10 8 M29 66 l-10 8 M91 66 l10 8 M101 66 l-10 8" stroke="#c0263a" stroke-width="2.5" stroke-linecap="round"/>`,
 santa:`<path d="M26 50 Q40 8 84 16 Q100 22 98 44 Z" fill="#c0263a"/><circle cx="98" cy="46" r="8" fill="#fff"/><rect x="22" y="40" width="76" height="14" rx="7" fill="#fff"/>`,
 swim:`<path d="M24 68 Q22 30 60 30 Q98 30 96 68 Q90 50 60 48 Q30 50 24 68Z" fill="#ff5fa2"/><path d="M34 40 Q60 30 86 40" fill="none" stroke="#ff8fc0" stroke-width="3"/><g transform="translate(86 38)"><circle r="5" fill="#fff"/>${[0,72,144,216,288].map(a=>`<circle cx="${(9*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(9*Math.sin(a*Math.PI/180)).toFixed(1)}" r="5.5" fill="#fff6a8"/>`).join("")}<circle r="4" fill="#f2b632"/></g><g fill="#7fd6ff" stroke="#1d6fa3" stroke-width="2.5"><ellipse cx="46" cy="46" rx="9" ry="6"/><ellipse cx="74" cy="46" rx="9" ry="6"/></g><path d="M55 46 H65" stroke="#1d6fa3" stroke-width="3"/>`,
 grad:`<path d="M60 14 L104 28 L60 42 L16 28 Z" fill="#1d1d24"/><path d="M36 34 V44 Q60 54 84 44 V34 L60 42Z" fill="#2b2b36"/><path d="M60 28 L96 34 V52" fill="none" stroke="#f2b632" stroke-width="2.5"/><path d="M93 52 h6 l-1 10 h-4z" fill="#f2b632"/><circle cx="60" cy="28" r="3" fill="#f2b632"/>`,
 fedora:`<ellipse cx="60" cy="42" rx="46" ry="9" fill="#2b2b33"/><path d="M32 42 Q30 16 46 14 Q60 22 74 14 Q90 16 88 42 Z" fill="#3a3a46"/><rect x="31" y="33" width="58" height="7" fill="#c9a227"/><ellipse cx="60" cy="42" rx="46" ry="9" fill="none" stroke="#1d1d24" stroke-width="2"/>`,
 toque:`<g fill="#fff" stroke="#e5e0d8" stroke-width="2"><circle cx="40" cy="20" r="14"/><circle cx="80" cy="20" r="14"/><circle cx="60" cy="14" r="16"/><rect x="34" y="20" width="52" height="24"/></g><rect x="30" y="40" width="60" height="12" rx="4" fill="#fff" stroke="#e5e0d8" stroke-width="2"/>`,
 beret:`<ellipse cx="56" cy="38" rx="40" ry="13" fill="#9b1d2e" transform="rotate(-8 56 38)"/><path d="M56 26 v-8" stroke="#9b1d2e" stroke-width="4" stroke-linecap="round"/><g transform="translate(88 98) rotate(-30)"><rect x="-22" y="-7" width="44" height="14" rx="7" fill="#8a2d26"/><g fill="#e8c8b8"><circle cx="-12" cy="-2" r="1.6"/><circle cx="-2" cy="2" r="1.6"/><circle cx="8" cy="-3" r="1.6"/><circle cx="14" cy="2" r="1.4"/></g><path d="M22 0 h5" stroke="#d9c7a0" stroke-width="2"/></g>`,
 party:`<g transform="rotate(12 60 30)"><path d="M40 44 L60 0 L80 44 Z" fill="#7a5af8"/><path d="M48 26 L72 26 M44 36 L76 36" stroke="#f2b632" stroke-width="4"/><circle cx="60" cy="2" r="6" fill="#f2b632"/></g><g><rect x="14" y="20" width="5" height="5" fill="#c0263a" transform="rotate(20 16 22)"/><rect x="100" y="30" width="5" height="5" fill="#1f8a4c" transform="rotate(-20 102 32)"/><circle cx="22" cy="40" r="3" fill="#3b6cf5"/><circle cx="104" cy="14" r="3" fill="#c0263a"/><rect x="92" y="50" width="4" height="4" fill="#f2b632"/></g>`,
 crown:`<path d="M30 46 L32 14 L46 30 L60 6 L74 30 L88 14 L90 46 Z" fill="#f2b632" stroke="#c98d10" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="36" r="5" fill="#c0263a"/><circle cx="42" cy="40" r="4" fill="#1f8a4c"/><circle cx="78" cy="40" r="4" fill="#3b6cf5"/>`
};
const IN="#2a0e0a";
function mouth(m,f){
 const lip=f?"#b03548":"#3a1a10";
 return {
  smile:`<path d="M50 84 Q60 94 70 84" fill="none" stroke="${lip}" stroke-width="${f?4.5:3.5}" stroke-linecap="round"/>`,
  grin:`<path d="M46 82 Q60 98 74 82 Z" fill="${IN}" stroke="${f?lip:IN}" stroke-width="${f?3:1}" stroke-linejoin="round"/><path d="M48 83.5 H72 V86.5 H48Z" fill="#fff"/>`,
  laugh:`<path d="M46 80 Q60 102 74 80 Z" fill="${IN}" stroke="${f?lip:IN}" stroke-width="${f?3:1}" stroke-linejoin="round"/><path d="M52 92 Q60 86 68 92 Q60 98 52 92Z" fill="#f26b7a"/>`,
  tongue:`<path d="M48 83 Q60 92 72 83" fill="none" stroke="${lip}" stroke-width="${f?4.5:3.5}" stroke-linecap="round"/><path d="M56 87 Q60 98 66 87 Z" fill="#f26b7a"/>`
 }[m];
}
const EXTRA={
 shades:`<g><path d="M34 60 H56 Q56 74 45 74 Q34 74 34 60Z M64 60 H86 Q86 74 75 74 Q64 74 64 60Z" fill="#111" stroke="#f2b632" stroke-width="2"/><path d="M56 62 H64 M34 61 L26 58 M86 61 L94 58" stroke="#f2b632" stroke-width="2"/><path d="M38 63 l6 0" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M68 63 l6 0" stroke="#fff" stroke-width="2" opacity=".6"/></g>`,
 hoops:`<g fill="none" stroke="#f2b632" stroke-width="3"><circle cx="25" cy="86" r="7"/><circle cx="95" cy="86" r="7"/></g>`,
 clip:`<path d="M55 77 Q60 73 65 77" fill="none" stroke="#1d6fa3" stroke-width="3" stroke-linecap="round"/>`,
 stubble:`<path d="M34 86 Q60 112 86 86 Q80 100 60 102 Q40 100 34 86Z" fill="${H}" opacity=".35"/>`,
 mustache:`<path d="M60 80 Q50 76 42 82 Q48 86 60 82 Q72 86 78 82 Q70 76 60 80Z" fill="${H}"/>`,
 beard:`<path d="M30 80 Q34 110 60 108 Q86 110 90 80 Q84 98 72 96 Q60 100 48 96 Q36 98 30 80Z" fill="${H}"/>`,
 glasses:`<g fill="none" stroke="#c0263a" stroke-width="3"><circle cx="47" cy="66" r="10"/><circle cx="73" cy="66" r="10"/><path d="M57 66 H63"/></g>`,
 pearls:`<g fill="#fff" stroke="#e0dcd4" stroke-width="1">${[0,1,2,3,4,5,6,7,8].map(i=>`<circle cx="${36+i*6}" cy="${(110-0.4*(i-4)**2).toFixed(1)}" r="3.6"/>`).join("")}</g>`,
 oyster:`<g transform="translate(95 105) rotate(-10)"><path d="M-15 0 Q-14 12 0 13 Q14 12 15 0 Z" fill="#cfc6b8" stroke="#8f8674" stroke-width="1.5"/><path d="M-13 1 Q0 8 13 1" fill="#efe6d6"/><circle cx="0" cy="4" r="3" fill="#fff" stroke="#ddd" stroke-width="1"/><path d="M-15 0 Q-12 -14 0 -16 Q12 -14 15 0" fill="#bdb3a3" stroke="#8f8674" stroke-width="1.5"/><path d="M-8 -10 L-4 -2 M0 -14 L0 -3 M8 -10 L4 -2" stroke="#8f8674" stroke-width="1.2"/></g>`,
 ball:`<g transform="translate(96 104)"><circle r="13" fill="#fff" stroke="#333" stroke-width="1.5"/><path d="M0 -5 L5 -1 L3 5 L-3 5 L-5 -1 Z" fill="#222"/><path d="M0 -5 V-13 M5 -1 L12 -4 M3 5 L8 11 M-3 5 L-8 11 M-5 -1 L-12 -4" stroke="#333" stroke-width="1.3"/></g>`,
 bolt:`<g transform="translate(98 100) rotate(12)"><circle r="13" fill="#ffd23a" stroke="#1d2b22" stroke-width="2"/><path d="M2 -9 L-6 2 L-1 2 L-3 10 L6 -2 L1 -2 Z" fill="#1d2b22"/></g>`,
 hammer:`<g transform="translate(96 104) rotate(35)"><rect x="-2.5" y="-6" width="5" height="22" rx="2" fill="#b07a3a"/><rect x="-10" y="-12" width="20" height="8" rx="2" fill="#6d7680"/></g>`,
 pencil:`<g transform="translate(26 58) rotate(-70)"><rect x="-2" y="-12" width="4" height="20" fill="#f2b632"/><path d="M-2 8 L0 13 L2 8Z" fill="#3a2a1a"/></g>`,
 top:`<g transform="translate(92 98)"><path d="M-14 -2 L14 -2 L0 12Z" fill="#3b6cf5"/><ellipse cx="0" cy="-2" rx="14" ry="5" fill="#c0263a"/><rect x="-2" y="-12" width="4" height="10" fill="#555"/><path d="M-20 -8 q6 -4 12 -2 M18 -6 q-4 -4 -10 -4" stroke="#1f8a4c" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
 choco:`<g transform="translate(94 100)"><path d="M-14 -2 L-11 12 H11 L14 -2Z" fill="#c0263a"/><path d="M-12 -2 Q-12 -14 0 -14 Q12 -14 12 -2Z" fill="#4a2312"/><path d="M-6 -12 Q-4 -6 -7 -2 M2 -13 Q4 -7 1 -2" stroke="#2a120a" stroke-width="2" fill="none"/></g>`
};
function avatar(p){
 const ear=`<circle cx="26" cy="74" r="6" fill="${p.sk}"/><circle cx="94" cy="74" r="6" fill="${p.sk}"/>`;
 const hc=p.hc||H;
 const brows=p.f?`<path d="M40 57 Q47 53 53 56 M67 56 Q73 53 80 57" fill="none" stroke="${hc}" stroke-width="2.5" stroke-linecap="round"/>`:`<path d="M39 57 Q47 52 54 56 M66 56 Q73 52 81 57" fill="none" stroke="${hc}" stroke-width="${p.kid?3:4.5}" stroke-linecap="round"/>`;
 const eyes=`<circle cx="47" cy="66" r="4.5" fill="#160a06"/><circle cx="73" cy="66" r="4.5" fill="#160a06"/><circle cx="48.5" cy="64.5" r="1.6" fill="#fff"/><circle cx="74.5" cy="64.5" r="1.6" fill="#fff"/>`;
 const lashes=p.f?`<path d="M42 62 l-4 -3 M44 61 l-2 -4 M78 62 l4 -3 M76 61 l2 -4" stroke="#160a06" stroke-width="2" stroke-linecap="round"/>`:"";
 const nose=`<path d="M55 77 Q60 81 65 77" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2.5" stroke-linecap="round"/>`;
 const blush=`<circle cx="40" cy="80" r="6" fill="#ff7a8a" opacity=".25"/><circle cx="80" cy="80" r="6" fill="#ff7a8a" opacity=".25"/>`;
 const x=p.x||[];
 const face=x.includes("shades")?"":eyes+lashes;
 const below=["stubble","beard"].filter(k=>x.includes(k)).map(k=>EXTRA[k].replaceAll(H,hc)).join("");
 const tafia=x.includes("tafia")?`<g transform="translate(19 106) rotate(-8)"><path d="M-9 -10 L-7 12 H7 L9 -10Z" fill="rgba(255,255,255,.55)" stroke="#fff" stroke-width="2"/><path d="M-8 -2 L-7 11 H7 L8 -2Z" fill="#c8741e"/><rect x="-5" y="-4" width="6" height="6" rx="1" fill="#fff" opacity=".7"/><path d="M4 -14 A7 7 0 0 1 12 -6 Z" fill="#7cc04a" stroke="#4f8a2a" stroke-width="1.5"/><ellipse cx="0" cy="12" rx="10" ry="7" fill="${p.sk}"/></g>`:"";
 const above=x.filter(k=>k!=="stubble"&&k!=="beard"&&k!=="tafia").map(k=>EXTRA[k]).join("");
 return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="${p.bg}"/><ellipse cx="60" cy="112" rx="34" ry="12" fill="rgba(0,0,0,.08)"/>${HAIR_BACK[p.hb].replaceAll(H,hc)}${ear}<circle cx="60" cy="72" r="34" fill="${p.sk}"/>${(HAIR_FRONT[p.hb]||"").replaceAll(H,hc)}${blush}${brows}${face}${nose}${below}${mouth(p.m,p.f)}${above}${HATS[p.hat]}${tafia}</svg>`;
}


const ALL=[...P,GUEST,...ABS].map(p=>({...p}));
window.FAMILY=ALL.filter(p=>["Gérald","Renaude","Marie","Arnaud","Vanessa","Carole","Urbain"].includes(p.n));window.EXTRA_PEOPLE=[{n:"Matante Anne",f:1,bg:"#ffcf8a",sk:"#5c3520",hb:"crop",hat:"bandana",m:"grin",x:["hoops"]}];window.avatar=avatar;
})();
