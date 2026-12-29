/* '그림으로 보는 LLM' 글의 움직이는 그림. 그림이 들어갈 자리는 글 안의 id="llm-..." 이고, 모양은 assets/css/posts/llm-visual.css 에 있다 */
(function() {
const $=i=>document.getElementById('llm-'+i),N=['커피가','존나','맛있다','시끄럽다','비싸다','끝'],ID=[512,513,700,701,702,0];
const C=['#7a4326','#c2185b','#c2410c','#1f62a8','#6b4fa0','#55504d'];
const E=[[2,0,1],[0,3,1],[2,1,3],[1,1,3],[2,0,3]],P=[[0,1,0],[1,0,0],[0,0,1],[1,1,0],[0,1,1]];
const Q=[[0,1,0],[0,0,1],[0,0,0]],K=[[1,1,1],[1,1,0],[1,0,0]],V=[[1,0,2],[0,1,1],[1,2,0]];
const A=[[0,-1,0],[-1,0,1],[1,1,-1]],B=[[0,0,-1],[-1,1,1],[0,0,-1]];
const U=[[-.4,0,-.1],[.1,-.5,.5],[-.1,3.1,-3.1],[-.4,1.3,-1.3],[-.1,1.6,-1.6],[-.4,-3.4,3.8]];
const mul=(v,M)=>M[0].map((_,j)=>v.reduce((s,x,i)=>s+x*M[i][j],0)),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),add=(a,b)=>a.map((x,i)=>x+b[i]);
const sm=z=>{const m=Math.max(...z),e=z.map(x=>Math.exp(x-m)),s=e.reduce((a,b)=>a+b);return e.map(x=>x/s)};
const run=seq=>{const X=seq.map((t,i)=>add(E[t],P[i])),q=X.map(x=>mul(x,Q)),k=X.map(x=>mul(x,K)),v=X.map(x=>mul(x,V));
 return X.map((x,i)=>{const s=k.slice(0,i+1).map(r=>dot(r,q[i])),a=sm(s.map(z=>z/Math.sqrt(3))),c=a.reduce((c,w,j)=>add(c,v[j].map(z=>z*w)),[0,0,0]),y=add(x,c),h=mul(y,A),r=h.map(z=>Math.max(0,z)),o=mul(r,B),z=add(y,o),sc=U.map(u=>dot(u,z));return{x,q:q[i],k:k[i],v:v[i],s,a,c,y,h,r,o,z,sc}})};
const f=x=>{const r=Math.round(x*100)/100;return(Number.isInteger(r)?String(r):r.toFixed(2)).replace('-','−')},pc=x=>x>0&&x<.005?'1% 미만':Math.round(x*100)+'%';
const w=t=>`<span class="w" style="background:${C[t]}">${N[t]}</span>`,vec=(v,c='',h=()=>'')=>`<span class="v ${c}">${v.map((x,i)=>`<i class="${h(i)}">${f(x)}</i>`).join('')}</span>`;
const bars=(ts,ps)=>ts.map((t,i)=>`<div class="bar">${w(t)}<u><s style="width:${ps[i]*100}%;background:${C[t]}"></s></u><b>${pc(ps[i]).replace(' 미만','↓')}</b></div>`).join('');
const press=(id,labels,cb,on=0)=>{const el=$(id);el.innerHTML=labels.map((l,i)=>`<button data-i="${i}" aria-pressed="${i===on}">${l}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;[...el.children].forEach(x=>x.setAttribute('aria-pressed',x===b));cb(+b.dataset.i)};cb(on)};
const R=run([0,1]),R3=run([0,1,2]),L=R[1];


// 기계
const ST=[['번호와 벡터','단어를 번호로 바꾸고, 번호로 숫자 묶음(벡터)을 꺼내요.',`(${E[1].join(', ')})`],['위치 더하기','몇 번째 단어인지 알려 주는 숫자를 더해요.',`(${L.x.join(', ')})`],['어텐션','“존나”가 앞의 “커피가”를 돌아보고 정보를 섞어 와요.',`(${L.y.map(f).join(', ')})`],['피드포워드','섞인 벡터를 혼자서 한 번 더 다듬어요.',`(${L.z.map(f).join(', ')})`],['확률','모든 후보 단어와 비교해 확률을 내요.','맛있다 '+pc(sm(L.sc)[2])]];
const hero=n=>{const chip=(x,y,t,W)=>`<rect x="${x}" y="${y}" width="${W}" height="34" rx="9" fill="${C[t]}" stroke="#fff" stroke-width="1.5"/><text x="${x+W/2}" y="${y+23}" text-anchor="middle" font-size="17" style="fill:#fff">${N[t]}</text>`;
$('hero').innerHTML=`<svg viewBox="0 0 520 520" role="img" aria-label="커피가 존나를 넣으면 다섯 단계를 거쳐 맛있다가 나오는 에스프레소 기계 그림">
<defs><linearGradient id="llm-g" x1="0" x2="1"><stop offset="0" stop-color="#ff8a5c"/><stop offset="1" stop-color="#e8471c"/></linearGradient></defs>
<ellipse cx="260" cy="500" rx="235" ry="14" fill="#180a05"/>
${chip(160,8,0,84)}${chip(256,20,1,70)}
<path d="M140 62H380L346 104H174Z" fill="#f4dfd0"/><path d="M300 62H380L346 104H300Z" fill="#d9b9a5"/>
<path d="M66 128Q66 102 92 102H428Q454 102 454 128V372H66Z" fill="url(#llm-g)"/><path d="M412 102H428Q454 102 454 128V372H412Z" fill="#b9340f"/><path d="M82 128Q82 116 94 116H400" fill="none" stroke="#ffc2a8" stroke-width="4" stroke-linecap="round"/>
<path d="M66 372H140V478H66ZM380 372H454V478H380Z" fill="#b9340f"/><rect x="48" y="474" width="424" height="22" rx="8" fill="#f4dfd0"/><rect x="48" y="486" width="424" height="10" rx="5" fill="#d9b9a5"/>
${ST.map((s,i)=>{const y=130+i*46,on=i<n,now=i===n-1;return`<rect x="90" y="${y}" width="306" height="38" rx="10" fill="${on?'#fff':'#8f2a0c'}" ${now?'stroke="#2b140c" stroke-width="4"':''}/><text x="104" y="${y+25}" font-size="17" style="fill:${on?'#2b140c':'#ffd9c9'}">${s[0]}</text><text x="384" y="${y+25}" text-anchor="end" font-size="16" style="fill:${on?'#b9340f':'#8f2a0c'}">${on?s[2]:''}</text><circle cx="433" cy="${y+19}" r="8" fill="${on?'#fff':'#7d240a'}"/>`}).join('')}
<path d="M226 372H294V384Q294 394 284 394H236Q226 394 226 384Z" fill="#f4dfd0"/><path d="M262 372H294V384Q294 394 284 394H262Z" fill="#d9b9a5"/>
${n>4?`<rect x="255" y="394" width="10" height="26" fill="${C[2]}"/>`:''}
<path d="M322 424q34-2 30 20t-40 16" fill="none" stroke="#fff" stroke-width="9"/><path d="M194 412H326L316 456Q312 472 296 472H224Q208 472 204 456Z" fill="#fff"/><path d="M286 412H326L316 456Q312 472 296 472H274Z" fill="#ecd3c4"/>
${n>4?`<text x="258" y="450" text-anchor="middle" font-size="25" style="fill:${C[2]}">맛있다</text>`:''}</svg>`;
$('hcap').innerHTML=n?`<b>${ST[n-1][0]}.</b> ${ST[n-1][1]}`:'';};
hero(5);$('hcap').textContent='버튼을 누르면 한 단계씩 다시 보여 줘요. 창에 보이는 숫자는 “존나”의 벡터예요.';
$('brew').onclick=()=>{$('brew').disabled=true;let n=0;const t=()=>{hero(n);if(n++<5)setTimeout(t,n===1?400:1700);else $('brew').disabled=false};t()};

// 임베딩
let es=0;const drawE=()=>{$('et').innerHTML=E.map((e,t)=>`<button data-t="${t}" class="${t===es?'on':''}" aria-pressed="${t===es}"><b>${ID[t]}</b><span>${w(t)}</span>${vec(e)}</button>`).join('');$('ec').innerHTML=`${w(es)} → ${ID[es]}번 칸을 열기 → <strong>(${E[es].join(', ')})</strong><br><span class="note">다른 줄을 눌러 보세요. ${ID[es]}이라는 숫자 자체는 계산에 들어가지 않아요.</span>`};
$('et').onclick=e=>{const b=e.target.closest('button');if(b){es=+b.dataset.t;drawE();$('et').children[es].focus()}};drawE();

// 위치
let or=[0,1];const drawP=()=>{$('pf').innerHTML=or.map((t,i)=>`<div class="eq"><span><span class="lab">${i+1}번째</span>${w(t)}</span><span><span class="lab">단어</span>${vec(E[t])}</span><b>+</b><span><span class="lab">위치</span>${vec(P[i])}</span><b>=</b><span><span class="lab">합</span>${vec(add(E[t],P[i]),'',()=>'b')}</span></div>`).join('')};
$('swap').onclick=()=>{or.reverse();drawP()};drawP();

// 행렬 곱
const M=[['질문 Q',Q,[1]],['이름표 K',K,[0,1]],['내용물 V',V,[0,1]]];let mi=2,ms=1;
const drawM=()=>{const[nm,W,ts]=M[mi],X=ts.map(t=>R[t].x),O=X.map(x=>mul(x,W)),tot=ts.length*3,cur=Math.min(ms,tot)-1,r=Math.floor(cur/3),c=cur%3;
const g=(a,h)=>`<span class="m">${a.map((row,i)=>`<span class="r">${row.map((x,j)=>h(x,i,j)).join('')}</span>`).join('')}</span>`;
$('mm').innerHTML=`<span><span class="lab">${ts.map(t=>N[t]).join(', ')}</span>${g(X,(x,i)=>`<i class="${i===r?'a':''}">${x}</i>`)}</span><b>×</b><span><span class="lab">가중치 행렬</span>${g(W,(x,i,j)=>`<i class="${j===c?'a':''}">${x}</i>`)}</span><b>=</b><span><span class="lab">${nm}</span>${g(O,(x,i,j)=>i*3+j<=cur?`<i class="${i===r&&j===c?'b':''}">${x}</i>`:'<i class="q">?</i>')}</span>`;
$('mc').innerHTML=`<span class="note">${w(ts[r])} 가로줄과 행렬의 ${c+1}번째 세로줄이 만나요.</span><br>${X[r].map((x,i)=>`${x}×${W[i][c]}`).join(' + ')} = <strong>${O[r][c]}</strong>`;
$('mp').disabled=cur===0;$('mn').disabled=$('ma').disabled=cur===tot-1};
$('mn').onclick=()=>{ms++;drawM()};$('mp').onclick=()=>{ms--;drawM()};$('ma').onclick=()=>{ms=M[mi][2].length*3;drawM()};
press('mt',M.map(m=>m[0]),i=>{mi=i;ms=1;drawM()},0);

// 비교
press('lb',[0,1,2].map(t=>N[t]),i=>{const o=R3[i],cx=[70,230,390],y=46;
$('lf').innerHTML=`<svg viewBox="0 0 460 170" role="img" aria-label="${N[i]}가 각 단어를 보는 비율">${[0,1,2].map(j=>{if(j>i)return'';const p=o.a[j],W=3+p*22,x=cx[j],z=cx[i];return j===i?`<path d="M${x-22} ${y+18}C${x-52} ${y+80} ${x+52} ${y+80} ${x+22} ${y+18}" fill="none" stroke="${C[j]}" stroke-width="${W}"/><text x="${x}" y="${y+100}" text-anchor="middle" font-size="19">${pc(p)}</text>`:`<path d="M${z} ${y+18}Q${(x+z)/2} ${y+(i-j)*62+26} ${x} ${y+18}" fill="none" stroke="${C[j]}" stroke-width="${W}"/><text x="${x-18}" y="${y+62}" text-anchor="end" font-size="19">${pc(p)}</text>`}).join('')}${[0,1,2].map(j=>`<g opacity="${j>i?.3:1}"><rect x="${cx[j]-48}" y="${y-20}" width="96" height="42" rx="11" fill="${C[j]}"/><text x="${cx[j]}" y="${y+7}" text-anchor="middle" font-size="19" style="fill:#fff">${N[j]}</text></g>${j>i?`<text x="${cx[j]}" y="${y+48}" text-anchor="middle" font-size="15" style="fill:var(--dim)">아직 못 봐요</text>`:''}`).join('')}</svg>
<div class="calc sum">${o.s.map((s,j)=>`<div>${w(j)} <span style="white-space:nowrap">${o.q.map((q,d)=>`${q}×${R3[j].k[d]}`).join(' + ')} = <b>${s}점</b></span> → <strong>${pc(o.a[j])}</strong></div>`).join('')}<span class="note">곱셈의 앞 숫자는 ${N[i]}의 질문 Q (${o.q.join(', ')}), 뒤 숫자는 각 단어의 이름표 K예요.</span></div>`},1);

// 섞기
{const pa=R[0].v.map(x=>x*L.a[0]),pb=L.v.map(x=>x*L.a[1]),s=26,b=250;
$('xf').innerHTML=`<svg viewBox="0 0 460 300" role="img" aria-label="세 칸마다 커피가의 내용물, 존나의 내용물, 원래 존나 벡터가 쌓인 막대">${[0,1,2].map(d=>{const x=120+d*118;let y=b;const seg=(v,c,l,o)=>{const h=v*s;y-=h;return`<rect x="${x}" y="${y}" width="82" height="${h}" fill="${c}" ${o?'fill-opacity=".45"':''}/>${h>17?`<text x="${x+41}" y="${y+h/2+5}" text-anchor="middle" font-size="15" style="fill:${o?'var(--ink)':'#fff'}">${f(v)}</text>`:''}`};
return seg(L.x[d],C[1],'',1)+seg(pb[d],C[1])+seg(pa[d],C[0])+`<text x="${x+41}" y="${y-9}" text-anchor="middle" font-size="20">${f(L.y[d])}</text><text x="${x+41}" y="${b+24}" text-anchor="middle" font-size="15" style="fill:var(--dim)">${d+1}번째 칸</text>`}).join('')}
${(()=>{const y0=b-L.x[0]*s/2+5,y1=b-(L.x[0]+pb[0]/2)*s+5,y2=b-(L.x[0]+pb[0]+pa[0]/2)*s+5;return[[y0,'원래 존나'],[y1-2,'존나 24%'],[y2-6,'커피가 76%']].map(a=>`<text x="110" y="${a[0]}" text-anchor="end" font-size="15">${a[1]}</text>`).join('')})()}</svg>
<div class="calc">첫 칸만 풀어 쓰면<br>${R[0].v[0]}×${L.a[0].toFixed(2)} + ${L.v[0]}×${L.a[1].toFixed(2)} = ${f(L.c[0])}<br>${f(L.c[0])} + 원래 ${L.x[0]} = <strong>${f(L.y[0])}</strong></div>`}

// 피드포워드
press('fb',[0,1].map(t=>N[t]),i=>{const o=R[i],X=[46,196,300,424],Y=[70,150,230];
const ln=(M,x1,x2)=>M.map((r,a)=>r.map((v,b)=>v?`<line x1="${x1}" y1="${Y[a]}" x2="${x2}" y2="${Y[b]}" stroke="var(--ink)" stroke-width="2.5" ${v<0?'stroke-dasharray="3 6"':''}/>`:'').join('')).join('');
const nd=(x,v,c,t)=>v.map((z,a)=>`<rect x="${x-34}" y="${Y[a]-20}" width="68" height="40" rx="10" fill="${c(z,a)}"/><text x="${x}" y="${Y[a]+6}" text-anchor="middle" font-size="17" style="fill:${t(z,a)}">${f(z)}</text>`).join('');
const cell=()=>'var(--cell)',ink=()=>'var(--ink)';
$('ff').innerHTML=`<svg viewBox="0 0 470 270" role="img" aria-label="피드포워드 계산 그림">${ln(A,80,162)}${Y.map(y=>`<path d="M230 ${y}H260" stroke="var(--ink)" stroke-width="2.5"/>`).join('')}${ln(B,334,390)}
${nd(X[0],o.y,()=>C[i],()=>'#fff')}${nd(X[1],o.h,cell,z=>z<0?'var(--hot)':'var(--ink)')}${nd(X[2],o.r,(z,a)=>o.h[a]<0?'var(--off)':'var(--cell)',(z,a)=>o.h[a]<0?'var(--bg)':'var(--ink)')}${nd(X[3],o.o,cell,ink)}
${['들어온 벡터','곱한 결과','음수 끄기','고칠 양'].map((t,a)=>`<text x="${X[a]}" y="30" text-anchor="middle" font-size="14" style="fill:var(--dim)">${t}</text>`).join('')}</svg>
<div class="calc sum"><div class="eq"><span><span class="lab">들어온 벡터</span>${vec(o.y)}</span><b>+</b><span><span class="lab">고칠 양</span>${vec(o.o)}</span><b>=</b><span><span class="lab">다듬은 ${N[i]}</span>${vec(o.z,'',()=>'b')}</span></div></div>`},1);

// 층
$('sz').innerHTML=[['여기 있는 모델',1,3,'93개'],['GPT-2 (가장 작은 것)',12,768,'약 1억 2,400만 개'],['GPT-3',96,12288,'1,750억 개']].map(a=>`<figure><div class="dots" style="width:${a[1]*3+1}px;height:${a[1]*3+1}px"></div><figcaption><b>${a[0]}</b><br>${a[1]}층, 층마다 머리 ${a[1]}개<br>벡터 ${a[2].toLocaleString()}칸<br>배우는 숫자 ${a[3]}</figcaption></figure>`).join('');

// 한 칸씩 계산: 줄 {l 이름, v 값, t 새 묶음, g 처음부터 보임}, 단계 {o:[줄,칸], a:강조, c:식}
const by=(id,LN,SP)=>{let n=1;const el=$(id);el.innerHTML='<div></div><div class="dock"><div class="calc" aria-live="polite"></div><div class="btns"><button>이전 칸</button><button class="go">다음 칸</button><button>모두 채우기</button></div></div>';
const box=el.children[0],[cap,bt]=el.children[1].children,go=()=>{d();box.querySelector('.b').scrollIntoView({block:'nearest'})},[p,x,a]=bt.children,d=()=>{const now=SP[n-1],seen=new Set(SP.slice(0,n).map(q=>q.o+'')),hi=new Set(now.a.map(String));
box.innerHTML=LN.map((q,i)=>`<div class="ln ${q.t?'t':''}"><span>${q.l}</span><span class="v ${q.v.length>3?'six':''}">${q.v.map((z,j)=>q.h?`<i class="w" style="background:${C[j]};font-size:clamp(10.5px,2.9vw,13px);letter-spacing:-.04em">${N[j]}</i>`:q.g||seen.has(i+','+j)?`<i class="${now.o+''===i+','+j?'b':hi.has(i+','+j)?'a':''}">${typeof z==='string'?z:f(z)}</i>`:'<i class="q">?</i>').join('')}</span></div>`).join('');
cap.innerHTML=`<span class="note">${now.n}</span><br>${now.c}`;p.disabled=n===1;x.disabled=a.disabled=n===SP.length};
p.onclick=()=>{n--;go()};x.onclick=()=>{n++;go()};a.onclick=()=>{n=SP.length;go()};d()};
const D=[0,1,2],pr=x=>x<0?`(${f(x)})`:f(x),big=x=>`<strong>${f(x)}</strong>`,nth=d=>`${d+1}번째 칸`;
by('h1',[0,1].flatMap(t=>[{l:w(t),v:E[t],g:1,t},{l:`+ ${t+1}번째 자리`,v:P[t],g:1},{l:'= 합',v:R[t].x}]),[0,1].flatMap(t=>D.map(d=>({o:[t*3+2,d],a:[[t*3,d],[t*3+1,d]],n:`${N[t]}의 ${nth(d)}끼리 더해요.`,c:`${E[t][d]} + ${P[t][d]} = ${big(R[t].x[d])}`}))));
{const e=L.s.map(x=>Math.exp(x/Math.sqrt(3))),S=e[0]+e[1],LN=[],SP=[];
[0,1].forEach(t=>{const b=t*4,m=R[t].k.map((k,d)=>k*L.q[d]);LN.push({l:'존나의 질문 Q',v:L.q,g:1,t},{l:`× ${w(t)} 이름표 K`,v:R[t].k,g:1},{l:'= 곱한 값',v:m},{l:'모두 더한 점수',v:[L.s[t]]});
D.forEach(d=>SP.push({o:[b+2,d],a:[[b,d],[b+1,d]],n:`${nth(d)}끼리 곱해요.`,c:`${L.q[d]}×${R[t].k[d]} = ${big(m[d])}`}));SP.push({o:[b+3,0],a:D.map(d=>[b+2,d]),n:'세 칸을 더하면 점수예요.',c:`${m.join(' + ')} = ${big(L.s[t])}`})});
LN.push({l:'점수 ÷ √3 <span class="note">(커피가, 존나)</span>',v:L.s.map(x=>x/Math.sqrt(3)),t:1},{l:'e를 그만큼 거듭제곱',v:e.map(x=>String(Math.round(x)))},{l:'합으로 나눈 비율',v:L.a.map(pc)});
[0,1].forEach(t=>SP.push({o:[8,t],a:[[t*4+3,0]],n:'√3은 약 1.73이에요.',c:`${L.s[t]} ÷ 1.73 ≈ ${big(L.s[t]/Math.sqrt(3))}`}));
[0,1].forEach(t=>SP.push({o:[9,t],a:[[8,t]],n:'e는 약 2.718이에요. 점수 차이가 더 크게 벌어지고, 모두 0보다 큰 수가 돼요.',c:`e<sup>${f(L.s[t]/Math.sqrt(3))}</sup> ≈ <strong>${Math.round(e[t])}</strong>`}));
[0,1].forEach(t=>SP.push({o:[10,t],a:[[9,0],[9,1]],n:'둘을 합친 것 중 얼마인지 보면 비율이에요.',c:`${Math.round(e[t])} ÷ (${Math.round(e[0])} + ${Math.round(e[1])}) ≈ <strong>${pc(L.a[t])}</strong>`}));by('h2',LN,SP)}
{const s=[0,1].map(t=>R[t].v.map(x=>x*L.a[t])),A2=L.a.map(x=>x.toFixed(2)),LN=[],SP=[];
[0,1].forEach(t=>{LN.push({l:`${w(t)} 내용물 V`,v:R[t].v,g:1,t},{l:`× ${A2[t]}`,v:s[t]});D.forEach(d=>SP.push({o:[t*2+1,d],a:[[t*2,d]],n:`${N[t]}를 ${pc(L.a[t])} 봤으니 그만큼만 가져와요.`,c:`${R[t].v[d]}×${A2[t]} = ${big(s[t][d])}`}))});
LN.push({l:'둘을 더해 섞기',v:L.c,t:1},{l:'+ 원래 존나',v:L.x,g:1},{l:'= 새 존나',v:L.y});
D.forEach(d=>SP.push({o:[4,d],a:[[1,d],[3,d]],n:`커피가 몫과 존나 몫의 ${nth(d)}을 더해요.`,c:`${f(s[0][d])} + ${f(s[1][d])} = ${big(L.c[d])}`}));
D.forEach(d=>SP.push({o:[6,d],a:[[4,d],[5,d]],n:'원래 벡터를 다시 더해요.',c:`${f(L.c[d])} + ${L.x[d]} = ${big(L.y[d])}`}));by('h3',LN,SP)}
{const mr=(M,n)=>M.map((v,i)=>({l:i?'':n,v,g:1})),LN=[{l:'들어온 존나',v:L.y,g:1},...mr(A,'× 첫째 행렬'),{l:'= 곱한 결과',v:L.h},{l:'음수를 0으로',v:L.r},...mr(B,'× 둘째 행렬').map((q,i)=>({...q,t:!i})),{l:'= 고칠 양',v:L.o},{l:'들어온 존나',v:L.y,g:1,t:1},{l:'= 다듬은 존나',v:L.z}],SP=[];
const mc=(v,M,d)=>v.map((x,i)=>`${pr(x)}×${pr(M[i][d])}`).join(' + '),col=(k,d)=>D.map(i=>[k+i,d]),rw=k=>D.map(i=>[k,i]);
D.forEach(d=>SP.push({o:[4,d],a:[...rw(0),...col(1,d)],n:`가로줄과 행렬의 ${d+1}번째 세로줄을 짝지어 곱하고 더해요.`,c:`${mc(L.y,A,d)} = ${big(L.h[d])}`}));
D.forEach(d=>SP.push({o:[5,d],a:[[4,d]],n:L.h[d]<0?'0보다 작으니 꺼요.':'0보다 크니 그대로 둬요.',c:`${f(L.h[d])} → ${big(L.r[d])}`}));
D.forEach(d=>SP.push({o:[9,d],a:[...rw(5),...col(6,d)],n:`이번에는 둘째 행렬의 ${d+1}번째 세로줄이에요.`,c:`${mc(L.r,B,d)} = ${big(L.o[d])}`}));
D.forEach(d=>SP.push({o:[11,d],a:[[9,d],[10,d]],n:'들어온 벡터에 고칠 양을 더해요.',c:`${f(L.y[d])} + ${pr(L.o[d])} = ${big(L.z[d])}`}));by('h4',LN,SP)}
{const m=L.z.map((x,d)=>x*U[2][d]),e=L.sc.map(Math.exp),S=e.reduce((a,b)=>a+b),p=sm(L.sc),o1=x=>x.toFixed(1).replace('-','−'),six=[0,1,2,3,4,5],SP=[];
const LN=[{l:'다듬은 존나',v:L.z,g:1},{l:`× 후보 ${w(2)}`,v:U[2],g:1},{l:'= 곱한 값',v:m},{l:'모두 더한 점수',v:[L.sc[2]]},{l:'모든 후보',v:six,h:1,t:1},{l:'점수',v:L.sc},{l:'e를 거듭제곱',v:e.map(o1)},{l:'확률',v:p.map(pc)}];
D.forEach(d=>SP.push({o:[2,d],a:[[0,d],[1,d]],n:`${nth(d)}끼리 곱해요.`,c:`${f(L.z[d])}×${pr(U[2][d])} = ${big(m[d])}`}));SP.push({o:[3,0],a:D.map(d=>[2,d]),n:'더하면 맛있다의 점수예요.',c:`${m.map(pr).join(' + ')} = ${big(L.sc[2])}`});
six.forEach(t=>SP.push({o:[5,t],a:D.map(d=>[0,d]),n:`${w(t)} 후보 벡터 (${U[t].map(f).join(', ')})와 곱해서 더해요.`,c:`${L.z.map((x,d)=>`${f(x)}×${pr(U[t][d])}`).join(' + ')} = ${big(L.sc[t])}`}));
six.forEach(t=>SP.push({o:[6,t],a:[[5,t]],n:'점수를 0보다 큰 수로 바꿔요.',c:`e<sup>${f(L.sc[t])}</sup> ≈ <strong>${o1(e[t])}</strong>`}));
six.forEach(t=>SP.push({o:[7,t],a:six.map(j=>[6,j]),n:`여섯 개를 모두 더하면 ${o1(S)}이에요.`,c:`${o1(e[t])} ÷ ${o1(S)} ≈ <strong>${pc(p[t])}</strong>`}));by('h5',LN,SP)}

// 확률
$('ps').innerHTML=`<div class="eq"><span><span class="lab">문맥이 담긴 ${N[1]}</span>${vec(L.z)}</span><b>·</b><span><span class="lab">후보 ${N[2]}</span>${vec(U[2])}</span><b>=</b><span><span class="lab">점수</span>${vec([L.sc[2]],'',()=>'b')}</span></div><p class="note" style="margin-bottom:14px">가운데 점은 같은 칸끼리 곱해서 모두 더한다는 뜻이에요. 나머지 후보도 똑같이 점수를 낸 뒤 확률로 바꾸면</p>`;
const drawT=()=>{const T=+$('temp').value;$('tv').textContent=T.toFixed(1)+(T<.6?' (안전하게)':T>1.6?' (엉뚱하게)':'');$('pb').innerHTML=bars([0,1,2,3,4,5],sm(L.sc.map(x=>x/T)))};$('temp').oninput=drawT;drawT();

// 생성
let gq=[0,1],done=false;const drawG=()=>{const p=sm(run(gq).at(-1).sc);$('gs').innerHTML=gq.map(w).join('')+(done?w(5):'<span class="hole">?</span>');$('gb').innerHTML=done?`<p>${gq.length>=5&&!done.end?'이 작은 모델은 다섯 단어까지만 쓸 수 있어서 여기서 멈춰요.':'“끝”이 뽑혀서 멈췄어요. 다시 시작하면 다른 문장이 나올 수도 있어요.'}</p>`:bars([0,1,2,3,4,5],p);$('gn').disabled=!!done};
$('gn').onclick=()=>{const p=sm(run(gq).at(-1).sc);let r=Math.random(),t=0;while(t<5&&(r-=p[t])>0)t++;if(t===5)done={end:true};else{gq.push(t);if(gq.length>=5)done={end:false}}drawG()};
$('gr').onclick=()=>{gq=[0,1];done=false;drawG()};drawG();

// 학습: 벡터 2칸, 진짜 경사하강
const TW=['커피가','녹차가','음악이','존나','맛있다','시끄럽다','끝'],TC=[C[0],'#3f7d3a',C[3],C[1],C[2],'#0f6f86',C[5]],TS=[[0,3,4,6],[1,3,4,6],[0,4,6],[1,4,6],[2,3,5,6],[2,5,6]],H=6;
let tp,tn,lh,tr,job=0,last=null;
const init=()=>{let s=88;const r=()=>{s=(s*1664525+1013904223)>>>0;return s/2**32*2-1};tp=Array.from({length:14+6+12+12+6+12+14},()=>r()*.8);for(let i=0;i<14;i++)tp[i]=r()*1.6;tn=0;last=null;lh=[loss(tp)];tr=[[tp[0],tp[1]]]};
const fw=(p,q)=>{const m=(v,o)=>[v[0]*p[o]+v[1]*p[o+2],v[0]*p[o+1]+v[1]*p[o+3]],x=q.map((t,i)=>[p[2*t]+p[14+2*i],p[2*t+1]+p[15+2*i]]),k=x.map(v=>m(v,24)),v=x.map(z=>m(z,28));
 return x.map((xi,i)=>{const u=m(xi,20),a=sm(k.slice(0,i+1).map(z=>dot(z,u)/Math.SQRT2)),y=[...xi];a.forEach((c,j)=>{y[0]+=c*v[j][0];y[1]+=c*v[j][1]});const z=[...y];for(let h=0;h<H;h++){const e=Math.max(0,y[0]*p[32+h]+y[1]*p[38+h]+p[44+h]);z[0]+=e*p[50+2*h];z[1]+=e*p[51+2*h]}return sm(TW.map((_,t)=>z[0]*p[62+2*t]+z[1]*p[63+2*t]))})};
const loss=p=>{let l=0,n=0;for(const s of TS)fw(p,s.slice(0,-1)).forEach((o,i)=>{l-=Math.log(o[s[i+1]]+1e-12);n++});return l/n};
const step=()=>{const g=tp.map((v,i)=>{tp[i]=v+1e-4;const a=loss(tp);tp[i]=v-1e-4;const b=loss(tp);tp[i]=v;return(a-b)/2e-4}),c=.15*Math.min(1,2/Math.hypot(...g));last={a:[tp[0],tp[1]],g:[g[0],g[1]],c};g.forEach((x,i)=>tp[i]-=c*x);tn++;lh.push(loss(tp));tr.push([tp[0],tp[1]])};
const drawL=()=>{const R=3,X=x=>150+x*140/R,Y=y=>150-y*140/R;
$('tm').innerHTML=`<rect width="300" height="300" rx="14" fill="var(--cell)"/><path d="M10 150H290M150 10V290" stroke="var(--line)" stroke-width="1.5"/><polyline points="${tr.map(t=>X(t[0]).toFixed(1)+','+Y(t[1]).toFixed(1)).join(' ')}" fill="none" stroke="${TC[0]}" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>`+(()=>{const pt=[0,1,2,3,4,5].map(t=>({t,x:X(tp[2*t]),y:Y(tp[2*t+1])})),bx=[];return pt.map(o=>{const wd=TW[o.t].length*15+4,opts=[[o.x+11,o.y-9],[o.x-11-wd,o.y-9],[o.x-wd/2,o.y-30],[o.x-wd/2,o.y+11],[o.x+11,o.y+8],[o.x-11-wd,o.y+8],[o.x+11,o.y-28],[o.x-11-wd,o.y-28]].filter(q=>q[0]>2&&q[0]+wd<298&&q[1]>2&&q[1]<278);const cost=q=>bx.reduce((s,b)=>s+Math.max(0,Math.min(q[0]+wd,b[0]+b[2])-Math.max(q[0],b[0]))*Math.max(0,Math.min(q[1]+19,b[1]+19)-Math.max(q[1],b[1])),0)+pt.filter(z=>z!==o&&z.x>q[0]-7&&z.x<q[0]+wd+7&&z.y>q[1]-7&&z.y<q[1]+26).length*60;const q=opts.sort((a,b)=>cost(a)-cost(b))[0]||[o.x+11,o.y-9];bx.push([q[0],q[1],wd]);return`<circle cx="${o.x}" cy="${o.y}" r="7" fill="${TC[o.t]}"/><text x="${q[0]}" y="${q[1]+15}" font-size="15">${TW[o.t]}</text>`}).join('')})();
const f3=x=>x.toFixed(3).replace('-','−'),v3=(v,c='')=>`<span class="v">${v.map(x=>`<i class="${c}">${f3(x)}</i>`).join('')}</span>`;
$('h6').innerHTML=last?[['전 자리',v3(last.a)],['기울기',v3(last.g)],[`× 보폭 ${f3(last.c)}`,v3(last.g.map(x=>x*last.c))],['빼면 새 자리',v3([tp[0],tp[1]],'b')]].map(a=>`<div class="ln"><span>${a[0]}</span>${a[1]}</div>`).join('')+`<div class="calc"><span class="note">${tn}번째 학습, 첫 번째 칸</span><br>${f3(last.a[0])} − ${last.g[0]<0?`(${f3(last.g[0])})`:f3(last.g[0])}×${f3(last.c)} ≈ <strong>${f3(tp[0])}</strong><br><span class="note">기울기는 이 숫자를 키울 때 벌점이 얼마나 빨리 느는지예요. ${last.g[0]<0?'지금은 음수라 숫자를 키워야 벌점이 줄어요.':'지금은 양수라 숫자를 줄여야 벌점이 줄어요.'}</span></div>`:`<div class="ln"><span>지금 자리</span>${v3([tp[0],tp[1]])}</div><p class="note">위에서 “1번”을 누르면 새 자리를 구하는 계산이 여기에 나와요.</p>`;
const mx=Math.max(300,tn);$('tl').textContent=`벌점 ${lh.at(-1).toFixed(2)} (${tn}번 학습)`;
$('tc').innerHTML=`<rect width="300" height="150" rx="14" fill="var(--cell)"/><path d="M16 134H284" stroke="var(--line)" stroke-width="1.5"/><polyline points="${lh.map((l,i)=>(16+i/mx*264).toFixed(1)+','+(134-Math.min(2.8,l)/2.8*118).toFixed(1)).join(' ')}" fill="none" stroke="var(--hot)" stroke-width="3.5" stroke-linejoin="round"/><circle cx="${16+tn/mx*264}" cy="${134-Math.min(2.8,lh.at(-1))/2.8*118}" r="6" fill="var(--hot)"/>`;
const p=fw(tp,[0,3])[1];$('tp').innerHTML=[4,5,3,6].map(t=>`<div class="bar"><span class="w" style="background:${TC[t]}">${TW[t]}</span><u><s style="transition:none;width:${p[t]*100}%;background:${TC[t]}"></s></u><b>${Math.round(p[t]*100)}%</b></div>`).join('')};
const stop=()=>{job++;$('t300').disabled=$('t1').disabled=false};
$('t1').onclick=()=>{step();drawL()};$('t0').onclick=()=>{stop();init();drawL()};
$('t300').onclick=()=>{const me=++job;let left=300;$('t300').disabled=$('t1').disabled=true;const go=()=>{if(me!==job)return;const k=tn<60?1:3;for(let i=0;i<k&&left>0;i++,left--)step();drawL();left>0?requestAnimationFrame(go):stop()};go()};
init();step();drawL();
})();
