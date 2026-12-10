const app=document.querySelector('#app');
const state=JSON.parse(localStorage.getItem('ninna-save'))||{week:8,name:'Ana',energy:72,mood:68,health:84,nuts:55,steps:3200,done:[],started:false};
const save=()=>localStorage.setItem('ninna-save',JSON.stringify(state));
const clamp=(n)=>Math.max(0,Math.min(100,n));
const trimester=()=>state.week<=13?'1º trimestre':state.week<=27?'2º trimestre':'3º trimestre';
const babySize=()=>state.week<10?'Uma sementinha':state.week<16?'Um limão':state.week<24?'Uma manga':state.week<32?'Um abacaxi':'Quase chegando';

function startScreen(){
 app.innerHTML=`<section class="start-screen"><div class="start-copy"><div class="brand-mark">N</div><p class="eyebrow">Sua história começa aqui</p><h1>Pequenos passos,<br>grande amor.</h1><p>Acompanhe uma jornada realista pela gestação, cuidando da saúde, fazendo escolhas e se preparando para o nascimento.</p><label>Como você gostaria de ser chamada?</label><input class="name-input" id="name" value="${state.name}" maxlength="18"><div class="timeline"><div class="trimester active">1º trimestre</div><div class="trimester">2º trimestre</div><div class="trimester">3º trimestre</div></div><div class="start-actions"><button class="primary" id="begin">Começar jornada</button></div></div><div class="start-art"><div class="sun"></div><div class="cradle"></div><div class="figure"></div></div></section>`;
 document.querySelector('#begin').onclick=()=>{state.name=document.querySelector('#name').value.trim()||'Ana';state.started=true;state.week=8;save();render()};
}

function taskModal(type){
 const tasks={consulta:{title:'Consulta pré-natal',text:'É hora de acompanhar os sinais da gravidez e tirar suas dúvidas.',choices:[['Rotina completa','Peso, pressão e conversamos sobre sintomas','health',5],['Foco em exames','O profissional orienta uma nova bateria de exames','health',3],['Ligar para tirar dúvidas','Conversa rápida antes da consulta','mood',2]]},alimentacao:{title:'Hora do lanche',text:'Escolha uma opção para cuidar da energia e dos nutrientes.',choices:[['Frutas + iogurte','Leve, fresco e rico em nutrientes','nuts',10],['Salada completa','Vegetais variados com proteína','nuts',8],['Chocolate e biscoito','Prático, mas menos nutritivo','mood',4]]},caminhada:{title:'Movimento leve',text:'Uma atividade adequada pode ajudar a disposição e o sono.',choices:[['Caminhar 20 minutos','Ritmo leve e confortável','energy',8],['Alongar no quinteto','Mobilidade suave para o corpo','mood',7],['Descansar','Ouvir o corpo é parte do cuidado','energy',12]]},encontro:{title:'Momento com quem importa',text:'Apoio emocional faz diferença em toda a jornada.',choices:[['Ligar para alguém querido','Compartilhe como está se sentindo','mood',10],['Organizar o quarto','Prepare aos poucos um cantinho do bebê','nuts',4],['Escrever no diário','Registre lembranças e expectativas','mood',7]]}};
 const t=tasks[type];
 const backdrop=document.createElement('div');backdrop.className='modal-backdrop';
 backdrop.innerHTML=`<div class="modal"><p class="eyebrow">${trimester()}</p><h2>${t.title}</h2><p>${t.text}</p><div class="choices">${t.choices.map((c,i)=>`<button class="choice" data-i="${i}"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join('')}</div><button class="secondary" id="close" style="margin-top:14px">Voltar</button></div>`;
 document.body.append(backdrop);backdrop.querySelector('#close').onclick=()=>backdrop.remove();
 backdrop.querySelectorAll('.choice').forEach(btn=>btn.onclick=()=>{const c=t.choices[+btn.dataset.i];const key=c[2];state[key]=clamp(state[key]+c[3]);if(!state.done.includes(type))state.done.push(type);save();backdrop.remove();toast(c[0]+' concluído');render()});
}

function advance(){
 if(state.done.length<2){toast('Faça ao menos duas atividades desta semana');return}
 state.week+=1;state.done=[];state.energy=clamp(state.energy+(state.week%3===0?8:-2));state.mood=clamp(state.mood+(state.mood<55?8:3));state.nuts=clamp(state.nuts-4);
 if(state.week>=40){eventModal('birth') ;save();render()}else{save();toast(`Semana ${state.week} • ${trimester()}`);render()}
}

function eventModal(type){
 let title='Seu bebê chegou',text='Uma nova rotina começa agora. Respire fundo: você não precisa fazer tudo sozinha.',choices=[];
 if(type==='birth')choices=[['Conhecer o bebê','Um encontro cheio de cuidado',''],['Descansar antes','A equipe apoia você e o recém-nascido','']];
 const backdrop=document.createElement('div');backdrop.className='modal-backdrop';backdrop.innerHTML=`<div class="modal"><p class="eyebrow">Dia especial</p><h2>${title}</h2><p>${text}</p><div class="choices">${choices.map((c,i)=>`<button class="choice" data-i="${i}"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join('')}</div></div>`;document.body.append(backdrop);backdrop.querySelectorAll('.choice').forEach(btn=>btn.onclick=()=>{backdrop.remove();renderFinal(btn.querySelector('strong').textContent)});
}

function renderFinal(choice){
 app.innerHTML=`<section class="start-screen"><div class="start-copy"><p class="eyebrow">Fim da jornada</p><h1>${choice}!<br>Bem-vindo ao mundo.</h1><p>Você cuidou de ${state.name || 'Ana'} ao longo de toda a gestação. Cuidar é feito de pequenas decisões, apoio e flexibilidade.</p><div class="action-row"><button class="primary" id="again">Jogar novamente</button></div></div><div class="start-art"><div class="sun"></div><div class="cradle"></div><div class="figure"></div></div></section>`;
 document.querySelector('#again').onclick=()=>{Object.assign(state,{week:8,name:state.name,energy:72,mood:68,health:84,nuts:55,steps:3200,done:[],started:false});save();startScreen()};
}

function toast(msg){const old=document.querySelector('.toast');if(old)old.remove();const el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),2200)}

function render(){
 if(!state.started)return startScreen();
 const pct=Math.round((state.week/40)*100);
 app.innerHTML=`<div class="app-shell"><aside class="rail"><div class="brand-mark">N</div><nav class="railnav"><button class="railbtn active" title="Início">⌂</button><button class="railbtn" title="Consultas" data-open="consulta">⌕</button><button class="railbtn" title="Atividades" data-open="caminhada">♡</button><button class="railbtn" title="Diário" data-open="encontro">✦</button></nav><div class="rail-bottom"><button class="railbtn" id="reset" title="Recomeçar">↻</button></div></aside><section class="content"><header class="topbar"><div class="hello"><p>Bom dia, ${state.name}</p><h1>Sua semana ${state.week}</h1></div><div class="avatar-wrap"><div class="week-pill">${trimester()}</div><div class="avatar">${state.name[0]?.toUpperUpper||state.name[0]||'A'}</div></div></header><div class="dashboard"><div class="main-stack"><article class="hero-card"><div class="hero-copy"><span class="eyebrow">Semana ${state.week} de 40</span><h2>${babySize()}</h2><p>${state.week<14?'Esta semana é uma boa hora para criar uma rotina de consultas e descansar sem culpa.':state.week<28?'O bebê cresce rapidamente. Agora é hora de sentir, registrar e se preparar.':'Você está na reta final. Organize o essencial e acolha cada nova sensação.'}</p><div class="action-row"><button class="primary" id="advance">Avançar semana</button><button class="secondary" data-open="consulta">Ver cuidados</button></div></div><div class="hero-art"><div class="bump-scene"><div class="woman-head"></div><div class="woman-body"></div><div class="woman-belly"></div><div class="baby"></div></div></div></article><article class="progress-card"><div class="progress-head"><strong>Sua jornada</strong><span>${pct}%</span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="progress-labels"><span>Primeiro dia</span><span>O grande encontro</span></div></article></div><aside class="side"><article class="card"><div class="card-head"><h3>Como você está</h3><button class="icon-btn" data-open="caminhada">↗</button></div><div class="stats"><div class="stat good"><div class="stat-label"><span>Energia</span><span>⚡</span></div><div class="stat-value">${state.energy}%</div><div class="bar"><i style="width:${state.energy}%"></i></div></div><div class="stat"><div class="stat-label"><span>Bem-estar</span><span>♡</span></div><div class="stat-value">${state.mood}%</div><div class="bar"><i style="width:${state.mood}%"></i></div></div><div class="stat alert"><div class="stat-label"><span>Saúde</span><span>+</span></div><div class="stat-value">${state.health}%</div></div><div class="stat"><div class="stat-label"><span>Nutrição</span><span>◌</span></div><div class="stat-value">${state.nuts}%</div></div></div></article><article class="card"><div class="card-head"><h3>Para esta semana</h3><span style="color:var(--muted);font-size:12px">${state.done.length}/4</span></div><div class="tasks">${[['consulta','+','Consulta pré-natal','Conversa e acompanhamento'],['alimentacao','◒','Alimentação','Faça uma escolha nutritiva'],['caminhada','↗','Movimento leve','Cuide da energia'],['encontro','♡','Conexão','Conte com apoio']].map(t=>`<button class="task ${state.done.includes(t[0])?'done':''}" data-open="${t[0]}"><span class="task-icon">${t[1]}</span><span><span class="task-name">${t[2]}</span><div class="task-sub">${t[3]}</div></span><span class="task-arrow">›</span></button>`).join('')}</div></article><article class="quote-card"><small>LEMBRE-SE</small><p>“Seu ritmo é o ritmo certo.”</p></article></aside></div></section></div>`;
 document.querySelectorAll('[data-open]').forEach(el=>el.onclick=()=>taskModal(el.dataset.open));
 document.querySelector('#advance').onclick=advance;
 document.querySelector('#reset').onclick=()=>{state.week=8;state.done=[];state.started=false;save();startScreen()};
}

render();
