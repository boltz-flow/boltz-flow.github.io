/* Native Boltz-Flow runtime. Classic script; no module server required. */
(() => {
'use strict';
const boltzAsset = path => path;
const boltzVideo = path => 'media/' + path;

/* native/app.js */
(() => {

(() => {
  'use strict';
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const menu = one('#menu');
  const navigation = one('#navigation');
  const dialog = one('#figure-dialog');
  const trNodes = all('.boltz-document [data-zh]').map(node => ({node, en:node.dataset.en ?? node.textContent, zh:node.dataset.zh}));
  let language = 'en';
  let surface = 'boltzmann';
  let episode = 'moka';
  let figureKey = '';
  const translate = pair => pair[language === 'en' ? 0 : 1];
  const episodes = {
    moka:{
      title:['Moka pot placement','放置摩卡壶'],
      alt:['Three sequences compare moka pot placement using CIM, simulated annealing, and OpenPI.','三组仿真序列分别展示 CIM、模拟退火与 OpenPI 的摩卡壶放置过程。'],
      image:boltzAsset('assets/moka-comparison.webp'), height:609,
      caption:['In this episode, the CIM-backed policy corrects the first pot near contact and places it upright. The SA trajectory tilts the pot, while OpenPI drops it during the approach.','在这次仿真中，采用 CIM 的策略在接触附近修正第一只摩卡壶的姿态并将其放稳。采用模拟退火的轨迹使壶发生倾斜，OpenPI 则在接近目标时掉落了壶。']
    },
    basket:{
      title:['Two-object basket task','双物体入篮'],
      alt:['Successive simulation frames show a robot correcting its trajectory around a basket.','连续仿真帧展示机器人在篮子周围调整动作轨迹。'],
      image:boltzAsset('assets/basket-rollout.webp'),height:422,
      caption:['The robot makes four visible corrections while placing two objects in the basket. It repositions the gripper and realigns with the opening before continuing.','机器人在将两件物体放入篮子的过程中出现四次可见的动作修正，包括重新定位夹爪、对齐篮口后继续放置。']
    }
  };
  const sources = {
    title:['Figure 1 · Four ways to initialize a flow policy','图 1 · 流匹配策略的四种初始化方式'], image:boltzAsset('assets/source-priors.png'),
    alt:['Four panels compare Noise-to-Action, Action-to-Action, Condition-to-Action, and Boltzmann-to-Action.','四个分图依次展示 Noise-to-Action、Action-to-Action、Condition-to-Action 和 Boltzmann-to-Action。'],
    caption:['The learned Boltzmann source conditions the starting distribution on the observation and supports multiple low-energy states.','玻尔兹曼源分布以当前观测为条件，可为多个候选起点赋予较低的能量。']
  };
  const rolloutsFull = {
    title:['Supplementary Figure 1 · Long-horizon manipulation','补充材料图 1 · 长时程操作'],
    image:boltzAsset('assets/rollouts-full.webp'),
    alt:['Both annotated LIBERO simulations, showing moka pot placement and the two-object basket task.','两组带标注的 LIBERO 仿真序列，分别展示放置摩卡壶和双物体入篮。'],
    caption:['The upper panel compares three trajectories during moka pot placement. The lower panel follows four corrections made by the CIM-backed policy during the basket task.','上图比较三组放置摩卡壶的操作轨迹。下图记录采用 CIM 的策略在双物体入篮任务中的四次纠偏。']
  };
  const architecture = {
    title:['Figure 2 · Inside Boltz-Flow','图 2 · Boltz-Flow 的模型架构'], image:boltzAsset('assets/architecture.png'),
    alt:['Architecture diagram showing the encoder, conditional Boltzmann machine, Ising search, and frozen flow policy.','模型架构图，包含编码器、条件玻尔兹曼机、伊辛求解以及冻结的流匹配策略。'],
    caption:['The encoder conditions a Boltzmann machine on the observation and instruction. A low-energy binary state is decoded into the continuous source used by the frozen flow heads.','编码器将观测和指令作为玻尔兹曼机的条件。低能量二进制状态被解码为连续源，再由冻结的流匹配动作头生成动作。']
  };

  const solverStudy = {
    title:['Solver convergence and precision','求解器收敛与编码精度'], image:boltzAsset('assets/solver.webp'),
    alt:['LIBERO training curves for CIM and SA, with Gray-code bit-width results.','LIBERO 上 CIM 和模拟退火的训练曲线及格雷码位宽实验。'],
    caption:['CIM-assisted training reaches 97% success in 1,000 iterations and 98% in 5,000. GPU simulated annealing reaches those thresholds in 2,500 and 12,000 iterations.','使用 CIM 的训练在 1,000 次和 5,000 次迭代时分别达到 97% 和 98% 成功率，GPU 模拟退火训练分别需要 2,500 次和 12,000 次迭代。']
  };
  function setMenu(open) {
    navigation.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
  navigation.addEventListener('click', e => {if(e.target.closest('a')) setMenu(false);});
  document.addEventListener('click', e => {if(!e.target.closest('.header')) setMenu(false);});
  document.addEventListener('keydown', e => {if(e.key==='Escape' && navigation.classList.contains('open')) {setMenu(false);menu.focus();}});

  function renderEpisode() {
    const selected = episodes[episode];
    const img = one('#episode-img');
    img.src = selected.image;
    img.height = selected.height;
    img.alt = translate(selected.alt);
    one('#episode-caption').textContent = translate(selected.caption);
    one('[data-figure="rollout"]').setAttribute('aria-label', translate(['Enlarge image: ','放大图片：']) + translate(selected.title));
  }
  window.addEventListener('rollouttaskchange', event => {
    if (episodes[event.detail.task]) {
      episode = event.detail.task;
      renderEpisode();
    }
  });

  function renderDialog() {
    const figure = ({sources, architecture, rolloutsFull, solver:solverStudy})[figureKey] || episodes[episode];
    one('#figure-name').textContent = translate(figure.title);
    one('#figure-img').src = figure.image;
    one('#figure-img').alt = translate(figure.alt);
    one('#figure-description').textContent = translate(figure.caption);
  }
  const zoomButton = one('#figure-zoom');
  const stage = one('#figure-stage');
  function setZoom(actual) {
    stage.classList.toggle('actual-size',actual);
    zoomButton.setAttribute('aria-pressed', String(actual));
    zoomButton.textContent = actual ? translate(['Fit','适应窗口']) : '100%';
    zoomButton.setAttribute('aria-label',actual ? translate(['Fit to screen','适应窗口']) : translate(['View at actual size','按原始尺寸查看']));
    if (!actual) stage.scrollTo(0,0);
  }
  zoomButton.addEventListener('click',()=>setZoom(!stage.classList.contains('actual-size')));
  all('[data-figure]').forEach(trigger => trigger.addEventListener('click', event => {
    if(trigger.tagName === 'A' && (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) return;
    event.preventDefault();
    figureKey = trigger.dataset.figure;
    renderDialog();
    setZoom(false);
    dialog.showModal();
  }));
  one('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if(e.target !== dialog) return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
  });

  const viewAngle = one('#surface-angle');
  const temperature = one('#surface-temperature');
  let surfaceView = 'energy';
  function drawSurface() {
    const canvas = one('#plot'), width=canvas.clientWidth, height=canvas.clientHeight;
    if (!width || !height) return;
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    const ratio=Math.min(window.devicePixelRatio || 1,2);
    if (canvas.width!==Math.round(width*ratio) || canvas.height!==Math.round(height*ratio)) {
      canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    const density=surfaceView==='density', T=Number(temperature.value);
    const span=32, yaw=(42+Number(viewAngle.value))*Math.PI/180;
    const co=Math.cos(yaw), si=Math.sin(yaw);
    const wells=[[-.46,-.17,.155,.98],[.44,.32,.115,.83],[.4,-.65,.125,.59]];
    let minimum=Infinity;
    const grid=Array.from({length:span+1},(_,j)=>Array.from({length:span+1},(_,i)=>{
      const x=2*i/span-1,y=2*j/span-1,r2=x*x+y*y;
      const e=surface==='gaussian' ? .51*r2 : wells.reduce((sum,[cx,cy,s,d])=>
        sum-d*Math.exp(-((x-cx)**2+(y-cy)**2)/s),.45+.22*r2);
      minimum=Math.min(minimum,e);
      return {x:x*co-y*si,depth:x*si+y*co,e};
    }));
    // Use the same vertical units at every temperature so concentration is visible.
    const scale=Math.min((width-28)/2.86,(height-22)/1.95);
    const z=p=>density?Math.exp(-(p.e-minimum)/T):p.e;
    for (const row of grid) for (const p of row) {
      p.px=width/2+p.x*scale;
      p.py=height*.5+(p.depth*.36-(z(p)-(density ? .5 : .27))*.74)*scale;
    }
    const faces=[];
    for(let j=0;j<span;j++) for(let i=0;i<span;i++) {
      const pts=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]];
      faces.push({pts,depth:pts.reduce((v,p)=>v+p.depth,0),energy:pts.reduce((v,p)=>v+p.e,0)/4});
    }
    faces.sort((a,b)=>a.depth-b.depth);
    const stops=[[94,162,255],[150,110,210],[240,138,75]];
    const palette=Array.from({length:33},(_,i)=>{
      const k=i<16?0:1,t=(i-k*16)/16;
      return stops[k].map((a,c)=>Math.round(a+(stops[k+1][c]-a)*t)).join(',');
    });
    ctx.lineWidth=.65;
    for (const {pts,energy} of faces) {
      const hue=palette[Math.round(Math.min(1,Math.max(0,(energy+.5)/1.55))*32)];
      ctx.beginPath(); ctx.moveTo(pts[0].px,pts[0].py);
      for(let i=1;i<4;i++) ctx.lineTo(pts[i].px,pts[i].py);
      ctx.closePath(); ctx.fillStyle='rgba('+hue+',.12)'; ctx.fill();
      ctx.strokeStyle='rgba('+hue+',.55)'; ctx.stroke();
    }
  }
  function renderSurface() {
    const density=surfaceView==='density';
    const caption=density?
      ['Height shows density relative to the peak. Lower the temperature to concentrate probability near the energy minima.',
       '高度表示相对于峰值的密度。调低温度，观察概率如何集中到能量谷底。']:
      (surface==='gaussian'?['The Gaussian source has one energy minimum.','高斯源分布只有一个能量最低点。']:
        ['Several energy wells can represent different candidate starts.','多个能量谷可以对应不同的候选起点。']);
    one('#plot-caption').textContent=translate(caption);
    one('#plot').setAttribute('aria-label',translate(caption));
    one('.surface-view').setAttribute('aria-label',translate(['Surface view','曲面视图']));
    one('.plot-footer .plot-switch').setAttribute('aria-label',translate(['Source distribution','源分布']));
    one('.plot-frame .axis-label').textContent=density?'p(s) / pₘₐₓ':'E(s)';
    one('#surface-temperature-row').hidden=!density;
    viewAngle.nextElementSibling.value=viewAngle.value+'°';
    temperature.nextElementSibling.value=Number(temperature.value).toFixed(2);
    for (const b of all('[data-surface],[data-surface-view]')) {
      const active=b.hasAttribute('data-surface')?b.dataset.surface===surface:b.dataset.surfaceView===surfaceView;
      b.classList.toggle('active',active); b.setAttribute('aria-pressed',String(active));
    }
    drawSurface();
  }
  all('[data-surface-view]').forEach(b=>b.addEventListener('click',()=>{
    surfaceView=b.dataset.surfaceView; renderSurface();
  }));
  viewAngle.addEventListener('input',renderSurface);
  temperature.addEventListener('input',renderSurface);
  const surfaceCanvas=one('#plot');
  let drag=null;
  surfaceCanvas.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    drag={id:e.pointerId,x:e.clientX,angle:Number(viewAngle.value)};
    surfaceCanvas.setPointerCapture(e.pointerId);
  });
  surfaceCanvas.addEventListener('pointermove',e=>{
    if (!drag || e.pointerId!==drag.id) return;
    const delta=(e.clientX-drag.x)*240/surfaceCanvas.clientWidth;
    viewAngle.value=String(Math.round(((drag.angle+delta+540)%360+360)%360-180));
    renderSurface();
  });
  surfaceCanvas.addEventListener('lostpointercapture',()=>{drag=null;});
  all('[data-surface]').forEach(b => b.addEventListener('click', () => {surface=b.dataset.surface;renderSurface();}));
  if(window.ResizeObserver) new ResizeObserver(drawSurface).observe(one('.plot-frame'));
  else window.addEventListener('resize',drawSurface);
  const steps = all('.steps details');
  steps.forEach(detail=>detail.addEventListener('toggle',()=>{
    if(detail.open) steps.forEach(other=>{if(other!==detail) other.open=false;});
  }));
  function applyLang() {
    language = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
    trNodes.forEach(item => {item.node.textContent = item[language];});
    menu.setAttribute('aria-label',translate(['Navigation menu','导航菜单']));
    navigation.setAttribute('aria-label',translate(['Boltz-Flow sections','Boltz-Flow 章节导航']));
    one('.hero-art img').alt=translate(['An amber point-cloud humanoid holds a cube between the pads of a parallel-jaw gripper. The other gripper rests partly open. A hinged support connects the torso to the compact wheelbase.','橙铜色轮式人形机器人用平行夹爪夹住方块，另一侧的夹爪微微张开。下身的铰接支撑轻微向后屈曲，接入紧凑的轮式底盘。']);
    for(const [key,figure] of Object.entries({sources,architecture})) {
      const img = one('[data-paper-image="'+key+'"]');
      img.alt = translate(figure.alt);
      img.closest('a').setAttribute('aria-label',translate(['Enlarge ','放大'])+translate(figure.title));
    }
    stage.setAttribute('aria-label',translate(['Figure viewer','图片查看器']));
    renderEpisode();renderSurface();
    if(dialog.open) {renderDialog();setZoom(stage.classList.contains('actual-size'));}
    window.dispatchEvent(new Event('languagechange'));
  }
  applyLang();
  window.addEventListener('boltz:locale', applyLang);

  function trackSection() {
    const at = window.scrollY + Math.min(window.innerHeight*.27, 172);
    let active = 'overview';
    for(const id of ['overview','method','results','rollouts']){
      const el=document.getElementById(id);
      if(el && el.getBoundingClientRect().top+window.scrollY <= at) active=id;
    }
    if(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight-2) active='rollouts';
    all('[data-nav]').forEach(link=>{
      const current=link.dataset.nav===active;
      link.classList.toggle('active',current);
      if(current) link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
    });
  }
  let ticking=false;
  window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(()=>{trackSection();ticking=false;});ticking=true;}},{passive:true});
  window.addEventListener('load',trackSection);
  trackSection();
})();

})();

/* native/bench-data.js */
(() => {
// Main manuscript Tables 1–3. References are manuscript bibliography numbers aligned with each row.
window.boltzBenchmarks = [
  {
    "id": "libero",
    "number": 1,
    "title": [
      "LIBERO",
      "LIBERO"
    ],
    "columns": [
      [
        "Method",
        "方法"
      ],
      [
        "Spatial",
        "空间"
      ],
      [
        "Object",
        "物体"
      ],
      [
        "Goal",
        "目标"
      ],
      [
        "Long-Horizon",
        "长时程"
      ],
      [
        "Average",
        "平均"
      ]
    ],
    "groups": [
      {
        "label": [
          "Reported results",
          "文献报告结果"
        ],
        "rows": [
          [
            "Diffusion Policy",
            "78.3",
            "92.5",
            "68.3",
            "50.5",
            "72.4"
          ],
          [
            "Octo",
            "78.9",
            "85.7",
            "84.6",
            "51.1",
            "75.1"
          ],
          [
            "OpenVLA",
            "84.7",
            "88.4",
            "79.2",
            "53.7",
            "76.5"
          ],
          [
            "SpatialVLA",
            "88.2",
            "89.9",
            "78.6",
            "55.5",
            "78.1"
          ],
          [
            "WorldVLA",
            "87.6",
            "96.2",
            "83.4",
            "60.0",
            "81.8"
          ],
          [
            "CoT-VLA",
            "87.5",
            "91.6",
            "87.6",
            "69.0",
            "83.9"
          ],
          [
            "π₀-FAST",
            "96.4",
            "96.8",
            "88.6",
            "60.2",
            "85.5"
          ],
          [
            "SmolVLA-2.25B",
            "93.0",
            "94.0",
            "91.0",
            "77.0",
            "88.8"
          ],
          [
            "Qwen-VLA Base",
            "—",
            "—",
            "—",
            "—",
            "90.8"
          ],
          [
            "CogACT",
            "97.2",
            "98.0",
            "90.2",
            "88.8",
            "93.6"
          ],
          [
            "π₀",
            "96.8",
            "98.8",
            "95.8",
            "85.2",
            "94.2"
          ],
          [
            "UniVLA",
            "95.4",
            "98.8",
            "93.6",
            "94.0",
            "95.5"
          ],
          [
            "Discrete Diffusion VLA",
            "97.2",
            "99.4",
            "96.8",
            "92.2",
            "96.4"
          ],
          [
            "StarVLA",
            "97.8",
            "98.6",
            "96.2",
            "93.8",
            "96.6"
          ],
          [
            "MemoryVLA",
            "98.4",
            "98.4",
            "96.4",
            "93.4",
            "96.7"
          ],
          [
            "GR00T-N1.6",
            "97.7",
            "98.5",
            "97.5",
            "94.4",
            "97.0"
          ],
          [
            "OpenVLA-OFT",
            "97.6",
            "98.4",
            "97.9",
            "94.5",
            "97.1"
          ],
          [
            "VITA-VLA",
            "98.0",
            "99.8",
            "97.9",
            "93.5",
            "97.3"
          ],
          [
            "π₀.₅ + GridS₁₆",
            "98.6",
            "98.8",
            "98.4",
            "95.2",
            "97.8"
          ],
          [
            "Qwen-VLA Instruct",
            "—",
            "—",
            "—",
            "—",
            "97.9"
          ],
          [
            "π₀.₅ + Flow SDE",
            "99.6",
            "100.0",
            "98.8",
            "93.0",
            "97.9"
          ],
          [
            "π₀.₅ + Flow-Noise",
            "99.6",
            "100.0",
            "99.6",
            "94.0",
            "98.3"
          ]
        ],
        "references": [
          10,
          18,
          27,
          35,
          7,
          56,
          34,
          41,
          49,
          29,
          4,
          50,
          30,
          44,
          38,
          3,
          26,
          12,
          15,
          49,
          8,
          8
        ]
      },
      {
        "label": [
          "Authors’ OpenPI evaluations",
          "作者基于 OpenPI 的评测"
        ],
        "rows": [
          [
            "π₀.₅† (PyTorch)",
            "96.4",
            "98.8",
            "95.8",
            "87.6",
            "94.7"
          ],
          [
            "LEAP",
            "98.6",
            "98.8",
            "98.0",
            "92.2",
            "96.9"
          ],
          [
            "Fast-Flow",
            "98.6",
            "99.0",
            "98.0",
            "92.6",
            "97.1"
          ],
          [
            "VITA",
            "99.4",
            "98.6",
            "97.8",
            "93.0",
            "97.2"
          ],
          [
            "A2A",
            "98.6",
            "99.4",
            "97.4",
            "93.8",
            "97.3"
          ],
          [
            "Boltz-Flow (CIM)",
            "99.4",
            "99.8",
            "98.6",
            "96.4",
            "98.6"
          ],
          [
            "Boltz-Flow + FT (CIM)",
            "99.8",
            "99.6",
            "99.2",
            "97.6",
            "99.1"
          ]
        ],
        "references": [
          5,
          11,
          43,
          17,
          23,
          null,
          null
        ]
      }
    ],
    "notes": [
      [
        "Success rates (%) across four suites of ten tasks. The authors evaluate 50 rollouts per task, totaling 2,000 per method. The average gives each suite equal weight.",
        "四个任务套件各含 10 项任务。作者在每项任务上评估 50 次，每种方法共 2,000 次。各套件的成功率（%）等权平均。"
      ],
      [
        "† marks the reproduced OpenPI π₀.₅ baseline. In the Boltz-Flow rows, CIM denotes training with a coherent Ising machine and inference with simulated annealing (SA). FT adds noise-adapted full-policy fine-tuning. A dash marks an unreported value.",
        "† 表示作者复测的 OpenPI π₀.₅ 基线。Boltz-Flow 行中的 CIM 指使用相干伊辛机进行训练，推理采用模拟退火（SA）。FT 表示随后进行噪声适配的全参数策略微调。横线表示文献未报告该项数值。"
      ]
    ]
  },
  {
    "id": "libero-plus",
    "number": 2,
    "title": [
      "LIBERO-Plus",
      "LIBERO-Plus"
    ],
    "columns": [
      [
        "Method",
        "方法"
      ],
      [
        "Camera",
        "相机"
      ],
      [
        "Robot",
        "机器人"
      ],
      [
        "Language",
        "语言"
      ],
      [
        "Light",
        "光照"
      ],
      [
        "Background",
        "背景"
      ],
      [
        "Noise",
        "噪声"
      ],
      [
        "Layout",
        "布局"
      ],
      [
        "Overall",
        "总体"
      ]
    ],
    "groups": [
      {
        "label": [
          "Reported results",
          "文献报告结果"
        ],
        "rows": [
          [
            "OpenVLA",
            "0.8",
            "3.5",
            "23.0",
            "8.1",
            "34.8",
            "15.2",
            "28.5",
            "16.3"
          ],
          [
            "WorldVLA",
            "0.1",
            "27.9",
            "41.6",
            "43.7",
            "17.1",
            "10.9",
            "38.0",
            "25.6"
          ],
          [
            "NORA",
            "2.2",
            "37.0",
            "65.1",
            "45.7",
            "58.6",
            "12.8",
            "62.1",
            "40.5"
          ],
          [
            "UniVLA",
            "1.8",
            "46.2",
            "69.6",
            "69.0",
            "81.0",
            "21.2",
            "31.9",
            "45.8"
          ],
          [
            "π₀",
            "13.8",
            "6.0",
            "58.8",
            "85.0",
            "81.4",
            "79.0",
            "68.9",
            "56.1"
          ],
          [
            "π₀-FAST",
            "65.1",
            "21.6",
            "61.0",
            "73.2",
            "73.2",
            "74.4",
            "68.8",
            "62.5"
          ],
          [
            "OpenVLA-OFT",
            "56.4",
            "31.9",
            "79.5",
            "88.7",
            "93.3",
            "75.8",
            "74.2",
            "71.4"
          ],
          [
            "X-VLA",
            "23.4",
            "89.7",
            "75.7",
            "88.2",
            "96.0",
            "62.7",
            "71.8",
            "72.5"
          ],
          [
            "MemoryVLA++",
            "36.4",
            "68.9",
            "88.7",
            "93.8",
            "90.6",
            "63.5",
            "83.8",
            "75.1"
          ],
          [
            "VLA-JEPA",
            "63.3",
            "67.1",
            "85.4",
            "95.6",
            "93.6",
            "66.3",
            "85.1",
            "79.5"
          ],
          [
            "PokeVLA",
            "84.7",
            "46.1",
            "84.8",
            "94.6",
            "82.6",
            "89.8",
            "77.2",
            "80.0"
          ],
          [
            "π₀.₅ + GridS₃₂",
            "76.3",
            "67.1",
            "76.9",
            "95.5",
            "92.8",
            "90.7",
            "82.7",
            "83.1"
          ],
          [
            "ACoT-VLA",
            "91.2",
            "62.5",
            "80.3",
            "95.1",
            "91.5",
            "88.3",
            "84.9",
            "84.8"
          ]
        ],
        "references": [
          27,
          7,
          20,
          50,
          4,
          34,
          26,
          57,
          39,
          45,
          58,
          15,
          59
        ]
      },
      {
        "label": [
          "Authors’ OpenPI evaluations",
          "作者基于 OpenPI 的评测"
        ],
        "rows": [
          [
            "π₀.₅† (PyTorch)",
            "69.9",
            "73.4",
            "80.6",
            "91.9",
            "92.6",
            "85.0",
            "82.6",
            "82.3"
          ],
          [
            "Fast-Flow",
            "71.0",
            "75.8",
            "85.2",
            "96.3",
            "95.7",
            "86.8",
            "85.8",
            "85.2"
          ],
          [
            "A2A",
            "79.2",
            "68.7",
            "85.9",
            "95.2",
            "94.5",
            "91.9",
            "85.5",
            "85.8"
          ],
          [
            "VITA",
            "68.2",
            "79.2",
            "86.9",
            "95.7",
            "96.7",
            "89.3",
            "86.8",
            "86.1"
          ],
          [
            "LEAP",
            "73.9",
            "77.5",
            "86.9",
            "96.0",
            "98.2",
            "92.8",
            "87.4",
            "87.5"
          ],
          [
            "Boltz-Flow (CIM)",
            "71.4",
            "77.1",
            "85.0",
            "97.4",
            "97.9",
            "85.4",
            "87.0",
            "85.9"
          ],
          [
            "Boltz-Flow + FT (CIM)",
            "72.2",
            "79.5",
            "86.5",
            "97.2",
            "97.1",
            "90.9",
            "87.9",
            "87.3"
          ]
        ],
        "references": [
          5,
          43,
          23,
          17,
          11,
          null,
          null
        ]
      }
    ],
    "notes": [
      [
        "This evaluation-only benchmark applies seven perturbation categories to the 40 LIBERO tasks, with 10,030 evaluation instances. Overall is the arithmetic mean of the seven category success rates (%).",
        "LIBERO-Plus 仅用于评估，覆盖原有 40 项任务上的七类扰动，共 10,030 个评估实例。总体指标为七类扰动成功率（%）的算术平均值。"
      ],
      [
        "† marks the reproduced OpenPI π₀.₅ baseline. The Boltz-Flow rows use a source trained with a coherent Ising machine on LIBERO, with simulated annealing at inference. FT denotes subsequent noise-adapted full-policy fine-tuning.",
        "† 表示作者复测的 OpenPI π₀.₅ 基线。Boltz-Flow 的源分布在 LIBERO 上通过相干伊辛机辅助训练，在 LIBERO-Plus 上采用模拟退火推理。FT 表示随后进行噪声适配的全参数策略微调。"
      ]
    ]
  },
  {
    "id": "robotwin",
    "number": 3,
    "title": [
      "RoboTwin 2.0",
      "RoboTwin 2.0"
    ],
    "columns": [
      [
        "Method",
        "方法"
      ],
      [
        "Clean",
        "标准（Clean）"
      ],
      [
        "Random",
        "随机（Random）"
      ]
    ],
    "groups": [
      {
        "label": [
          "Reported results",
          "文献报告结果"
        ],
        "rows": [
          [
            "Fast-WAM",
            "77.76",
            "1.92"
          ],
          [
            "Evo-1",
            "65.70",
            "12.50"
          ],
          [
            "EventVLA",
            "65.58",
            "15.74"
          ],
          [
            "X-VLA",
            "67.96",
            "20.95"
          ],
          [
            "Spatial Forcing",
            "77.18",
            "26.74"
          ],
          [
            "NoTVLA",
            "63.28",
            "28.40"
          ],
          [
            "HALO",
            "80.70",
            "37.60"
          ]
        ],
        "references": [
          54,
          31,
          53,
          57,
          28,
          19,
          40
        ]
      },
      {
        "label": [
          "Authors’ OpenPI evaluations",
          "作者基于 OpenPI 的评测"
        ],
        "rows": [
          [
            "π₀.₅† (PyTorch)",
            "78.68",
            "54.54"
          ],
          [
            "VITA (frozen)",
            "57.08",
            "42.08"
          ],
          [
            "LEAP (unfrozen)",
            "73.98",
            "53.88"
          ],
          [
            "Fast-Flow",
            "78.36",
            "54.50"
          ],
          [
            "A2A",
            "78.30",
            "55.72"
          ],
          [
            "Boltz-Flow",
            "80.82",
            "56.92"
          ],
          [
            "Boltz-Flow + adapted FT",
            "81.28",
            "57.56"
          ]
        ],
        "references": [
          5,
          17,
          11,
          43,
          23,
          null,
          null
        ]
      }
    ],
    "notes": [
      [
        "Success rates (%) average over 50 bimanual tasks with 100 trials per task in each setting. Previously reported baselines use 50 Clean demonstrations per task. Random adds all benchmark randomizations, including changes to colors and language instructions, and distractor objects.",
        "两种设置各覆盖 50 项双臂任务，每项评估 100 次，并报告任务平均成功率（%）。文献报告的基线每项任务使用 50 条 Clean 示范。Random 启用基准的全部随机化设置，包括颜色变化、语言指令变化和干扰物体。"
      ],
      [
        "† marks the reproduced OpenPI π₀.₅ baseline. VITA keeps the base policy frozen, and LEAP permits it to update. Boltz-Flow uses simulated annealing in training and inference. Adapted FT denotes subsequent noise-adapted full-policy fine-tuning.",
        "† 表示作者复测的 OpenPI π₀.₅ 基线。VITA 冻结基础策略，LEAP 允许更新基础策略。Boltz-Flow 的训练与推理均采用模拟退火。Adapted FT 表示随后进行噪声适配的全参数策略微调。"
      ]
    ]
  }
];

})();

/* native/studies-data.js */
(() => {
window.boltzStudies = [
  {
    "id": "source-distribution",
    "number": 4,
    "title": [
      "Initial source distribution",
      "初始源分布"
    ],
    "columns": [
      [
        "Method",
        "方法"
      ],
      [
        "Spatial",
        "空间"
      ],
      [
        "Object",
        "物体"
      ],
      [
        "Goal",
        "目标"
      ],
      [
        "Long-horizon",
        "长时程"
      ],
      [
        "Average",
        "平均"
      ]
    ],
    "groups": [
      {
        "label": [
          "",
          ""
        ],
        "rows": [
          [
            "π₀.₅",
            "96.4",
            "98.8",
            "95.8",
            "87.6",
            "94.65"
          ],
          [
            [
              "π₀.₅ + VAE noise",
              "π₀.₅ + VAE 噪声"
            ],
            "97.8",
            "98.8",
            "96.8",
            "92.8",
            "96.55"
          ],
          [
            "π₀.₅ + Boltz-Flow",
            "99.4",
            "98.6",
            "98.2",
            "96.2",
            "98.10"
          ]
        ]
      }
    ],
    "notes": [
      [
        "All three LIBERO variants use the same frozen OpenPI π₀.₅ backbone. All scores are success rates (%).",
        "三种 LIBERO 配置共用冻结的 OpenPI π₀.₅ 骨干。各项数值均为成功率（%）。"
      ],
      [
        "Boltz-Flow gains 3.45 percentage points over the standard Gaussian source and 1.55 over VAE noise. On Long-horizon it gains 3.4 points over VAE noise.",
        "Boltz-Flow 的平均成功率比标准高斯源高 3.45 个百分点，比 VAE 噪声高 1.55 个百分点。在长时程任务上，相对 VAE 噪声的增幅为 3.4 个百分点。"
      ]
    ]
  },
  {
    "id": "policy-adaptation",
    "number": 5,
    "title": [
      "Policy adaptation",
      "策略微调与噪声适配"
    ],
    "columns": [
      [
        "π₀.₅ variant",
        "π₀.₅ 配置"
      ],
      [
        "Spatial",
        "空间"
      ],
      [
        "Object",
        "物体"
      ],
      [
        "Goal",
        "目标"
      ],
      [
        "Long-horizon",
        "长时程"
      ],
      [
        "Average",
        "平均"
      ]
    ],
    "groups": [
      {
        "label": [
          "",
          ""
        ],
        "rows": [
          [
            "π₀.₅",
            "96.4",
            "98.8",
            "95.8",
            "87.6",
            "94.65"
          ],
          [
            [
              "+ full-parameter FT",
              "+ 全参数微调"
            ],
            "98.0",
            "99.2",
            "97.8",
            "96.0",
            "97.75"
          ],
          [
            "+ Boltz-Flow",
            "99.4",
            "98.6",
            "98.2",
            "96.2",
            "98.10"
          ],
          [
            [
              "+ Boltz-Flow + adapted FT",
              "+ Boltz-Flow + 噪声适配微调"
            ],
            "99.2",
            "99.8",
            "98.4",
            "97.4",
            "98.70"
          ]
        ]
      }
    ],
    "notes": [
      [
        "Full-parameter fine-tuning (FT) uses standard Gaussian noise. Noise-adapted FT tunes the velocity field using the learned Boltzmann source. All scores are LIBERO success rates (%).",
        "全参数微调（FT）使用标准高斯噪声。噪声适配微调使用学到的玻尔兹曼源调整速度场。各项数值均为 LIBERO 成功率（%）。"
      ],
      [
        "Frozen Boltz-Flow reaches 98.10%, and subsequent noise-adapted fine-tuning brings it to 98.70%. Object and Long-horizon each gain 1.2 percentage points after adaptation.",
        "冻结策略的 Boltz-Flow 达到 98.10%，继续进行噪声适配微调后升至 98.70%。其中物体和长时程任务各提高 1.2 个百分点。"
      ]
    ]
  },
  {
    "id": "libero-solvers",
    "number": 6,
    "title": [
      "Training and inference solvers on LIBERO",
      "LIBERO 训练与推理求解器"
    ],
    "columns": [
      [
        "Method",
        "方法"
      ],
      [
        "Train",
        "训练求解器"
      ],
      [
        "Infer",
        "推理求解器"
      ],
      [
        "Spatial",
        "空间"
      ],
      [
        "Object",
        "物体"
      ],
      [
        "Goal",
        "目标"
      ],
      [
        "Long-horizon",
        "长时程"
      ],
      [
        "Average",
        "平均"
      ]
    ],
    "groups": [
      {
        "label": [
          "Frozen policy",
          "冻结策略"
        ],
        "rows": [
          [
            "Boltz-Flow",
            "SA",
            "SA",
            "99.4",
            "98.6",
            "98.2",
            "96.2",
            "98.1"
          ],
          [
            "Boltz-Flow",
            "CIM",
            "SA",
            "99.4",
            "99.8",
            "98.6",
            "96.4",
            "98.6"
          ],
          [
            "Boltz-Flow",
            "CIM",
            "CIM",
            "100.0",
            "99.6",
            "99.2",
            "97.0",
            "99.0"
          ]
        ]
      },
      {
        "label": [
          "Noise-adapted fine-tuning",
          "噪声适配微调"
        ],
        "rows": [
          [
            "Boltz-Flow + FT",
            "SA",
            "SA",
            "99.2",
            "99.8",
            "98.4",
            "97.4",
            "98.7"
          ],
          [
            "Boltz-Flow + FT",
            "CIM",
            "SA",
            "99.8",
            "99.6",
            "99.2",
            "97.6",
            "99.1"
          ]
        ]
      }
    ],
    "notes": [
      [
        "SA denotes simulated annealing and CIM denotes the physical coherent Ising machine. Scores are success rates (%). FT is subsequent noise-adapted full-parameter fine-tuning.",
        "SA 为模拟退火，CIM 为物理相干伊辛机。数值为成功率（%），FT 表示后续的噪声适配全参数微调。"
      ],
      [
        "With the policy frozen and SA at inference, switching training from SA to CIM raises mean success from 98.1% to 98.6%. Using CIM for inference as well reaches 99.0%.",
        "冻结策略并采用 SA 推理时，将训练求解器由 SA 改为 CIM，平均成功率由 98.1% 升至 98.6%。推理阶段也使用 CIM 时，平均成功率达到 99.0%。"
      ]
    ]
  },
  {
    "id": "libero-plus-solvers",
    "number": 7,
    "title": [
      "Training solvers on LIBERO-Plus",
      "LIBERO-Plus 训练求解器"
    ],
    "columns": [
      [
        "Method",
        "方法"
      ],
      [
        "Train",
        "训练求解器"
      ],
      [
        "Infer",
        "推理求解器"
      ],
      [
        "Camera",
        "相机"
      ],
      [
        "Robot",
        "机器人"
      ],
      [
        "Language",
        "语言"
      ],
      [
        "Light",
        "光照"
      ],
      [
        "Background",
        "背景"
      ],
      [
        "Noise",
        "噪声"
      ],
      [
        "Layout",
        "布局"
      ],
      [
        "Overall",
        "总体"
      ]
    ],
    "groups": [
      {
        "label": [
          "Frozen policy",
          "冻结策略"
        ],
        "rows": [
          [
            "Boltz-Flow",
            "SA",
            "SA",
            "69.5",
            "76.1",
            "85.9",
            "96.8",
            "97.7",
            "85.5",
            "86.5",
            "85.4"
          ],
          [
            "Boltz-Flow",
            "CIM",
            "SA",
            "71.4",
            "77.1",
            "85.0",
            "97.4",
            "97.9",
            "85.4",
            "87.0",
            "85.9"
          ]
        ]
      },
      {
        "label": [
          "Noise-adapted fine-tuning",
          "噪声适配微调"
        ],
        "rows": [
          [
            "Boltz-Flow + FT",
            "SA",
            "SA",
            "71.4",
            "78.0",
            "87.1",
            "96.8",
            "97.9",
            "89.7",
            "87.0",
            "86.8"
          ],
          [
            "Boltz-Flow + FT",
            "CIM",
            "SA",
            "72.2",
            "79.5",
            "86.5",
            "97.2",
            "97.1",
            "90.9",
            "87.9",
            "87.3"
          ]
        ]
      }
    ],
    "notes": [
      [
        "All variants use SA for inference. The overall success rate (%) is the arithmetic mean across the seven perturbation categories. FT is subsequent noise-adapted full-parameter fine-tuning.",
        "所有配置在推理阶段均使用 SA。总体成功率（%）为七类扰动成功率的算术平均，FT 表示后续的噪声适配全参数微调。"
      ],
      [
        "CIM training adds 0.5 percentage points to the overall score in both settings, from 85.4% to 85.9% with the policy frozen and from 86.8% to 87.3% after adaptation.",
        "CIM 训练在两种设置下均提高总体成功率 0.5 个百分点。冻结策略时从 85.4% 提高到 85.9%，噪声适配微调后从 86.8% 提高到 87.3%。"
      ]
    ]
  },
  {
    "id": "smolvla-transfer",
    "number": 8,
    "title": [
      "Transfer to SmolVLA",
      "迁移至 SmolVLA"
    ],
    "columns": [
      [
        "SmolVLA variant",
        "SmolVLA 配置"
      ],
      [
        "Spatial",
        "空间"
      ],
      [
        "Object",
        "物体"
      ],
      [
        "Goal",
        "目标"
      ],
      [
        "Long-horizon",
        "长时程"
      ],
      [
        "Average",
        "平均"
      ]
    ],
    "groups": [
      {
        "label": [
          "",
          ""
        ],
        "rows": [
          [
            [
              "Official",
              "官方报告"
            ],
            "90.0",
            "96.0",
            "92.0",
            "71.0",
            "87.25"
          ],
          [
            [
              "Reproduction",
              "实验复现"
            ],
            "87.2",
            "97.4",
            "92.4",
            "87.2",
            "91.05"
          ],
          [
            [
              "Reproduction + Boltz-Flow",
              "实验复现 + Boltz-Flow"
            ],
            "89.8",
            "97.6",
            "95.2",
            "89.0",
            "92.90"
          ]
        ]
      }
    ],
    "notes": [
      [
        "The official SmolVLA scores provide an external reference. The reproduced model is the controlled baseline for adding Boltz-Flow. All scores are LIBERO success rates (%).",
        "官方 SmolVLA 成绩供外部参照。评估引入 Boltz-Flow 的效果时，以复现模型作为对照。各项数值均为 LIBERO 成功率（%）。"
      ],
      [
        "Mean success improves from 91.05% to 92.90%. Gains across Spatial, Object, Goal, and Long-horizon are 2.6, 0.2, 2.8, and 1.8 percentage points, respectively.",
        "平均成功率由 91.05% 升至 92.90%。空间、物体、目标、长时程四组分别提高 2.6、0.2、2.8 和 1.8 个百分点。"
      ]
    ]
  },
  {
    "id": "a2a-composition",
    "number": 9,
    "title": [
      "Compatibility with Action-to-Action",
      "与 Action-to-Action 组合"
    ],
    "columns": [
      [
        "π₀.₅ variant",
        "π₀.₅ 配置"
      ],
      [
        "Spatial",
        "空间"
      ],
      [
        "Object",
        "物体"
      ],
      [
        "Goal",
        "目标"
      ],
      [
        "Long-horizon",
        "长时程"
      ],
      [
        "Average",
        "平均"
      ]
    ],
    "groups": [
      {
        "label": [
          "",
          ""
        ],
        "rows": [
          [
            "π₀.₅",
            "96.4",
            "98.8",
            "95.8",
            "87.6",
            "94.65"
          ],
          [
            "+ A2A",
            "98.6",
            "99.4",
            "97.4",
            "93.8",
            "97.30"
          ],
          [
            "+ A2A + Boltz-Flow",
            "98.8",
            "100.0",
            "97.6",
            "95.4",
            "97.95"
          ]
        ]
      }
    ],
    "notes": [
      [
        "A2A initializes the next flow from past actions. The three rows compare standard OpenPI, A2A, and the combined A2A and Boltz-Flow initializer. All scores are LIBERO success rates (%).",
        "A2A 利用历史动作初始化下一次流积分。三行依次比较标准 OpenPI、A2A、以及 A2A 与 Boltz-Flow 的组合。各项数值均为 LIBERO 成功率（%）。"
      ],
      [
        "Adding Boltz-Flow increases A2A mean success from 97.30% to 97.95%, with a 1.6 percentage-point gain on Long-horizon.",
        "加入 Boltz-Flow 后，A2A 的平均成功率由 97.30% 升至 97.95%，长时程任务提高 1.6 个百分点。"
      ]
    ]
  },
  {
    "id": "real-robot",
    "number": 10,
    "title": [
      "Real-world robot experiments",
      "真实机器人实验"
    ],
    "columns": [
      [
        "Task",
        "任务"
      ],
      [
        "π₀.₅ (OpenPI)",
        "π₀.₅ (OpenPI)"
      ],
      [
        "Boltz-Flow",
        "Boltz-Flow"
      ],
      [
        "Gain (pp)",
        "增幅（百分点）"
      ]
    ],
    "groups": [
      {
        "label": [
          "",
          ""
        ],
        "rows": [
          [
            [
              "Stack three bowls",
              "叠放三只碗"
            ],
            "90% (9/10)",
            "100% (10/10)",
            "+10"
          ],
          [
            [
              "Bimanual block handover",
              "双臂交接积木"
            ],
            "40% (4/10)",
            "50% (5/10)",
            "+10"
          ],
          [
            [
              "Place can next to pot",
              "将罐子放在锅旁"
            ],
            "50% (5/10)",
            "80% (8/10)",
            "+30"
          ],
          [
            [
              "Scan barcode",
              "扫描条形码"
            ],
            "0% (0/10)",
            "10% (1/10)",
            "+10"
          ],
          [
            [
              "Place medicine in tray",
              "将药品放入托盘"
            ],
            "50% (5/10)",
            "70% (7/10)",
            "+20"
          ]
        ]
      },
      {
        "label": [
          "",
          ""
        ],
        "rows": [
          [
            [
              "Overall",
              "总体"
            ],
            "46% (23/50)",
            "62% (31/50)",
            "+16"
          ]
        ]
      }
    ],
    "notes": [
      [
        "The study collected 200 demonstrations per task, totaling 1,000. Each model was evaluated in 10 trials per task, totaling 50 trials per model. Parentheses report successes out of total trials.",
        "每项任务采集 200 条示范轨迹，合计 1,000 条。每个模型在每项任务上评估 10 次，共 50 次。括号中为成功次数与试验总数。"
      ],
      [
        "Boltz-Flow succeeds in 31 of 50 trials (62%), compared with 23 of 50 (46%) for OpenPI. The largest absolute improvement is 30 percentage points for placing the can next to the pot.",
        "Boltz-Flow 在 50 次试验中成功 31 次（62%），OpenPI 成功 23 次（46%）。罐子放置任务的绝对增幅最大，为 30 个百分点。"
      ]
    ]
  }
];

})();

/* native/figure-study.js */
(() => {
window.boltzFigure = {
  title: ["Solver convergence and Gray-code precision on LIBERO", "LIBERO 上的求解器收敛与格雷码精度"],
  parts: [
    {
      title: ["(a) Training dynamics", "（a）训练动态"],
      body: [
        "Thin curves show individual checkpoints up to 16,000 training iterations. Thick curves show three-point moving averages. Stars mark the highest observed checkpoints, 98.6% for the coherent Ising machine (CIM) and 98.1% for simulated annealing (SA). Each success rate gives equal weight to Spatial, Object, Goal, and Long-Horizon.",
        "细线表示前 16,000 次训练迭代中各检查点的成功率，粗线为三点移动平均。星号标记观测到的最佳检查点，相干伊辛机（CIM）为 98.6%，模拟退火（SA）为 98.1%。成功率对 Spatial、Object、Goal 和 Long-Horizon 四个任务套件等权平均。"
      ]
    },
    {
      title: ["(b) Best-so-far convergence", "（b）历次迭代的最高成功率"],
      body: [
        "The step curves track the best checkpoint reached by each iteration through 12,500 iterations. Relative to SA, CIM required 60.0% fewer training iterations to first reach 97.0% success and 58.3% fewer to reach 98.0%.",
        "阶梯曲线显示前 12,500 次迭代中，截至各次迭代所达到的最高检查点成功率。以 SA 为基准，CIM 首次达到 97.0% 和 98.0% 成功率所需的训练迭代数分别减少 60.0% 和 58.3%。"
      ]
    },
    {
      title: ["(c) Gray-code bit-width sensitivity", "（c）格雷码位宽敏感性"],
      body: [
        "The upper curve shows mean success for bit widths from 14 to 0. The heatmap shows each suite’s change in percentage points from its own 14-bit result, with rows for Long (LIBERO-10), Goal, Object, and Spatial. Long-Horizon loses the most at low precision. At horizon 10 and seven encoded action dimensions, 7 bits per coordinate halve the number of binary source variables with a 0.25-point decrease in mean success.",
        "上方曲线给出位宽从 14 位降至 0 位时的平均成功率。下方热力图按 Long（LIBERO-10）、Goal、Object、Spatial 排列，颜色表示各套件相对其自身 14 位结果的成功率变化，单位为百分点。低精度下 Long-Horizon 的降幅最大。固定时域长度为 10、编码动作维度为 7 时，每个坐标使用 7 位编码可将二进制源变量数减半，平均成功率下降 0.25 个百分点。"
      ]
    }
  ],
  tables: [
    {
      title: ["Training iterations to reach each threshold", "首次达到目标成功率所需的训练迭代数"],
      columns: [
        ["Target success","目标成功率"],["CIM iterations","CIM 迭代数"],["SA iterations","SA 迭代数"],["Reduction vs. SA","相对 SA 减少"]
      ],
      rows: [
        ["97.0%", "1,000", "2,500", "60.0%"],
        ["98.0%", "5,000", "12,000", "58.3%"]
      ]
    },
    {
      title: ["14-bit reference and 7-bit configuration", "14 位基准与 7 位配置"],
      columns: [
        ["Bits per coordinate","每个坐标的位数"],["Binary source variables","二进制源变量数"],["Mean success","平均成功率"],["Change vs. 14 bits (pp)","相对 14 位的变化（百分点）"]
      ],
      rows: [
        ["14","980","98.10%","0.00"],
        ["7","490","97.85%","−0.25"]
      ]
    }
  ]
};

})();

/* native/results.js */
(() => {

(() => {
  'use strict';
  const tables = [...window.boltzBenchmarks, ...window.boltzStudies];
  const figure = window.boltzFigure;
  const records = new Map(tables.map(data => ['table-' + data.number, data]));
  records.set('figure-3', figure);

  const contents = [
    {label:['Benchmark comparisons','基准对比'], entries:[
      ['table-1','LIBERO','LIBERO'], ['table-2','LIBERO-Plus','LIBERO-Plus'], ['table-3','RoboTwin 2.0','RoboTwin 2.0']
    ]},
    {label:['Ablations and parameters','消融与参数研究'], entries:[
      ['table-4','Source distribution','初始源分布'], ['table-5','Policy adaptation','策略微调'],
      ['table-6','LIBERO solvers','LIBERO 求解器'], ['table-7','LIBERO-Plus solvers','LIBERO-Plus 求解器'],
      ['figure-3','Convergence and precision','收敛与编码精度']
    ]},
    {label:['Transfer and composition','迁移与方法组合'], entries:[
      ['table-8','SmolVLA transfer','SmolVLA 迁移'], ['table-9','Action-to-Action','与 A2A 组合']
    ]},
    {label:['Real-world evaluation','真机评测'], entries:[['table-10','Five robot tasks','五项真机任务']]}
  ];
  const findings = [
    null,
    ['Frozen Boltz-Flow reaches 98.6% across the four suites. On long-horizon tasks, success is 96.4% for Boltz-Flow, 93.8% for A2A, and 87.6% for OpenPI.',
     '冻结策略时，Boltz-Flow 在四个套件上的平均成功率为 98.6%。在长时程任务上，Boltz-Flow、A2A 和 OpenPI 分别为 96.4%、93.8% 和 87.6%。'],
    ['With noise-adapted fine-tuning, Boltz-Flow scores 87.3% overall, just below LEAP at 87.5%. The frozen version scores 85.9%, compared with 86.1% for VITA and 82.3% for OpenPI.',
     '噪声适配微调后，Boltz-Flow 的总体成功率为 87.3%，略低于 LEAP 的 87.5%。冻结策略时为 85.9%，VITA 和 OpenPI 分别为 86.1% 和 82.3%。'],
    ['Noise-adapted Boltz-Flow leads the methods in the table on both Clean (81.28%) and Random (57.56%). The corresponding OpenPI scores are 78.68% and 54.54%.',
     '噪声适配微调后，Boltz-Flow 在 Clean（81.28%）和 Random（57.56%）上均为表中最高，对应的 OpenPI 成绩为 78.68% 和 54.54%。']
  ];
  const protocol = [
    ['All controlled OpenPI comparisons use the same action normalization, ten Euler steps, and a prediction and execution horizon of ten actions.',
     'OpenPI 受控对比采用相同的动作归一化、10 步 Euler 积分，预测与执行时域均为 10 个动作。'],
    ['LEAP, VITA, Fast-Flow, and A2A use 30,000 optimization steps and a global batch size of 32 in the authors’ reproductions. LEAP updates the base policy. VITA, Fast-Flow, and A2A freeze it.',
     '作者复现的 LEAP、VITA、Fast-Flow 和 A2A 均训练 30,000 步，全局批量为 32。LEAP 更新基础策略，VITA、Fast-Flow 和 A2A 冻结基础策略。'],
    ['Both LIBERO and RoboTwin use 980 binary variables. LIBERO uses 14 bits for each of seven single-arm action dimensions. RoboTwin uses seven bits for each of 14 bimanual dimensions.',
     'LIBERO 的 7 个单臂动作维度各用 14 位编码，RoboTwin 的 14 个双臂动作维度各用 7 位编码；两种设置均使用 980 个二进制变量。']
  ];
  const root = document.getElementById('benchmark-app');
  let locale = 0;
  let chosen = 'table-1';
  const allKey = 'experiments-all';
  const local = value => Array.isArray(value) ? value[locale] : value;
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  const t = value => esc(local(value));
  const text = (en,zh) => t([en,zh]);
  function reference(key, short=false) {
    if (key === 'figure-3') return short ? text('Fig. 3','图 3') : text('Figure 3','图 3');
    const n = records.get(key).number;
    return (short ? text('T','表 ') : text('Table ','表 ')) + n;
  }
  function sidebar() {
    return contents.map(cat => '<div class="ex-cat"><h3>'+t(cat.label)+'</h3>'+cat.entries.map(([key,en,zh]) =>
      '<a data-pick="'+key+'" href="#'+key+'"><span>'+text(en,zh)+'</span><small>'+reference(key,true)+'</small></a>'
    ).join('')+'</div>').join('');
  }
  function picker() {
    const opts = contents.map(cat=>'<optgroup label="'+t(cat.label)+'">'+cat.entries.map(([key,en,zh])=>
      '<option value="'+key+'">'+reference(key)+' · '+text(en,zh)+'</option>').join('')+'</optgroup>').join('');
    return '<label class="ex-picker"><span>'+text('Choose an experiment','选择实验')+'</span><select>'+opts+
      '<option value="'+allKey+'">'+text('All tables and figure','全部表格与实验图')+'</option></select></label>';
  }
  function tableBlock(columns, groups, caption, long, number) {
    const head = columns.map(col=>'<th scope="col">'+t(col)+'</th>').join('');
    const bodies = groups.map(group=>{
      const label = t(group.label);
      const heading = label ? '<tr class="ex-group"><th colspan="'+columns.length+'" scope="rowgroup">'+label+'</th></tr>' : '';
      const rows = group.rows.map((row,i)=>{
        const ours = number<=3 && String(local(row[0])).startsWith('Boltz-Flow');
        const ref = group.references?.[i];
        return '<tr'+(ours?' class="ex-ours"':'')+'>'+row.map((cell,col)=>{
          if (col===0) return '<th scope="row">'+t(cell)+(ref?'<sup>['+esc(ref)+']</sup>':'')+'</th>';
          return '<td>'+t(cell)+'</td>';
        }).join('')+'</tr>';
      }).join('');
      return '<tbody>'+heading+rows+'</tbody>';
    }).join('');
    return '<div class="ex-scroll" tabindex="0" role="region" aria-label="'+caption+'"><table class="'+(long?'ex-wide':'')+'"><caption class="ex-sr">'+caption+'</caption><thead><tr>'+head+'</tr></thead>'+bodies+'</table></div>';
  }
  function article(key) {
    const data = records.get(key);
    if(key==='figure-3') return figureArticle(key);
    const main = data.number<=3;
    // Put the matched OpenPI comparison first while retaining each published block in full.
    const groups = main ? [...data.groups].reverse() : data.groups;
    const lead = main ? findings[data.number] : data.notes.at(-1);
    const count = groups.reduce((total,group)=>total+group.rows.length,0);
    const notes = (main ? data.notes : data.notes.slice(0,-1)).map(n=>'<p>'+t(n)+'</p>').join('');
    const caption = reference(key)+' · '+t(data.title);
    return '<article class="ex-paper" id="'+key+'" aria-labelledby="'+key+'-title">'+
      '<header class="ex-article-head"><div class="ex-meta"><span>'+reference(key)+'</span><i></i><span>'+count+' '+text('entries','行结果')+'</span></div>'+
      '<h3 id="'+key+'-title">'+t(data.title)+'</h3><p>'+t(lead)+'</p></header>'+
      '<div class="ex-table-heading"><span>'+ (data.number===10 ? text('Success rates and trial counts','成功率与试验次数') : text('Success rate (%)','成功率（%）'))+'</span>'+
      '<button type="button" data-csv="'+key+'" aria-label="'+reference(key)+' CSV">'+text('Download CSV','下载 CSV')+'</button></div>'+
      tableBlock(data.columns,groups,caption,data.columns.length>6,data.number)+
      '<div class="ex-notes">'+notes+'</div></article>';
  }
  function figureArticle(key) {
    const parts = figure.parts.map((p,i)=>{
      const extra = i===0 ? '' : '<div class="ex-caption">'+t(figure.tables[i-1].title)+'</div>'+
        tableBlock(figure.tables[i-1].columns,[{label:'',rows:figure.tables[i-1].rows}],t(figure.tables[i-1].title),false);
      return '<div class="ex-fig-part"><h4>'+t(p.title)+'</h4><p>'+t(p.body)+'</p>'+extra+'</div>';
    }).join('');
    return '<article class="ex-paper" id="'+key+'" aria-labelledby="figure-3-title"><header class="ex-article-head">'+
      '<div class="ex-meta"><span>'+reference(key)+'</span><i></i><span>LIBERO</span></div><h3 id="figure-3-title">'+t(figure.title)+'</h3></header>'+
      '<a class="ex-fig-image" target="_blank" rel="noopener" href="'+boltzAsset('assets/solver.webp')+'"><img src="'+boltzAsset('assets/solver.webp')+'" loading="lazy" width="2200" height="611" alt="'+
      text('Training curves, convergence thresholds, and a Gray-code precision sweep with per-suite heatmap.','求解器训练曲线、收敛阈值，以及不同格雷码位宽下的成功率曲线和各套件热力图。')+'"></a>'+
      parts+'</article>';
  }
  function fromHash() {
    const fragment = location.hash.slice(1);
    if(records.has(fragment) || fragment === allKey) return fragment;
    return fragment === 'results' ? 'table-1' : null;
  }
  function applyChoice(next,scroll) {
    chosen = next;
    const all = chosen === allKey;
    root.querySelectorAll('.ex-paper').forEach(el=>{el.hidden = !all && el.id!==chosen;});
    root.querySelectorAll('[data-pick]').forEach(link=>{
      if (link.dataset.pick===chosen) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    root.querySelector('.ex-picker select').value=chosen;
    if(scroll) root.querySelector('#results').scrollIntoView({block:'start',behavior:'instant'});
  }
  function pick(next) {
    if(!records.has(next) && next!==allKey) return;
    if(location.hash !== '#'+next) {
      // Notify the main router as well as the native table picker.
      location.hash=next;
    }
    applyChoice(next,true);
  }
  function render() {
    locale = document.documentElement.lang.startsWith('zh') ? 1 : 0;
    const articles = contents.flatMap(cat=>cat.entries).map(([key])=>article(key)).join('');
    const isProtocolOpen = root.querySelector('.ex-protocol')?.open;
    root.innerHTML='<section id="results" class="section-wrap" aria-labelledby="ex-title"><div class="wrap">'+
      '<div class="eyebrow"><span class="mini-rule"></span>'+text('Evaluation','实验评测')+'</div>'+
      '<h2 class="section-title" id="ex-title">'+text('Experimental results','实验结果')+'</h2>'+
      '<p class="ex-intro">'+text('Explore every comparison, ablation, and transfer experiment in the main paper. Each table links to its original page.','查看正文的全部方法对比、消融、参数研究、迁移与真机实验。每张表都可跳转到论文原页。')+'</p>'+
      '<details class="ex-protocol"'+(isProtocolOpen?' open':'')+'><summary>'+text('Evaluation protocol','评估设置')+'</summary><div>'+protocol.map(p=>'<p>'+t(p)+'</p>').join('')+'</div></details>'+
      '<div class="ex-layout"><aside class="ex-toc" aria-label="'+text('Experiment index','实验目录')+'">'+
      '<div class="ex-desktop">'+sidebar()+'<a class="ex-all" data-pick="'+allKey+'" href="#'+allKey+'">'+text('Show all experiments','展开全部实验')+'</a></div>'+picker()+'</aside>'+
      '<div class="ex-main">'+articles+'</div></div></div></section>';
    applyChoice(chosen,false);
    window.dispatchEvent(new Event('resultsrender'));
  }
  function downloadCsv(key) {
    const data=records.get(key);
    const rows=[[local(['Group','分组']),...data.columns.map(local)]];
    data.groups.forEach(g=>g.rows.forEach(row=>rows.push([local(g.label),...row.map(local)])));
    const encode=v=>'"'+String(v).replace(/"/g,'""')+'"';
    const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(encode).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='boltz-flow-'+key+'-'+data.id+'.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  root.addEventListener('click',e=>{
    const csv=e.target.closest('[data-csv]');
    if(csv) {downloadCsv(csv.dataset.csv);return;}
    const link=e.target.closest('[data-pick]');
    if(!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();pick(link.dataset.pick);
  });
  root.addEventListener('change',e=>{if(e.target.matches('.ex-picker select')) pick(e.target.value);});
  window.addEventListener('hashchange',()=>{const route=fromHash();if(route)applyChoice(route,true);});
  window.addEventListener('languagechange',render);
  chosen=fromHash()||chosen;
  render();
  if(fromHash()) requestAnimationFrame(()=>applyChoice(chosen,true));
})();

})();

/* native/motion-tabs.js */
(() => {
(() => {
  'use strict';

  for (const group of document.querySelectorAll('[data-motion-group]')) {
    const tabs = [...group.querySelectorAll('[data-motion-tab]')];
    const panels = [...group.querySelectorAll('[data-motion-panel]')];
    const extras = [...group.querySelectorAll('[data-motion-extra]')];

    function select(key, focus = false) {
      const selected = tabs.find(tab => tab.dataset.motionTab === key);
      if (!selected) return;
      for (const tab of tabs) {
        const active = tab === selected;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      }
      for (const panel of panels) panel.hidden = panel.dataset.motionPanel !== key;
      for (const extra of extras) extra.hidden = extra.dataset.motionExtra !== key;
      if (focus) selected.focus({preventScroll: true});
      window.dispatchEvent(new CustomEvent('motionpanelchange', {
        detail: {group: group.dataset.motionGroup, key}
      }));
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab.dataset.motionTab));
      tab.addEventListener('keydown', event => {
        const last = tabs.length - 1;
        const target = {
          ArrowLeft: (index + last) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: last
        }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        select(tabs[target].dataset.motionTab, true);
      });
    });
    function linkedTab() {
      return tabs.find(tab => '#' + tab.id === location.hash);
    }
    select(linkedTab()?.dataset.motionTab ?? group.dataset.initialMotion);
    window.addEventListener('hashchange', () => {
      const tab = linkedTab();
      if (tab) select(tab.dataset.motionTab);
    });
  }
})();

})();

/* native/hero-surface.js */
(() => {
/* A schematic source search. Coordinates in the source plane span [-1, 1].
   The painter's coordinate system is 300 × 200 with a transparent background. */
(() => {
  'use strict';

  const width = 300;
  const height = 200;
  const blue = [94, 162, 255];
  const violet = [150, 110, 210];
  const copper = [240, 138, 75];
  const wells = [
    [-0.50, 0.20, 0.098, -1.02], [0.34, 0.41, 0.10, -0.96],
    [0.14, -0.48, 0.108, -0.98]
  ];
  const features = wells.concat([
    [-0.64, -0.44, 0.108, 0.85], [-0.06, 0.00, 0.090, 0.93],
    [0.64, -0.06, 0.096, 0.80], [-0.18, 0.69, 0.092, 0.56],
    [0.68, 0.65, 0.083, 0.61], [-0.72, 0.66, 0.114, 0.27]
  ]);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const mix = (a, b, t) => a + (b-a)*t;
  const searchSteps = 72;
  const candidateCount = 16;
  const sinYaw = Math.sin(0.58);
  const cosYaw = Math.cos(0.58);

  function energy(x, y) {
    let e = 0.055*(x*x+y*y);
    for (const [cx,cy,spread,amplitude] of features) {
      const dx=x-cx, dy=y-cy;
      e += amplitude * Math.exp(-(dx*dx+dy*dy)/spread);
    }
    return e;
  }

  function gradient(x, y) {
    let gx=0.11*x, gy=0.11*y;
    for (const [cx,cy,spread,amplitude] of features) {
      const dx=x-cx, dy=y-cy;
      const slope=-2*amplitude*Math.exp(-(dx*dx+dy*dy)/spread)/spread;
      gx+=slope*dx;
      gy+=slope*dy;
    }
    return [gx,gy];
  }

  function project(x,y,e) {
    return [
      150+98*(x*cosYaw-y*sinYaw),
      95+51*(x*sinYaw+y*cosYaw)-52*e
    ];
  }

  function energyColor(e) {
    const low=e<0;
    const t=clamp(low?(e+1):e/0.95,0,1);
    return (low?blue:violet).map((value,i)=>Math.round(mix(value,(low?violet:copper)[i],t)));
  }

  // The camera and surface remain fixed while candidates move. A high-density
  // raster is created once, so playing the cover does not repaint every face.
  let mesh;
  let surfaceLayer;
  function buildMesh() {
    const resolution=32;
    const grid=Array.from({length:resolution+1},(_,i)=>
      Array.from({length:resolution+1},(_,j)=>{
        const x=2*i/resolution-1, y=2*j/resolution-1;
        const e=energy(x,y);
        return {depth:x*sinYaw+y*cosYaw,point:project(x,y,e),energy:e};
      })
    );
    const faces=[];
    for (let i=0;i<resolution;i++) {
      for (let j=0;j<resolution;j++) {
        const corners=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]];
        const mean=corners.reduce((sum,node)=>sum+node.energy,0)*0.25;
        const color=energyColor(mean);
        const major=i%4===0 || j%4===0;
        faces.push({
          points:corners.map(node=>node.point),
          depth:corners.reduce((sum,node)=>sum+node.depth,0)*0.25,
          fill:'rgb('+color.map((v,k)=>Math.round([6,9,16][k]+v*(0.063+0.029*Math.max(mean,0)))).join(',')+')',
          line:'rgba('+color.join(',')+','+(major?0.87:0.68)+')',
          thickness:major?0.69:0.48
        });
      }
    }
    return faces.sort((a,b)=>a.depth-b.depth);
  }

  function trace(ctx,points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0],points[0][1]);
    for (let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
  }

  function paintMesh(ctx) {
    if (!mesh) mesh=buildMesh();
    ctx.save();
    ctx.lineJoin='round';
    const haze=ctx.createRadialGradient(152,116,6,152,113,137);
    haze.addColorStop(0,'rgba(107,96,173,.16)');
    haze.addColorStop(0.58,'rgba(65,106,167,.06)');
    haze.addColorStop(1,'rgba(64,83,115,0)');
    ctx.fillStyle=haze;
    ctx.fillRect(2,6,296,187);

    // Projected floor guides establish the depth of the wells.
    for (let i=0;i<=6;i++) {
      const k=(i/3-1)*.66;
      for (const ends of [[project(k,-.66,-1.07),project(k,.66,-1.07)],
                          [project(-.66,k,-1.07),project(.66,k,-1.07)]]) {
        trace(ctx,ends);
        ctx.lineWidth=.38;
        ctx.strokeStyle='rgba(109,139,175,.20)';
        ctx.stroke();
      }
    }
    for (const face of mesh) {
      trace(ctx,face.points);
      ctx.closePath();
      ctx.fillStyle=face.fill;
      ctx.fill();
      ctx.strokeStyle=face.line;
      ctx.lineWidth=face.thickness;
      ctx.stroke();
    }
    ctx.restore();
  }

  function getLayer() {
    if (surfaceLayer !== undefined) return surfaceLayer;
    const density=3;
    let layer;
    if (typeof OffscreenCanvas === 'function') {
      layer=new OffscreenCanvas(width*density,height*density);
    } else if (typeof document !== 'undefined') {
      layer=document.createElement('canvas');
      layer.width=width*density;
      layer.height=height*density;
    }
    const ctx=layer && layer.getContext('2d');
    if (!ctx) { surfaceLayer=null; return null; }
    ctx.scale(density,density);
    paintMesh(ctx);
    surfaceLayer=layer;
    return layer;
  }

  function randomStream(cycle) {
    let seed=(Math.imul(cycle+1,2654435761)+19381)>>>0;
    return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  }

  function descend(x,y) {
    const positions=[];
    for (let i=0;i<=searchSteps;i++) {
      const e=energy(x,y);
      positions.push({x,y,e,point:project(x,y,e)});
      if (i===searchSteps) break;
      const [gx,gy]=gradient(x,y);
      // A bounded step keeps each update on its local slope.
      const step=.050/(1+2.80*Math.hypot(gx,gy));
      x=clamp(x-step*gx,-.97,.97);
      y=clamp(y-step*gy,-.97,.97);
    }
    // Sample the path mostly by its distance on screen. A small time weight
    // preserves the slower final descent without spending half the search at rest.
    const distances=[0];
    for (let i=1;i<positions.length;i++) {
      const a=positions[i-1].point,b=positions[i].point;
      distances.push(distances[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));
    }
    const total=distances[searchSteps];
    if (total<.01) return positions;
    const times=distances.map((d,i)=>.85*d/total+.15*i/searchSteps);
    let edge=1;
    return positions.map((p,i)=>{
      if (i===0 || i===searchSteps) return p;
      const t=i/searchSteps;
      while (edge<searchSteps && times[edge]<t) edge++;
      const a=positions[edge-1], b=positions[edge];
      const u=(t-times[edge-1])/(times[edge]-times[edge-1]);
      const x=mix(a.x,b.x,u),y=mix(a.y,b.y,u),e=energy(x,y);
      return {x,y,e,point:project(x,y,e)};
    });
  }

  let cachedCycle;
  let cachedPool;
  function nearestBasin({x,y}) {
    let basin=0;
    let minDistance=Infinity;
    wells.forEach(([cx,cy],i)=>{
      const distance=(x-cx)**2+(y-cy)**2;
      if (distance<minDistance) { minDistance=distance; basin=i; }
    });
    return basin;
  }
  function buildPool(cycle) {
    const random=randomStream(cycle);
    const focus=((cycle%wells.length)+wells.length)%wells.length;
    const focusWell=wells[focus],others=wells.filter(well=>well!==focusWell);
    const local=[],outer=[],starts=[];
    // Stratify the starting positions across the upper slopes in this
    // neighborhood and across its outlying shoulders. All use the same descent.
    const cells=26;
    for (let row=0;row<cells;row++) {
      for (let col=0;col<cells;col++) {
        const x=1.9*((col+random())/cells-.5);
        const y=1.9*((row+random())/cells-.5);
        const e=energy(x,y);
        if (e<.10) continue;
        const d=Math.hypot(x-focusWell[0],y-focusWell[1]);
        const other=Math.min(...others.map(([cx,cy])=>Math.hypot(x-cx,y-cy)));
        const seed={x,y,point:project(x,y,e)};
        // Prefer starting slopes that face back across the patch over shallow
        // outward-facing slopes that lead straight into the drawing boundary.
        const [gx,gy]=gradient(x,y);
        const edge=(Math.abs(x)>.72 && x*gx<0) || (Math.abs(y)>.72 && y*gy<0);
        if (Math.min(d,other)>.79) outer.push(seed);
        if (edge) continue;
        starts.push(seed);
        if (d>.33 && d<.95 && d+.17<other) local.push(seed);
      }
    }
    const seeds=[];
    // A mix of source-plane and screen distance avoids seeding multiple dots
    // on top of one another where the perspective compresses a ridge.
    function spread(pool,limit) {
      const available=pool.filter(p=>!seeds.includes(p));
      const distance=(a,b)=>Math.min(
        (a.x-b.x)**2+(a.y-b.y)**2,
        ((a.point[0]-b.point[0])**2+(a.point[1]-b.point[1])**2)/(90*90)
      );
      const spacing=available.map(p=>seeds.reduce((d,s)=>Math.min(d,distance(s,p)),Infinity));
      while (seeds.length<limit && available.length) {
        const i=spacing.indexOf(Math.max(...spacing));
        const chosen=available.splice(i,1)[0];
        spacing.splice(i,1);
        seeds.push(chosen);
        for (let j=0;j<available.length;j++)
          spacing[j]=Math.min(spacing[j],distance(chosen,available[j]));
      }
    }
    // Reserve four starts for the outer shoulders of the landscape.
    spread(local,candidateCount-4);
    spread(outer,candidateCount);
    if (seeds.length<candidateCount) spread(local,candidateCount);
    if (seeds.length<candidateCount) spread(starts,candidateCount);
    const tracks=seeds.map(p=>descend(p.x,p.y));
    let best=0;
    for (let i=1;i<tracks.length;i++) {
      if (tracks[i][searchSteps].e<tracks[best][searchSteps].e) best=i;
    }
    const endpoint=tracks[best][searchSteps];
    return {tracks,best,basin:nearestBasin(endpoint)};
  }

  // Resolve examples from the winners of complete searches. Requesting an
  // example never changes the on-screen pool or supplies a forced winner.
  const examples=new Map(), examplePools=new Map();
  let nextExampleCycle=0;
  function exampleCycle(basin) {
    if (!Number.isInteger(basin) || basin<0 || basin>=wells.length)
      throw new RangeError('Unknown source basin');
    while (!examples.has(basin) && nextExampleCycle<96) {
      const cycle=nextExampleCycle++;
      const pool=buildPool(cycle);
      if (!examples.has(pool.basin)) {
        examples.set(pool.basin,cycle);
        examplePools.set(cycle,pool);
      }
    }
    if (!examples.has(basin)) throw new Error('No sampled example for source basin '+basin);
    return examples.get(basin);
  }

  function positionAt(track,index) {
    const a=Math.floor(index), b=Math.min(a+1,searchSteps), u=index-a;
    const x=mix(track[a].x,track[b].x,u), y=mix(track[a].y,track[b].y,u);
    const e=energy(x,y);
    return {point:project(x,y,e),e};
  }

  function sample(search,cycle,followIndex=-1) {
    const t=clamp(Number.isFinite(search)?search:0,0,1);
    const n=Number.isFinite(cycle)?Math.trunc(cycle):0;
    if (n!==cachedCycle) { cachedPool=examplePools.get(n) || buildPool(n); cachedCycle=n; }
    const {tracks,best,basin}=cachedPool;
    const i=(t+.60*t*(1-t)*(2*t-1))*searchSteps;
    const particles=tracks.map(track=>{
      const {point,e}=positionAt(track,i);
      const tail=[];
      const first=Math.max(0,Math.ceil(i)-20);
      for (let j=first;j<i;j++) tail.push(track[j].point);
      tail.push(point);
      return {point,tail,e};
    });
    let followed=null;
    if (Number.isInteger(followIndex) && followIndex>=0 && followIndex<tracks.length) {
      const track=tracks[followIndex],current=particles[followIndex];
      const history=track.slice(0,Math.ceil(i));
      history.push(current);
      followed={index:followIndex,history,step:i,steps:searchSteps,startEnergy:track[0].e,
        energy:current.e,rank:1+particles.filter(p=>p.e<current.e).length};
    }
    const final=tracks[best][searchSteps];
    return {source:{x:final.x,y:final.y},marker:particles[best].point,particles,best,basin,progress:t,followed};
  }

  function dot(ctx,point,radius,fill) {
    ctx.beginPath();
    ctx.arc(point[0],point[1],radius,0,2*Math.PI);
    ctx.fillStyle=fill;
    ctx.fill();
  }

  function draw(ctx,frame) {
    const state=frame.surface;
    if (!state) return;
    ctx.save();
    // The landscape and marker share a single projection throughout the sequence.
    ctx.beginPath();
    ctx.rect(0,0,width,height);
    ctx.clip();
    const layer=getLayer();
    if (layer) ctx.drawImage(layer,0,0,width,height);
    else paintMesh(ctx);
    const selected=Boolean(frame.selected) || frame.phase>0;
    const fade=selected ? .38 : 1;
    ctx.lineJoin='round';
    ctx.lineCap='round';
    state.particles.forEach(({tail},index)=>{
      if (tail.length<2) return;
      const winner=selected && index===state.best;
      const rgb=winner?'251,178,116':'192,219,255';
      const opacity=winner ? .78 : fade;
      const split=Math.floor(tail.length*.55);
      trace(ctx,tail.slice(0,split+1));
      ctx.lineWidth=.75;
      ctx.strokeStyle='rgba('+rgb+','+(.25*opacity)+')';
      ctx.stroke();
      trace(ctx,tail.slice(split));
      ctx.lineWidth=1;
      ctx.strokeStyle='rgba('+rgb+','+(.66*opacity)+')';
      ctx.stroke();
    });
    for (let i=0;i<state.particles.length;i++) {
      if (i===state.best && selected) continue;
      const {point}=state.particles[i];
      dot(ctx,point,3.4,'rgba(155,194,255,'+(.16*fade)+')');
      dot(ctx,point,1.65,'rgba(213,233,255,'+(.98*fade)+')');
    }
    if (state.followed) {
      const {index,history}=state.followed;
      const points=history.map(sample=>sample.point),first=points[0],p=state.particles[index].point;
      if (points.length>1) {
        trace(ctx,points);
        ctx.strokeStyle='rgba(167,222,255,.92)';
        ctx.lineWidth=1.3;
        ctx.stroke();
        dot(ctx,first,2,'#a7deff');
      }
      ctx.strokeStyle='#bde8ff';
      ctx.lineWidth=1.1;
      ctx.beginPath();ctx.arc(p[0],p[1],6.9,0,2*Math.PI);ctx.stroke();
      const tagX=clamp(p[0]+7,1,width-22),tagY=clamp(p[1]-15,1,height-12);
      ctx.fillStyle='rgba(13,25,34,.91)';
      ctx.fillRect(tagX,tagY,21,12);
      ctx.font='600 9px SiteMono, ui-monospace, monospace';
      ctx.fillStyle='#c7eaff';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText('#'+String(index+1).padStart(2,'0'),tagX+10.5,tagY+6);
    }
    if (selected) {
      const point=state.marker;
      const glow=ctx.createRadialGradient(point[0],point[1],0,point[0],point[1],12);
      glow.addColorStop(0,'rgba(255,236,187,.96)');
      glow.addColorStop(.25,'rgba(255,165,74,.70)');
      glow.addColorStop(1,'rgba(255,155,62,0)');
      dot(ctx,point,12,glow);
      ctx.lineWidth=1;
      ctx.strokeStyle='#ffb15f';
      ctx.beginPath();ctx.arc(point[0],point[1],5.2,0,2*Math.PI);ctx.stroke();
      dot(ctx,point,2.6,'#ffa34f');
      dot(ctx,point,1.45,'#fff6da');

      // Keep the basin label anchored to this marker when the scene is scaled.
      const tagX=point[0]-19, tagY=point[1]-13;
      trace(ctx,[[point[0]-4.6,point[1]-2.8],[tagX+6,tagY+1]]);
      ctx.stroke();
      ctx.fillStyle='rgba(13,16,20,.96)';
      ctx.fillRect(tagX-7.5,tagY-7.5,15,15);
      ctx.strokeStyle='rgba(255,177,95,.85)';
      ctx.strokeRect(tagX-7.5,tagY-7.5,15,15);
      ctx.font='600 11px SiteMono, ui-monospace, monospace';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillStyle='#fff6da';
      ctx.fillText('ABC'[state.basin],tagX,tagY+.5);
    }
    ctx.restore();
  }
  window.BoltzCoverSurface={sample,draw,exampleCycle,candidateCount};
})();

})();

/* native/hero-actions.js */
(() => {
/* Three illustrative action chunks in the 300 × 200 side view. All distances are
   in drawing units. The gripper position lies midway between the contact pads. */
(() => {
  'use strict';

  const point = (x, y) => ({x, y});
  const initialBlock = Object.freeze(point(90, 164));
  const geometry = Object.freeze({
    initialBlock,
    blockRadius: 8.5, tableY: 172.5, jawThickness: 3,
    openGap: 15, closedGap: 1.3
  });
  const {blockRadius, jawThickness, openGap, closedGap} = geometry;
  const rest = {grip:point(45,152), angle:-0.46, gap:openGap};
  const liftHeight = 112;
  const transferX = 42;
  const pushX = 128;
  // The outer surface of the closed right pad pushes the cube's left face.
  const pushOffset = closedGap + jawThickness + blockRadius;
  const contactX = initialBlock.x - pushOffset;

  function segment(end, stage, x, y, gap, options = {}) {
    return {end, stage, grip:point(x,y), angle:0, gap, ...options};
  }
  const grasp = [
    segment(.20,'approach',initialBlock.x,138,openGap,{curve:[point(41,138),point(69,128)]}),
    segment(.33,'approach',initialBlock.x,initialBlock.y,openGap),
    segment(.43,'grasp',initialBlock.x,initialBlock.y,blockRadius)
  ];
  const plans = [
    {
      name:'lift',
      segments:[...grasp,
        segment(.84,'lift',initialBlock.x,liftHeight,blockRadius,{constraint:'grasp'}),
        segment(1,'hold',initialBlock.x,liftHeight,blockRadius,{constraint:'grasp'})]
    },
    {
      name:'transfer',
      segments:[...grasp,
        segment(.57,'lift',initialBlock.x,127,blockRadius,{constraint:'grasp'}),
        segment(.75,'carry',transferX,127,blockRadius,{constraint:'grasp'}),
        segment(.85,'lower',transferX,initialBlock.y,blockRadius,{constraint:'grasp'}),
        segment(.93,'release',transferX,initialBlock.y,openGap),
        segment(1,'retract',transferX,139,openGap)]
    },
    {
      name:'push',
      segments:[
        segment(.19,'approach',contactX-12,141,closedGap,{curve:[point(45,139),point(59,136)]}),
        segment(.34,'approach',contactX-12,initialBlock.y,closedGap),
        segment(.46,'approach',contactX,initialBlock.y,closedGap),
        segment(.85,'push',pushX-pushOffset,initialBlock.y,closedGap,{constraint:'push'}),
        segment(.93,'retract',pushX-pushOffset-12,initialBlock.y,closedGap),
        segment(1,'retract',pushX-pushOffset-12,140,closedGap)]
    }
  ];

  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a,b,t) => a + (b-a)*t;
  function travel(a,b,t,curve) {
    if (!curve) return point(mix(a.x,b.x,t),mix(a.y,b.y,t));
    const [c,d] = curve;
    const s = 1-t;
    return point(
      s*s*s*a.x + 3*s*s*t*c.x + 3*s*t*t*d.x + t*t*t*b.x,
      s*s*s*a.y + 3*s*s*t*c.y + 3*s*t*t*d.y + t*t*t*b.y
    );
  }
  function sample(plan, progress) {
    let from = rest, fromTime = 0, block = initialBlock;
    for (const to of plan.segments) {
      const u = clamp((progress-fromTime)/(to.end-fromTime));
      const t = u*u*(3-2*u);
      const grip = travel(from.grip,to.grip,t,to.curve);
      // Released and untouched blocks keep their most recent world position.
      if (to.constraint==='grasp') block = point(grip.x,grip.y);
      if (to.constraint==='push') block = point(grip.x+pushOffset,initialBlock.y);
      if (progress<=to.end) {
        return {
          grip, block, gap:mix(from.gap,to.gap,t), toolAngle:mix(from.angle,to.angle,t),
          stage:to.stage, attached:to.constraint==='grasp', pushing:to.constraint==='push'
        };
      }
      from = to;
      fromTime = to.end;
    }
  }

  function basinIndex(frame) {
    return Number.isInteger(frame.basin) && frame.basin>=0 && frame.basin<plans.length ? frame.basin : 0;
  }
  function pose(frame) {
    const plan = plans[basinIndex(frame)];
    const integrated = Number.isFinite(frame.step) ? frame.step>=10 : frame.flow>=1;
    const executing = frame.selected===true && frame.phase===2 && integrated;
    const progress = executing && Number.isFinite(frame.execute) ? clamp(frame.execute) : 0;
    const p = sample(plan,progress);
    if (!executing || progress===0) p.stage = 'rest';
    return {...p, mode:plan.name};
  }

  // Sample the action boundaries exactly, including every change of direction.
  // Repeated stationary samples during jaw closure/hold are discarded.
  const trails = plans.map(plan=>{
    const points=[Object.freeze(point(rest.grip.x,rest.grip.y))];
    let start=0;
    for (const seg of plan.segments) {
      const steps=Math.max(3,Math.ceil((seg.end-start)*80));
      for (let i=1;i<=steps;i++) {
        const t=i===steps?seg.end:mix(start,seg.end,i/steps);
        const p=sample(plan,t).grip,prev=points.at(-1);
        if (Math.hypot(prev.x-p.x,prev.y-p.y)>0.01) points.push(Object.freeze(p));
      }
      start=seg.end;
    }
    return Object.freeze(points);
  });
  const trail = frame => trails[basinIndex(frame)];
  window.BoltzCoverActions = Object.freeze({pose, trail, geometry});
})();

})();

/* native/hero-humanoid.js */
(() => {

/* The cover illustration is also the texture atlas for this 300 × 200 rig.
   Pivots and masks below are expressed in its 675 × 450 reference space. */
(() => {
  'use strict';

  const point = (x,y) => ({x,y});
  const tau = Math.PI*2;
  const scale = .428;
  const home = point(34,2);
  const upper = point(321,104), elbow = point(275,158), wrist = point(231.7,132.6);
  const otherShoulder = point(427,102), otherElbow = point(467,168), otherWrist = point(439,191);
  const toolCenter = point(186.8,111.8), neck = point(372,89);
  const waist = point(369.5,144.5), pelvis = point(369,191);
  const add = (a,b) => point(a.x+b.x,a.y+b.y);
  const offset = (a,dx,dy) => point(a.x+dx,a.y+dy);
  const length = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const turn = (p,a) => point(p.x*Math.cos(a)-p.y*Math.sin(a),p.x*Math.sin(a)+p.y*Math.cos(a));
  const linkVector = (a,b,angle) => turn(point((b.x-a.x)*scale,(b.y-a.y)*scale),angle);
  const projectWork = p => point(92+p.x*.51,7+p.y*.54);
  const ramp = (t,a,b) => { const u=Math.min(1,Math.max(0,(t-a)/(b-a))); return u*u*(3-2*u); };

  const masks = {
    head:[[348,40],[348,32],[350,25],[352,19],[356,14],[361,10],[368,8],[378,7.5],[383,8.5],[388,12],[392.5,16.5],[395.5,22],[397,28],[397.5,34],[396.8,42.5],[394.5,48],[391,52.5],[387.5,56.5],[386.7,62],[386.4,69],[387.5,74.5],[389,78.5],[392,81.5],[396,84],[402,86.8],[406,88.4],[400,90],[394,91],[386,92],[380,93],[374,94],[370,95.5],[365,93.2],[358.5,92],[351,91],[345,90],[341,89.7],[348,87.8],[354.7,85],[360,82],[362,79],[363,75.5],[363,70],[359,70],[355.7,67.5],[353,61.5],[350.7,54.5],[349,48]],
    chest:[[335.2,90.2],[340,89.2],[348,89.4],[357,90.8],[365,91.8],[369,94],[373,92.2],[380,91.8],[389,91],[398,89.5],[403,88.4],[407,88.6],[411.7,89.2],[412.8,91.2],[410,94],[409.5,99],[410.5,104],[413,109],[415.9,113.3],[414.5,117.8],[411.5,121],[407.7,127],[404,133],[400.2,139.5],[397.5,144.2],[394.1,148],[390.9,148.7],[386,145.4],[381.9,141.3],[377.8,139],[373.7,138],[368.7,137.5],[361.9,138.2],[357.3,140.5],[353,145.6],[350.3,148.2],[347,148.8],[344.8,146.2],[341,139.6],[338.4,132.8],[335.7,126.3],[334,121.8],[332.2,117.5],[330.5,113.8],[328.5,111],[328.3,107],[330,103.8],[331.1,99.8],[332.5,94.7]],
    waist:[[348.6,146.7],[352.1,143],[357,139],[361.3,137.4],[369,136.8],[374.8,137.3],[379.4,138.7],[385.2,142],[391.9,147.4],[392.5,149],[390.2,154],[388.4,159.2],[387.7,165],[387.5,171.5],[388.4,176.8],[390.6,181],[393.5,185.6],[394.2,189],[391.8,191.2],[388,192.6],[382,193],[375,192],[369,193],[361,191.7],[356.3,192.1],[348.2,193.6],[343.1,191.1],[342.8,188.4],[345.8,184],[348.6,180],[350.4,175.6],[351,168.3],[350.6,161.9],[349.7,155.5],[347.9,149.8]],
    pelvis:[[343.2,188.9],[346.6,190.6],[352,191.7],[359,189.9],[364,191.2],[370.4,191.8],[375.3,190.5],[379.8,190.1],[386.4,191.6],[393,188.8],[396.5,192.4],[399.2,197.2],[401.5,203],[404,210],[405.4,216],[406.5,223.8],[406.5,232.5],[405.7,240.4],[404,249],[401.5,258.5],[398.3,270],[395,283],[392.4,296.5],[389.7,312],[387.8,325.5],[386.8,337],[386.3,348.7],[386.8,357.5],[387.6,365.1],[389.3,373.4],[391.3,381.8],[390.8,384.6],[387.7,386.8],[385.5,389.4],[380.2,397.6],[375.8,402.4],[369,404.3],[360.5,404.7],[352.8,402.7],[348.5,399.3],[346.7,394.6],[347,387.4],[347.7,381.1],[349.5,373],[350.8,365.6],[351.8,357.6],[352,348.5],[351.8,340],[350.9,332],[349.5,322],[347.7,310],[345.8,298],[343.5,286.3],[340.7,275],[338,265.7],[334.2,255.2],[332.2,247.3],[330.6,238],[329.8,228],[330,217],[331.5,209.8],[334.6,200.2],[337.1,195],[340,191.4]],
    chassis:[[330.7,407.8],[331.5,400.4],[333.4,391.7],[336.7,385.4],[340.2,381.8],[344.7,380.7],[349.6,380.4],[350,386.7],[349.3,392.8],[350.6,397],[354.7,400.8],[361.6,402.4],[367,402.6],[372.3,402],[376.5,400.2],[380.4,396.4],[383.2,390.8],[386.3,385.8],[390.6,383],[395.4,382.4],[399.8,384.1],[402.4,387.7],[405.2,394],[406.8,402],[407.3,411.7],[406.4,422.2],[404.2,429.8],[400.7,435.8],[397,438.6],[393,439.4],[389.1,437.9],[386.5,434.3],[384.5,428.3],[383.9,424.4],[381,426.5],[375,428.3],[368,429.4],[360.4,429],[353.5,427.2],[350.2,425.4],[348,430.6],[344.7,434.4],[341.1,435.9],[337.4,434.8],[334,430.9],[331.7,424.2],[330.7,415.3]],
    upper:[[266,147],[276,143],[280,142],[283,137],[291,129],[300,119],[305,112],[305,106],[307,99],[311,93],[315,89],[321,86],[326,86],[331,88],[335,91],[336,97],[334,104],[333,110],[330,114],[326,118],[323,120],[318,121],[311,130],[305,137],[298,145],[291,152],[286,157],[285,162],[282,167],[277,170],[271,170],[267,167],[264,162],[264,155]],
    fore:[[228,129],[230,127],[235,128],[240,132],[247,136],[255,139],[265,142],[274,146],[278,147],[283,150],[286,155],[286,161],[284,166],[280,170],[274,172],[268,170],[263,167],[257,164],[251,161],[246,157],[240,152],[235,147],[231,143],[228,139],[225,136],[226,133]],
    otherUpper:[[411,96],[414,91],[419,87],[425,85],[430,86],[435,88],[439,92],[442,97],[444,103],[445,108],[444,111],[445,116],[450,123],[455,131],[460,141],[466,150],[469,156],[473,159],[476,164],[475,168],[472,171],[467,173],[461,171],[457,165],[452,160],[447,154],[441,145],[436,136],[431,126],[427,118],[422,117],[418,114],[414,112],[412,107]],
    otherFore:[[432,185],[438,183],[444,181],[449,176],[452,169],[458,164],[463,161],[467,157],[471,158],[475,161],[478,167],[478,172],[476,177],[471,181],[465,184],[458,188],[451,191],[443,194],[438,196],[434,195],[432,190]],
    cube:[[175.0,103.5],[186.4,101.6],[190.0,101.7],[198.5,103.1],[198.5,120.0],[186.2,122.3],[174.9,120.3]]
  };
  // In the still the suspended cube sits 20 source pixels to the right and nine
  // lower. Its animation samples the same pixels at the trajectory's center.
  const cubeShift=point(20*675/1536,9*450/1024);
  const cubeTextureCenter=add(toolCenter,cubeShift);
  masks.cube=masks.cube.map(([x,y])=>[x+cubeShift.x,y+cubeShift.y]);

  // The source artwork widens only the foot and has a shallow setback behind
  // its existing knee seam. Trace that same contour for the moving skin.
  function lowerShellX(x,y) {
    const width=1+.12*ramp(y,362,383);
    const setback=-1.6*ramp(y,243,305.5)*(1-ramp(y,305.5,377));
    return 369+(x-369)*width+setback;
  }
  function sliceAtY(vertices,y,below) {
    const result=[];
    let a=vertices.at(-1),insideA=below?a[1]>=y:a[1]<=y;
    for(const b of vertices) {
      const insideB=below?b[1]>=y:b[1]<=y;
      if(insideA!==insideB)result.push([a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y]);
      if(insideB)result.push(b);
      a=b;insideA=insideB;
    }
    return result;
  }
  const cover=masks.pelvis.map(([x,y])=>[lowerShellX(x,y),y]);
  const slice=(lo,hi)=>sliceAtY(sliceAtY(cover,lo,true),hi,false);
  // Overlapping shrouds keep the load-bearing joints inside their sockets.
  masks.hip=slice(187,237.5);
  masks.upperShell=slice(225.5,308.5);
  masks.kneeRim=slice(302,310);
  masks.lowerShell=slice(303,406);
  delete masks.pelvis;
  masks.chassis=masks.chassis.map(([x,y])=>[lowerShellX(x,y),y]);
  const shellJoint=(x,y)=>point(lowerShellX(x,y),y);
  const footPin=shellJoint(364.5,394), kneePin=shellJoint(367,305.5), hipPin=shellJoint(368.5,233);
  function crop(image, vertices) {
    const xs=vertices.map(p=>p[0]),ys=vertices.map(p=>p[1]);
    const x=Math.floor(Math.min(...xs))-1,y=Math.floor(Math.min(...ys))-1;
    const w=Math.ceil(Math.max(...xs))-x+1,h=Math.ceil(Math.max(...ys))-y+1;
    const surface=document.createElement('canvas');
    const resolution=Math.min(2,image.naturalWidth/675||image.width/675);
    surface.width=Math.ceil(w*resolution);surface.height=Math.ceil(h*resolution);
    const g=surface.getContext('2d');
    g.scale(resolution,resolution);g.translate(-x,-y);g.beginPath();
    vertices.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));
    g.closePath();g.clip();g.drawImage(image,0,0,675,450);
    return {surface,x,y,w:surface.width/resolution,h:surface.height/resolution};
  }
  const ellipseMask = (cx,cy,rx,ry,angle) => Array.from({length:64},(_,i)=>{
    const t=i*tau/64, p=turn(point(rx*Math.cos(t),ry*Math.sin(t)),angle);
    return [cx+p.x,cy+p.y];
  });
  const nearHub = {x:lowerShellX(400,412),y:412,rx:4.2*1.12,ry:18.3,angle:.021};
  let pieces,toolAtlas;
  const ready=(async()=>{
    if(typeof document==='undefined'||typeof Image==='undefined')return false;
    const load=url=>new Promise(resolve=>{
      const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=boltzAsset(url);
    });
    const [art,tool]=await Promise.all([load('assets/hero-humanoid.webp'),load('assets/parallel-gripper.webp')]);
    toolAtlas=tool;
    if(art) {
      try {
        const result={};
        for(const [key,vertices] of Object.entries(masks))result[key]=crop(art,vertices);
        const h=nearHub;
        result.nearHub=crop(art,ellipseMask(h.x,h.y,h.rx,h.ry,h.angle));
        pieces=result;
      }catch{pieces=null;}
    }
    if(typeof window.dispatchEvent==='function'&&typeof Event==='function')window.dispatchEvent(new Event('coverartready'));
    return Boolean(pieces&&toolAtlas);
  })();

  function rigid(src,dest,factor,angle=0) {
    const c=factor*Math.cos(angle),s=factor*Math.sin(angle);
    return {c,s,x:dest.x-c*src.x+s*src.y,y:dest.y-s*src.x-c*src.y};
  }
  const move = (m,p) => point(m.c*p.x-m.s*p.y+m.x,m.s*p.x+m.c*p.y+m.y);
  function between(a,b,c,d) {
    return rigid(a,c,length(c,d)/length(a,b),Math.atan2(d.y-c.y,d.x-c.x)-Math.atan2(b.y-a.y,b.x-a.x));
  }
  function ik(a,b,l1,l2) {
    const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);
    const along=(l1*l1-l2*l2+dist*dist)/(2*dist);
    const across=Math.sqrt(Math.max(0,l1*l1-along*along));
    return point(a.x+(dx*along+dy*across)/dist,a.y+(dy*along-dx*across)/dist);
  }
  function baseTravel(frame,p) {
    if(p.stage==='rest')return 0;
    const t=frame.execute;
    return p.mode==='transfer' ? -17*ramp(t,.50,.78) : p.mode==='push' ? 12*ramp(t,.38,.85) : 0;
  }
  // The two rigid links fold away from the camera. Their exposed end cap and
  // the central panel seam remain inside the original long fairing.
  const radians=degrees=>degrees*Math.PI/180;
  const restBend=radians(6);
  const lowerLength=(footPin.y-kneePin.y)/Math.cos(restBend);
  const restDepth=lowerLength*Math.sin(restBend);
  const upperLength=Math.hypot(kneePin.y-hipPin.y,restDepth);
  const viewSide=-Math.sin(radians(10)), viewUp=Math.sin(radians(6));
  function shellPlane(from,to,start,end) {
    const dy=to.y-from.y;
    const shear=(end.x-start.x-scale*(to.x-from.x))/dy;
    const sy=(end.y-start.y)/dy;
    return {c:scale,s:0,shear,sy,x:start.x-from.x*scale-from.y*shear,y:start.y-from.y*sy};
  }
  function foldingSupport(base,mode,t) {
    const reach=ramp(t,0,.33);
    let load;
    if(mode==='lift')load=reach-ramp(t,.43,.84);
    else if(mode==='transfer')load=reach-.72*ramp(t,.43,.57)+.72*ramp(t,.75,.85)-ramp(t,.85,1);
    else load=.55*reach+.45*ramp(t,.43,.85)-ramp(t,.85,1);
    const bend=restBend+radians(7)*load;
    const depth=lowerLength*Math.sin(bend);
    const rise=lowerLength*Math.cos(bend);
    const fullRise=rise+Math.sqrt(upperLength*upperLength-depth*depth);
    const root=move(base,footPin);
    const middle=move(base,point(kneePin.x+(depth-restDepth)*viewSide,footPin.y-rise-(depth-restDepth)*viewUp));
    // The top pin rises inside the overlapping hip socket; the waist keeps
    // its original world-space target throughout each task.
    const top=move(base,point(hipPin.x,footPin.y-fullRise));
    return {root,middle,top,depth,rise,fullRise,
      lower:shellPlane(footPin,kneePin,root,middle),upper:shellPlane(kneePin,hipPin,middle,top),
      rim:rigid(kneePin,middle,scale)};
  }
  // Measure from the working pads to the wrist flange; the pads follow the
  // action path while the two arm links reach the shorter working tool.
  const upperArmLength=length(upper,elbow)*scale,forearmLength=length(elbow,wrist)*scale;
  const toolSpan=1275;
  const removedBeam=.20*(669-137),shortSpan=toolSpan-removedBeam;
  const workingToolLength=.87*length(wrist,toolCenter)*scale*shortSpan/toolSpan;
  const workingToolWidthScale=.925;
  function pose(frame) {
    const p=window.BoltzCoverActions.pose(frame);
    const t=p.stage==='rest'?0:frame.execute, drive=baseTravel(frame,p);
    const base=rigid(point(0,0),offset(home,drive,0),scale);
    const engage=ramp(t,0,.32);
    const lift=ramp(t,.43,.75);
    const tilt=-.115*engage+(p.mode==='push'?-.045*ramp(t,.4,.75):.095*lift);
    const abdomen=rigid(pelvis,move(base,pelvis),scale,tilt*.48);
    const chest=rigid(waist,move(abdomen,waist),scale,tilt);
    const grip=projectWork(p.grip),cube=projectWork(p.block);
    const socket=move(chest,upper);
    const toolAxis=point(Math.sin(p.toolAngle),Math.cos(p.toolAngle));
    const handAxis=point(Math.sin(p.toolAngle-.53),Math.cos(p.toolAngle-.53));
    const normal=point(toolAxis.y,-toolAxis.x);
    const target=offset(grip,-workingToolLength*handAxis.x,-workingToolLength*handAxis.y);
    // Near full reach, the shoulder bearing advances in its socket so the
    // fixed-length links can reach the wrist without stretching.
    const reach=length(socket,target),limit=upperArmLength+forearmLength-.09;
    const excess=reach-limit,blend=.35;
    const slide=excess<=-blend?0:excess>=blend?excess:(excess+blend)**2/(4*blend);
    const shoulder=offset(socket,(target.x-socket.x)*slide/reach,(target.y-socket.y)*slide/reach);
    const hinge=ik(shoulder,target,upperArmLength,forearmLength);
    const activeHand=between(wrist,toolCenter,target,grip);
    const other=move(chest,otherShoulder);
    const bend=p.mode==='transfer' ? -.27*ramp(t,.48,.76) : p.mode==='push' ? -.18*lift : .12*lift;
    const otherHinge=add(other,linkVector(otherShoulder,otherElbow,tilt-.13*engage+bend*.3));
    const otherEnd=add(otherHinge,linkVector(otherElbow,otherWrist,tilt+.08*engage+bend));
    const head=rigid(neck,move(chest,neck),scale,tilt-.10*engage+.11*lift);
    const axis=(radial,down)=>offset(grip,normal.x*radial+toolAxis.x*down,normal.y*radial+toolAxis.y*down);
    return {p,base,fold:foldingSupport(base,p.mode,t),chest,head,abdomen,drive,grip,cube,shoulder,target,hinge,other,otherHinge,otherEnd,activeHand,
      activeUpper:between(upper,elbow,shoulder,hinge),activeFore:between(elbow,wrist,hinge,target),
      passiveUpper:between(otherShoulder,otherElbow,other,otherHinge),passiveFore:between(otherElbow,otherWrist,otherHinge,otherEnd),
      passiveHand:rigid(otherWrist,otherEnd,scale,tilt+.12*engage+bend),
      gap:p.gap*.51,axis};
  }
  function sprite(ctx,key,transform) {
    ctx.save();ctx.transform(transform.c,transform.s,transform.shear??-transform.s,transform.sy??transform.c,transform.x,transform.y);
    if(pieces) {
      const item=pieces[key];
      ctx.drawImage(item.surface,item.x,item.y,item.w,item.h);
    } else {
      trace(ctx,masks[key],'#d89753',1.35,'#53331f');
      if(key==='head') {
        oval(ctx,365,41,12.8,23.8,'#191817','#b87539',1.3);
        oval(ctx,390,37,3.3,7.3,'#29211b','#efa055',1);
      } else if(key==='chest') {
        trace(ctx,[[335,109],[352,115],[380,115],[405,110]],'#ee9b55',1.2);
      } else if(key==='upperShell') {
        trace(ctx,[[340,238],[352,273],[356,300],[365,305],[375,300],[384,265],[396,239]],'#ba7f47',1.1);
      } else if(key==='lowerShell') {
        trace(ctx,[[354,310],[359,344],[356,389],[361,396],[371,396],[375,387],[380,310]],'#b57945',1.1);
      } else if(key==='kneeRim') {
        trace(ctx,[[353,302],[361,306],[368,307],[376,305],[380,302]],'#d39a61',1.1);
      } else if(key==='chassis') {
        for(const [ox,y,rx,ry] of [[341,408,8.3,25],[398,412,9,26]]) {
          const x=lowerShellX(ox,y);
          for(const v of [1,.60,.23])oval(ctx,x,y,rx*v,ry*v,v===1?'#251c17':null,'#df9350',1);
        }
      }
    }
    ctx.restore();
  }
  function trace(ctx,points,stroke,width,fill) {
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function oval(ctx,x,y,rx,ry,fill,stroke,width=.55) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }

  // The hub rotates in its foreshortened plane while the narrow wheel housing stays level.
  function wheel(ctx,key,h,base,angle) {
    const hub=pieces[key];
    ctx.save();ctx.transform(base.c,base.s,-base.s,base.c,base.x,base.y);
    ctx.translate(h.x,h.y);ctx.rotate(h.angle);ctx.scale(h.rx,h.ry);
    ctx.rotate(angle);ctx.scale(1/h.rx,1/h.ry);ctx.rotate(-h.angle);ctx.translate(-h.x,-h.y);
    ctx.drawImage(hub.surface,hub.x,hub.y,hub.w,hub.h);ctx.restore();
  }
  // Each jaw includes its own slider and flat pad. Positions are measured in
  // the gripper texture with x along each finger and y along the cross-slide.
  const toolLayers={
    body:{src:[2,2,360,325],dst:[737,178,719,650],originY:508.5},
    upper:{src:[2,330,386,81],dst:[92,249,771,161],originY:392},
    lower:{src:[2,414,386,86],dst:[92,598,771,172],originY:625}
  };
  const multiply=(p,k)=>point(p.x*k,p.y*k);
  // The square block is viewed between its left and right corners. Its two
  // opposite gripping faces are parallel planes in the horizontal x/z slice.
  const workScale=.51,cubeHalfWidth=8.5*workScale,cubeHalfDepth=4;
  const planeDistance=1/Math.hypot(1/cubeHalfWidth,1/cubeHalfDepth);
  const railAngle=Math.atan2(planeDistance/cubeHalfWidth,planeDistance/cubeHalfDepth);
  const elevation=.265,openHalfGap=6.35,pushHalfGap=2.45,padThickness=1.55*workingToolWidthScale;
  const jawScale=padThickness*toolSpan/115,bodyWidth=31.8*workingToolWidthScale;
  const bounded=t=>Math.max(0,Math.min(1,t));
  // Coordinates are relative to the inner pad. Keep the pad and the slider
  // intact and remove stock only from the straight beam between them.
  const jawX=x=>x-removedBeam*bounded((x-165)/(665-165));
  // Calibrated against both projected inner pad edges in the parked view.
  const parkedHalfGap=3.23;
  function activeTool(r) {
    const p=r.p;
    const geom=window.BoltzCoverActions.geometry;
    const push=p.mode==='push';
    const shut=push?geom.closedGap:geom.blockRadius;
    const pushOffset=geom.closedGap+geom.jawThickness+geom.blockRadius;
    const clear=p.stage==='retract'&&push?ramp(p.block.x-p.grip.x-pushOffset,3,11):0;
    const closure=bounded((geom.openGap-p.gap)/(geom.openGap-shut))*(1-clear);
    // Open on approach. After placing the block, wait for the pads to lift
    // above it before letting the tool return to its relaxed aperture.
    let spread=push?0:ramp(p.toolAngle,-.46,-.06);
    if(!push && p.stage==='retract')spread*=1-ramp(p.block.y-p.grip.y,9,23);
    const readyGap=parkedHalfGap+(openHalfGap-parkedHalfGap)*spread;
    const gap=readyGap+((push?pushHalfGap:planeDistance)-readyGap)*closure;
    const across=point(Math.cos(p.toolAngle),-Math.sin(p.toolAngle)),down=point(-across.y,across.x);
    const vector=v=>point(across.x*v.x+down.x*(v.y+elevation*v.z),
      across.y*v.x+down.y*(v.y+elevation*v.z));
    // Both jaws yaw with the motor during the approach. The push lines its
    // outer pad up with the adjacent face while the pinch spans opposite faces.
    const turn=push?ramp(closure,0,1):0;
    const angle=railAngle*(2*turn-1);
    const rail3={x:Math.sin(angle),y:0,z:-Math.cos(angle)};
    const rail=vector(rail3);
    // Keep the flange on the existing wrist. The jaw axis lies in the cube's
    // vertical face, perpendicular to the rail in 3-D, even though the
    // projected fingers reach diagonally across the image.
    const u=point(r.target.x-r.grip.x,r.target.y-r.grip.y);
    const x=u.x*across.x+u.y*across.y,screenY=u.x*down.x+u.y*down.y;
    const z=-x*rail3.x/rail3.z;
    const shaft3={x,y:screenY-elevation*z,z};
    const side={x:shaft3.y*rail3.z,y:z*rail3.x-x*rail3.z,z:-shaft3.y*rail3.x};
    const norm=(Math.sign(side.z-elevation*side.y)||1)*Math.hypot(side.x,side.y,side.z);
    const cross3={x:side.x/norm,y:side.y/norm,z:side.z/norm};
    const cross=vector(cross3);
    // During the push the outside of the positive jaw bears on the near-left
    // face. The other jaw stays clear. Advance this tool in camera depth
    // without moving the original wrist, cube, or grip path on the screen.
    const depth=push?closure*(workScale*pushOffset*rail3.x-planeDistance-pushHalfGap-padThickness)/rail3.z:0;
    const bodyU=multiply(u,toolSpan/shortSpan),bodyV=multiply(rail,bodyWidth);
    const bodyOrigin=add(add(r.grip,multiply(bodyU,-removedBeam/toolSpan)),multiply(bodyV,(508.5-505)/toolSpan));
    return {mouth:r.grip,wrist:r.target,rail,gap,shaft3,rail3,cross3,cross,
      center3:{x:0,y:-elevation*depth,z:depth},thickness:padThickness,
      u,jawV:multiply(rail,jawScale),bodyU,bodyV,bodyOrigin,push};
  }
  function idleTool(r) {
    // The far wrist carries the same tool, turned to show its motor face. The
    // measured transverse scale and open pad spacing come from the cover art.
    const fromSource=675/1536*scale;
    const width=.079365*toolSpan*fromSource,gap=22.579*fromSource*.5;
    const neutral=Math.atan2(r.passiveHand.s,r.passiveHand.c)-radians(43);
    // As the free arm swings in, turn the nearest pad just clear of the hip.
    // The tip describes a circle about the unchanged wrist bearing.
    const tip=workingToolLength*1.034,outside=gap+padThickness+.4;
    const hipEdge=r.base.x+406.5*scale+.35;
    const cosine=bounded((r.otherEnd.x-hipEdge)/Math.hypot(tip,outside));
    const limit=-Math.acos(cosine)-Math.atan2(outside,tip);
    const over=neutral-limit,blend=radians(1.5);
    const correction=over<=-blend?0:over>=blend?over:(over+blend)**2/(4*blend);
    const angle=neutral-correction;
    const shaft=point(Math.cos(angle),Math.sin(angle)),rail=point(-shaft.y,shaft.x);
    const u=multiply(shaft,workingToolLength),v=multiply(rail,width);
    const mouth=offset(r.otherEnd,-u.x,-u.y);
    const bodyU=multiply(u,toolSpan/shortSpan);
    const bodyOrigin=add(add(mouth,multiply(bodyU,-removedBeam/toolSpan)),multiply(v,(508.5-505)/toolSpan));
    const cross=add(multiply(shaft,-.43),multiply(rail,-.60));
    // The visible pad face matches the working jaw's stock gauge; the motor
    // retains the broader transverse face seen at this angle.
    const jawV=multiply(rail,jawScale);
    return {mouth,rail,gap,u,jawV,bodyOrigin,bodyU,bodyV:v,cross};
  }
  function vectorGripperPart(ctx,part) {
    // These metal outlines also render while the photographic parts are loading.
    ctx.save();
    ctx.lineJoin='round';
    ctx.lineCap='round';
    const plate=(points,fill,edge,width=.018)=>{
      ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle=fill;ctx.fill();
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();}
    };
    const line=(x1,y1,x2,y2,color,width)=>{
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    };
    const bolt=(x,y,r)=>{
      ctx.beginPath();ctx.ellipse(x,y,r,r*.83,0,0,Math.PI*2);
      ctx.fillStyle='#271b16';ctx.fill();ctx.strokeStyle='#d89351';ctx.lineWidth=.009;ctx.stroke();
      line(x-r*.40,y+r*.15,x+r*.40,y-r*.20,'#b18057',.007);
    };
    if(part==='body'){
      // The rear flange, bevels, and recessed side panel establish the rigid motor housing.
      plate([[.84,-.24],[.95,-.22],[1,-.17],[1,.18],[.94,.24],[.84,.26]],'#59351f','#e7a05a');
      line(.96,-.16,.96,.14,'#b46e36',.013);
      plate([[.44,-.30],[.51,-.39],[.79,-.39],[.90,-.27],[.91,.25],[.80,.39],[.51,.39],[.44,.31]],'#744021','#d68c47');
      plate([[.44,-.30],[.51,-.39],[.79,-.39],[.90,-.27],[.70,-.22],[.51,-.24]],'#b7753b','#eeb36a',.012);
      plate([[.51,.25],[.72,.23],[.91,.16],[.91,.25],[.80,.39],[.51,.39]],'#482a1c',null);
      plate([[.56,-.19],[.81,-.22],[.85,-.16],[.85,.14],[.77,.20],[.55,.21]],'#512f20','#a86636',.012);
      for(let i=0;i<3;i++)line(.62,-.072+i*.070,.78,-.097+i*.070,'#925932',.011);
      // A dark vertical travel slot separates the two copper guide lips.
      plate([[.433,-.29],[.488,-.32],[.51,-.28],[.51,.29],[.467,.33],[.433,.29]],'#29231f','#be7f48',.016);
      line(.46,-.26,.46,.26,'#805437',.011);
      bolt(.82,-.26,.028);bolt(.81,.26,.028);
    }else{
      const y0=toolLayers[part].originY,sign=part==='upper'?-1:1;
      const x=v=>(jawX(v)-135)/toolSpan;
      for(const section of sections[part]){
        const face=section.points.map(([vx,vy])=>[x(vx),(vy-y0)/toolSpan]);
        const pad=section.metal==='pad';
        plate(face,pad?'#3c3937':'#8c5029',pad?'#a88b66':'#d99856',.010);
      }
      line(x(161),sign*.022,x(644),sign*.022,'#d99c5c',.009);
      line(x(109),sign*.008,x(138),sign*.008,'#cec1a8',.010);
      bolt(x(772),sign*.063,.021);
    }
    ctx.restore();
  }
  function gripperPart(ctx,key,origin,u,v) {
    ctx.save();ctx.transform(u.x,u.y,v.x,v.y,origin.x,origin.y);
    const {src,dst,originY}=toolLayers[key],[x,y,w,h]=dst;
    if(!toolAtlas){
      if(key==='body')ctx.scale(1,.65);
      vectorGripperPart(ctx,key);
    }else if(key==='body'){
      ctx.drawImage(toolAtlas,...src,(x-135)/toolSpan,(y-originY)/toolSpan,w/toolSpan,h/toolSpan);
    }else{
      const cuts=[x,165,665,x+w];
      for(let i=0;i<3;i++){
        const a=cuts[i],b=cuts[i+1],left=jawX(a),width=jawX(b)-left;
        const sx=src[0]+(a-x)*src[2]/w,sw=(b-a)*src[2]/w;
        ctx.drawImage(toolAtlas,sx,src[1],sw,src[3],(left-135)/toolSpan,(y-originY)/toolSpan,width/toolSpan,h/toolSpan);
      }
    }
    ctx.restore();
  }
  // These silhouettes trace the motor, beam and friction-pad outlines on the
  // photographic face. Their second face is offset along the actual third axis.
  const sections={
    body:[
      {metal:'body',points:[[740,236],[761,202],[785,184],[1161,182],[1201,189],[1250,244],[1274,286],[1315,297],[1322,256],[1340,249],[1394,249],[1417,277],[1440,372],[1453,492],[1442,623],[1416,707],[1393,729],[1339,730],[1321,722],[1316,699],[1278,702],[1238,733],[1183,792],[1149,815],[789,823],[753,807],[741,785]]}
    ],
    upper:[
      {metal:'beam',points:[[110,304],[130,288],[660,288],[673,265],[697,251],[814,255],[850,274],[852,377],[833,398],[688,398],[666,382],[655,372],[116,375]]},
      {metal:'pad',points:[[96,308],[106,299],[142,300],[148,307],[147,379],[140,389],[104,392],[96,384]]}
    ],
    lower:[
      {metal:'beam',points:[[106,631],[129,617],[659,616],[674,603],[698,601],[825,607],[852,625],[853,742],[833,762],[688,761],[668,746],[653,734],[114,728]]},
      {metal:'pad',points:[[96,635],[107,625],[142,627],[148,634],[147,706],[138,721],[104,723],[96,714]]}
    ]
  };
  const wallMaterial={
    body:['#281b17','#604020','#b37a3e','#936035'],
    beam:['#3e291e','#865730','#c28f56','#b47d4a'],
    pad:['#222125','#3c3837','#716b62','#695e54']
  };
  const wallPatches={body:[126,83,100,56],beam:[61,362,160,28],pad:[8,369,14,21]};
  function sideWalls(ctx,key,origin,u,v,depth) {
    const y0=toolLayers[key].originY;
    const project=([x,y])=>{
      const d=((key==='body'?x:jawX(x))-135)/toolSpan;
      return point(origin.x+u.x*d+v.x*(y-y0)/toolSpan,origin.y+u.y*d+v.y*(y-y0)/toolSpan);
    };
    const winding=Math.sign(u.x*v.y-u.y*v.x);
    for(const section of sections[key]){
      const face=section.points.map(project),colors=wallMaterial[section.metal];
      for(let i=0;i<face.length;i++){
        const a=face[i],b=face[(i+1)%face.length];
        const dx=b.x-a.x,dy=b.y-a.y;
        if((dx*depth.y-dy*depth.x)*winding<=0)continue;
        const c=offset(b,-depth.x,-depth.y),d=offset(a,-depth.x,-depth.y);
        const gradient=ctx.createLinearGradient(d.x,d.y,a.x,a.y);
        gradient.addColorStop(0,colors[0]);gradient.addColorStop(.23,colors[1]);
        gradient.addColorStop(.86,colors[1]);gradient.addColorStop(1,colors[2]);
        trace(ctx,[[a.x,a.y],[b.x,b.y],[c.x,c.y],[d.x,d.y]],null,0,gradient);
        if(toolAtlas){
          const [x,y,w,h]=wallPatches[section.metal];
          ctx.save();ctx.transform(dx,dy,-depth.x,-depth.y,a.x,a.y);
          ctx.globalAlpha=.53;
          ctx.drawImage(toolAtlas,x,y,Math.min(w,Math.max(6,Math.hypot(dx,dy)*12)),h,0,0,1,1);
          ctx.restore();
        }
        if(Math.hypot(dx,dy)>2.4){
          // Two far-edge machining marks preserve the point-cloud surface at close range.
          for(const t of [.67,.83]){
            trace(ctx,[[a.x-depth.x*t,a.y-depth.y*t],[b.x-depth.x*t,b.y-depth.y*t]],
              colors[3],.065);
          }
        }
      }
    }
  }
  function solidPart(ctx,key,origin,u,v,t,stock) {
    if(t.cross){
      const depth=multiply(t.cross,stock*workingToolWidthScale);
      origin=add(origin,multiply(depth,.5));
      sideWalls(ctx,key,origin,u,v,depth);
    }
    gripperPart(ctx,key,origin,u,v);
  }
  function jaw(ctx,t,sign) {
    const pad=add(t.mouth,multiply(t.rail,sign*t.gap));
    solidPart(ctx,sign<0?'upper':'lower',pad,t.bodyU,t.jawV,t,1.40);
  }
  function housing(ctx,t) {
    solidPart(ctx,'body',t.bodyOrigin,t.bodyU,t.bodyV,t,3.1);
  }
  function renderArt(ctx,r) {
    sprite(ctx,'lowerShell',r.fold.lower);
    sprite(ctx,'upperShell',r.fold.upper);
    sprite(ctx,'kneeRim',r.fold.rim);sprite(ctx,'hip',r.base);
    sprite(ctx,'chassis',r.base);
    const spin=r.drive/12;
    if(pieces && Math.abs(spin)>.001) {
      wheel(ctx,'nearHub',nearHub,r.base,spin);
    }
    sprite(ctx,'waist',r.abdomen);
    sprite(ctx,'upper',r.activeUpper);sprite(ctx,'fore',r.activeFore);
    sprite(ctx,'chest',r.chest);sprite(ctx,'head',r.head);
    sprite(ctx,'otherUpper',r.passiveUpper);sprite(ctx,'otherFore',r.passiveFore);
    const idle=idleTool(r);
    housing(ctx,idle);jaw(ctx,idle,-1);jaw(ctx,idle,1);
    const tool=activeTool(r);
    housing(ctx,tool);
    if(!tool.push)jaw(ctx,tool,1);
    const radius=window.BoltzCoverActions.geometry.blockRadius*workScale;
    sprite(ctx,'cube',rigid(cubeTextureCenter,r.cube,2*radius/(198.5-174.9)));
    // The cube conceals the rear jaw during grasping. Both jaws stay outside
    // its near-left face during a side push, with just one pad in contact.
    if(tool.push)jaw(ctx,tool,1);
    jaw(ctx,tool,-1);
  }

  const floorDots=[];
  for(let j=0;j<10;j++)for(let i=0;i<57;i++){
    const x=32+i*4.5+(j%2)*2+j*.47,y=164+j*2.5+.035*(i-27);
    const strength=(Math.sin(i*3.1+j*6.3)+1)/2;
    if(strength>.26) floorDots.push([x,y,.2+strength*.19]);
  }
  function studio(ctx,r,frame) {
    ctx.fillStyle='rgba(212,125,57,.28)';
    for(const [x,y,d] of floorDots)ctx.fillRect(x,y,d*1.5,d);
    const ground=move(r.base,point(369,434));
    oval(ctx,ground.x,ground.y,26,3.5,'rgba(8,8,10,.62)');
    // The platform is raised to the grasp height and leaves the wheels unobstructed.
    const y=projectWork(point(0,window.BoltzCoverActions.geometry.tableY)).y;
    trace(ctx,[[87,y],[168,y+.8],[177,y-4],[98,y-4.6]],'#725444',.55,'rgba(32,29,29,.69)');
    trace(ctx,[[87,y],[87,y+2],[168,y+2.8],[177,y-2]],'rgba(168,111,72,.62)',.7);
    for (const x of [92,163])trace(ctx,[[x,y+2.6],[x,ground.y-1.5],[x+1.6,ground.y-1.7]],'rgba(137,94,66,.5)',.65);
    if(frame.selected && (frame.phase===2||frame.flow>=1)){
      ctx.save();ctx.setLineDash([.85,2.6]);
      const trail=window.BoltzCoverActions.trail(frame).map(p=>{const q=projectWork(p);return [q.x,q.y];});
      trace(ctx,trail,'rgba(243,151,86,.47)',.58);ctx.restore();
    }
  }
  function draw(ctx,frame) {
    if(!window.BoltzCoverActions)return;
    const r=pose(frame);
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    studio(ctx,r,frame);
    renderArt(ctx,r);
    ctx.restore();
  }
  function connector(frame) {
    const p=window.BoltzCoverActions.pose(frame);
    return [home.x+366*scale+baseTravel(frame,p),home.y+418*scale];
  }
  window.BoltzCoverHumanoid=Object.freeze({draw,connector,ready});
})();

})();

/* native/hero-explore.js */
(() => {
(() => {
  'use strict';

  const labels={
    open:['Explore the trajectories','探索采样轨迹'],
    time:['Timeline','时间轴'],
    replay:['Replay this sample','重播本轮'],
    candidate:['Track candidate','跟踪候选点'],
    all:['All candidates','全部候选点'],
    hint:['Pick a dot on the landscape or choose a candidate to follow its path.','点选地形上的光点，或选择一个候选点查看其轨迹。'],
    energy:['Energy along path','沿途能量'],
    start:['Initial','起始'],
    now:['Current','当前'],
    rank:['Energy rank','能量排名']
  };
  const signed=value=>value.toFixed(3).replace('-','−');
  function setText(node,value) {
    if (node.textContent!==value) node.textContent=value;
  }
  function mount(group,canvas,duration,candidateCount,seek,redraw) {
    const panel=document.createElement('details');
    panel.className='cover-explore';
    panel.innerHTML=`<summary><span data-copy="open"></span></summary>
      <div class="cover-explore-body">
        <div class="cover-explore-transport">
          <label class="cover-explore-timeline">
            <span data-copy="time"></span><span data-clock aria-hidden="true"></span>
            <input type="range" data-time min="0" step=".01" value="0" aria-controls="hero-linked-scene">
          </label>
          <button type="button" data-replay aria-controls="hero-linked-scene"><span aria-hidden="true">↻</span> <span data-copy="replay"></span></button>
        </div>
        <div class="cover-explore-selection">
          <label><span data-copy="candidate"></span><select data-candidate aria-controls="hero-linked-scene"><option value="-1" data-copy="all"></option></select></label>
          <span class="cover-explore-hint" data-copy="hint"></span>
        </div>
        <div class="cover-explore-telemetry" hidden>
          <div class="cover-explore-profile"><span data-copy="energy"></span>
            <svg viewBox="0 0 130 31" aria-hidden="true" preserveAspectRatio="none">
              <path d="M0 29H130" stroke="#444952" stroke-dasharray="2 3" fill="none"/>
              <polyline data-profile fill="none" stroke="#afd9f6" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
              <circle data-tip r="2.3" fill="#d4ecff"/>
            </svg>
          </div>
          <div><span data-copy="start"></span><strong data-start></strong></div>
          <div><span data-copy="now"></span><strong data-energy></strong></div>
          <div><span data-copy="rank"></span><strong data-rank></strong></div>
        </div>
      </div>`;
    group.querySelector('figcaption').append(panel);
    const one=selector=>panel.querySelector(selector);
    const slider=one('[data-time]'),clock=one('[data-clock]'),selector=one('[data-candidate]');
    const hint=one('.cover-explore-hint'),telemetry=one('.cover-explore-telemetry');
    const start=one('[data-start]'),current=one('[data-energy]'),rank=one('[data-rank]');
    const profile=one('[data-profile]'),tip=one('[data-tip]');
    const copies=Array.from(panel.querySelectorAll('[data-copy]'));
    let lang,tracked=-1,frame,view;
    slider.max=String(duration);
    for(let i=0;i<candidateCount;i++) {
      const option=document.createElement('option');
      option.value=String(i);
      option.textContent='#'+String(i+1).padStart(2,'0');
      selector.append(option);
    }

    function language() {
      lang=document.documentElement.lang.startsWith('zh')?1:0;
      for (const node of copies) setText(node,labels[node.dataset.copy][lang]);
      slider.setAttribute('aria-label',labels.time[lang]);
    }
    function visibility() {
      panel.hidden=canvas.parentElement.hidden;
    }
    function choose(index) {
      tracked=index;
      selector.value=String(index);
      if (tracked>=0) panel.open=true;
      redraw();
    }
    function hit(event) {
      if (!frame || !view) return -1;
      const rect=canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      const scale=view.size/300;
      const x=(event.clientX-rect.left)*view.width/rect.width-view.origin[0];
      const y=(event.clientY-rect.top)*view.height/rect.height-view.origin[1];
      if (x<0 || x>view.size || y<0 || y>view.size*2/3) return -1;
      let closest=-1,distance=event.pointerType==='touch'?18:12;
      frame.surface.particles.forEach(({point},i)=>{
        const d=Math.hypot(x-point[0]*scale,y-point[1]*scale);
        if (d<distance) { closest=i;distance=d; }
      });
      return closest;
    }
    canvas.addEventListener('pointermove',event=>{
      if (event.pointerType==='mouse') canvas.classList.toggle('cover-candidate-hit',hit(event)>=0);
    });
    canvas.addEventListener('pointerleave',()=>canvas.classList.remove('cover-candidate-hit'));
    canvas.addEventListener('click',event=>{
      const i=hit(event);
      if (i>=0) choose(i);
    });
    selector.addEventListener('change',()=>choose(Number(selector.value)));
    slider.addEventListener('input',()=>seek(Number(slider.value),false));
    one('[data-replay]').addEventListener('click',()=>seek(0,true));
    panel.addEventListener('toggle',redraw);
    window.addEventListener('languagechange',language);
    window.addEventListener('motionpanelchange',visibility);
    language();
    visibility();

    return {
      get index() { return tracked; },
      render(next,layout) {
        frame=next;view=layout;
        if (!panel.open || panel.hidden) return;
        const time=next.time.toFixed(2);
        slider.value=time;
        const unit=lang?' 秒':' s';
        const clockText=time+' / '+duration.toFixed(2)+unit;
        setText(clock,clockText);
        if (slider.getAttribute('aria-valuetext')!==clockText) slider.setAttribute('aria-valuetext',clockText);
        const f=next.surface.followed;
        telemetry.hidden=!f;hint.hidden=Boolean(f);
        if (!f) return;
        setText(start,signed(f.startEnergy));
        setText(current,signed(f.energy));
        setText(rank,f.rank+' / '+candidateCount);
        // All candidates share the same schematic energy axis, so slopes and
        // magnitudes remain comparable when switching the tracked point.
        const points=f.history.map(({e},j)=>{
          const x=3+124*(j===f.history.length-1?f.step:j)/f.steps;
          const y=2+27*(1-Math.max(0,Math.min(1,(e+1.1)/2.2)));
          return [x.toFixed(2),y.toFixed(2)];
        });
        const coords=points.map(p=>p.join(',')).join(' ');
        if (profile.getAttribute('points')!==coords) {
          profile.setAttribute('points',coords);
          const end=points[points.length-1];
          tip.setAttribute('cx',end[0]);tip.setAttribute('cy',end[1]);
        }
      }
    };
  }
  window.BoltzCoverExplorer={mount};
})();

})();

/* native/method-interactive.js */
(() => {
/* Reviewer controls for the five schematic method demonstrations. */
(() => {
  'use strict';
  const names=['cond','ising','decode','flow','rank'];

  function mount(state, updateControls, scheduleMotion) {
    if (!names.includes(state.name)) return;
    const panel=state.canvas.closest('.motion-study-panel');
    if (!panel) return;
    const bar=document.createElement('div');
    bar.className='method-tool';
    const fields=new Map(), translations=[];
    let locale;

    function element(tag,parent=bar) {
      const node=document.createElement(tag);
      parent.append(node);
      return node;
    }
    function translated(node,en,zh) {
      translations.push({node,en,zh});
      return node;
    }
    function group(en,zh) {
      const row=element('div');
      row.className='mt-group';
      translated(element('span',row),en,zh).className='mt-label';
      return row;
    }
    function identify(node,key) {
      node.dataset.methodAction=key;
      node.setAttribute('aria-controls',state.canvas.id);
      fields.set(key,node);
      return node;
    }
    function button(parent,key,en,zh) {
      const node=identify(element('button',parent),key);
      node.type='button';
      if (en) translated(node,en,zh);
      return node;
    }
    function select(key,en,zh,choices) {
      const label=element('label');
      label.className='mt-group';
      translated(element('span',label),en,zh).className='mt-label';
      const node=identify(element('select',label),key);
      for (const [value,english,chinese] of choices) {
        translated(element('option',node),english,chinese).value=value;
      }
      return node;
    }
    switch(state.name) {
      case 'cond':
        select('instruction','Instruction','选择指令',[
          [0,'Place the black bowl on the plate','将黑碗放到盘子上'],
          [1,'Open the top drawer','打开柜子最上层抽屉'],
          [2,'Turn on the stove','打开炉灶']
        ]);
        break;
      case 'ising': {
        const row=element('div');
        row.className='mt-actions';
        button(row,'sweep','Step one sweep','扫描一次');
        button(row,'restart','Restart run','重置本轮');
        button(row,'new-seed','New initial spins','更换初始自旋');
        break;
      }
      case 'decode': {
        const row=group('Flip a Gray bit','翻转格雷码位');
        for (let i=0;i<4;i++) button(row,'bit-'+i).className='mt-bit';
        break;
      }
      case 'flow': {
        const label=element('label');
        label.className='mt-group mt-slider';
        translated(element('span',label),'Euler step','欧拉积分步').className='mt-label';
        const slider=identify(element('input',label),'euler');
        slider.type='range'; slider.min='0'; slider.max='10'; slider.step='1';
        fields.set('step-text',element('span',label));
        select('dimension','Show','显示维度',[[-1,'All dimensions','全部维度'],[0,'x','x'],[1,'z','z'],[2,'Gripper','夹爪']]);
        break;
      }
      case 'rank': {
        select('candidate','Inspect candidate','查看候选',[[-1,'All candidates','全部候选'],
          ...Array.from({length:8},(_,i)=>[i,'#'+(i+1),'#'+(i+1)])]);
        const row=element('div');
        row.className='mt-actions';
        button(row,'untrained','Before training','训练前');
        button(row,'trained','At convergence','收敛后');
        break;
      }
    }
    const readout=element('div');
    readout.className='mt-reading';
    panel.querySelector('.motion-study-sheet').after(bar);
    function setText(node,text) { if (node.textContent!==text) node.textContent=text; }
    function sync() {
      const zh=document.documentElement.lang.startsWith('zh');
      if (zh!==locale) {
        locale=zh;
        for (const item of translations) setText(item.node,zh?item.zh:item.en);
      }
      const d=state.scene.readout;
      if (!d) return;
      let summary='';
      switch(state.name) {
        case 'cond':
          fields.get('instruction').value=String(d.instruction);
          summary=(zh?'谷底坐标':'Valley coordinate')+'  x ≈ '+d.minimum.toFixed(2);
          break;
        case 'ising':
          fields.get('sweep').disabled=d.sweep>=120;
          summary=(zh?'当前能量':'Current energy')+' '+d.current.toFixed(2)+'  ·  '+(zh?'最低能量':'Lowest')+' '+d.best.toFixed(2);
          break;
        case 'decode':
          d.bits.forEach((v,i)=>{
            const bit=fields.get('bit-'+i);
            setText(bit,String(v));
            const label=zh?'切换第 '+(i+1)+' 位，当前值 '+v:'Flip bit '+(i+1)+', currently '+v;
            if (bit.getAttribute('aria-label')!==label) {
              bit.setAttribute('aria-label',label);
              bit.setAttribute('aria-pressed',String(!!v));
            }
          });
          summary=(zh?'二进制':'Binary')+' '+d.binary+'  ·  κ = '+d.index+'  ·  ε = '+d.noise.toFixed(2);
          break;
        case 'flow':
          fields.get('euler').value=String(d.step);
          setText(fields.get('step-text'),d.step+' / 10');
          fields.get('dimension').value=String(d.dimension);
          break;
        case 'rank':
          fields.get('candidate').value=String(d.selected);
          if (d.selected>=0) summary=(zh?'动作误差':'Action error')+' '+d.error.toFixed(3)+'  ·  '
             +(zh?'目标':'Target')+' '+(d.target*100).toFixed(2)+'%  ·  '+(zh?'模型':'Model')+' '+(d.probability*100).toFixed(2)+'%';
          break;
      }
      setText(readout,summary);
    }
    function act(action,value) {
      const scene=state.scene;
      // A clock tick may be newer than the displayed frame. Step the spins
      // and edit the Gray word the reader actually sees.
      let elapsed=scene.readout?.time ?? state.elapsed, hold=true;
      if (action==='instruction') elapsed=scene.instructionTime(elapsed,value);
      else if (['sweep','restart','new-seed'].includes(action)) elapsed=scene.searchTime(elapsed,action);
      else if (action.startsWith('bit-')) scene.flipBit(Number(action.slice(4)));
      else if (action==='euler') elapsed=scene.stepTime(elapsed,value);
      else if (action==='dimension') { scene.dimension=value; hold=false; }
      else if (action==='candidate') { scene.candidate=value; hold=false; }
      else if (action==='untrained' || action==='trained') elapsed=scene.trainingTime(elapsed,action==='trained');
      else return;
      if (hold) {
        state.elapsed=elapsed;
        state.paused=true;
        state.previousTick=null;
        updateControls(state);
      }
      state.dirty=true;
      scheduleMotion();
    }
    bar.addEventListener('click',e=>{
      const node=e.target.closest('button[data-method-action]');
      if (node && !node.disabled) act(node.dataset.methodAction);
    });
    bar.addEventListener('input',e=>{
      if (e.target.matches('input[type=range]')) act(e.target.dataset.methodAction,Number(e.target.value));
    });
    bar.addEventListener('change',e=>{
      if (e.target.matches('select')) act(e.target.dataset.methodAction,Number(e.target.value));
    });
    if (['cond','decode','rank'].includes(state.name)) {
      const canvas=state.canvas;
      function hit(e) {
        const rect=canvas.getBoundingClientRect();
        const x=(e.clientX-rect.left)*state.width/rect.width, y=(e.clientY-rect.top)*state.height/rect.height;
        return state.scene.hitRegions?.find(r=>x>=r.x && x<r.x+r.w && y>=r.y && y<r.y+r.h);
      }
      canvas.addEventListener('pointermove',e=>{ canvas.classList.toggle('mt-hot',Boolean(hit(e))); });
      canvas.addEventListener('pointerleave',()=>{ canvas.classList.remove('mt-hot'); });
      canvas.addEventListener('click',e=>{ const r=hit(e); if (r) act(r.action,r.value); });
    }
    sync();
    window.addEventListener('languagechange',sync);
    return {sync};
  }
  window.BoltzMethodTools={mount};
})();

})();

/* native/motion.js */
(() => {
/* Animated method illustrations. Synthetic examples accompany the paper's figures. */
(() => {
'use strict';
const sq = x => x * x;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const C = {
  bg:'#ffffff', bg2:'#f6f7f8', fg:'#111418', muted:'#5b636e', faint:'#cfd3d8',
  line:'#e4e6e9', card:'#ffffff', accent:'#1f63d6', base:'#8f98a3', alt:'#3f9c8a',
  alt2:'#b39a55', warm:'#e8743b', bad:'#d0504a', grid:'#eef0f2', slate:'#3b4656'
};
Object.entries(C).forEach(([key, hex]) => {
  C[key+'R'] = [1,3,5].map(start => parseInt(hex.slice(start,start+2),16));
});
function rgba(key, alpha) {
  return 'rgba('+C[key+'R'].join(',')+','+alpha+')';
}
let chinese = document.documentElement.lang.toLowerCase().startsWith('zh');
const translations = {
  'E(h | z)':'E(h | z)','source coordinate (schematic)':'源坐标（示意）','faint = unsatisfied':'浅色 = 耦合未满足','Shared flow head':'共享流动作头','10 Euler steps':'10 步欧拉积分',
  'Conditional BM · Ising search':'条件玻尔兹曼机 · 伊辛搜索','next replanning observation + instruction':'下次重规划的观测与指令','Gaussian · 25 padded dims':'高斯噪声 · 25 个填充维度','4-bit example':'4 位编码示意',

  'Noise-to-Action':'噪声到动作','Action-to-Action':'动作到动作','Condition-to-Action':'条件到动作','Boltzmann-to-Action':'玻尔兹曼到动作',
  'Flow':'流','Matching':'匹配','Ising':'伊辛','search':'搜索',
  'Multi-Head Attention':'多头注意力','Add & Norm':'残差与归一化','Feed Forward':'前馈网络','Flow Head':'流动作头',
  'Tokens':'输入词元','Energy':'能量','tokens':'词元','Visible layer':'可见层','Hidden layer':'隐藏层','0-1 code':'0–1 编码',
  'source':'源','Flow heads':'流动作头','Flow heads, K = 10':'流动作头，K = 10','Action':'动作','chunk':'序列','Robot':'机器人',
  'Coherent Ising machine':'相干伊辛机','GPU · frozen π':'GPU · 冻结 π','next observation o':'下一次观测 o',' and instruction l':' 与指令 l',
  'observation + instruction':'观测与语言指令','“put the black bowl on the plate”':'“将黑碗放到盘子上”','“open the top drawer of the cabinet”':'“打开柜子最上层抽屉”','“turn on the stove”':'“打开炉灶”',
  'source state h':'源状态 h','energy':'能量','Gaussian, fixed':'固定高斯分布','faint = frustrated':'浅色 = 耦合未满足','annealing sweeps':'退火扫描次数',
  'Gray code':'格雷码','Gaussian · 25 dims':'高斯噪声 · 25 维','H = 10 steps  ×  d':'H = 10 步  ×  d',' = 32 action dims':' = 32 维动作',
  'action chunk, step 1 … H':'动作序列，第 1 至 H 步','Euler step':'欧拉积分步','gripper':'夹爪','decoded noise ε':'解码后的噪声 ε','action chunk â':'动作序列 â',
  'action error e':'动作误差 e','action error':'动作误差','  (frozen π':' （冻结 π','frozen π':'冻结 π',' vs. demo)':' 与示范）',' vs. demo':' 与示范',
  'target w (outline) vs. model p (filled)':'目标 w（轮廓）与模型 p（实心）','target w':'目标权重 w','model p':'模型概率 p','from the error':'根据动作误差','from the energy':'根据源能量',
  'candidate k':'候选 k','listwise cross-entropy':'列表式交叉熵','minimum':'最小值','training iterations':'训练迭代次数'
};
function localize(value) {
  if (!chinese || typeof value !== 'string') return value;
  if (Object.hasOwn(translations,value)) return translations[value];
  if (!/[a-z]/i.test(value)) return value;
  return value.replace(/^Euler step |^step /,'积分步 ').replace(/^lowest found /,'已找到的最低能量 ')
    .replace(/^temperature T = /,'温度 T = ').replace(/sweep /,'扫描 ')
    .replace(/^binary /,'二进制 ').replace(/^iteration /,'训练迭代 ').replace(/loss /,'损失 ');
}
function niceTicks(lo, hi, n) {
  var step0 = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(step0))), r = step0 / mag;
  var step = (r >= 7.5 ? 10 : r >= 3.5 ? 5 : r >= 1.5 ? 2 : 1) * mag, t = [];
  for (var v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) t.push(+v.toFixed(8));
  return t;
}
function scale(d0, d1, r0, r1) { return function (v) { return r0 + (v - d0) / (d1 - d0) * (r1 - r0); }; }
function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + 0.3275911 * x); var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
function Phi(x) { return 0.5 * (1 + erf(x / Math.SQRT2)); }
function PhiInv(p) {
  var a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924],
      b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857],
      c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878],
      d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742], q, r;
  if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
function font(size, weight, family) {
  const stack = family === 'mono'
    ? 'SiteMono, ui-monospace, "Microsoft YaHei", monospace'
    : 'Inter, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  return (weight || 400) + ' ' + size + 'px ' + stack;
}
function text(ctx, s, x, y, o) {
  o = o || {};
  ctx.font = font(o.size || 14.5, o.weight, o.fam);
  ctx.fillStyle = o.color || C.muted;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic';
  s = localize(s);
  ctx.fillText(s, x, y);
  return ctx.measureText(s).width;
}
// rich text: parts [[str, 'sub'|'sup'|''], ...]
function rich(ctx, parts, x, y, o) {
  o = o || {};
  var size = o.size || 14.5, w = 0, i, p, widths = [];
  for (i = 0; i < parts.length; i++) { p = parts[i]; ctx.font = font(p[1] ? size * 0.72 : size, o.weight, o.fam); widths.push(ctx.measureText(localize(p[0])).width); w += widths[i]; }
  var cx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  for (i = 0; i < parts.length; i++) {
    p = parts[i];
    text(ctx, p[0], cx, y + (p[1] === 'sub' ? size * 0.28 : p[1] === 'sup' ? -size * 0.38 : 0), { size: p[1] ? size * 0.72 : size, weight: o.weight, fam: o.fam, color: o.color });
    cx += widths[i];
  }
  return w;
}
function dot(ctx, x, y, r, fill, stroke) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
function line(ctx, pts, color, w, dash) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.strokeStyle = color; ctx.lineWidth = w || 1.5; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); }
function arrow(ctx, x1, y1, x2, y2, color) {
  line(ctx, [[x1, y1], [x2, y2]], color, 1.5);
  var a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 8 * Math.cos(a - 0.45), y2 - 8 * Math.sin(a - 0.45)); ctx.lineTo(x2 - 8 * Math.cos(a + 0.45), y2 - 8 * Math.sin(a + 0.45)); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}

var ANIMS = {};
/* The two spaces share one clock and one selected source. The ten integration
   steps finish before any physical motion starts. */
const coverDuration = 13.5;
const coverStarts = [0, 3.4, 7];
const coverPosters = [1.8, 5.55, 12.05];
const coverRates = [1, 1.5, 2, 0.5];
const nextCoverRate = rate => coverRates[(coverRates.indexOf(rate) + 1) % coverRates.length];
const basinLetters = ['A', 'B', 'C'];
const coverActions = [
  ['Close the gripper on opposite faces of the block and lift it.', '两片夹垫从相对的两面夹住方块，再将它提起。'],
  ['Carry the block left, set it on the table, and open the gripper.', '夹住方块向左搬运，放稳后张开夹爪。'],
  ['Use one jaw to push the block right along the table.', '用一侧夹爪抵住方块，沿桌面向右平推。']
];
function coverFrame(elapsed, preferredBasin = null, followIndex = -1) {
  const cycle = Math.floor(elapsed / coverDuration);
  const time = elapsed - cycle * coverDuration;
  const search = clamp(time / 3.15, 0, 1);
  const decode = clamp((time - coverStarts[1]) / 0.8, 0, 1);
  const flow = clamp((time - 4.2) / 2.55, 0, 1);
  const execute = clamp((time - coverStarts[2]) / 5.15, 0, 1);
  const requested = preferredBasin ?? cycle % basinLetters.length;
  const pool = window.BoltzCoverSurface.exampleCycle(requested);
  const surface = window.BoltzCoverSurface.sample(search, pool, followIndex);
  return {
    cycle, time, search, decode, flow, execute, surface, source: surface.source, basin: surface.basin,
    selected: search === 1, step: Math.floor(flow * 10),
    phase: time < coverStarts[1] ? 0 : time < coverStarts[2] ? 1 : 2
  };
}

ANIMS.hero = function () {
  let phaseButtons, status;
  const readout = [
    ['Searching for the lowest energy in this sample.', '正在搜索本轮采样候选中的最低能量状态。'],
    ['Decoding the selected state into initial noise.', '选中的低能量状态被解码为初始噪声。'],
    ['Frozen policy · Euler step ', '冻结策略 · 欧拉积分 ']
  ];
  function renderPanel(ctx, origin, width, draw, frame) {
    ctx.save();
    ctx.translate(origin[0], origin[1]);
    ctx.scale(width / 300, width / 300);
    draw(ctx, frame);
    ctx.restore();
  }
  return {
    full: true,
    height() { return this.canvas.clientHeight; },
    draw(ctx, w, h, elapsed) {
      const explorer=drawingStates.get(this.canvas)?.explorer;
      const f = coverFrame(elapsed, this.preferredBasin, explorer?.index);
      // On small screens stagger the drawings to leave room for both captions.
      const compact = w < 440;
      const size = compact ? Math.min(w * 0.66, (h - 35) * 0.97) : Math.min(w * 0.49, (h - 36) * 1.49);
      const inset = Math.max(8, w * 0.024);
      const sourceOrigin = compact ? [inset - 3, 23] : [w * .25 - size / 2, (h - size * 2/3) / 2 + 4];
      const robotOrigin = compact ? [w - size - inset + 3, h - size * 2/3 - 9] : [w * .75 - size / 2, sourceOrigin[1]];
      explorer?.render(f,{origin:sourceOrigin,size,width:w,height:h});
      const headY = compact ? 19 : 23;
      text(ctx, chinese ? '条件能量地形' : 'Energy landscape', inset + 3, headY, {size: compact ? 13 : 14, weight:500, color:'#d4cfca'});
      text(ctx, chinese ? '轮式人形机器人' : 'Wheeled humanoid', w-inset-3, compact ? robotOrigin[1]-5 : headY, {align:'right',size:compact ? 13 : 14,weight:500,color:'#d4cfca'});

      ctx.save();
      // A short fade makes the change to the next illustrative source readable.
      ctx.globalAlpha = .32 + .68 * Math.min(cycleFadeIn(f), clamp((coverDuration - f.time) / .32, 0, 1));
      renderPanel(ctx, sourceOrigin, size, window.BoltzCoverSurface.draw, f);
      renderPanel(ctx, robotOrigin, size, window.BoltzCoverHumanoid.draw, f);

      if (f.selected) {
        const marker = f.surface.marker;
        const mapPoint = (origin, x, y) => [origin[0] + x*size/300, origin[1] + y*size/300];
        const from = mapPoint(sourceOrigin, marker[0], marker[1]);
        const to = mapPoint(robotOrigin, ...window.BoltzCoverHumanoid.connector(f));
        const busY = Math.min(h - 12, Math.max(to[1],from[1]) + Math.max(16, h * .09));
        const half = compact ? 27 : 36;
        const center = clamp(w * .5, from[0]+half+4, to[0]-half-4);
        const inputWire = [from, [from[0],busY], [center-half,busY]];
        const outputWire = [[center+half,busY], [to[0],busY], to];
        line(ctx,inputWire,'rgba(250,164,109,.60)',1,[2,3]);
        line(ctx,outputWire,f.flow===1 ? 'rgba(250,164,109,.68)' : 'rgba(183,171,168,.32)',1,[2,3]);
        // Ten cells accumulate in the policy before its action chunk is released.
        rrect(ctx,center-half,busY-9,2*half,18,4,'#17171b','#6e5344',1);
        const slot = (half*2-10)/10;
        for (let i=0; i<10; i++) {
          ctx.fillStyle = i < f.step ? '#f4a06f' : '#413935';
          ctx.fillRect(center-half+5+i*slot,busY-3,slot-1.5,6);
        }
        text(ctx, chinese ? '冻结策略' : 'Frozen policy', center, busY-14, {align:'center',size:compact ? 11 : 12, color:'#d2c2b7'});
        const delivery = clamp((f.time - 6.75) / (coverStarts[2] - 6.75),0,1);
        const p = f.decode < 1 ? travel(inputWire,f.decode) : f.flow < 1
          ? [center-half+5+f.flow*(half*2-10),busY] : travel(outputWire,delivery);
        dot(ctx, p[0], p[1], 6.5, 'rgba(255,155,89,.20)');
        dot(ctx, p[0], p[1], 2.7, '#ffb580');
      }
      ctx.restore();

      if (!phaseButtons) {
        const panel = this.canvas.parentElement;
        phaseButtons = panel.querySelectorAll('[data-cover-phase]');
        status = panel.querySelector('[data-cover-status]');
      }
      phaseButtons.forEach((button, i) => {
        const active = i === f.phase;
        if (button.hasAttribute('aria-current') !== active) {
          if (active) button.setAttribute('aria-current','step');
          else button.removeAttribute('aria-current');
        }
      });
      const lang = chinese ? 1 : 0;
      const action = coverActions[f.basin][lang];
      const index = f.phase === 0 ? 0 : f.decode < 1 ? 1 : 2;
      let message = f.phase === 2 ? action : readout[index][lang];
      if (f.phase === 0 && f.selected) message = chinese ? '已选中本轮能量最低的候选。' : 'Selected the lowest-energy candidate in this sample.';
      if (f.phase === 1 && index === 2) message += f.step + ' / 10';
      if (f.selected) message = (chinese ? '能量谷 ' : 'Basin ') + basinLetters[f.basin] + ' · ' + message;
      if (status.textContent !== message) status.textContent = message;
    }
  };
};
function cycleFadeIn(frame) {
  return frame.cycle === 0 ? 1 : clamp(frame.time / .28, 0, 1);
}

/* ---------- virtual stage helper ---------- */
// Draws in virtual coordinates: a desktop and a phone layout, scaled to the canvas width.
function vstage(desk, phone, breakpoint) {
  return {
    pick: function (w) { return w < breakpoint ? phone : desk; },
    height: function (w) { var L = this.pick(w); return Math.round(L.H * w / L.W); },
    begin: function (ctx, w) { var L = this.pick(w), s = w / L.W; ctx.scale(s, s); return L; }
  };
}
function rrect(ctx, x, y, w, h, r, fill, stroke, lw, dash) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); }
}
function poly(ctx, pts, fill, stroke, lw) {
  ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
  if (fill) { ctx.lineTo(pts[pts.length - 1][0], pts[0][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
}
function arrowHead(ctx, x, y, ang, size, color) {
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x - size * Math.cos(ang - 0.5), y - size * Math.sin(ang - 0.5));
  ctx.lineTo(x - size * Math.cos(ang + 0.5), y - size * Math.sin(ang + 0.5));
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function arrowPath(ctx, pts, color, lw, dash, head) {
  line(ctx, pts, color, lw, dash);
  var a = pts[pts.length - 2], b = pts[pts.length - 1];
  arrowHead(ctx, b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), head || 11, color);
}
function imgIcon(ctx, x, y, s, color) {   // small picture icon (frame + mountains)
  rrect(ctx, x, y, s, s * 0.8, s * 0.12, null, color, s * 0.08);
  ctx.beginPath(); ctx.moveTo(x + s * 0.12, y + s * 0.68); ctx.lineTo(x + s * 0.38, y + s * 0.32); ctx.lineTo(x + s * 0.56, y + s * 0.55);
  ctx.lineTo(x + s * 0.68, y + s * 0.42); ctx.lineTo(x + s * 0.88, y + s * 0.68); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  dot(ctx, x + s * 0.72, y + s * 0.22, s * 0.08, color);
}
function travel(pts, u) {   // point at fraction u along a polyline
  var L = 0, seg = [], i;
  for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  var s = clamp(u, 0, 1) * L;
  for (i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { var f = seg[i] ? s / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } s -= seg[i]; }
  return pts[pts.length - 1];
}
function pulse(ctx, pts, u, color) {
  if (u <= 0 || u >= 1) return;
  var p = travel(pts, u);
  dot(ctx, p[0], p[1], 9, rgba(color, 0.2)); dot(ctx, p[0], p[1], 4.5, C[color]);
}

/* ---------- 3D surface helper ---------- */
// Draws z = f(x, y) over [-1, 1]^2 (or the unit disk when polar) as a shaded, painter-sorted wireframe.
// Returns a projector p(x, y, lift) -> [X, Y] for placing points on the surface.
function mixStops(stops, u) {
  var k = clamp(u, 0, 1) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(k)), f = k - i, a = stops[i], b = stops[i + 1];
  return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
}
function surf3d(ctx, o) {
  var N = o.N || 22, i, j, V = [], cs = Math.cos(o.yaw), sn = Math.sin(o.yaw), tilt = o.tilt || 0.42;
  var P = function (x, y, z) { var xr = x * cs - y * sn, yr = x * sn + y * cs; return { X: o.cx + xr * o.S, Y: o.cy + yr * o.S * tilt - z * o.S * o.zs, d: yr, x: x, y: y, z: z }; };
  for (i = 0; i <= N; i++) {
    V.push([]);
    for (j = 0; j <= N; j++) {
      var x, y;
      if (o.polar) { var r = i / N, th = 2 * Math.PI * j / N; x = r * Math.cos(th); y = r * Math.sin(th); }
      else { x = -1 + 2 * i / N; y = -1 + 2 * j / N; }
      V[i].push(P(x, y, o.f(x, y)));
    }
  }
  var Q = [];
  for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
    var a = V[i][j], b = V[i + 1][j], c = V[i + 1][j + 1], d = V[i][j + 1];
    Q.push([a, b, c, d, (a.d + b.d + c.d + d.d) / 4, (a.z + b.z + c.z + d.z) / 4]);
  }
  Q.sort(function (p, q) { return p[4] - q[4]; });
  var L = [-0.45, -0.55, 0.7], ln = Math.hypot(L[0], L[1], L[2]), zsc = o.zs / tilt;
  var al = o.alpha == null ? 0.93 : o.alpha;
  Q.forEach(function (q) {
    var a = q[0], b = q[1], d = q[3];
    var ux = b.x - a.x, uy = b.y - a.y, uz = (b.z - a.z) * zsc, vx = d.x - a.x, vy = d.y - a.y, vz = (d.z - a.z) * zsc;
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nn = Math.hypot(nx, ny, nz) || 1;
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    var sh = 0.8 + 0.3 * Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / (nn * ln));
    var col = mixStops(o.stops, (q[5] - o.zmin) / (o.zmax - o.zmin));
    var rr = Math.min(255, col[0] * sh) | 0, gg = Math.min(255, col[1] * sh) | 0, bb = Math.min(255, col[2] * sh) | 0;
    ctx.beginPath(); ctx.moveTo(q[0].X, q[0].Y); ctx.lineTo(q[1].X, q[1].Y); ctx.lineTo(q[2].X, q[2].Y); ctx.lineTo(q[3].X, q[3].Y); ctx.closePath();
    var uu = clamp((q[5] - o.zmin) / (o.zmax - o.zmin), 0, 1), fa = o.fadeLow ? 0.06 + 0.94 * Math.pow(uu, 0.55) : 1;
    ctx.fillStyle = 'rgba(' + rr + ',' + gg + ',' + bb + ',' + (al * fa) + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(' + (rr * 0.5 | 0) + ',' + (gg * 0.55 | 0) + ',' + (bb * 0.65 | 0) + ',' + ((o.wire == null ? 0.32 : o.wire) * (o.fadeLow ? 0.25 + 0.75 * fa : 1)) + ')';
    ctx.lineWidth = 0.7; ctx.stroke();
  });
  return function (x, y, lift) { var p = P(x, y, o.f(x, y) + (lift || 0)); return [p.X, p.Y]; };
}

/* ---------- Figure 1: four source distributions, in 3D ---------- */
var SRC_CYCLE = 7;   // one cycle: sample on the source -> enter flow matching -> land on the action distribution -> fade
ANIMS.sources = function () {
  var V = vstage({ W: 1200, H: 470, cols: 4, fs: 17 }, { W: 600, H: 1100, cols: 2, fs: 25 }, 640);
  var TYPES = [
    { name: 'Noise-to-Action', key: 'G', cond: false },
    { name: 'Action-to-Action', key: 'A', cond: false },
    { name: 'Condition-to-Action', key: 'C', cond: true },
    { name: 'Boltzmann-to-Action', key: 'B', cond: true, ours: true }
  ];
  var g2 = function (x, y, cx, cy, sx, sy) { return Math.exp(-sq(x - cx) / sx - sq(y - cy) / sy); };
  var R30 = function (x, y) { var c = Math.cos(0.5), s = Math.sin(0.5); return [x * c - y * s, x * s + y * c]; };
  // target action distribution: two elongated lobes
  var fAct = function (x, y) { var p = R30(x, y); return g2(p[0], p[1], 0.47, 0, 0.045, 0.2) + g2(p[0], p[1], -0.47, 0, 0.045, 0.2); };
  var SRC = {
    G: { f: function (x, y) { return Math.exp(-(x * x + y * y) / 0.16); }, polar: true, zs: 0.85, zmin: 0, zmax: 1,
         stops: [[253, 236, 238], [242, 170, 180], [214, 76, 96]] },
    A: { f: function (x, y) { var p = R30(x, y); return 0.9 * g2(p[0], p[1], 0.4, 0.05, 0.095, 0.2); }, zs: 0.45, zmin: 0, zmax: 0.9,
         stops: [[226, 246, 240], [146, 214, 196], [40, 160, 134]] },
    C: { f: function (x, y) { return 0.05 + 0.7 * g2(x, y, -0.36, 0.27, 0.13, 0.1); }, zs: 0.55, zmin: 0, zmax: 0.75,
         stops: [[234, 238, 245], [176, 187, 212], [92, 110, 150]] },
    B: { f: function (x, y) { return 0.95 * g2(x, y, -0.42, -0.42, 0.07, 0.07) + 0.75 * g2(x, y, 0.1, 0.02, 0.05, 0.05) + 0.85 * g2(x, y, 0.62, 0.55, 0.06, 0.06) + 0.5 * g2(x, y, -0.6, 0.6, 0.06, 0.06)
                     - 0.95 * g2(x, y, -0.4, 0.3, 0.07, 0.07) - 1.0 * g2(x, y, 0.42, -0.32, 0.07, 0.07) - 0.6 * g2(x, y, 0.2, 0.62, 0.05, 0.05); }, zs: 0.55, zmin: -1, zmax: 1,
         stops: [[48, 82, 212], [150, 142, 226], [238, 112, 112]] }
  };
  var WELLS = [[-0.4, 0.3, 0.95], [0.42, -0.32, 1.0], [0.2, 0.62, 0.45]];
  var N = 7, cache = { cyc: -1 };
  function pick(r, arr) { var tot = 0, i; for (i = 0; i < arr.length; i++) tot += arr[i][2]; var u = r() * tot; for (i = 0; i < arr.length; i++) { u -= arr[i][2]; if (u <= 0) return arr[i]; } return arr[0]; }
  function resample(cyc) {
    cache.cyc = cyc; cache.s = {};
    TYPES.forEach(function (T, ti) {
      var r = rng(4000 + cyc * 13 + ti * 101), arr = [];
      for (var i = 0; i < N; i++) {
        var x, y, w;
        if (T.key === 'G') { x = clamp(gauss(r) * 0.28, -0.8, 0.8); y = clamp(gauss(r) * 0.28, -0.8, 0.8); }
        else if (T.key === 'A') { var c = Math.cos(-0.5), s = Math.sin(-0.5), px = 0.4 + gauss(r) * 0.1, py = 0.05 + gauss(r) * 0.17; x = px * c - py * s; y = px * s + py * c; }
        else if (T.key === 'C') { x = -0.36 + gauss(r) * 0.13; y = 0.27 + gauss(r) * 0.12; }
        else { w = pick(r, WELLS); x = w[0] + gauss(r) * 0.035; y = w[1] + gauss(r) * 0.035; }
        // frozen flow map: send each start to one lobe of the action distribution
        var pr = R30(x, y), lob = Math.tanh(5 * pr[0]) * 0.47, ly = pr[1] * 0.6, ci = Math.cos(-0.5), si = Math.sin(-0.5);
        arr.push({ x: x, y: y, sx: r() * 1.6 - 0.8, sy: r() * 1.6 - 0.8, ax: lob * ci - ly * si, ay: lob * si + ly * ci, delay: i * 0.07 + r() * 0.15 });
      }
      cache.s[T.key] = arr;
    });
  }
  function panel(ctx, T, ox, oy, pw, ph, fs, tc, t) {
    var slate = C.slate, fade = tc > SRC_CYCLE - 0.6 ? clamp((SRC_CYCLE - tc) / 0.6, 0, 1) : 1;
    var cx = ox + pw * 0.42, S = pw * 0.27, yaw = -0.62 + 0.22 * Math.sin(t * 0.35);
    var yA = oy + ph * 0.2, by = oy + ph * 0.42, bh = ph * 0.13, bw = pw * 0.48, bx = cx - bw / 2, yS = oy + ph * 0.78;
    // action distribution (top)
    var pA = surf3d(ctx, { f: fAct, fadeLow: true, cx: cx, cy: yA, S: S, zs: 0.5, yaw: yaw, N: 15, zmin: 0, zmax: 1, stops: [[230, 242, 251], [156, 204, 236], [60, 140, 210]] });
    rich(ctx, [['a', ''], ['>t', 'sub']], cx, oy + fs * 1.3, { align: 'center', size: fs * 1.15, color: C.accent, weight: 700 });
    // flow box
    var glow = clamp(Math.min((tc - 2.3) / 0.3, (3.5 - tc) / 0.3), 0, 1);
    rrect(ctx, bx, by, bw, bh, 12, glow > 0 ? rgba('accent', 0.1 * glow) : C.card, slate, 2.6);
    text(ctx, 'Flow', cx, by + bh * 0.44, { align: 'center', size: fs, weight: 700, fam: 'display', color: slate });
    text(ctx, 'Matching', cx, by + bh * 0.44 + fs * 1.1, { align: 'center', size: fs, weight: 700, fam: 'display', color: slate });
    arrowPath(ctx, [[cx, by], [cx, yA + S * 0.48]], slate, 2.6, null, 12);
    // condition box
    var kx = ox + pw * 0.77, kw = pw * 0.2, ky = by + bh * 0.05, kh = bh * 0.9;
    rrect(ctx, kx, ky, kw, kh, 8, rgba('slate', 0.08));
    imgIcon(ctx, kx + kw * 0.2, ky + kh * 0.1, kw * 0.6, slate);
    rich(ctx, [['I', ''], ['≤t', 'sub']], kx + kw / 2, ky + kh * 0.92, { align: 'center', size: fs * 0.95, color: slate, weight: 600 });
    arrowPath(ctx, [[kx - 4, by + bh / 2], [bx + bw + 6, by + bh / 2]], slate, 2, [6, 5], 10);
    text(ctx, 'c', (kx + bx + bw) / 2, by + bh / 2 - 8, { align: 'center', size: fs, weight: 700, fam: 'display', color: slate });
    if (T.cond) {
      var ex = kx + kw / 2, ey = yS + S * 0.05;
      arrowPath(ctx, [[ex, ky + kh + 4], [ex, ey], [cx + S * 1.02, ey]], slate, 2, [6, 5], 10);
      text(ctx, 'c', ex + 8, (ky + kh + ey) / 2 + 6, { size: fs, weight: 700, fam: 'display', color: slate });
    }
    // source (bottom)
    var sc = SRC[T.key];
    var pS = surf3d(ctx, { f: sc.f, fadeLow: T.key !== 'B', cx: cx, cy: yS, S: S, zs: sc.zs, yaw: yaw, N: sc.polar ? 14 : 17, polar: sc.polar, zmin: sc.zmin, zmax: sc.zmax, stops: sc.stops });
    arrowPath(ctx, [[cx, yS - S * sc.zs * sc.zmax - S * 0.25], [cx, by + bh + 4]], slate, 2.6, null, 12);
    if (T.key === 'G') rich(ctx, [['𝒩(0, I)', '']], cx + S * 0.55, yS - S * 0.55, { size: fs, color: C.bad, weight: 600 });
    if (T.key === 'A') rich(ctx, [['a', ''], ['≤t', 'sub']], cx - S * 1.05, yS - S * 0.3, { size: fs * 1.1, color: C.alt, weight: 700 });
    if (T.key === 'C') rich(ctx, [['I', ''], ['≤t', 'sub']], cx - S * 1.05, yS - S * 0.42, { size: fs * 1.05, color: slate, weight: 700 });
    if (T.key === 'B') {
      text(ctx, 'E(h | z)', cx + S * 0.62, yS - S * 0.62, { size: fs * 1.05, color: C.warm, weight: 600 });
      text(ctx, 'Ising', ox + 2, yS - S * 0.85, { size: fs * 0.88, weight: 600, color: C.slate, fam: 'body' });
      text(ctx, 'search', ox + 2, yS - S * 0.85 + fs * 1.05, { size: fs * 0.88, weight: 600, color: C.slate, fam: 'body' });
      var tgt = pS(-0.4, 0.3, 0.05);
      arrowPath(ctx, [[ox + fs * 2.2, yS - S * 0.85 + fs * 1.5], [tgt[0] - 6, tgt[1] - 8]], rgba('slate', 0.8), 1.6, null, 9);
    }
    // samples
    cache.s[T.key].forEach(function (s) {
      var ts = tc - s.delay, a = clamp(ts / 0.25, 0, 1) * fade;
      if (a <= 0) return;
      var roll = T.key === 'B' ? ease((ts - 0.1) / 1.2) : 1;
      var px0 = lerp(s.sx, s.x, roll), py0 = lerp(s.sy, s.y, roll);
      var p0 = pS(px0, py0, 0.06 + (T.key === 'B' ? Math.sin(roll * Math.PI) * 0.25 * (1 - roll) : 0));
      var home = pS(s.x, s.y, 0.06), land = pA(s.ax, s.ay, 0.06);
      var off = (home[0] - cx) * 0.3, enter = [cx + off, by + bh + 2], exit = [cx + off * 0.5, by - 2];
      var u1 = ease((tc - 1.5 - s.delay * 0.5) / 1.0), u2 = ease((tc - 3.2 - s.delay * 0.5) / 1.1);
      var col = 'warm', r0 = fs * 0.34;
      if (u1 <= 0) { dot(ctx, p0[0], p0[1], r0 * 1.9, rgba(col, 0.18 * a)); dot(ctx, p0[0], p0[1], r0, rgba(col, a)); return; }
      dot(ctx, home[0], home[1], r0 * 0.6, rgba(col, 0.45 * a));
      var q1 = [lerp(home[0], enter[0], Math.min(1, u1)), lerp(home[1], enter[1], Math.min(1, u1))];
      line(ctx, [home, q1], rgba(col, 0.3 * a), 1.4);
      if (u1 < 1) { dot(ctx, q1[0], q1[1], r0, rgba(col, a)); return; }
      if (u2 <= 0) return;
      var q2 = [lerp(exit[0], land[0], u2), lerp(exit[1], land[1], u2)];
      line(ctx, [exit, q2], rgba(col, 0.3 * a), 1.4);
      dot(ctx, q2[0], q2[1], r0 * 1.9, rgba(col, 0.18 * a)); dot(ctx, q2[0], q2[1], r0, rgba(col, a));
    });
    text(ctx, T.name, ox + pw * 0.46, oy + ph - fs * 0.4, { align: 'center', size: fs * 1.08, weight: 700, fam: 'display', color: T.ours ? C.accent : C.fg });
  }
  return {
    height: function (w) { return V.height(w); },
    draw: function (ctx, w, h, t) {
      var L = V.begin(ctx, w), cyc = Math.floor(t / SRC_CYCLE), tc = t - cyc * SRC_CYCLE;
      if (cache.cyc !== cyc) resample(cyc);
      var pw = L.W / L.cols, ph = L.cols === 4 ? L.H : L.H / 2;
      TYPES.forEach(function (T, i) {
        var ox = (i % L.cols) * pw, oy = Math.floor(i / L.cols) * ph;
        if (i % L.cols) line(ctx, [[ox, oy + 20], [ox, oy + ph - 20]], C.line, 1.5, [6, 6]);
        panel(ctx, T, ox + 8, oy, pw - 16, ph, L.fs, tc, t);
      });
      if (L.cols === 2) line(ctx, [[20, ph], [L.W - 20, ph]], C.line, 1.5, [6, 6]);
    }
  };
};

/* ---------- Architecture (animated paper Fig. 2) ---------- */
// Every block shares one top T, bottom B and centre line CY; every cell column uses CELL x NC cells;
// every connector is an arrow of length ARW on CY; labels sit on one row below, hardware brackets under them.
var ARCH_CYCLE = 9;   // one cycle: tokens -> encoder -> CIM search -> decode -> flow heads -> robot -> next observation
ANIMS.arch = function () {
  var CELL = 20, GAP = 4, NC = 7, ARW = 28, H = 220;
  var WID = { tok: 66, enc: 190, etok: CELL, cim: 424, src: CELL, head: 36, dots: 58, head2: 36, act: CELL, robot: 104 };
  var ROWS_D = [['tok', 'enc', 'etok', 'cim', 'src', 'head', 'dots', 'head2', 'act', 'robot']];
  var ROWS_P = [['tok', 'enc', 'etok'], ['cim'], ['src', 'head', 'dots', 'head2', 'act', 'robot']];
  var NOARROW = { head: 1, dots: 1 };   // head -> dots -> head2 draw their own short arrows
  function rowWidth(r) { var w = 0; r.forEach(function (k, i) { w += WID[k]; if (i < r.length - 1 && !NOARROW[k]) w += ARW; }); return w; }
  function layout(phone) {
    var rows = phone ? ROWS_P : ROWS_D, VW = phone ? 470 : 1200, P = {}, rowY = phone ? 380 : 0;
    rows.forEach(function (r, ri) {
      var T = (phone ? 30 : 74) + ri * rowY, x = (VW - rowWidth(r)) / 2;
      r.forEach(function (k, i) {
        P[k] = { x: x, w: WID[k], T: T, B: T + H, CY: T + H / 2, row: ri };
        x += WID[k] + (i < r.length - 1 && !NOARROW[k] ? ARW : 0);
      });
    });
    var last = P[rows[rows.length - 1][0]];
    return { P: P, rows: rows, W: VW, H: last.B + 104, phone: phone };
  }
  var LD = layout(false), LP = layout(true);
  var st = { cyc: -1 };
  function reset(cyc) {
    var r = rng(9100 + cyc), j, b;
    st.cyc = cyc;
    st.h0 = [1, -1, 1].map(function () { return r() < 0.5 ? 1 : -1; });
    st.flips = [0, 1, 2].map(function () { var f = [], tt = 3.05; while (tt < 4.7) { tt += 0.1 + 0.45 * r() * (tt - 2.9); if (tt < 4.75) f.push(tt); } return f; });
    st.bits = []; for (j = 0; j < 4; j++) { var col = []; for (b = 0; b < NC; b++) col.push(r() < 0.5 ? 1 : 0); st.bits.push(col); }
    st.seed = r() * 100; st.pose = cyc % 2;
  }
  function cellsCol(ctx, x, CY, fillFn) {
    var top = CY - (NC * CELL + (NC - 1) * GAP) / 2;
    for (var i = 0; i < NC; i++) rrect(ctx, x, top + i * (CELL + GAP), CELL, CELL, 3, fillFn(i), C.slate, 1.3);
  }
  function hArrow(ctx, a, b, CY, u) {
    var pts = [[a + 3, CY], [b - 3, CY]];
    arrowPath(ctx, pts, C.slate, 2, null, 9); pulse(ctx, pts, u, 'warm');
  }
  function label(ctx, lines, cx, y, fs, color) {
    lines.forEach(function (l, i) {
      if (typeof l === 'string') text(ctx, l, cx, y + i * fs * 1.15, { align: 'center', size: fs * 0.9, color: color || C.fg, weight: 600 });
      else rich(ctx, l, cx, y + i * fs * 1.15, { align: 'center', size: fs * 0.9, color: color || C.fg, weight: 600 });
    });
  }
  return {
    height: function (w) { var L = w < 820 ? LP : LD; return Math.round(L.H * w / L.W); },
    draw: function (ctx, w, h, t) {
      var L = w < 820 ? LP : LD, s = w / L.W, P = L.P, fs = L.phone ? 21 : 16.5;
      ctx.save(); ctx.scale(s, s);
      var cyc = Math.floor(t / ARCH_CYCLE), tc = t - cyc * ARCH_CYCLE, i, j;
      if (st.cyc !== cyc) reset(cyc);
      var win = function (a, b) { return clamp((tc - a) / (b - a), 0, 1); };
      var slate = C.slate;

      /* tokens */
      var p = P.tok, ty = [-81, -27, 27, 81];
      ty.forEach(function (dy, k) {
        var y = p.CY + dy;
        if (k === 0 || k === 3) imgIcon(ctx, p.x + 2, y - 12, 30, slate);
        else if (k === 1) { rrect(ctx, p.x + 2, y - 11, 30, 22, 6, slate); for (var d = 0; d < 3; d++) dot(ctx, p.x + 10 + d * 7, y, 2.2, C.card); }
        else { line(ctx, [[p.x + 4, y + 11], [p.x + 30, y + 11]], slate, 3); line(ctx, [[p.x + 12, y + 11], [p.x + 12, y - 2], [p.x + 26, y - 10]], slate, 3); dot(ctx, p.x + 12, y - 2, 3.4, slate); }
        var lit = win(k * 0.15, k * 0.15 + 0.2) > 0 && tc < 8.6;
        rrect(ctx, p.x + 42, y - 12, 24, 24, 4, lit ? rgba('warm', 0.55) : rgba('slate', 0.12), slate, 1.3);
      });

      /* encoder */
      p = P.enc;
      rrect(ctx, p.x + 10, p.T - 10, 180, H, 12, C.card, rgba('slate', 0.3), 1.4);
      rrect(ctx, p.x + 5, p.T - 5, 180, H, 12, C.card, rgba('slate', 0.55), 1.4);
      rrect(ctx, p.x, p.T, 180, H, 12, C.card, slate, 2.2);
      ['K', 'Q', 'V'].forEach(function (k, n) {
        var cy = p.CY + (n - 1) * 62, x0 = p.x + 12;
        ctx.beginPath(); ctx.moveTo(x0, cy - 22); ctx.lineTo(x0 + 24, cy - 14); ctx.lineTo(x0 + 24, cy + 14); ctx.lineTo(x0, cy + 22); ctx.closePath();
        ctx.fillStyle = rgba('accent', 0.08 + 0.3 * (win(0.8, 0.95) > 0 && tc < 1.4 ? 1 : 0)); ctx.fill(); ctx.strokeStyle = C.accent; ctx.lineWidth = 1.8; ctx.stroke();
        text(ctx, k, x0 + 12, cy + 5, { align: 'center', size: fs * 0.85, weight: 700, color: C.accent });
      });
      [['Multi-Head Attention', 'warm'], ['Add & Norm', 'accent'], ['Feed Forward', 'warm'], ['Add & Norm', 'accent']].forEach(function (b, n) {
        var bx = p.x + 50 + n * 32, act = tc >= 0.85 + n * 0.3 && tc < 1.25 + n * 0.3;
        rrect(ctx, bx, p.T + 14, 24, H - 28, 4, rgba(b[1], act ? 0.32 : 0.07), C[b[1]], 1.8);
        ctx.save(); ctx.translate(bx + 12, p.CY); ctx.rotate(Math.PI / 2);
        text(ctx, b[0], 0, 5, { align: 'center', size: fs * 0.8, color: C.fg }); ctx.restore();
      });

      /* energy tokens */
      p = P.etok; var ef = win(2.2, 2.6);
      cellsCol(ctx, p.x, p.CY, function (k) { return ef * NC > k && tc < 8.6 ? rgba('accent', 0.45) : rgba('slate', 0.12); });

      /* CIM */
      p = P.cim;
      rrect(ctx, p.x, p.T, p.w, H, 14, null, rgba('slate', 0.75), 1.8, [8, 6]);
      var vb = { x: p.x + 16, w: 112 }, hb = { x: p.x + 164, w: 104 };
      rrect(ctx, vb.x, p.T + 14, vb.w, H - 28, 10, rgba('accent', 0.05), C.accent, 1.6);
      rrect(ctx, hb.x, p.T + 14, hb.w, H - 28, 10, rgba('bad', 0.05), C.bad, 1.6);
      var vcx = vb.x + vb.w / 2, hcx = hb.x + hb.w / 2;
      var VN = [[vcx - 24, p.CY - 66], [vcx + 24, p.CY - 22], [vcx - 24, p.CY + 22], [vcx + 24, p.CY + 66]];
      var HN = [[hcx - 18, p.CY - 62], [hcx + 18, p.CY], [hcx - 18, p.CY + 62]];
      var searching = tc >= 3.0 && tc < 4.8;
      for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) line(ctx, [VN[i], VN[j]], rgba('slate', 0.55), 1.5);
      for (i = 0; i < 3; i++) for (j = i + 1; j < 3; j++) line(ctx, [HN[i], HN[j]], rgba('slate', 0.55), 1.5);
      for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) {
        var fl = searching ? 0.25 + 0.5 * Math.abs(Math.sin(tc * 7 + i * 1.3 + j * 2.1 + st.seed)) : 0.32;
        line(ctx, [VN[i], HN[j]], searching ? rgba('bad', fl) : rgba('slate', fl), 1.3, [3, 4]);
      }
      var vOn = tc >= 2.8 && tc < 8.6;
      VN.forEach(function (q, k) {
        if (vOn && tc < 5.0) dot(ctx, q[0], q[1], 24, rgba('accent', 0.15));
        dot(ctx, q[0], q[1], 17, vOn ? C.accent : rgba('accent', 0.55), slate);
        rich(ctx, [['V', ''], [String(k + 1), 'sub']], q[0], q[1] + 6, { align: 'center', size: fs * 0.88, color: '#fff', weight: 600 });
      });
      HN.forEach(function (q, k) {
        var sp = st.h0[k];
        if (tc >= 3.0) st.flips[k].forEach(function (ft) { if (tc > ft) sp = -sp; });
        var up = sp > 0;
        if (searching) dot(ctx, q[0], q[1], 24, rgba('bad', 0.14));
        dot(ctx, q[0], q[1], 17, up ? C.bad : C.card, up ? slate : C.bad);
        rich(ctx, [['H', ''], [String(k + 1), 'sub']], q[0], q[1] + 6, { align: 'center', size: fs * 0.88, color: up ? '#fff' : C.bad, weight: 600 });
      });
      var bx0 = hb.x + hb.w + ARW, bitX = [bx0, bx0 + 26, bx0 + 52, bx0 + 92];
      hArrow(ctx, hb.x + hb.w, bx0, p.CY, win(4.8, 4.95));
      bitX.forEach(function (x, c) {
        cellsCol(ctx, x, p.CY, function (b) {
          var bit = searching ? (Math.sin(tc * 21 + c * 4.7 + b * 2.3 + st.seed) > 0 ? 1 : 0) : st.bits[c][b];
          if (tc < 3.0) return rgba('slate', 0.08);
          return bit ? (searching ? rgba('bad', 0.5) : rgba('slate', 0.75)) : rgba('slate', 0.08);
        });
        rich(ctx, [['E', ''], [c < 3 ? String(c + 1) : 'n', 'sub']], x + CELL / 2, p.B - 4 - 2, { align: 'center', size: fs * 0.82, color: C.muted });
      });
      for (i = 0; i < 3; i++) dot(ctx, bx0 + 82 + (i - 1) * 6, p.CY, 2, slate);

      /* flow source */
      p = P.src; var sf = win(5.1, 5.5);
      cellsCol(ctx, p.x, p.CY, function (k) { return sf * NC > k && tc < 8.6 ? rgba('alt', 0.65) : rgba('alt', 0.1); });

      /* flow heads */
      var kStep = Math.max(0, Math.min(10, Math.ceil(win(5.7, 6.9) * 10)));
      ['head', 'head2'].forEach(function (k, n) {
        var q = P[k], act = tc >= 5.7 + n * 0.6 && tc < 6.3 + n * 0.6;
        rrect(ctx, q.x, q.T, q.w, H, 10, act ? rgba('accent', 0.2) : C.card, act ? C.accent : slate, 2.2);
        ctx.save(); ctx.translate(q.x + q.w / 2, q.CY); ctx.rotate(Math.PI / 2);
        text(ctx, 'Flow Head', 0, 6, { align: 'center', size: fs * 0.88, color: C.fg, weight: 600 }); ctx.restore();
      });
      p = P.dots;
      arrowPath(ctx, [[p.x + 3, p.CY], [p.x + 16, p.CY]], slate, 2, null, 8);
      for (i = 0; i < 3; i++) dot(ctx, p.x + 23 + i * 6, p.CY, 2.2, slate);
      arrowPath(ctx, [[p.x + 42, p.CY], [p.x + p.w - 3, p.CY]], slate, 2, null, 8);

      /* action chunk */
      p = P.act; var af = win(7.0, 7.3);
      cellsCol(ctx, p.x, p.CY, function (k) { return af * NC > k && tc < 8.6 ? rgba('accent', 0.75) : rgba('slate', 0.1); });

      /* robot */
      p = P.robot;
      var rp = ease(win(7.45, 8.3)), poses = [[-0.45, 1.9], [0.25, 2.3]], pa = poses[st.pose], pb = poses[1 - st.pose];
      var th1 = lerp(pb[0], pa[0], rp), th2 = lerp(pb[1], pa[1], rp);
      var sx = p.x + 34, sy = p.B - 34;
      line(ctx, [[p.x, p.B], [p.x + p.w, p.B]], slate, 2);
      rrect(ctx, p.x + 12, p.B - 12, 44, 12, 3, slate);
      rrect(ctx, sx - 11, sy, 22, 22, 3, slate);
      var j1 = [sx + 84 * Math.sin(th1), sy - 84 * Math.cos(th1)], e = th1 + th2, j2 = [j1[0] + 64 * Math.sin(e), j1[1] - 64 * Math.cos(e)];
      ctx.lineCap = 'round'; line(ctx, [[sx, sy], j1], slate, 12); line(ctx, [j1, j2], slate, 9); ctx.lineCap = 'butt';
      dot(ctx, sx, sy, 8, C.card, slate); dot(ctx, j1[0], j1[1], 7, C.card, slate);
      var nx = Math.cos(e), ny = Math.sin(e), fx = Math.sin(e), fy = -Math.cos(e), op = 8 - 3 * Math.sin(Math.PI * rp);
      [-1, 1].forEach(function (sg) { line(ctx, [[j2[0] + sg * op * nx, j2[1] + sg * op * ny], [j2[0] + sg * op * nx + 14 * fx, j2[1] + sg * op * ny + 14 * fy]], slate, 3.5); });
      line(ctx, [[j2[0] - op * nx, j2[1] - op * ny], [j2[0] + op * nx, j2[1] + op * ny]], slate, 3.5);
      rrect(ctx, p.x + p.w - 22, p.B - 18, 18, 18, 2, rgba('warm', 0.85));

      /* connectors on the centre line */
      var conns = [['tok', 'enc', 0.6, 0.8], ['enc', 'etok', 2.0, 2.2], ['etok', 'cim', 2.6, 2.8], ['cim', 'src', 4.9, 5.1], ['src', 'head', 5.5, 5.7], ['head2', 'act', 6.9, 7.05], ['act', 'robot', 7.3, 7.45]];
      conns.forEach(function (c) {
        var a = P[c[0]], b = P[c[1]], ax = a.x + a.w, u = win(c[2], c[3]);
        if (a.row === b.row) { hArrow(ctx, ax, b.x, a.CY, u); return; }
        // phone: route along the right margin to the next row, then down into its first block
        var xr = L.W - 8, yg = b.T - 22, bx = c[1] === 'cim' ? vcxOf(b) : b.x + b.w / 2;
        var pts = [[ax + 3, a.CY], [xr, a.CY], [xr, yg], [bx, yg], [bx, b.T - 3]];
        arrowPath(ctx, pts, C.slate, 2, null, 9); pulse(ctx, pts, u, 'warm');
      });
      function vcxOf(b) { return b.x + 16 + 56; }

      /* label row and hardware brackets */
      var ly = function (k) { return P[k].B + 28; };
      label(ctx, ['Tokens'], P.tok.x + P.tok.w / 2, ly('tok'), fs);
      label(ctx, ['Transformer ×N'], P.enc.x + 90, ly('enc'), fs);
      label(ctx, ['Energy', 'tokens'], P.etok.x + CELL / 2, ly('etok'), fs);
      label(ctx, ['Visible layer'], vb.x + vb.w / 2, ly('cim'), fs, C.accent);
      label(ctx, ['Hidden layer'], hb.x + hb.w / 2, ly('cim'), fs, C.bad);
      label(ctx, ['0-1 code'], bx0 + 56, ly('cim'), fs);
      label(ctx, ['Flow', 'source'], P.src.x + CELL / 2, ly('src'), fs, C.alt);
      if (kStep > 0 && tc < 7.0) label(ctx, [(L.phone ? 'step ' : 'Euler step ') + kStep + ' / 10'], (P.head.x + P.head2.x + P.head2.w) / 2, ly('head'), fs, C.accent);
      else label(ctx, [L.phone ? 'Flow Head' : 'Shared flow head', '10 Euler steps'], (P.head.x + P.head2.x + P.head2.w) / 2, ly('head'), fs);
      label(ctx, ['Action', 'chunk'], P.act.x + CELL / 2, ly('act'), fs);
      label(ctx, ['Robot'], P.robot.x + P.robot.w / 2, ly('robot'), fs);
      var brk = function (x0, x1, y, lab) {
        line(ctx, [[x0, y - 6], [x0, y], [x1, y], [x1, y - 6]], rgba('slate', 0.6), 1.4);
        if (typeof lab === 'string') text(ctx, lab, (x0 + x1) / 2, y + fs * 1.15, { align: 'center', size: fs * 0.92, weight: 700, fam: 'display', color: C.fg });
        else rich(ctx, lab, (x0 + x1) / 2, y + fs * 1.15, { align: 'center', size: fs * 0.92, weight: 700, fam: 'display', color: C.fg });
      };
      var by1 = P.tok.B + 28 + fs * 1.15 + 16;
      brk(P.tok.x, P.etok.x + CELL, by1, 'GPU');
      brk(P.cim.x, P.cim.x + P.cim.w, P.cim.B + 28 + fs * 1.15 + 16, 'Conditional BM · Ising search');
      brk(P.src.x, P.act.x + CELL, P.src.B + 28 + fs * 1.15 + 16, [['GPU · frozen π', ''], ['0.5', 'sub']]);

      /* observation loop (desktop) */
      if (!L.phone) {
        var yL = P.tok.T - 46, loop = [[P.robot.x + 80, P.robot.T + 30], [P.robot.x + 80, yL], [P.tok.x + 17, yL], [P.tok.x + 17, P.tok.T + 4]];
        arrowPath(ctx, loop, rgba('slate', 0.5), 1.5, [5, 5], 9);
        ctx.font = font(fs * 0.9, 400); var lw = ctx.measureText(localize('next replanning observation + instruction')).width + 28, lx = L.W / 2;
        ctx.fillStyle = C.card; ctx.fillRect(lx - lw / 2, yL - 12, lw, 24);
        text(ctx, 'next replanning observation + instruction', lx, yL + 5, { align: 'center', size: fs * 0.9, color: C.muted });
        pulse(ctx, loop, win(8.3, 8.95), 'warm');
      }
      ctx.restore();
    }
  };
};

/* ---------- 01: energy conditioned on the scene ---------- */
var COND_CYCLE = 9;
ANIMS.cond = function () {
  var CONDS = ['put the black bowl on the plate', 'open the top drawer of the cabinet', 'turn on the stove'];
  var LAND = [
    [[-1.6, 0.25, -0.9], [0.9, 0.18, -1.1], [2.1, 0.12, -0.55], [-0.4, 0.3, 0.35]],
    [[-0.6, 0.2, -1.1], [1.6, 0.25, -0.85], [0.5, 0.2, 0.4], [-2.0, 0.2, 0.3]],
    [[-2.0, 0.15, -0.7], [0.15, 0.3, -1.05], [1.5, 0.12, -0.6], [-1.0, 0.2, 0.4]]
  ];
  var Ec = function (k, x) { var z = 0.06 * x * x; LAND[k].forEach(function (w) { z += w[2] * Math.exp(-sq(x - w[0]) / w[1]); }); return z; };
  var pts = [];
  [0, 1, 2].forEach(function (k) {
    var r = rng(50 + k), g = [], tot = 0, i, x, out = [];
    for (i = 0; i < 300; i++) { x = -2.8 + 5.6 * i / 299; var p = Math.exp(-Ec(k, x) / 0.12); g.push([x, p]); tot += p; }
    for (i = 0; i < 7; i++) { var u = r() * tot, acc = 0; for (var j = 0; j < g.length; j++) { acc += g[j][1]; if (acc >= u) { out.push(g[j][0]); break; } } }
    out.sort(function (a, b) { return a - b; });
    pts.push(out);
  });
  return {
    instructionTime(elapsed,index) { return elapsed-elapsed%COND_CYCLE+index*COND_CYCLE/3+.15; },
    height: function (w) { return w < 700 ? 420 : 300; },
    draw: function (ctx, w, h, t) {
      var phone = w < 700, tc = t % COND_CYCLE, seg = COND_CYCLE / 3, k = Math.floor(tc / seg), nk = (k + 1) % 3;
      var m = ease((tc - k * seg - (seg - 0.9)) / 0.9);
      var E = function (x) { return lerp(Ec(k, x), Ec(nk, x), m); };
      // chips
      var chipX = phone ? 0 : 6, chipY = phone ? 46 : 66, chipW = phone ? w : 300, chipH = 38;
      text(ctx, 'observation + instruction', chipX, phone ? 26 : 40, { size: 14 });
      this.hitRegions=CONDS.map((_,i)=>({action:'instruction',value:i,x:chipX,y:chipY+i*(chipH+8),w:chipW,h:chipH}));
      CONDS.forEach(function (c, i) {
        var y = chipY + i * (chipH + 8), act = i === (m > 0.5 ? nk : k);
        ctx.beginPath(); ctx.roundRect(chipX, y, chipW, chipH, 10);
        ctx.fillStyle = act ? rgba('accent', 0.12) : rgba('fg', 0.03); ctx.fill();
        ctx.strokeStyle = act ? C.accent : C.line; ctx.lineWidth = act ? 1.6 : 1; ctx.stroke();
        text(ctx, '“' + c + '”', chipX + 14, y + chipH / 2 + 5, { size: 14.5, color: act ? C.fg : C.muted });
      });
      // plot
      var px0 = phone ? 10 : 400, px1 = w - 14, py0 = phone ? 210 : 40, py1 = h - 40;
      var X = scale(-2.8, 2.8, px0, px1), Y = scale(-1.2, 0.9, py1, py0);
      if (!phone) { arrow(ctx, chipX + chipW + 14, h / 2 - 10, px0 - 20, h / 2 - 10, C.muted); rich(ctx, [['z = f', ''], ['φ', 'sub'], ['(o', ''], ['t', 'sub'], [', l)', '']], (chipX + chipW + px0) / 2 - 3, h / 2 - 22, { align: 'center', size: 14.5 }); }
      // Gaussian reference
      var gp = [], x;
      for (x = -2.8; x <= 2.8; x += 0.04) gp.push([X(x), Y(-0.75 + 0.2 * x * x)]);
      line(ctx, gp.filter(function (p) { return p[1] > py0; }), rgba('bad', 0.7), 1.4, [5, 5]);
      var ep = [], minimum=Infinity, minimumX=0;
      for (x = -2.8; x <= 2.8; x += 0.02) {
        const energy=E(x);
        ep.push([X(x),Y(energy)]);
        if (energy<minimum) { minimum=energy; minimumX=x; }
      }
      this.readout={instruction:m>.5?nk:k,minimum:minimumX};
      ctx.beginPath(); ep.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.lineTo(px1, py1); ctx.lineTo(px0, py1); ctx.closePath();
      ctx.fillStyle = rgba('accent', 0.1); ctx.fill();
      line(ctx, ep, C.accent, 2.2);
      line(ctx, [[px0, py1], [px1, py1]], C.line, 1);
      text(ctx, 'source coordinate (schematic)', px1, py1 + 24, { align: 'right', size: 14 });
      text(ctx, 'energy', px0, py0 - 10, { size: 14 });
      text(ctx, 'Gaussian, fixed', X(2.25), Y(-0.75 + 0.2 * 2.25 * 2.25) - 10, { align: 'right', size: 14, color: C.bad });
      // samples
      var a = pts[k], b = pts[nk];
      for (var i = 0; i < a.length; i++) {
        var xs = lerp(a[i], b[i], m);
        dot(ctx, X(xs), Y(E(xs)) - 6, 7, rgba('warm', 0.18));
        dot(ctx, X(xs), Y(E(xs)) - 6, 4.2, C.warm);
      }
    }
  };
};

/* ---------- 02: Ising search ---------- */
var ISING_CYCLE = 7;
ANIMS.ising = function () {
  var N = 24, r = rng(11), J = [], hf = [], i, j;
  for (i = 0; i < N; i++) { J.push(new Array(N).fill(0)); hf.push((r() - 0.5) * 0.3); }
  for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) { var v = gauss(r) / Math.sqrt(N) * 1.6; if (r() < 0.45) v = 0; J[i][j] = v; J[j][i] = v; }
  var edges = [];
  for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) if (Math.abs(J[i][j]) > 0.35) edges.push([i, j, J[i][j]]);
  var energy = function (s) { var e = 0; for (var a = 0; a < N; a++) { e -= hf[a] * s[a]; for (var b = a + 1; b < N; b++) e -= J[a][b] * s[a] * s[b]; } return e; };
  var SWEEPS = 120, st = { cyc: -1 };
  function reset(cyc) {
    var rr = rng(300 + cyc); st.cyc = cyc; st.rr = rr; st.s = []; for (var a = 0; a < N; a++) st.s.push(rr() < 0.5 ? -1 : 1);
    st.done = 0; st.hist = [energy(st.s)]; st.best = st.hist[0];
  }
  function sweep() {
    var T = 2.2 * Math.pow(0.03 / 2.2, st.done / SWEEPS);
    for (var a = 0; a < N; a++) {
      var loc = hf[a]; for (var b = 0; b < N; b++) loc += J[a][b] * st.s[b];
      var dE = 2 * st.s[a] * loc;
      if (dE <= 0 || st.rr() < Math.exp(-dE / T)) st.s[a] = -st.s[a];
    }
    st.done++; var e = energy(st.s); st.hist.push(e); st.best = Math.min(st.best, e); st.T = T;
  }
  return {
    searchTime(elapsed,action) {
      const start=elapsed-elapsed%ISING_CYCLE;
      if (action==='new-seed') return start+ISING_CYCLE;
      if (action==='restart') return start;
      const done=Math.floor(clamp((elapsed-start-.4)/4.8,0,1)*SWEEPS+1e-8);
      return start+.4+4.8*Math.min(done+1,SWEEPS)/SWEEPS;
    },
    height: function (w) { return w < 700 ? 600 : 330; },
    draw: function (ctx, w, h, t) {
      var phone = w < 700, cyc = Math.floor(t / ISING_CYCLE), tc = t - cyc * ISING_CYCLE;
      var target = Math.floor(clamp((tc - 0.4) / 4.8, 0, 1) * SWEEPS + 1e-8);
      if (st.cyc !== cyc || st.done>target) reset(cyc);
      while (st.done < target) sweep();
      this.readout={time:t,sweep:st.done,current:st.hist[st.done],best:st.best};
      var gcx = phone ? w / 2 : 170, gcy = phone ? 160 : h / 2 + 6, gr = phone ? Math.min(w / 2 - 30, 128) : 125;
      var pos = function (a) { var ang = -Math.PI / 2 + a * 2 * Math.PI / N; return [gcx + gr * Math.cos(ang), gcy + gr * Math.sin(ang)]; };
      edges.forEach(function (e) {
        var p = pos(e[0]), q = pos(e[1]), sat = e[2] * st.s[e[0]] * st.s[e[1]] > 0;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
        ctx.strokeStyle = e[2] > 0 ? rgba('accent', sat ? 0.55 : 0.12) : rgba('warm', sat ? 0.55 : 0.12);
        ctx.lineWidth = Math.abs(e[2]) * 2.2; ctx.stroke();
      });
      for (var a = 0; a < N; a++) {
        var p = pos(a), up = st.s[a] > 0;
        dot(ctx, p[0], p[1], 10, up ? C.accent : C.card, up ? null : C.muted);
        ctx.beginPath();
        if (up) { ctx.moveTo(p[0], p[1] - 5.5); ctx.lineTo(p[0] - 4, p[1] + 2); ctx.lineTo(p[0] + 4, p[1] + 2); }
        else { ctx.moveTo(p[0], p[1] + 5.5); ctx.lineTo(p[0] - 4, p[1] - 2); ctx.lineTo(p[0] + 4, p[1] - 2); }
        ctx.closePath(); ctx.fillStyle = up ? C.card : C.muted; ctx.fill();
      }
      // legend under graph
      var ly = phone ? gcy + gr + 34 : h - 14;
      var lx = phone ? 14 : 20;
      line(ctx, [[lx, ly - 5], [lx + 22, ly - 5]], C.accent, 2.4); text(ctx, 'J > 0', lx + 28, ly, { size: 14 });
      line(ctx, [[lx + 90, ly - 5], [lx + 112, ly - 5]], C.warm, 2.4); text(ctx, 'J < 0', lx + 118, ly, { size: 14 });
      text(ctx, 'faint = unsatisfied', lx + 182, ly, { size: 14 });
      // energy trace
      var ex0 = phone ? 54 : 380, ex1 = w - 20, ey0 = phone ? gcy + gr + 118 : 44, ey1 = h - 44;
      var emin = Math.min(-24, Math.floor(Math.min.apply(null, st.hist) / 4) * 4), emax = Math.max(6, Math.ceil(Math.max.apply(null, st.hist) / 4) * 4), X = scale(0, SWEEPS, ex0, ex1), Y = scale(emin, emax, ey1, ey0);
      niceTicks(emin, emax, 4).forEach(function (v) { line(ctx, [[ex0, Y(v)], [ex1, Y(v)]], C.grid, 1); text(ctx, String(v), ex0 - 8, Y(v) + 5, { align: 'right', size: 13.5 }); });
      text(ctx, 'energy', ex0, ey0 - 14, { size: 14 });
      text(ctx, 'annealing sweeps', ex1, ey1 + 26, { align: 'right', size: 14 });
      var pp = st.hist.map(function (e, k) { return [X(k), Y(clamp(e, emin, emax))]; });
      line(ctx, pp, C.accent, 2);
      line(ctx, [[ex0, Y(st.best)], [ex1, Y(st.best)]], rgba('warm', 0.8), 1.2, [4, 4]);
      text(ctx, 'lowest found ' + st.best.toFixed(2), ex1, Y(st.best) - 8, { align: 'right', size: 14, color: C.warm });
      var T = st.done ? st.T : 2.2;
      rich(ctx, [[(phone ? 'T = ' : 'temperature T = ') + T.toFixed(2) + '   ·   sweep ' + st.done + ' / ' + SWEEPS, '']], ex1, phone ? ey0 - 40 : ey0 - 14, { align: 'right', size: 14, fam: 'mono' });
    }
  };
};

/* ---------- 03: Gray-code decode ---------- */
var DEC_CYCLE = 9;
ANIMS.decode = function () {
  var B = 4, H = 10, DA = 32, DE = 7, st = { cyc: -1 };
  function decode(g) {
    const bin=[g[0]];
    for (let b=1;b<B;b++) bin.push(bin[b-1]^g[b]);
    const k=bin.reduce((word,bit)=>word*2+bit,0);
    return {g,bin,k,noise:PhiInv((k+.5)/2**B)};
  }
  function reset(cyc) {
    var r = rng(900 + cyc); st.cyc = cyc; st.bits = []; st.val = []; st.gs = [];
    st.editedIndex=-1;
    for (var i = 0; i < H * DE; i++) {
      var g = []; for (var b = 0; b < B; b++) g.push(r() < 0.5 ? 0 : 1);
      const decoded=decode(g);
      st.bits.push(decoded); st.val.push(decoded.noise);
    }
    for (i = 0; i < H * (DA - DE); i++) st.gs.push(gauss(r));
  }
  function cellColor(v, a) { var k = v >= 0 ? 'accent' : 'warm'; return rgba(k, clamp(Math.abs(v) / 2.2, 0.12, 1) * a); }
  return {
    flipBit(bit) {
      if (!this.readout) return;
      const n=this.readout.cell, g=st.bits[n].g.slice();
      g[bit]^=1;
      const updated=decode(g);
      st.bits[n]=updated; st.val[n]=updated.noise; st.editedIndex=n;
    },
    height: function (w) { return w < 760 ? 480 : 320; },
    draw: function (ctx, w, h, t) {
      var phone = w < 760, cyc = Math.floor(t / DEC_CYCLE), tc = t - cyc * DEC_CYCLE;
      if (st.cyc !== cyc) reset(cyc);
      var n;
      if (tc < 3.6) n = Math.floor(tc / 1.2); else n = 3 + Math.floor(clamp((tc - 3.6) / 3.4, 0, 1) * (H * DE - 3));
      n = Math.min(n, H * DE - 1);
      var cur = st.bits[n], u = (cur.k + 0.5) / Math.pow(2, B), eps = st.val[n];
      this.readout={time:t,cell:n,bits:cur.g,binary:cur.bin.join(''),index:cur.k,quantile:u,noise:eps};
      var bx = phone ? 0 : 6, by = phone ? 36 : 70;
      this.hitRegions=cur.g.map((_,i)=>({action:'bit-'+i,x:bx+i*40,y:by,w:34,h:38}));
      text(ctx, '4-bit example', bx, by - 14, { size: 14 });
      for (var b = 0; b < B; b++) {
        var x = bx + b * 40;
        ctx.beginPath(); ctx.roundRect(x, by, 34, 38, 7);
        ctx.fillStyle = cur.g[b] ? rgba('accent', 0.9) : rgba('fg', 0.05); ctx.fill();
        ctx.strokeStyle = cur.g[b] ? C.accent : C.line; ctx.stroke();
        text(ctx, String(cur.g[b]), x + 17, by + 25, { align: 'center', size: 17, fam: 'mono', weight: 500, color: cur.g[b] ? C.card : C.muted });
      }
      text(ctx, 'binary ' + cur.bin.join(''), bx, by + 66, { size: 14.5, fam: 'mono' });
      rich(ctx, [['κ = ' + cur.k, '']], bx, by + 94, { size: 16, weight: 600, color: C.fg });
      rich(ctx, [['u = (κ + ½) / 2', ''], ['4', 'sup'], [' = ' + u.toFixed(3), '']], bx, by + 122, { size: 14.5, color: C.muted });
      // CDF panel
      var cx0 = phone ? 190 : 230, cx1 = phone ? w - 10 : 520, cy0 = phone ? 26 : 44, cy1 = phone ? 250 : h - 48;
      var X = scale(-2.6, 2.6, cx0, cx1), Y = scale(0, 1, cy1, cy0);
      line(ctx, [[cx0, cy1], [cx1, cy1]], C.line, 1); line(ctx, [[cx0, cy0], [cx0, cy1]], C.line, 1);
      var cp = []; for (var xx = -2.6; xx <= 2.6; xx += 0.04) cp.push([X(xx), Y(Phi(xx))]);
      line(ctx, cp, C.fg, 1.8);
      for (var q = 0; q < 16; q++) { var e = PhiInv((q + 0.5) / 16); line(ctx, [[X(e), cy1], [X(e), cy1 + 5]], C.muted, 1); }
      var pr = n===st.editedIndex ? 1 : ease((tc < 3.6 ? (tc % 1.2) / 0.8 : 1));
      var ye = Y(u), xe = X(eps);
      line(ctx, [[cx0, ye], [lerp(cx0, xe, pr), ye]], C.accent, 1.6, [4, 3]);
      if (pr > 0.99) { line(ctx, [[xe, ye], [xe, cy1]], C.accent, 1.6, [4, 3]); dot(ctx, xe, cy1, 5, C.accent); dot(ctx, xe, ye, 4, C.accent); }
      rich(ctx, [['Φ(ε)', '']], cx0 + 8, cy0 + 4, { size: 14.5 });
      rich(ctx, [['ε = ' + eps.toFixed(2), '']], cx1, cy1 + 26, { align: 'right', size: 14.5, color: C.accent, weight: 600 });
      text(ctx, 'u', cx0 - 10, ye + 5, { align: 'right', size: 14 });
      // grid
      var gx0 = phone ? 0 : 570, gw = (phone ? w : w - gx0 - 4), gy0 = phone ? 330 : 64, cell = Math.min(gw / DA, (h - gy0 - 33) / H, phone ? 18 : 22);
      text(ctx, 'BM · d', gx0, gy0 - 12, { size: 14, color: C.accent });
      var tw = ctx.measureText(localize('BM · d')).width; rich(ctx, [['e', 'sub'], [' = 7', '']], gx0 + tw, gy0 - 12, { size: 14, color: C.accent });
      text(ctx, 'Gaussian · 25 padded dims', gx0 + DE * cell + 8, gy0 - 12, { size: 14 });
      for (var hh = 0; hh < H; hh++) for (var d = 0; d < DA; d++) {
        var x0 = gx0 + d * cell, y0 = gy0 + hh * cell, col;
        if (d < DE) {
          var idx = hh * DE + d;
          col = idx < n ? cellColor(st.val[idx], 1) : idx === n ? cellColor(st.val[idx], pr) : rgba('fg', 0.04);
        } else col = cellColor(st.gs[hh * (DA - DE) + d - DE], 0.35);
        ctx.fillStyle = col; ctx.fillRect(x0 + 1, y0 + 1, cell - 2, cell - 2);
        if (d < DE && hh * DE + d === n) { ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + 0.5, y0 + 0.5, cell - 1, cell - 1); }
      }
      line(ctx, [[gx0 + DE * cell + 0.5, gy0 - 4], [gx0 + DE * cell + 0.5, gy0 + H * cell + 4]], C.fg, 1.2);
      text(ctx, 'H = 10 steps  ×  d', gx0, gy0 + H * cell + 24, { size: 14 });
      var tw2 = ctx.measureText(localize('H = 10 steps  ×  d')).width; rich(ctx, [['a', 'sub'], [' = 32 action dims', '']], gx0 + tw2, gy0 + H * cell + 24, { size: 14 });
    }
  };
};

/* ---------- 04: frozen flow integration ---------- */
var FLOW_CYCLE = 6.5;
ANIMS.flow = function () {
  var H = 10, K = 10, st = { cyc: -1 };
  var tgt = [function (k) { return 1.5 * Math.sin(0.42 * k + 0.2) - 0.1; }, function (k) { return -1.4 + 0.27 * k; }, function (k) { return -1.3 + 2.4 / (1 + Math.exp(-(k - 5.5) * 1.8)); }];
  var cols = ['accent', 'alt', 'warm'], names = ['x', 'z', 'gripper'];
  function reset(c) { var r = rng(77 + c); st.cyc = c; st.eps = [0, 1, 2].map(function () { var a = []; for (var k = 0; k < H; k++) a.push(clamp(gauss(r), -2.6, 2.6)); return a; }); }
  return {
    stepTime(elapsed,step) { return elapsed-elapsed%FLOW_CYCLE+.8+3.8*step/K; },
    dimension:-1,
    height: function (w) { return w < 700 ? 380 : 320; },
    draw: function (ctx, w, h, t) {
      var phone = w < 700, cyc = Math.floor(t / FLOW_CYCLE), tc = t - cyc * FLOW_CYCLE;
      if (st.cyc !== cyc) reset(cyc);
      var pr = clamp((tc - 0.8) / 3.8, 0, 1), k = Math.min(K, Math.floor(pr * K + 1e-6)), fr = ease((pr * K - k) / 0.6);
      var tau = Math.min(1, (k + (k < K ? fr : 0)) / K);
      this.readout={step:k,dimension:this.dimension};
      var px0 = 48, px1 = phone ? w - 14 : w - 210, py0 = 34, py1 = h - 46;
      var X = scale(1, H, px0 + 10, px1 - 10), Y = scale(-2.8, 2.8, py1, py0);
      [-2, -1, 0, 1, 2].forEach(function (v) { line(ctx, [[px0, Y(v)], [px1, Y(v)]], C.grid, 1); text(ctx, String(v), px0 - 8, Y(v) + 5, { align: 'right', size: 13.5 }); });
      for (var i = 1; i <= H; i++) text(ctx, String(i), X(i), py1 + 22, { align: 'center', size: 13.5 });
      text(ctx, 'action chunk, step 1 … H', px1, py1 + 40 > h - 2 ? h - 4 : py1 + 40, { align: 'right', size: 14 });
      var val = function (d, kk, tt) { var e = st.eps[d][kk - 1], a = tgt[d](kk); return lerp(e, a, tt) + 0.35 * Math.sin(Math.PI * tt) * Math.sin(kk * 1.3 + d); };
      // ghosts of previous Euler steps
      for (var s = 0; s < k; s++) for (var d = 0; d < 3; d++) {
        if (this.dimension>=0 && this.dimension!==d) continue;
        var g = []; for (var kk = 1; kk <= H; kk++) g.push([X(kk), Y(val(d, kk, s / K))]);
        line(ctx, g, rgba(cols[d], 0.1 + 0.02 * s), 1);
      }
      for (d = 0; d < 3; d++) {
        if (this.dimension>=0 && this.dimension!==d) continue;
        var p = []; for (kk = 1; kk <= H; kk++) p.push([X(kk), Y(val(d, kk, tau))]);
        line(ctx, p, rgba(cols[d], 0.35 + 0.6 * tau), 2.2);
        p.forEach(function (q) { dot(ctx, q[0], q[1], 3.6, C[cols[d]]); });
      }
      // side panel
      var sx = phone ? px0 : w - 180, sy = phone ? 18 : 60;
      if (!phone) {
        text(ctx, 'Euler step', sx, sy, { size: 14 });
        text(ctx, k + ' / ' + K, sx, sy + 34, { size: 28, weight: 700, fam: 'display', color: C.fg });
        for (i = 0; i < K; i++) dot(ctx, sx + 6 + i * 16, sy + 58, 5, i < k ? C.accent : rgba('fg', 0.12));
        rich(ctx, [['τ = ' + tau.toFixed(1), '']], sx, sy + 92, { size: 14.5, fam: 'mono' });
        names.forEach((n,j)=>{
          const shown=this.dimension<0 || j===this.dimension;
          line(ctx,[[sx,sy+130+j*24],[sx+20,sy+130+j*24]],shown?C[cols[j]]:C.line,2.4);
          text(ctx,n,sx+28,sy+135+j*24,{size:14,color:shown?C.fg:C.muted});
        });
      } else {
        text(ctx, 'Euler step ' + k + ' / ' + K + '   ·   τ = ' + tau.toFixed(1), px0, sy, { size: 14, fam: 'mono' });
      }
      text(ctx, k === 0 ? 'decoded noise ε' : k === K ? 'action chunk â' : '', px0 + 6, py0 + 4, { size: 14.5, color: C.fg, weight: 600 });
    }
  };
};

/* ---------- 05: listwise training ---------- */
var RANK_CYCLE = 7.5;
ANIMS.rank = function () {
  const count = 8;
  const maxUpdates = 16384;
  const learningRate = 2.4;
  const temperature = 0.5;
  const sampleCount = 112;
  const seeds = rng(500);
  const errors = Array.from({length:count}, () => 0.02 + 0.28 * sq(seeds()));
  const errorMax = 0.32;
  const mean = errors.reduce((sum,value) => sum + value, 0) / count;
  const deviation = Math.sqrt(errors.reduce((sum,value) => sum + sq(value - mean), 0) / count);
  const target = probabilities(errors.map(value => (value-mean) / ((deviation+1e-6)*temperature)));
  const entropy = crossEntropy(target);
  const initialEnergies = Array.from({length:count}, () => gauss(seeds)*0.5);
  const logarithmicRange = Math.log1p(maxUpdates);
  let checkpoints;
  let probabilityMax;

  function probabilities(energies) {
    const minimum = Math.min(...energies);
    const weights = energies.map(energy => Math.exp(minimum-energy));
    const total = weights.reduce((sum,value) => sum+value,0);
    return weights.map(value=>value/total);
  }
  function crossEntropy(model) {
    return -target.reduce((sum,weight,i) => sum+weight*Math.log(model[i]),0);
  }
  // One fixed illustrative list gives every candidate the same identity across
  // both rows and replay. Precompute a sparse trace of actual gradient updates.
  function trainExample() {
    const energies = initialEnergies.slice();
    const model = probabilities(energies);
    const steps = new Set(Array.from({length:sampleCount+1}, (_,i) =>
      Math.round(Math.expm1(logarithmicRange*i/sampleCount))));
    checkpoints = [];
    let peak = Math.max(...target);
    for (let update=0; update<=maxUpdates; update++) {
      if (steps.has(update)) {
        checkpoints.push({update,model:model.slice(),loss:crossEntropy(model)});
        peak=Math.max(peak,...model);
      }
      if (update===maxUpdates) break;
      // dL/dE_k = w_k - p_k for p = softmax(−E).
      for (let i=0;i<count;i++) energies[i]-=learningRate*(target[i]-model[i]);
      const minimum=Math.min(...energies);
      let sum=0;
      for (let i=0;i<count;i++) {
        model[i]=Math.exp(minimum-energies[i]);
        sum+=model[i];
      }
      for (let i=0;i<count;i++) model[i]/=sum;
    }
    probabilityMax=Math.ceil((peak+0.02)*10)/10;
  }
  const label=(en,zh)=>chinese?zh:en;
  return {
    trainingTime(elapsed,complete) { return elapsed-elapsed%RANK_CYCLE+(complete?5.6:0); },
    candidate:-1,
    height: width => width<740 ? 381 : 335,
    draw(ctx,width,height,time) {
      if (!checkpoints) trainExample();
      const mobile=width<740;
      const elapsed=time%RANK_CYCLE;
      // A brief initial hold exposes the mismatch; the end state holds for 2s.
      const progress=clamp((elapsed-0.65)/4.8,0,1);
      const sampleIndex=Math.round(Math.expm1(logarithmicRange*progress*progress));
      let end=0;
      while (end+1<checkpoints.length && checkpoints[end+1].update<=sampleIndex) end++;
      const frame=checkpoints[end];
      const selected=this.candidate;
      this.readout={selected,error:errors[selected],target:target[selected],probability:frame.model[selected],updates:frame.update};
      const complete=frame.update===maxUpdates;
      const left=mobile?36:55;
      const right=mobile?width-10:Math.round(width*.685);
      const stride=(right-left)/count;
      const barWidth=Math.min(48,stride*.61);
      const center=i=>left+(i+0.5)*stride;
      const errorBase=mobile?103:108;
      const errorHeight=68;
      const probabilityTop=mobile?197:191;
      const probabilityBase=mobile?292:278;
      const probabilityHeight=probabilityBase-probabilityTop;
      const probabilityY=value=>probabilityBase-probabilityHeight*value/probabilityMax;
      this.hitRegions=[];
      for (let i=0;i<count;i++) {
        const x=center(i)-stride/2;
        this.hitRegions.push({action:'candidate',value:i,x,y:errorBase-errorHeight,w:stride,h:errorHeight+21},
          {action:'candidate',value:i,x,y:probabilityTop,w:stride,h:probabilityHeight+21});
      }
      if (selected>=0) {
        ctx.fillStyle=rgba('warm',.12);
        const x=center(selected)-stride*.45, band=stride*.90;
        ctx.fillRect(x,errorBase-errorHeight,band,errorHeight+21);
        ctx.fillRect(x,probabilityTop,band,probabilityHeight+21);
      }

      text(ctx,label('Action error against demonstration','相对示范动作的误差'),left,19,{size:14,weight:600,color:C.fg});
      line(ctx,[[left,errorBase],[right,errorBase]],C.line,1);
      errors.forEach((error,i)=>{
        const h=error/errorMax*errorHeight;
        ctx.fillStyle=rgba('base',.8);
        ctx.fillRect(center(i)-barWidth/2,errorBase-h,barWidth,h);
        text(ctx,String(i+1),center(i),errorBase+16,{align:'center',size:12,color:C.muted});
      });

      text(ctx,label('Candidate probabilities','候选概率'),left,mobile?150:146,{size:14,weight:600,color:C.fg});
      const legendY=mobile?175:170;
      ctx.strokeStyle=C.fg;
      ctx.lineWidth=1.55;
      ctx.strokeRect(left,legendY-9,13,9);
      const targetLabel=label('Target w','目标权重 w');
      const legendTextWidth=rich(ctx,[[targetLabel,''],['k','sub']],left+20,legendY,{size:13,color:C.fg});
      const keyX=left+20+legendTextWidth+21;
      ctx.fillStyle=rgba('accent',.85);
      ctx.fillRect(keyX,legendY-9,13,9);
      rich(ctx,[[label('Model p','模型概率 p'),''],['k','sub']],keyX+20,legendY,{size:13,color:C.fg});

      [0,probabilityMax/2,probabilityMax].forEach(value=>{
        const y=probabilityY(value);
        line(ctx,[[left,y],[right,y]],value===0?C.line:C.grid,1);
        text(ctx,Math.round(value*100)+'%',left-5,y+4,{align:'right',size:11,color:C.muted});
      });
      target.forEach((weight,i)=>{
        // Both rectangles use this candidate’s center, width, probability
        // transform and baseline. The only changing quantity is its height.
        const x=center(i)-barWidth/2;
        const modelTop=probabilityY(frame.model[i]);
        const targetTop=probabilityY(weight);
        ctx.fillStyle=rgba('accent',.85);
        ctx.fillRect(x,modelTop,barWidth,probabilityBase-modelTop);
        ctx.strokeStyle=C.fg;
        ctx.lineWidth=1.55;
        ctx.strokeRect(x,targetTop,barWidth,probabilityBase-targetTop);
        text(ctx,String(i+1),center(i),probabilityBase+16,{align:'center',size:12,color:C.muted});
      });
      const status=complete?label('Converged','已收敛'):label('Fitting energies','拟合能量');
      if (mobile) {
        text(ctx,label('Candidate ID','候选编号'),right,probabilityBase+36,{align:'right',size:12});
        text(ctx,status,left,height-30,{size:14,weight:600,color:C.fg});
        text(ctx,label('Cross-entropy ','交叉熵 ')+frame.loss.toFixed(3),left,height-9,{size:13,color:C.muted});
        return;
      }

      const plotLeft=right+48, plotRight=width-14, plotTop=62, plotBase=225;
      const peakLoss=checkpoints[0].loss;
      const lossExtent=Math.max(.1,peakLoss-entropy);
      const lossY=value=>plotBase-(value-entropy+.12*lossExtent)/(.12*lossExtent+lossExtent)*(.92*(plotBase-plotTop));
      const updateX=step=>plotLeft+(plotRight-plotLeft)*Math.log1p(step)/logarithmicRange;
      text(ctx,label('Listwise cross-entropy','列表式交叉熵'),plotLeft,25,{size:14,weight:600,color:C.fg});
      line(ctx,[[plotLeft,plotTop],[plotLeft,plotBase],[plotRight,plotBase]],C.line,1);
      const optimumY=lossY(entropy);
      line(ctx,[[plotLeft,optimumY],[plotRight,optimumY]],C.muted,1,[4,4]);
      text(ctx,label('Minimum ','最小值 ')+entropy.toFixed(3),plotRight,optimumY-7,{align:'right',size:12});
      const lossPath=checkpoints.slice(0,end+1).map(checkpoint=>[updateX(checkpoint.update),lossY(checkpoint.loss)]);
      line(ctx,lossPath,C.accent,2);
      dot(ctx,updateX(frame.update),lossY(frame.loss),3.5,C.accent);
      [0,64,maxUpdates].forEach(n=>text(ctx,n===maxUpdates?'16k':String(n),updateX(n),plotBase+16,{
        align:n===0?'left':n===maxUpdates?'right':'center',size:11
      }));
      text(ctx,label('Updates · log scale','更新次数 · 对数刻度'),plotRight,plotBase+35,{align:'right',size:12});
      text(ctx,status,plotLeft,height-30,{size:14,weight:600,color:C.fg});
      text(ctx,label('Candidate ID','候选编号'),right,probabilityBase+36,{align:'right',size:12});
    }
  };
};

/* Canvas elements own their clocks. Scrolling away, hiding the page, or pausing
   a figure stops its clock; reduced-motion users can explicitly start a figure. */
const descriptions = {
  hero: ['A wheeled humanoid illustrates three different motions from three sampled low-energy states.', '轮式人形机器人用三种动作演示三个采样低能量初态的不同结果。'],
  sources: ['Four source distributions feed the same flow-matching policy. Points trace sample paths from each source to the action distribution.', '四种源分布输入同一个流匹配策略。点的轨迹表示源样本如何经过流积分抵达动作分布。'],
  arch: ['From observation tokens to a conditional Boltzmann machine, Ising search, decoded source, shared flow head, and robot action.', '观测词元经条件玻尔兹曼机与伊辛搜索后解码为连续源，由共享流动作头生成机器人动作。'],
  cond: ['Three example instructions change the energy landscape while the Gaussian reference stays fixed.', '三条示例指令对应不同能量曲面，虚线表示固定的高斯参考。'],
  ising: ['A simulated 24-spin Ising example shows signed couplings and the energy found during annealing sweeps.', '24 个自旋的模拟示例显示正负耦合，以及退火扫描过程中找到的能量。'],
  decode: ['Four illustrative Gray-code bits decode to an integer and a Gaussian midpoint quantile. The resulting source has encoded and Gaussian coordinates.', '用四个示意格雷码位解码出整数，再映射到高斯分位点。所得的源包含编码坐标和高斯坐标。'],
  flow: ['A schematic trajectory moves from decoded noise to an action chunk along ten Euler steps, with three example control dimensions.', '三条示例控制维度的轨迹经十步欧拉积分，从解码噪声逐渐变为动作序列。'],
  rank: ['Eight synthetic candidates illustrate how energy-derived probabilities learn a target distribution from demonstrated action errors.', '八个合成候选状态展示如何利用与示范动作的误差监督由能量给出的概率。']
};
const nameAliases = {source:'sources',architecture:'arch'};
const canonical = name => nameAliases[name] || name;
const posterSeconds = {hero:coverPosters[2],sources:4.2,arch:7.75,cond:1.7,ising:3.75,decode:6.3,flow:3.4,rank:4.7};
const limitedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const drawingStates = new Map();
let nextFrame = 0;

function updateControls(state) {
  const playOrPause = state.paused ? (chinese ? '播放' : 'Play') : (chinese ? '暂停' : 'Pause');
  const coverFrame = state.canvas.closest('.motion-hero-frame');
  if (coverFrame) coverFrame.dataset.playback = state.paused ? 'paused' : 'playing';
  if (state.speedButton) {
    const rate = state.playbackRate + '×';
    const next = nextCoverRate(state.playbackRate) + '×';
    state.speedButton.textContent = (chinese ? '倍速 ' : 'Speed ') + rate;
    const label = chinese ? '播放倍速 ' + rate + '，切换到 ' + next : 'Playback speed ' + rate + '. Switch to ' + next;
    state.speedButton.setAttribute('aria-label', label);
    state.speedButton.title = label;
  }
  state.canvas.setAttribute('aria-label',descriptions[state.name][chinese ? 1 : 0]);
  for (const button of state.controls) {
    const label = button.querySelector('[data-motion-label]') || button;
    label.textContent = playOrPause;
    button.setAttribute('aria-pressed',String(state.paused));
    button.setAttribute('aria-controls',coverFrame?.id || state.canvas.id);
    button.setAttribute('aria-label',playOrPause + (chinese ? '动画' : ' animation'));
  }
}
function eligible(state) {
  return state.visible && !document.hidden && (!state.paused || state.dirty);
}
function scheduleMotion() {
  if (nextFrame || document.hidden) return;
  for (const state of drawingStates.values()) {
    if (eligible(state)) {
      nextFrame = requestAnimationFrame(animateVisible);
      break;
    }
  }
}
function fitCanvas(state) {
  const {canvas, scene} = state;
  const width = Math.round(canvas.getBoundingClientRect().width);
  if (!width) return false;
  // A logical minimum retains legible charts inside very narrow embedded panels.
  const logicalWidth = scene.full ? width : Math.max(width,330);
  const scaleToFit = width / logicalWidth;
  const logicalHeight = scene.height(logicalWidth);
  const height = Math.round(logicalHeight * scaleToFit);
  if (!height) return false;
  if (!scene.full && canvas.style.height !== height+'px') canvas.style.height = height+'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1, 2600 / Math.max(width,height));
  const pixelWidth = Math.max(1,Math.round(width*dpr));
  const pixelHeight = Math.max(1,Math.round(height*dpr));
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  state.width = logicalWidth;
  state.height = logicalHeight;
  state.zoom = scaleToFit*dpr;
  return true;
}
function drawMotion(state) {
  if (!fitCanvas(state)) return;
  const {context, width, height, zoom, scene} = state;
  context.save();
  try {
    context.setTransform(zoom,0,0,zoom,0,0);
    context.clearRect(0,0,width,height);
    if (!scene.full) {
      context.fillStyle = C.card;
      context.fillRect(0,0,width,height);
    }
    scene.draw(context,width,height,state.elapsed);
    state.methodTool?.sync();
  } finally {
    context.restore();
  }
}
function animateVisible(now) {
  nextFrame = 0;
  if (document.hidden) return;
  for (const state of drawingStates.values()) {
    if (!eligible(state)) continue;
    if (state.previousTick === null) state.previousTick = now;
    if (!state.paused) state.elapsed += state.playbackRate * Math.min(0.12,(now-state.previousTick)/1000);
    state.previousTick = now;
    if (!state.dirty && now-state.renderedAt < state.interval) continue;
    state.dirty = false;
    state.renderedAt = now;
    drawMotion(state);
  }
  scheduleMotion();
}
function requestRedraw() {
  for (const state of drawingStates.values()) state.dirty = true;
  scheduleMotion();
}
function updateVisibility(state, visible) {
  if (state.visible === visible) return;
  state.visible = visible;
  if (visible && state.speedButton && state.playbackRate !== 1) syncCoverBackdrop(state);
  state.previousTick = null;
  state.dirty = true;
}
function syncCoverBackdrop(state) {
  const panel = state.canvas.parentElement;
  for (const animation of panel.getAnimations?.({subtree:true}) || []) {
    if (animation.animationName === 'cover-density-breathe') animation.updatePlaybackRate(state.playbackRate);
  }
}
function checkViewport() {
  for (const state of drawingStates.values()) {
    const b = state.canvas.getBoundingClientRect();
    updateVisibility(state,b.width>0 && b.height>0 && b.bottom>0 && b.top<window.innerHeight && b.right>0 && b.left<window.innerWidth);
  }
  scheduleMotion();
}
function attachCanvases() {
  const elements = document.querySelectorAll('canvas[data-motion],canvas[data-anim]');
  const buttons = Array.from(document.querySelectorAll('[data-motion-control]'));
  let autoId=0;
  for (const canvas of elements) {
    const name = canonical(canvas.dataset.motion || canvas.dataset.anim);
    if (!Object.hasOwn(ANIMS,name) || drawingStates.has(canvas)) continue;
    const context = canvas.getContext('2d');
    if (!context) continue;
    const scene = ANIMS[name]();
    scene.canvas = canvas;
    if (!canvas.id) canvas.id = 'method-motion-'+name+'-'+(++autoId);
    canvas.setAttribute('role','img');
    const controls=buttons.filter(button => canonical(button.dataset.motionControl)===name);
    const state = {name,canvas,context,scene,controls,playbackRate:1,paused:limitedMotion.matches,elapsed:limitedMotion.matches ? posterSeconds[name] : 0,
      previousTick:null,renderedAt:0,visible:false,dirty:true,interval:name==='sources' ? 1000/15 : 1000/25};
    drawingStates.set(canvas,state);
    if (name === 'hero') {
      const group = canvas.closest('[data-motion-group="cover"]');
      const pick = group.querySelector('[data-cover-basin]');
      const redraw=()=>{state.dirty=true;scheduleMotion();};
      state.explorer=window.BoltzCoverExplorer?.mount(group,canvas,coverDuration,window.BoltzCoverSurface.candidateCount,
        (time,play)=>{
          const cycle=Math.floor(state.elapsed/coverDuration);
          // The right endpoint is the final frame of this sample. An exact
          // multiple of the duration would select the next illustrative basin.
          state.elapsed=cycle*coverDuration+clamp(time,0,coverDuration-.00001);
          state.paused=!play;
          state.previousTick=null;
          updateControls(state);
          redraw();
        },redraw);
      state.speedButton = group.querySelector('[data-cover-speed]');
      state.speedButton.addEventListener('click', () => {
        state.playbackRate = nextCoverRate(state.playbackRate);
        updateControls(state);
        syncCoverBackdrop(state);
      });
      pick.addEventListener('change', () => {
        state.scene.preferredBasin = pick.value === 'auto' ? null : Number(pick.value);
        // A paused timeline lets readers compare basins at the same instant.
        if (!state.paused) state.elapsed = Math.floor(state.elapsed / coverDuration) * coverDuration;
        state.previousTick = null;
        state.dirty = true;
        scheduleMotion();
      });
      canvas.parentElement.querySelectorAll('[data-cover-phase]').forEach(button => {
        button.addEventListener('click', () => {
          const phase = Number(button.dataset.coverPhase);
          const cycle = Math.floor(state.elapsed / coverDuration);
          state.elapsed = cycle * coverDuration + (state.paused ? coverPosters[phase] : coverStarts[phase]);
          state.previousTick = null;
          state.dirty = true;
          scheduleMotion();
        });
      });
    }
    state.methodTool=window.BoltzMethodTools?.mount(state,updateControls,scheduleMotion);
    // Reserve figure height before it enters the viewport, including after tab switches.
    fitCanvas(state);
    updateControls(state);
    controls.forEach(button=>button.addEventListener('click',()=>{
      state.paused=!state.paused;
      state.previousTick=null;
      state.dirty=true;
      updateControls(state);
      scheduleMotion();
    }));
  }
  if (!drawingStates.size) return;
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for (const entry of entries) {
        const state=drawingStates.get(entry.target);
        updateVisibility(state,entry.isIntersecting && entry.intersectionRect.width>0 && entry.intersectionRect.height>0);
      }
      scheduleMotion();
    });
    drawingStates.forEach(state=>observer.observe(state.canvas));
  } else window.addEventListener('scroll',checkViewport,{passive:true});
  if ('ResizeObserver' in window) {
    const observer=new ResizeObserver(entries=>{
      for (const entry of entries) {
        const state=drawingStates.get(entry.target);
        if (entry.contentRect.width>0) fitCanvas(state);
        state.dirty=true;
      }
      checkViewport();
    });
    drawingStates.forEach(state=>observer.observe(state.canvas));
  }
  window.addEventListener('resize',()=>{requestRedraw();checkViewport();},{passive:true});
  window.addEventListener('motionpanelchange',checkViewport);
  window.addEventListener('coverartready',() => {
    const hero = drawingStates.get(document.getElementById('hero-linked-scene'));
    if (hero) {
      hero.dirty = true;
      scheduleMotion();
    }
  });
  window.addEventListener('languagechange',()=>{
    chinese=document.documentElement.lang.toLowerCase().startsWith('zh');
    drawingStates.forEach(updateControls);
    requestRedraw();
  });
  document.addEventListener('visibilitychange',()=>{
    if (nextFrame) cancelAnimationFrame(nextFrame);
    nextFrame=0;
    drawingStates.forEach(state=>{state.previousTick=null;});
    if (!document.hidden) checkViewport();
  });
  const honorMotionPreference=()=>{
    drawingStates.forEach(state=>{
      state.paused=limitedMotion.matches;
      if (state.paused) {
        const priorBasin=state.scene.preferredBasin;
        state.scene=ANIMS[state.name]();
        state.scene.canvas=state.canvas;
        if (state.name==='hero') state.scene.preferredBasin=priorBasin;
        state.elapsed=posterSeconds[state.name];
      }
      state.previousTick=null;
      state.dirty=true;
      updateControls(state);
    });
    scheduleMotion();
  };
  if (limitedMotion.addEventListener) limitedMotion.addEventListener('change',honorMotionPreference);
  else limitedMotion.addListener(honorMotionPreference);
  if (document.fonts) document.fonts.ready.then(requestRedraw);
  checkViewport();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',attachCanvases,{once:true});
else attachCanvases();
})();

})();

/* native/charts.js */
(() => {
/* Interactive views of the manuscript tables. The tables remain the canonical data source. */
(() => {
  'use strict';
  const state = new Map();
  const en = value => Array.isArray(value) ? value[0] : String(value);
  const local = value => Array.isArray(value) ? value[document.documentElement.lang.startsWith('zh') ? 1 : 0] : String(value);
  const say = (english, chinese) => local([english, chinese]);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const numeric = cell => Number.parseFloat(String(cell).replace(/,/g, ''));
  const pct = cell => String(cell).includes('%') ? String(cell) : cell + '%';
  const plus = value => (value > 0 ? '+' : '') + value.toFixed(1);
  const series = (label, tone) => ({label, tone});
  const point = (raw, display = pct(raw), group = 0) => ({value:numeric(raw), display, group});
  const methodTones = {'A2A':'other', 'VITA':'vita', 'LEAP':'aux', 'Fast-Flow':'fast-flow'};

  const titles = {
    1:['LIBERO success by method','LIBERO 各方法成功率'],
    2:['Change from OpenPI by perturbation','各类扰动相对 OpenPI 的变化'],
    3:['Clean and randomized manipulation','标准与随机条件下的操作成功率'],
    4:['Source distribution by suite','各任务集上的源分布对比'],
    5:['Policy adaptation by suite','各任务集上的策略微调对比'],
    6:['Training and inference solver pairs','训练与推理求解器组合'],
    7:['Training solver comparison','训练求解器对比'],
    8:['Transfer to the SmolVLA backbone','迁移至 SmolVLA 骨干模型'],
    9:['Boltz-Flow with action warm starts','动作热启动与 Boltz-Flow 的组合'],
    10:['Success on physical tasks','真机任务成功率'],
    convergence:['Iterations to target success','达到目标成功率所需迭代数']
  };
  function choice(id, label, options, value) {
    return {id, label, options, value};
  }
  const tOptions = (entries) => entries.map(([id, label]) => [String(id), local(label)]);
  function prepare(data, id, settings) {
    const isFigure = id === 'convergence';
    const defaults = {title: local(titles[id]), unit:'%', controls:[], mode:'dots', series:[], rows:[]};
    const col = index => local(data.columns[index]);
    const rowName = row => local(row[0]);
    const one = (label, pts) => ({label, points:pts});
    const rows = isFigure ? data.rows : data.groups.flatMap(g => g.rows);
    const ours = series('Boltz-Flow','ours');
    const baseline = series('OpenPI','base');
    const grouped = (groupRows, indices) => indices.map(i => one(col(i), groupRows.map((r,j) => point(r[i], pct(r[i]), j))));
    const metricChoice = min => {
      const options = data.columns.map((name,i) => [i,local(name)]).slice(min);
      const current = Number(settings.metric || options.at(-1)[0]);
      defaults.controls.push(choice('metric',say('Metric','指标'),options,current));
      return current;
    };
    if (isFigure) {
      defaults.unit = say('Iterations','迭代数');
      defaults.mode = 'bars';
      defaults.series = [series('CIM','ours'),series('SA','other')];
      defaults.rows = rows.map(r => one(r[0], [point(r[1],r[1],0),point(r[2],r[2],1)]));
      return defaults;
    }
    if (id === 10) {
      defaults.mode = 'bars';
      defaults.series = [baseline, ours];
      defaults.overallRow = rows.length - 1;
      defaults.rows = rows.map(r => one(rowName(r), [point(r[1],r[1],0), point(r[2],r[2],1)]));
      return defaults;
    }
    if (id <= 3) {
      const evaluations = data.groups.at(-1).rows;
      const origin = evaluations.find(r => en(r[0]).startsWith('π'));
      const frozen = evaluations.find(r => en(r[0]).startsWith('Boltz-Flow') && !en(r[0]).includes('FT'));
      const adapted = evaluations.find(r => en(r[0]).startsWith('Boltz-Flow') && en(r[0]).includes('FT'));
      const methodTone = row => {
        if (row === origin) return 'base';
        if (row === frozen || row === adapted) return 'ours';
        if (!evaluations.includes(row)) return 'reported';
        return methodTones[en(row[0]).split(' (')[0]] || 'other';
      };
      const subjects = [[frozen,say('Frozen','冻结策略')],[adapted,say('Adapted FT','适配微调')]];
      const variant = () => {
        const which = settings.variant || '0';
        defaults.controls.push(choice('variant',say('Boltz-Flow variant','Boltz-Flow 配置'),subjects.map(([,label],i)=>[i,label]),which));
        return subjects[Number(which)][0];
      };
      const scope = () => {
        const value = settings.scope || 'eval';
        defaults.controls.push(choice('scope',say('Methods','方法范围'),tOptions([['eval',['OpenPI evaluations','OpenPI 对比']],['all',['All listed methods','全部方法']]]),value));
        return value === 'all' ? rows : evaluations;
      };
      if (id === 1) {
        const view = settings.view || 'ranking';
        defaults.controls.push(choice('view',say('View','视图'),tOptions([['ranking',['Method ranking','方法排名']],['suites',['Suite comparison','任务集对比']]]),view));
        if (view === 'suites') {
          const method = variant();
          const a2a = evaluations.find(r=>en(r[0])==='A2A');
          defaults.title = say('LIBERO success by suite','LIBERO 各任务集成功率');
          defaults.series = [baseline,series('A2A', 'other'),series(rowName(method), 'ours')];
          defaults.rows = grouped([origin, a2a, method],data.columns.slice(1).map((_,i)=>i+1));
        } else {
          const selected = scope();
          const index = metricChoice(1);
          defaults.mode = 'rank';
          defaults.series = [ours, baseline, ...Object.entries(methodTones).map(([name,tone])=>series(name,tone)),
            series(say('Reported','文献报告'),'reported')];
          defaults.rows = selected.filter(r=>Number.isFinite(numeric(r[index]))).map(r => {
            const group = defaults.series.findIndex(s=>s.tone===methodTone(r));
            return one(rowName(r),[point(r[index],pct(r[index]),group)]);
          }).sort((a,b)=>b.points[0].value-a.points[0].value);
        }
      } else if (id === 2) {
        const method = variant();
        defaults.mode = 'bars';
        defaults.diverging = true;
        const baselines = evaluations.filter(row => row !== origin && row !== frozen && row !== adapted);
        const rivals = [method, ...baselines];
        defaults.series = rivals.map(row => series(rowName(row),
          row === method ? 'ours' : (methodTones[en(row[0])] || 'reported')));
        defaults.unit = say('pp','个百分点');
        defaults.rows = data.columns.slice(1).map((_,j) => {
          const idx = j+1;
          return one(col(idx),rivals.map((r,s)=>{
            const delta = Number((numeric(r[idx])-numeric(origin[idx])).toFixed(1));
            const formatted = plus(delta) + ' ' + defaults.unit + ' (' + origin[idx] + '% → ' + r[idx] + '%)';
            return point(delta,formatted,s);
          }));
        });
        defaults.overallRow = defaults.rows.length - 1;
      } else {
        defaults.mode = 'bars';
        // Hue follows the method in both conditions. The second lane is striped.
        defaults.pairedMethods = true;
        defaults.series = [series(col(1),'base'),series(col(2),'base')];
        defaults.rows = scope().map(r=>({...one(rowName(r),[point(r[1],pct(r[1]),0),point(r[2],pct(r[2]),1)]), tone:methodTone(r)}));
      }
      return defaults;
    }
    if (id === 4) {
      defaults.series = rows.map((r,i)=>series(rowName(r),['base','other','ours'][i]));
      defaults.rows = grouped(rows,data.columns.slice(1).map((_,i)=>i+1));
      return defaults;
    }
    const solver = id === 6 || id === 7;
    const index = metricChoice(solver ? 3 : 1);
    defaults.mode = 'rank';
    if (solver) {
      defaults.series = data.groups.map((g,i) => series(local(g.label),['ours','adapted'][i]));
      defaults.rows = data.groups.flatMap((g,i)=>g.rows.map(r=>{
        const label = say('Train ','训练 ') + r[1] + ' · ' + say('infer ','推理 ') + r[2] + ' · ' + (i ? say('adapted','微调') : say('frozen','冻结'));
        return one(label,[point(r[index],pct(r[index]),i)]);
      }));
    } else if (id === 8) {
      defaults.series = [series(rowName(rows[0]),'reported'),series(rowName(rows[1]),'base'),ours];
      defaults.rows = rows.map((r,i)=>one(rowName(r),[point(r[index],pct(r[index]),i)]));
    } else {
      defaults.series = [series(say('Reference','基线'),'base'),series(say('Alternative','对比方法'),'other'),ours];
      defaults.rows = rows.map((r,i) => {
        const group = en(r[0]).includes('Boltz-Flow') ? 2 : i === 0 ? 0 : 1;
        return one(rowName(r),[point(r[index],pct(r[index]),group)]);
      });
    }
    return defaults;
  }

  // Orient each table as two method columns and one row per reported metric.
  // The physical-task table already has this orientation in the manuscript.
  function preparePair(data, settings) {
    const id=data.number, solver=id===6 || id===7, physical=id===10;
    let methods, labels;
    if (physical) {
      const tasks=data.groups.flatMap(g=>g.rows);
      labels=tasks.map(row=>local(row[0]));
      methods=[1,2].map(i=>({label:local(data.columns[i]),group:'',cells:tasks.map(row=>row[i])}));
    } else {
      const start=solver ? 3 : 1;
      labels=data.columns.slice(start).map(local);
      methods=data.groups.flatMap(g=>g.rows.map(r=>({
        label:solver ? local(r[0])+' · '+say('train ','训练 ')+r[1]+' / '+say('infer ','推理 ')+r[2] : local(r[0]),
        group:local(g.label), cells:r.slice(start)
      })));
    }
    let base=0, target=methods.length-1;
    if (id<=3) {
      base=data.groups[0].rows.length; // Reproduced OpenPI starts the second block.
      target=base+data.groups[1].rows.findIndex(r=>en(r[0]).startsWith('Boltz-Flow'));
    } else if (solver) {
      target=1; // Same frozen policy and SA inference; change training solver.
    } else if (id===8 || id===9) {
      base=1; // The matched reproduction or A2A configuration.
    }
    const ref=Number(settings.pairBase ?? base), cmp=Number(settings.pairTarget ?? target);
    const a=methods[ref], b=methods[cmp];
    const unit=say('pp','个百分点');
    const options=methods.map((m,i)=>[i,m.label,m.group]);
    const controls=[
      {...choice('pairBase',say('Reference','参照方法'),options,ref), disabledValue:cmp, note:a.group},
      {...choice('pairTarget',say('Compare','对比方法'),options,cmp), disabledValue:ref, note:b.group},
      choice('pairOrder',say('Order','排序'),tOptions([
        ['paper',['Paper order','论文顺序']],['descending',['Largest gain first','增幅从高到低']],['ascending',['Largest drop first','降幅从大到小']]
      ]),settings.pairOrder || 'paper')
    ];
    const aggregate=id===3 ? -1 : labels.length-1;
    const precision=cell=>(String(cell).match(/^\d+\.(\d+)/)?.[1] || '').length;
    const rows=labels.map((label,i)=>{
      const refCell=a.cells[i], cmpCell=b.cells[i], av=numeric(refCell), bv=numeric(cmpCell);
      const valid=Number.isFinite(av) && Number.isFinite(bv);
      const value=valid ? Number((bv-av).toFixed(2)) : null;
      const signed=valid ? (value>0?'+':'')+value.toFixed(Math.max(precision(refCell),precision(cmpCell))) : '—';
      const show=(cell,num)=>Number.isFinite(num) ? pct(cell) : say('Not reported','未报告');
      return {label, metricIndex:i, aggregate:i===aggregate, tail:signed, value,
        detail:a.label+' '+show(refCell,av)+' → '+b.label+' '+show(cmpCell,bv)+' · '+(valid?signed+' '+unit:say('Difference unavailable','缺少差值')),
        points:valid?[point(value,signed+' '+unit,value<0?0:1)]:[]};
    });
    if (settings.pairOrder==='descending' || settings.pairOrder==='ascending') {
      const direction=settings.pairOrder==='ascending'?1:-1;
      rows.sort((x,y)=>Number(x.aggregate)-Number(y.aggregate) ||
        Number(x.value===null)-Number(y.value===null) || direction*(x.value-y.value) || x.metricIndex-y.metricIndex);
    }
    return {pair:true,diverging:true,mode:'bars',title:say('Difference in success rate','成功率差值'),
      unit,controls,rows,overallRow:rows.findIndex(r=>r.aggregate),base:ref,target:cmp,
      series:[series(say('Lower','降低'),'base'),series(say('Higher','提高'),'ours')]};
  }

  function scaleFor(chart) {
    const values = chart.rows.flatMap(r=>r.points.map(p=>p.value));
    const includeZero = chart.mode === 'bars' || chart.unit !== '%';
    const extent = chart.pair ? Math.max(.5,...values.map(Math.abs)) : null;
    const lo = chart.pair ? -extent : Math.min(...values, includeZero ? 0 : Infinity);
    const hi = chart.pair ? extent : Math.max(...values, includeZero ? 0 : -Infinity);
    const rough = Math.max((hi-lo)/4, .25);
    const base = 10 ** Math.floor(Math.log10(rough));
    const step = [1,2,2.5,5,10].map(v=>v*base).find(v=>v>=rough) || base*10;
    let first = Math.floor(lo/step)*step;
    let last = Math.ceil(hi/step)*step;
    if (first === last) first -= step;
    const ticks = [];
    for (let t=first; t<=last+step/100; t+=step) ticks.push(Number(t.toFixed(3)));
    return {ticks, pos: value=>100*(value-first)/(last-first)};
  }
  function formatTick(value, unit) {
    const compact = Math.abs(value)>=1000 ? (value/1000)+'k' : String(value);
    return unit === '%' ? compact+'%' : compact;
  }
  function selectMarkup(control) {
    let options='', group='';
    for (const [id,label,name=''] of control.options) {
      if (name!==group) {
        if (group) options+='</optgroup>';
        if (name) options+='<optgroup label="'+escape(name)+'">';
        group=name;
      }
      options+='<option value="'+escape(id)+'"'+(String(id)===String(control.value)?' selected':'')+
        (id===control.disabledValue?' disabled':'')+'>'+escape(label)+'</option>';
    }
    if (group) options+='</optgroup>';
    return '<label class="bfv-control"><span>'+escape(control.label)+'</span><select aria-label="'+escape(control.label)+'" data-chart-control="'+control.id+'">'+options+'</select>'+
      (control.note?'<small>'+escape(control.note)+'</small>':'')+'</label>';
  }
  function draw(card, chart, settings) {
    const scale = scaleFor(chart);
    const id=sources.get(card).id;
    card.toggleAttribute('data-pair',!!chart.pair);
    card.dataset.display = chart.mode;
    card.toggleAttribute('data-diverging', !!chart.diverging);
    card.toggleAttribute('data-paired-methods', !!chart.pairedMethods);
    const legend = chart.series.map((s,i)=>chart.rows.some(r=>r.points.some(p=>p.group===i)) ?
      '<button type="button" class="bfv-key" data-tone="'+s.tone+'" data-key="'+i+'" aria-pressed="false"><i aria-hidden="true"></i>'+escape(s.label)+'</button>':'').join('');
    const detail = row => row.detail || row.points.map(p=>chart.series[p.group].label+' '+p.display).join(' · ');
    const skeleton = scale.ticks.map(v=>'<i class="bfv-grid'+(v===0?' zero':'')+'" style="left:'+scale.pos(v)+'%"></i>').join('');
    const axis = scale.ticks.map(v=>'<span'+(v===0?' data-zero':'')+' style="left:'+scale.pos(v)+'%">'+
      (chart.diverging && v>0 ? '+' : '')+escape(formatTick(v,chart.unit))+'</span>').join('');
    const origin = scale.pos(0);
    const rows = chart.rows.map((row,ix)=>{
      const positions = row.points.map(p=>scale.pos(p.value));
      const crowded = chart.mode==='dots' && positions.some((v,i)=>positions.some((w,j)=>j>i && Math.abs(v-w)<8));
      const marks = row.points.map((p,i)=>{
        const tone = row.tone || chart.series[p.group].tone;
        const offset = crowded ? (i-(row.points.length-1)/2)*12 : 0;
        const zero = chart.mode==='bars' && p.value===0 ? ' bfv-zero' : '';
        const negative = chart.mode==='bars' && p.value<0 ? ' bfv-negative' : '';
        const bar = chart.mode==='bars' ? '--bar-left:'+Math.min(origin,positions[i])+
          '%;--bar-width:'+Math.abs(positions[i]-origin)+'%;--bar-offset:'+((i-(row.points.length-1)/2)*10-3.5)+'px;' : '';
        return '<i class="bfv-mark'+zero+negative+'" data-tone="'+tone+'" data-series="'+p.group+
          '" style="'+bar+'--pos:'+positions[i]+'%;--dot-offset:'+offset+'px;--delay:'+Math.min(ix*33+i*36,260)+'ms"></i>';
      }).join('');
      const range=chart.mode==='dots'&&row.points.length>1?Math.min(...row.points.map(p=>scale.pos(p.value))):0;
      const width=chart.mode==='dots'?Math.max(...row.points.map(p=>scale.pos(p.value)))-range:0;
      const line=chart.mode==='dots' && !crowded?'<i class="bfv-extent" style="left:'+range+'%;width:'+width+'%"></i>':'';
      const tail=chart.pair ? '<span class="bfv-tail" data-tone="'+(row.value>0?'ours':'base')+'">'+escape(row.tail)+'</span>' : chart.mode==='rank'?'<span class="bfv-tail" data-tone="'+chart.series[row.points[0].group].tone+'">'+escape(row.points[0].display)+'</span>':'';
      const classes = 'bfv-row' + (crowded ? ' bfv-spread' : '') + (ix===chart.overallRow ? ' bfv-total' : '');
      const tone = row.tone ? ' data-tone="'+row.tone+'"' : '';
      const height = chart.mode==='bars' ? ' style="--group-height:'+Math.max(41,row.points.length*10+10)+'px"' :
        crowded ? ' style="--spread-height:'+((row.points.length-1)*12+21)+'px"' : '';
      return '<button type="button" class="'+classes+'"'+tone+height+' data-row="'+ix+'" tabindex="'+(ix===0?0:-1)+'" aria-label="'+escape(row.label+'. '+detail(row))+'"><span class="bfv-label">'+escape(row.label)+'</span><span class="bfv-track" aria-hidden="true">'+skeleton+line+marks+'</span>'+tail+'</button>';
    }).join('');
    const unit = chart.unit==='%'?say('Success rate','成功率'):chart.unit;
    const toggleLabel=escape(say('Compare two methods','双方法对比'));
    const viewToggle=typeof id==='number' ? '<button type="button" class="bfv-compare-toggle" data-chart-control="pairToggle" aria-label="'+toggleLabel+'" aria-pressed="'+Boolean(chart.pair)+'">'+toggleLabel+'</button>' : '';
    const swap=chart.pair ? '<button type="button" class="bfv-swap" data-chart-control="swap" title="'+escape(say('Swap reference and comparison','交换参照与对比方法'))+'">'+
      escape(say('Swap','交换'))+'</button>' : '';
    const controls=chart.controls.map(control=>selectMarkup(control)+(control.id==='pairBase'?swap:'')).join('');
    card.innerHTML = '<div class="bfv-head"><h4>'+escape(chart.title)+'</h4>'+viewToggle+'</div>'+
      '<div class="bfv-controls">'+controls+'</div>'+
      (chart.pair ? '' : '<div class="bfv-keys" role="group" aria-label="'+escape(say('Highlight a series','突出显示某一组数据'))+'">'+legend+'</div>')+
      '<div class="bfv-plot" data-mode="'+chart.mode+'"><div class="bfv-axis" aria-hidden="true"><span>'+escape(unit)+'</span><div>'+axis+'</div></div>'+
      rows+'</div><div class="bfv-readout"><strong></strong><span></span></div>';
    card.querySelector('[data-chart-control="pairToggle"]')?.addEventListener('click',()=>{
      settings.pair=!chart.pair;
      refresh(card,'pairToggle');
    });
    card.querySelector('[data-chart-control="swap"]')?.addEventListener('click',()=>{
      settings.pairBase=chart.target;
      settings.pairTarget=chart.base;
      refresh(card,'swap');
    });
    let locked = -1;
    let focused = 0;
    const keys = [...card.querySelectorAll('.bfv-key')];
    const buttons = [...card.querySelectorAll('.bfv-row')];
    function highlight(index) {
      card.querySelectorAll('[data-series]').forEach(mark=>{mark.classList.toggle('bfv-muted',index!==-1 && Number(mark.dataset.series)!==index);});
      keys.forEach(key=>{key.classList.toggle('bfv-muted',index!==-1 && Number(key.dataset.key)!==index);key.setAttribute('aria-pressed',String(Number(key.dataset.key)===locked));});
    }
    function selectRow(ix) {
      const row=chart.rows[ix];
      card.querySelector('.bfv-readout strong').textContent = row.label;
      card.querySelector('.bfv-readout span').textContent = detail(row);
      buttons.forEach((button,i)=>{button.classList.toggle('is-active',i===ix);button.tabIndex=i===ix?0:-1;});
      focused=ix;
      if (chart.pair) settings.pairMetric=row.metricIndex;
    }
    keys.forEach(key=>{
      const index=Number(key.dataset.key);
      key.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') highlight(index);});
      key.addEventListener('pointerleave',()=>highlight(locked));
      key.addEventListener('focus',()=>highlight(index));
      key.addEventListener('blur',()=>highlight(locked));
      key.addEventListener('click',()=>{locked=locked===index?-1:index;highlight(locked);});
    });
    buttons.forEach((button,i)=>{
      button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch') selectRow(i);});
      button.addEventListener('focus',()=>selectRow(i));
      button.addEventListener('click',()=>selectRow(i));
      button.addEventListener('keydown',e=>{
        let next=focused;
        if(e.key==='ArrowDown'||e.key==='ArrowRight') next=(i+1)%buttons.length;
        else if(e.key==='ArrowUp'||e.key==='ArrowLeft') next=(i-1+buttons.length)%buttons.length;
        else if(e.key==='Home') next=0;
        else if(e.key==='End') next=buttons.length-1;
        else return;
        e.preventDefault();buttons[next].focus();
      });
    });
    card.querySelectorAll('select').forEach(control=>control.addEventListener('change',()=>{
      const key=control.dataset.chartControl;
      settings[key]=control.value;
      refresh(card, key);
    }));
    const previous=chart.pair ? chart.rows.findIndex(row=>row.metricIndex===settings.pairMetric) : -1;
    selectRow(previous>=0 ? previous : Math.max(0,chart.overallRow ?? 0));
  }

  const sources = new WeakMap();
  let observer = null;
  function refresh(card, focusControl) {
    const {id, data} = sources.get(card);
    const settings=state.get(id);
    draw(card,settings.pair ? preparePair(data,settings) : prepare(data,id,settings),settings);
    if(focusControl) {
      card.querySelector('[data-chart-control="'+focusControl+'"]')?.focus({preventScroll:true});
      card.classList.remove('bfv-seen');
      requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.add('bfv-seen')));
    }
  }
  function add(data,id,anchor) {
    if(!anchor || anchor.parentElement.querySelector(':scope > .bfv-chart')) return;
    if(!state.has(id)) state.set(id,{});
    const card=document.createElement('div');
    card.className='bfv-chart';
    sources.set(card,{id,data});
    refresh(card);
    anchor.before(card);
    observer?.observe(card);
  }
  function mount() {
    const root=document.getElementById('benchmark-app');
    const tables=[...(window.boltzBenchmarks||[]),...(window.boltzStudies||[])];
    if(!root || !tables.length) return;
    if(observer) observer.disconnect();
    if(window.IntersectionObserver) observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting) {entry.target.classList.add('bfv-seen');observer.unobserve(entry.target);}
    },{threshold:0, rootMargin:'0px 0px -15px 0px'});
    for(const table of tables) add(table,table.number,root.querySelector('#table-'+table.number+' .ex-table-heading'));
    const figure=window.boltzFigure?.tables?.[0];
    if(figure) add(figure,'convergence',root.querySelectorAll('#figure-3 .ex-fig-part')[1]?.querySelector('.ex-caption'));
    if(observer) root.querySelectorAll('.bfv-chart:not(.bfv-seen)').forEach(el=>observer.observe(el));
  }
  window.addEventListener('resultsrender',mount);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();

})();

/* native/paper-explore.js */
(() => {
/* Explore regions of the original, uncropped paper figures. Box coordinates are
   fractions of the source artwork, shared by the locator and its enlarged crop. */
(() => {
  'use strict';

  const figures = {
    sources: {
      size: [2356, 723],
      label: ['Inspect a source', '查看源分布'],
      regions: [
        {name:['Noise-to-Action', '高斯噪声'], box:[0,0,.237,1],
          detail:['The red bell is a fixed isotropic Gaussian. The observation conditions the flow policy, while each task starts from the same noise distribution.',
            '红色钟形曲面是固定的各向同性高斯分布。观测为流策略提供条件，各任务的初始噪声均从同一个分布中采样。']},
        {name:['Action-to-Action', '历史动作'], box:[.241,0,.498,1],
          detail:['Past actions shift the center of the starting distribution. The turquoise action history feeds into the next flow integration.',
            '历史动作决定起始分布的中心。下方青绿色的动作历史为下一轮流积分提供起点。']},
        {name:['Condition-to-Action', '观测条件'], box:[.503,0,.75,1],
          detail:['The current observation also feeds the source predictor. Follow the dashed path down from the image token to the gray starting distribution.',
            '当前观测也进入源分布预测器。沿图像标记下方的虚线，可以看到观测如何影响灰色的起始分布。']},
        {name:['Boltzmann-to-Action', '玻尔兹曼源'], box:[.755,0,1,1],
          detail:['For the same observation, the learned energy can favor several starting regions. The orange points mark candidates sampled on this energy surface.',
            '对于同一观测，学习得到的能量函数可以为多个区域赋予较低能量。橙色点表示在这张能量曲面上采样的候选起点。'],
          study:'cond', link:['Try the conditional landscape','探索条件能量曲面']}
      ]
    },
    architecture: {
      size: [2404,600],
      label: ['Inspect a stage','查看架构环节'],
      regions: [
        {name:['Transformer encoder','Transformer 编码器'],box:[0,.192,.214,.891],
          detail:['The GPU Transformer turns the observation and instruction tokens into energy tokens. These condition the visible layer of the Boltzmann machine.',
            'GPU 上的 Transformer 将观测与指令编码为能量标记，这些标记为玻尔兹曼机的可见层提供条件。'],
          study:'cond',link:['Change the conditioning signal','切换观测条件']},
        {name:['Ising search','伊辛搜索'],box:[.215,.237,.414,.86],
          detail:['With the visible layer clamped, the solver searches the hidden spins for a low-energy binary state. The paper depicts a coherent Ising machine here.',
            '固定可见层后，求解器在隐藏层自旋中搜索低能量二进制状态。原图在这里画出了相干伊辛机。'],
          study:'ising',link:['Explore the spin search','探索自旋搜索']},
        {name:['Source decoding','源状态解码'],box:[.415,.195,.555,.895],
          detail:['Each group of Gray-code bits gives an integer. The midpoint of its probability bin is mapped through the Gaussian quantile function to one continuous noise coordinate.',
            '每组格雷码位先解为一个整数，再取对应概率区间的中点，通过高斯分位数函数得到一个连续噪声坐标。'],
          study:'decode',link:['Try Gray-code decoding','尝试格雷码解码']},
        {name:['Frozen flow heads','冻结的流匹配头'],box:[.573,.017,.795,.864],
          detail:['The selected source initializes the frozen policy. Its observation-conditioned velocity field advances the state through the flow integration steps.',
            '选中的源状态为冻结策略提供起点。由观测条件化的速度场逐步推进流积分。'],
          study:'flow',link:['Inspect flow integration','逐步查看流积分']},
        {name:['Robot actions','机器人动作'],box:[.8,.095,1,.91],
          detail:['The integrated flow produces an action chunk for the robot. The images at the right show the manipulation sequence, and the observation path returns to the policy.',
            '流积分输出一段供机器人执行的动作序列。右侧图像展示操作过程，观测沿上方通路反馈给策略。'],
          study:'flow',link:['Follow the action trajectory','查看动作轨迹']}
      ]
    }
  };

  const t = pair => pair[document.documentElement.lang.startsWith('zh') ? 1 : 0];
  function element(tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  for (const [key, figure] of Object.entries(figures)) {
    const image = document.querySelector('[data-paper-image="'+key+'"]');
    if (!image) continue;
    const original = image.closest('a[data-figure]');
    const panel = original.closest('[data-motion-panel="paper"]');
    const overview = element('div','paper-map');
    const map = element('div','paper-map-regions');
    panel.insertBefore(overview,original);
    overview.append(original,map);

    const toolbar = element('div','paper-region-toolbar');
    const label = element('label','paper-region-picker');
    const labelText = element('span');
    const select = element('select');
    const whole = new Option();
    whole.value = '';
    select.add(whole);
    label.append(labelText,select);
    toolbar.append(label);
    panel.prepend(toolbar);

    const detail = element('div','paper-region-detail');
    detail.id = 'paper-region-'+key;
    select.setAttribute('aria-controls', detail.id);
    const visual = element('div','paper-region-visual');
    const crop = element('div','paper-region-crop');
    const enlarged = element('img');
    enlarged.alt = '';
    enlarged.decoding = 'async';
    crop.append(enlarged);
    visual.append(crop);
    const description = element('div','paper-region-description');
    const title = element('h4'), body = element('p');
    const follow = element('a','paper-region-follow');
    description.append(title,body,follow);
    detail.append(visual,description);
    detail.hidden = true;
    panel.append(detail);

    const open = element('a','paper-region-original');
    open.href = original.href;
    open.setAttribute('aria-haspopup','dialog');
    open.addEventListener('click',event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      original.click();
    });
    toolbar.append(open);
    follow.addEventListener('click',event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const tab = document.getElementById(follow.hash.slice(1));
      if (tab) {
        tab.click();
        tab.focus({preventScroll:true});
      }
    });

    const buttons = figure.regions.map((region,index)=>{
      select.add(new Option('',String(index)));
      const [x,y,right,bottom] = region.box;
      const hotspot = element('button','paper-region-hit');
      hotspot.type = 'button';
      // The select provides the same region choices as a single keyboard stop.
      hotspot.tabIndex = -1;
      hotspot.setAttribute('aria-controls',detail.id);
      Object.assign(hotspot.style,{left:x*100+'%',top:y*100+'%',width:(right-x)*100+'%',height:(bottom-y)*100+'%'});
      hotspot.addEventListener('click',()=>{
        select.value = String(index);
        select.focus({preventScroll:true});
        update();
      });
      map.append(hotspot);
      return hotspot;
    });

    function update() {
      const showDetail = select.value !== '';
      overview.hidden = showDetail;
      detail.hidden = !showDetail;
      if (!showDetail) return;
      const region = figure.regions[Number(select.value)];
      const [x,y,right,bottom] = region.box;
      const w=right-x,h=bottom-y;
      crop.style.setProperty('--paper-crop-ratio',String(figure.size[0]*w/(figure.size[1]*h)));
      Object.assign(enlarged.style,{width:100/w+'%',left:-x*100/w+'%',top:-y*100/h+'%'});
      if (!enlarged.hasAttribute('src')) enlarged.src=original.href;
      title.textContent=t(region.name);
      body.textContent=t(region.detail);
      follow.hidden=!region.study;
      if (region.study) {
        follow.href='#motion-tab-method-study-'+region.study;
        follow.textContent=t(region.link);
      }
    }
    function localize() {
      labelText.textContent=t(figure.label);
      whole.textContent=t(['Whole figure','整张原图']);
      open.textContent=t(['Enlarge original','放大完整原图']);
      buttons.forEach((button,index)=>{
        const name=t(figure.regions[index].name);
        select.options[index+1].textContent=name;
        button.setAttribute('aria-label',t(['Inspect ','查看'])+name);
        button.title=name;
      });
      update();
    }
    select.addEventListener('change',update);
    window.addEventListener('languagechange',localize);
    localize();
  }
})();

})();

/* native/rollout-explore.js */
(() => {

(() => {
  'use strict';
  const section = document.getElementById('rollouts');
  const reader = document.getElementById('rollout-reader');
  if (!section || !reader) return;
  const source = section.querySelector('.rollout-source');
  const names = ['Boltz-Flow · CIM', 'Boltz-Flow · SA', 'OpenPI π₀.₅'];
  // Interior frame edges in the two 1397px-wide strips in supplementary Fig. 1.
  // Crops omit the colored separators, which remain visible in the original.
  const episodes = {
    moka: {
      image: boltzAsset('assets/moka-comparison.webp'), height: 609, columns: 10, count: 10,
      left: [19,155,292,429,565,701,837,974,1110,1247],
      right: [149,286,422,559,695,831,968,1104,1240,1375],
      top: [47,236,425], bottom: [176,364,553],
      groups: [[0,3],[3,7],[7,10]], figure: '1a'
    },
    basket: {
      image: boltzAsset('assets/basket-rollout.webp'), height: 422, columns: 8, count: 16,
      left: [19,189,359,530,700,870,1040,1212],
      right: [183,353,523,694,863,1034,1205,1375],
      top: [39,211], bottom: [204,372],
      groups: [[0,4],[4,8],[8,12],[12,16]], figure: '1b'
    }
  };
  const lang = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const cards = [];
  let key = 'moka';
  let index = 0, method = 'all', timer = null;
  reader.innerHTML = '<div class="roll-head"><span class="roll-fig"></span><label class="roll-method"><span></span><select><option value="all"></option><option value="0">Boltz-Flow · CIM</option><option value="1">Boltz-Flow · SA</option><option value="2">OpenPI π₀.₅</option></select></label></div>'+
    '<div class="roll-cards"></div><div class="roll-controls"><div class="roll-nav"><button type="button" data-roll="prev">‹</button><button type="button" data-roll="play"></button><button type="button" data-roll="next">›</button></div><output class="roll-position" aria-live="off"></output></div>'+
    '<input class="roll-slider" type="range" min="1" step="1"><div class="roll-phases"></div>';
  const get = selector => reader.querySelector(selector);
  const methodLabel = get('.roll-method'), select = methodLabel.querySelector('select');
  const deck = get('.roll-cards'), slider = get('.roll-slider'), phases = get('.roll-phases');
  const previous = get('[data-roll="prev"]'), next = get('[data-roll="next"]'), play = get('[data-roll="play"]');
  const svgNS = 'http://www.w3.org/2000/svg';
  function setPlaying(active) {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
    if (active) {
      if (index === episodes[key].count - 1) showFrame(0);
      timer = window.setInterval(() => {
        showFrame(index+1);
        if (index === episodes[key].count - 1) setPlaying(false);
      }, 900);
    }
    updatePlayButton();
  }
  function updatePlayButton() {
    const playing = timer !== null;
    play.setAttribute('aria-pressed',String(playing));
    play.textContent = playing ? lang('Pause','暂停') :
      index === episodes[key].count-1 ? lang('Replay','重播') : lang('Play frames','播放帧');
  }
  function buildCards() {
    deck.replaceChildren();
    cards.length = 0;
    const allMethods = key === 'moka' && method === 'all';
    deck.classList.toggle('roll-three',allMethods);
    for (const row of (allMethods ? [0,1,2] : [key === 'moka' ? Number(method) : 0])) {
      const figure = document.createElement('figure');
      const caption = document.createElement('figcaption');
      caption.textContent = names[row];
      const svg = document.createElementNS(svgNS,'svg');
      const image = document.createElementNS(svgNS,'image');
      svg.setAttribute('role','img');
      svg.setAttribute('preserveAspectRatio','xMidYMid slice');
      image.setAttribute('width','1397');
      image.setAttribute('height',String(episodes[key].height));
      image.setAttribute('href',episodes[key].image);
      svg.append(image);
      figure.append(svg,caption);
      deck.append(figure);
      cards.push({svg,row});
    }
  }
  function showFrame(i) {
    const d = episodes[key];
    index = Math.max(0,Math.min(d.count-1,i));
    const col = index % d.columns;
    for (const {svg,row} of cards) {
      const r = key === 'moka' ? row : Math.floor(index/d.columns);
      svg.setAttribute('viewBox',[d.left[col],d.top[r],d.right[col]-d.left[col],d.bottom[r]-d.top[r]].join(' '));
      svg.setAttribute('aria-label',names[row]+lang(', figure frame ','，图中第 ')+(index+1)+lang('',' 帧'));
    }
    slider.value = String(index+1);
    const position = lang('Frame ','第 ')+(index+1)+lang(' of ',' / ')+d.count+lang('',' 帧');
    slider.setAttribute('aria-valuetext',position);
    get('.roll-position').textContent = position;
    previous.disabled = index === 0;
    next.disabled = index === d.count-1;
    d.groups.forEach(([from,to],j) => {
      const active=index >= from && index < to;
      if (active) phases.children[j+1].setAttribute('aria-current','step');
      else phases.children[j+1].removeAttribute('aria-current');
    });
    updatePlayButton();
  }
  function renderControls() {
    const d = episodes[key];
    get('.roll-fig').textContent = lang('Supplementary Fig. ','补充图 ')+d.figure;
    methodLabel.hidden = key !== 'moka';
    methodLabel.querySelector('span').textContent = lang('View','视图');
    select.options[0].textContent = lang('Compare all three','三种方法并排');
    select.value = method;
    slider.max = String(d.count);
    slider.setAttribute('aria-label',lang('Scrub through the figure frames','拖动查看图中帧'));
    previous.setAttribute('aria-label',lang('Previous frame','上一帧'));
    next.setAttribute('aria-label',lang('Next frame','下一帧'));
    phases.replaceChildren();
    const label=document.createElement('span');
    label.className='roll-phase-label';
    label.textContent=lang('Figure phases','原图分段');
    phases.append(label);
    for (const [from,to] of d.groups) {
      const button=document.createElement('button');
      button.type='button'; button.dataset.start=String(from);
      button.textContent=(from+1)+'–'+to;
      button.setAttribute('aria-label',lang('Jump to frames ','跳转至第 ')+(from+1)+'–'+to+lang('',' 帧'));
      phases.append(button);
    }
    buildCards();
    showFrame(index);
  }
  function chooseFrame(i) {
    setPlaying(false);
    showFrame(i);
  }
  previous.addEventListener('click',()=>chooseFrame(index-1));
  next.addEventListener('click',()=>chooseFrame(index+1));
  play.addEventListener('click',()=>setPlaying(timer===null));
  slider.addEventListener('input',()=>chooseFrame(Number(slider.value)-1));
  phases.addEventListener('click',e=>{
    const button=e.target.closest('[data-start]');
    if (button) chooseFrame(Number(button.dataset.start));
  });
  select.addEventListener('change',()=>{
    method=select.value;
    buildCards();
    showFrame(index);
  });
  section.addEventListener('click',e=>{
    if(e.target.closest('[data-figure]')) setPlaying(false);
  });
  window.addEventListener('rollouttaskchange', event => {
    setPlaying(false);
    if (episodes[event.detail.task] && key !== event.detail.task) {
      key = event.detail.task;
      index = 0;
      renderControls();
    }
  });
  source.addEventListener('toggle',()=>{ if(!source.open) setPlaying(false); });
  document.addEventListener('visibilitychange',()=>{if(document.hidden) setPlaying(false);});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{if(!entries[0].isIntersecting) setPlaying(false);}).observe(reader);
  }
  window.addEventListener('languagechange',renderControls);
  renderControls();
  reader.hidden=false;
  source.open=false;
})();

})();

/* native/video-deck.js */
(() => {
(() => {
  'use strict';

  const element = (tag, className) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  };

  function durationLabel(seconds) {
    if (!Number.isFinite(seconds)) return '';
    const total = Math.floor(seconds);
    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
  }

  function mount(container, clips) {
    const deck = element('div', 'video-deck');
    const grid = element('div', 'vd-grid');
    grid.style.setProperty('--vd-columns', Math.max(1, Math.min(clips.length, 3)));
    deck.append(grid);
    container.replaceChildren(deck);

    let startedTogether = false;
    let destroyed = false;
    let observer;
    let request = 0;
    const t = (english, chinese) => document.documentElement.lang.startsWith('zh') ? chinese : english;
    const cards = clips.map(clip => {
      const card = element('figure', 'vd-card');
      const caption = element('figcaption', 'vd-caption');
      const label = element('span', 'vd-label');
      const duration = element('span', 'vd-duration');
      caption.append(label, duration);

      const frame = element('div', 'vd-frame');
      const video = element('video', 'vd-video');
      video.controls = true;
      video.playsInline = true;
      if (clips.length > 1) {
        video.defaultMuted = true;
        video.muted = true;
      }
      video.preload = 'metadata';
      if (clip.width && clip.height) {
        video.width = clip.width;
        video.height = clip.height;
      }
      if (clip.poster) video.poster = clip.poster;
      const fallback = element('div', 'vd-fallback');
      const message = element('span');
      const link = element('a');
      link.href = clip.src;
      link.target = '_blank';
      link.rel = 'noopener';
      fallback.hidden = true;
      fallback.append(message, link);
      frame.append(video);
      card.append(caption, frame, fallback);
      grid.append(card);
      return {clip, label, duration, video, fallback, message, link};
    });

    const controls = element('div', 'vd-controls');
    const toggle = element('button', 'vd-action vd-primary');
    const restart = element('button', 'vd-action vd-restart');
    toggle.type = restart.type = 'button';
    const status = element('span', 'vd-status');
    status.setAttribute('role', 'status');
    controls.append(toggle, restart, status);
    if (cards.length > 1) deck.append(controls);

    const playable = () => cards.map(card => card.video).filter(video => !video.error);
    const isPlaying = video => !video.paused && !video.ended;
    function updateButtons() {
      const videos = playable();
      const anyPlaying = videos.some(isPlaying);
      const allEnded = videos.length > 0 && videos.every(video => video.ended);
      toggle.textContent = anyPlaying ? t('Pause all', '全部暂停') :
        startedTogether && !allEnded ? t('Resume together', '继续并播') : t('Play together', '同步播放');
      toggle.dataset.state = anyPlaying ? 'pause' : 'play';
      restart.textContent = t('Restart together', '从头并播');
      restart.disabled = toggle.disabled = !videos.length;
    }

    function setLanguage() {
      for (const card of cards) {
        const label = t(card.clip.label, card.clip.labelZh || card.clip.label);
        card.label.textContent = label;
        card.video.setAttribute('aria-label', label + t(' video', '视频'));
        card.duration.setAttribute('aria-label', t('Duration ', '时长 ') + card.duration.textContent);
        card.message.textContent = t('This video could not be played here.', '当前播放器无法播放此视频。');
        card.link.textContent = t('Open video file', '打开视频文件');
      }
      status.textContent = '';
      updateButtons();
    }

    function loadSources() {
      if (destroyed) return;
      for (const {video, clip} of cards) {
        if (!video.hasAttribute('src')) video.src = clip.src;
      }
      observer?.disconnect();
    }

    function pause() {
      request += 1;
      for (const {video} of cards) video.pause();
      updateButtons();
    }

    function playTogether(fromBeginning) {
      loadSources();
      const videos = playable();
      if (!videos.length) return;
      const currentRequest = ++request;
      const rewind = fromBeginning || !startedTogether || videos.every(video => video.ended);
      startedTogether = true;
      status.textContent = '';
      const starts = [];
      for (const video of videos) {
        if (rewind && video.readyState > 0 && video.currentTime > 0) video.currentTime = 0;
        if (rewind || !video.ended) starts.push(video.play());
      }
      Promise.allSettled(starts).then(results => {
        if (destroyed || currentRequest !== request) return;
        if (results.some(result => result.status === 'rejected' && result.reason?.name === 'NotAllowedError')) {
          status.textContent = t('Use the play control on each video.', '请使用各视频的播放键。');
        }
        updateButtons();
      });
    }

    for (const card of cards) {
      const {video} = card;
      video.addEventListener('durationchange', () => {
        card.duration.textContent = durationLabel(video.duration);
        card.duration.setAttribute('aria-label', t('Duration ', '时长 ') + card.duration.textContent);
      });
      for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, updateButtons);
      video.addEventListener('error', () => {
        if (destroyed) return;
        card.fallback.hidden = false;
        updateButtons();
      });
    }
    toggle.addEventListener('click', () => {
      if (playable().some(isPlaying)) pause();
      else playTogether(false);
    });
    restart.addEventListener('click', () => playTogether(true));
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) loadSources();
      }, {rootMargin: '240px'});
      observer.observe(deck);
      // Keyboard or pointer activation can precede the observer callback.
      deck.addEventListener('focusin', loadSources, {once: true});
      deck.addEventListener('pointerdown', loadSources, {once: true});
    } else {
      loadSources();
    }

    function destroy() {
      destroyed = true;
      observer?.disconnect();
      pause();
      for (const {video} of cards) {
        video.removeAttribute('src');
        video.load();
      }
      deck.remove();
    }

    setLanguage();
    return {destroy, setLanguage, pause};
  }

  window.BoltzVideoDeck = {mount};
})();

})();

/* native/rollout-data.js */
(() => {

(() => {
  'use strict';

  function clip(path, label, labelZh, width, height) {
    return {
      src: boltzVideo(path + '.mp4'),
      poster: boltzAsset('media/posters/' + path + '.webp'),
      label, labelZh, width, height
    };
  }

  function paired(group, id, title, note) {
    const size = group === 'real' ? [1280, 720] : [320, 240];
    return {
      id, title, note,
      figure: boltzAsset('media/figures/' + group + '/' + id + '.webp'),
      clips: [
        clip(group + '/' + id + '-openpi', 'OpenPI · Failure', 'OpenPI · 失败', ...size),
        clip(group + '/' + id + '-boltz-flow', 'Boltz-Flow · Success', 'Boltz-Flow · 成功', ...size)
      ]
    };
  }

  const real = (id, title, note) => paired('real', id, title, note);
  const twin = (id, title, note) => paired('robotwin', id, title, note);
  const supplement = (name, en, zh, width = 224, height = 224) =>
    clip('supplement/' + name, en, zh, width, height);

  window.boltzRolloutGroups = [
    {
      id: 'real', title: ['Real robot', '真机实验'],
      tasks: [
        real('block-handover', ['Bimanual block handover', '双臂积木交接'], [
          'In both recordings, the block passes from one gripper to the other. Watch where the receiving arm releases it. Boltz-Flow places it on the target, while OpenPI releases it outside.',
          '两组录像中，积木都完成了从递出臂到接收臂的交接。差异出现在接收臂的落点：Boltz-Flow 将积木放在目标位置，OpenPI 松爪时积木落在目标外。'
        ]),
        real('bowl-stacking', ['Bowl stacking', '叠碗'], [
          'Watch the third bowl. Boltz-Flow releases it over the nested pair. OpenPI sets it down beside the pair, then lifts the two stacked bowls together.',
          '留意第三只碗的落点。Boltz-Flow 在前两只碗的正上方松爪。OpenPI 将第三只碗放在旁边，随后夹起了已经叠好的两只碗。'
        ]),
        real('can-placement', ['Can placement', '放置罐子'], [
          'Boltz-Flow withdraws the gripper with the can upright. In the OpenPI recording, the can is tilted at release and tips as the gripper retreats.',
          'Boltz-Flow 撤回夹爪时，罐子保持直立。OpenPI 松爪时罐身仍有倾斜，罐子随后在退爪过程中倒下。'
        ]),
        real('barcode-scanning', ['Barcode scanning', '双臂扫码'], [
          'Watch the carton and scanner together. Boltz-Flow tilts the carton and brings the scanner toward it. OpenPI releases and regrips the carton.',
          '同时观察纸盒与扫码器。Boltz-Flow 调整纸盒角度，并用另一只夹爪将扫码器移向纸盒。OpenPI 松开纸盒后再次抓取。'
        ]),
        real('medicine-placement', ['Medicine into tray', '药品入托盘'], [
          'Follow the white bottle at the rim of the tray. Boltz-Flow carries it across the rim before releasing it. In the OpenPI recording it falls outside, prompting further grasp attempts.',
          '留意白色药瓶与托盘边缘的相对位置。Boltz-Flow 将药瓶移过盘沿后松爪。OpenPI 的药瓶落在盘外，两只夹爪随后先后尝试重新抓取。'
        ])
      ]
    },
    {
      id: 'robotwin', title: ['RoboTwin Clean', 'RoboTwin Clean'],
      tasks: [
        twin('handover-mic', ['Microphone handover', '双臂递麦克风'], [
          'Follow the handle through the handover. Watch when the receiving gripper closes relative to the delivering gripper’s withdrawal.',
          '跟踪交接过程中的麦克风手柄，观察接收侧夹爪闭合与递出侧夹爪撤回的先后顺序。'
        ]),
        twin('scan-object', ['Object scanning', '物体扫码'], [
          'Compare how the two arms position the scanner and the object before scanning.',
          '对比扫码前两只机械臂如何调整扫码器与物体的相对位置。'
        ]),
        twin('place-bread-skillet', ['Bread into skillet', '面包放入煎锅'], [
          'Follow the bread from the initial grasp to the release over the skillet.',
          '从首次抓取开始跟踪面包，观察松爪时面包相对于锅沿的位置。'
        ]),
        twin('blocks-ranking-size', ['Sort blocks by size', '积木大小排序'], [
          'Track the placement of each block and compare the final order on the table.',
          '跟踪每块积木的落点，对照两组录像中桌面上最终的排列顺序。'
        ])
      ]
    },
    {
      id: 'libero', title: ['LIBERO-Long', 'LIBERO-Long'],
      tasks: [
        {
          id: 'moka', title: ['Moka pots on the stove', '将摩卡壶放到炉面'],
          note: [
            'Compare the pot’s angle at contact and at release across the three runs. The comparison edit places the recordings in one labeled video.',
            '对照三条轨迹中壶体在接触和松爪时的角度。「对照合辑」将三段轨迹放在同一画面，并标出各自的方法。'
          ],
          clips: [
            supplement('moka-pot-openpi', 'OpenPI', 'OpenPI'),
            supplement('moka-pot-sa', 'Boltz-Flow · SA', 'Boltz-Flow · SA'),
            supplement('moka-pot-cim', 'Boltz-Flow · CIM', 'Boltz-Flow · CIM')
          ],
          comparison: [supplement('moka-pot-comparison', 'OpenPI / SA / CIM', 'OpenPI / SA / CIM', 672, 524)]
        },
        {
          id: 'basket', title: ['Two objects into a basket', '双物体入篮'],
          note: [
            'Follow the gripper as it repositions around the objects and realigns with the basket opening.',
            '观察夹爪如何在物体周围重新定位，并调整入篮方向以对准篮口。'
          ],
          clips: [supplement('basket-case-2', 'Boltz-Flow · CIM', 'Boltz-Flow · CIM')]
        }
      ]
    }
  ];
})();

})();

/* native/rollout-gallery.js */
(() => {
(() => {
  'use strict';
  const groups = window.boltzRolloutGroups;
  const $ = selector => document.querySelector(selector);
  const groupsNav = $('#gallery-groups');
  const tasksNav = $('#gallery-tasks');
  const views = $('#gallery-views');
  const video = $('#gallery-video');
  const figure = $('#gallery-figure');
  const liberoPlate = $('#gallery-libero-plate');
  const taskPlate = $('#gallery-task-plate');
  const title = $('#gallery-task-title');
  const note = $('#gallery-note');
  const t = pair => pair[document.documentElement.lang.startsWith('zh') ? 1 : 0];
  let group = groups[0];
  let task = group.tasks[0];
  let view = 'video';
  let deck;

  function choice(key, value) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset[key] = value;
    return button;
  }

  for (const item of groups) groupsNav.append(choice('group', item.id));

  function renderTaskList() {
    tasksNav.replaceChildren(...group.tasks.map(item => choice('task', item.id)));
  }

  function renderLabels() {
    groupsNav.setAttribute('aria-label', t(['Experiment setting', '实验场景']));
    views.setAttribute('aria-label', t(['Media view', '展示方式']));
    Array.from(groupsNav.children).forEach((button, index) => {
      button.textContent = t(groups[index].title);
      button.setAttribute('aria-pressed', String(groups[index] === group));
    });
    Array.from(tasksNav.children).forEach((button, index) => {
      button.textContent = t(group.tasks[index].title);
      button.setAttribute('aria-pressed', String(group.tasks[index] === task));
    });
    for (const button of views.children) {
      button.hidden = button.dataset.galleryView === 'composite' && !task.comparison;
      button.setAttribute('aria-pressed', String(button.dataset.galleryView === view));
    }
    views.querySelector('[data-gallery-view="figure"] span').textContent =
      t(group.id === 'libero' ? ['Paper figure', '论文原图'] : ['Comparison figure', '论文配图']);
    title.textContent = t(task.title);
    note.textContent = t(task.note);
    if (view === 'figure' && task.figure) {
      taskPlate.querySelector('img').alt = t(task.title) + t([' — OpenPI and Boltz-Flow key frames', ' · OpenPI 与 Boltz-Flow 关键帧对照']);
      taskPlate.querySelector('a').setAttribute('aria-label', t(['Enlarge figure for ', '放大配图 · ']) + t(task.title));
    }
    deck?.setLanguage();
  }

  function show() {
    if (deck) {
      deck.destroy();
      deck = null;
    }
    window.dispatchEvent(new CustomEvent('rollouttaskchange', {detail: {task: task.id, view}}));
    video.hidden = view === 'figure';
    figure.hidden = view !== 'figure';
    taskPlate.hidden = view !== 'figure' || !task.figure;
    liberoPlate.hidden = view !== 'figure' || group.id !== 'libero';
    note.hidden = view === 'figure' && group.id === 'libero';
    if (view === 'figure' && task.figure) {
      taskPlate.querySelector('a').href = task.figure;
      taskPlate.querySelector('img').src = task.figure;
    } else if (view !== 'figure') {
      deck = window.BoltzVideoDeck.mount(video, view === 'composite' ? task.comparison : task.clips);
    }
    renderLabels();
  }

  groupsNav.addEventListener('click', event => {
    const id = event.target.closest('[data-group]')?.dataset.group;
    if (!id || id === group.id) return;
    group = groups.find(item => item.id === id);
    task = group.tasks[0];
    view = 'video';
    renderTaskList();
    show();
  });
  tasksNav.addEventListener('click', event => {
    const id = event.target.closest('[data-task]')?.dataset.task;
    if (!id || id === task.id) return;
    task = group.tasks.find(item => item.id === id);
    if (view === 'composite') view = 'video';
    show();
  });
  views.addEventListener('click', event => {
    const key = event.target.closest('[data-gallery-view]')?.dataset.galleryView;
    if (!key || key === view) return;
    view = key;
    show();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) deck?.pause(); });
  window.addEventListener('languagechange', renderLabels);
  renderTaskList();
  show();
})();

})();

/* native/figure-inspector.js */
(() => {

(() => {
  'use strict';
  const state = {mode:'precision', bits:7, target:1};
  const text = (en,zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  // Points digitized from the vector path in panel 3(c). The captions explicitly
  // report the 7- and 14-bit measurements. Other numerical readouts are approximate.
  const curve = [94.65,95.30,95.95,96.40,96.80,96.65,97.45,97.85,97.70,97.65,97.90,97.85,98.00,98.10,98.10];
  const precision = {x:377,width:152,height:143,first:517.117,step:7.2324};
  const convergence = {x:199,width:178,height:143,zero:210.376,perStep:.0120012};
  function metric(label,value) {
    return '<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
  }
  function mount() {
    const anchor=document.querySelector('#figure-3 .ex-fig-image');
    if (!anchor || anchor.nextElementSibling?.classList.contains('figure-lab')) return;
    const lab=document.createElement('section');
    lab.className='figure-lab';
    lab.setAttribute('aria-label',text('Explore Figure 3','交互探索图 3'));
    anchor.after(lab);
    function update() {
      const bits=state.bits, asBits=state.mode==='precision';
      const range=lab.querySelector('input'), chart=lab.querySelector('.figure-lab-plot');
      let x1,x2,y,stats,caption,value;
      if (asBits) {
        const g=precision;
        x1=(g.first-g.step*bits-g.x)/g.width*100;
        y=(26.9963+(98.10-curve[bits])*11.8763)/g.height*100;
        const exact=bits===14 || bits===7;
        value=bits+' '+text('bits','位');
        stats=metric(text('Binary variables','二进制变量数'),String(bits*70))
          +metric(text('Mean success','平均成功率'),(exact?'':'≈ ')+curve[bits].toFixed(exact?2:1)+'%');
        caption=exact?text('LIBERO · 10 time steps × 7 action dimensions.','LIBERO · 10 个时间步 × 7 个动作维度。'):
          text('Success is read approximately from the plotted curve. Binary variables = 10 × 7 × bits.','成功率由图中曲线近似读取。二进制变量数 = 10 × 7 × 位宽。');
      } else {
        const r=window.boltzFigure.tables[0].rows[state.target];
        const cim=Number(r[1].replaceAll(',','')),sa=Number(r[2].replaceAll(',',''));
        const g=convergence;
        x1=(g.zero+cim*g.perStep-g.x)/g.width*100;
        x2=(g.zero+sa*g.perStep-g.x)/g.width*100;
        y=(41.40+(98-parseFloat(r[0]))*21.90)/g.height*100;
        value=r[0];
        stats=metric('CIM',r[1])+metric('SA',r[2]);
        caption=text('CIM reaches the target in '+(sa-cim).toLocaleString('en-US')+' fewer training iterations ('+r[3]+').',
          'CIM 达到此成功率时少用 '+(sa-cim).toLocaleString('en-US')+' 次训练迭代，减少 '+r[3]+'。');
      }
      chart.style.setProperty('--x1',x1+'%');
      chart.style.setProperty('--x2',(x2||0)+'%');
      chart.style.setProperty('--y',y+'%');
      range.setAttribute('aria-valuetext',value);
      lab.querySelector('output').value=value;
      lab.querySelector('dl').innerHTML=stats;
      lab.querySelector('.figure-lab-caption').textContent=caption;
    }
    function render() {
      const bits=state.mode==='precision';
      const title=text('Inspect the measurements','查看图中测量值');
      const bitLabel=text('Bit width','编码位宽'),targetLabel=text('Target success','目标成功率');
      const name=bits?text('Gray-code bits per coordinate','每个坐标的格雷码位数'):targetLabel;
      lab.dataset.mode=state.mode;
      lab.innerHTML='<div class="figure-lab-head"><h4>'+title+'</h4><div class="figure-lab-tabs">'+
        '<button type="button" data-figure-mode="precision" aria-pressed="'+bits+'">'+bitLabel+'</button>'+
        '<button type="button" data-figure-mode="threshold" aria-pressed="'+!bits+'">'+text('Convergence','收敛阈值')+'</button></div></div>'+
        '<div class="figure-lab-body"><div class="figure-lab-plot"><img src="'+boltzAsset('assets/'+(bits?'precision':'convergence')+'-panel.webp')+'" alt="'+
        (bits?text('Figure 3c, mean success and changes across the four LIBERO suites.','图 3c，平均成功率和四个 LIBERO 套件的变化。'):
          text('Figure 3b, best-so-far success during CIM and SA training.','图 3b，CIM 和 SA 训练期间截至当前的最高成功率。'))+
        '"><i aria-hidden="true" class="figure-cursor first"></i><i aria-hidden="true" class="figure-cursor second"></i></div>'+
        '<div class="figure-lab-input"><label for="figure-lab-range">'+name+'</label><output for="figure-lab-range"></output>'+
        '<input id="figure-lab-range" type="range" min="0" max="'+(bits?14:1)+'" step="1" value="'+(bits?state.bits:state.target)+'">'+
        '<div class="figure-scale" aria-hidden="true"><span>'+(bits?'0':'97%')+'</span><span>'+(bits?'14':'98%')+'</span></div>'+
        '<dl></dl><p class="figure-lab-caption"></p></div></div>';
      update();
    }
    lab.addEventListener('click',event=>{
      const button=event.target.closest('[data-figure-mode]');
      if (button && state.mode!==button.dataset.figureMode) {
        state.mode=button.dataset.figureMode;render();
        lab.querySelector('[data-figure-mode="'+state.mode+'"]').focus({preventScroll:true});
        return;
      }
      const plot=event.target.closest('.figure-lab-plot');
      if (!plot || state.mode!=='precision') return;
      const r=plot.getBoundingClientRect(),x=precision.x+(event.clientX-r.left)*precision.width/r.width;
      if (x<precision.first-14.5*precision.step || x>precision.first+.5*precision.step) return;
      state.bits=Math.min(14,Math.max(0,Math.round((precision.first-x)/precision.step)));
      lab.querySelector('input').value=state.bits; update();
    });
    lab.addEventListener('input',event=>{
      if (event.target.id!=='figure-lab-range') return;
      state[state.mode==='precision'?'bits':'target']=Number(event.target.value);update();
    });
    render();
  }
  window.addEventListener('resultsrender',mount);
  mount();
})();

})();

// Native language disclosure, local destinations and deep links.
const menu = document.querySelector('.language-switch');
const links = [...menu.querySelectorAll('a[hreflang]')];
function targets() { for (const a of links) a.setAttribute('href', (a.hreflang === 'en' ? 'en.html' : 'index.html') + location.search + location.hash); }
targets(); window.addEventListener('hashchange', targets);
let pointerInside = false;
document.addEventListener('pointerdown', e => { pointerInside = menu.contains(e.target); if (!pointerInside) menu.open = false; });
for (const type of ['click','auxclick','pointercancel']) document.addEventListener(type, () => { pointerInside = false; });
menu.addEventListener('focusout', e => { if (!pointerInside && !menu.contains(e.relatedTarget)) menu.open = false; });
menu.addEventListener('keydown', e => {
  pointerInside = false;
  if (e.key === 'Escape' && menu.open) { e.preventDefault(); e.stopPropagation(); menu.open = false; menu.querySelector('summary').focus({preventScroll:true}); return; }
  if (!['ArrowDown','ArrowUp','Home','End'].includes(e.key) || (!menu.open && ['Home','End'].includes(e.key))) return;
  e.preventDefault(); menu.open = true;
  const n=links.length, i=links.indexOf(document.activeElement);
  links[e.key==='Home' ? 0 : e.key==='End' ? n-1 : i<0 ? (e.key==='ArrowUp' ? n-1 : 0) : (i+(e.key==='ArrowDown'?1:-1)+n)%n].focus();
});
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start',behavior:'instant'}));
})();
