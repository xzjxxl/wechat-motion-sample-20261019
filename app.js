'use strict';
const mode = new URLSearchParams(location.search).get('mode');
document.querySelector('#overview').hidden = mode === 'video' || mode === 'interactive';
document.querySelector('#video-page').hidden = mode !== 'video';
document.querySelector('#interactive-page').hidden = mode !== 'interactive';
if (mode === 'video') document.title = '扫码看视频 · 测试';
if (mode === 'interactive') document.title = '扫码操作动画 · 测试';

const video = document.querySelector('#video');
const videoStatus = document.querySelector('#video-status');
if (mode === 'video') {
  const status = text => { videoStatus.textContent = text; };
  video.addEventListener('loadedmetadata', () => status('视频已就绪，点一下即可播放。'));
  video.addEventListener('playing', () => { status('正在播放。可用下方控件暂停或拖动进度。'); document.querySelector('#play-video').textContent='继续播放'; });
  video.addEventListener('pause', () => { if (!video.ended) status('已暂停。'); });
  video.addEventListener('ended', () => { status('播放完成。点按钮可以再看一次。'); document.querySelector('#play-video').textContent='再看一次'; });
  video.addEventListener('error', () => status('视频加载或解码失败。请试手机播放版，或单独打开视频文件。'));
  video.addEventListener('waiting', () => status('正在缓冲，请稍候…'));
  document.querySelector('#play-video').addEventListener('click', async () => {
    if (video.ended) video.currentTime=0;
    try { await video.play(); } catch (_) { status('未能开始播放，请点画面上的播放按钮，或尝试单独打开视频。'); }
  });
  function quality(master) {
    video.pause(); video.src = master ? 'motion-4k60.mp4' : 'motion-mobile.mp4'; video.load();
    document.querySelector('#mobile-quality').setAttribute('aria-pressed',String(!master));
    document.querySelector('#master-quality').setAttribute('aria-pressed',String(master));
    document.querySelector('#direct-video').href=video.src;
    status('已切换，请点播放。');
  }
  document.querySelector('#mobile-quality').addEventListener('click',()=>quality(false));
  document.querySelector('#master-quality').addEventListener('click',()=>quality(true));
}

if (mode === 'interactive') {
  const canvas=document.querySelector('#scene'), ctx=canvas.getContext('2d');
  const amp=document.querySelector('#amplitude'), freq=document.querySelector('#frequency');
  let playing=false, time=0, phase=0, previous=null;
  const data={t:0,x:.8,v:0,energy:0};
  function draw() {
    const A=Number(amp.value), f=Number(freq.value), omega=2*Math.PI*f;
    const x=A*Math.cos(phase), v=-A*omega*Math.sin(phase), energy=.5*v*v+.5*omega*omega*x*x;
    Object.assign(data,{t:time,x,v,energy,A,f,playing});
    document.querySelector('#amplitude-value').textContent=A.toFixed(2)+' m';
    document.querySelector('#frequency-value').textContent=f.toFixed(2)+' Hz';
    document.querySelector('#time-value').textContent=time.toFixed(2)+' s';
    document.querySelector('#position-value').textContent=x.toFixed(2)+' m';
    document.querySelector('#velocity-value').textContent=v.toFixed(2)+' m/s';
    document.querySelector('#energy-value').textContent='动能 + 势能 = '+energy.toFixed(3)+' J';
    const w=720,h=520,cx=400,cy=170,px=cx+x*170;
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
    ctx.lineWidth=2;ctx.strokeStyle='#d7d7d7';ctx.beginPath();ctx.moveTo(50,cy);ctx.lineTo(670,cy);ctx.stroke();
    ctx.setLineDash([6,7]);ctx.beginPath();ctx.moveTo(cx,75);ctx.lineTo(cx,265);ctx.stroke();ctx.setLineDash([]);
    const labelSize=Math.max(20,16*720/Math.max(canvas.clientWidth,240));
    ctx.fillStyle='#545454';ctx.font=labelSize+'px sans-serif';ctx.textAlign='center';ctx.fillText('平衡位置',cx,54);ctx.textAlign='left';
    ctx.fillStyle='#121212';ctx.fillRect(42,130,8,80);
    ctx.strokeStyle='#121212';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(50,cy);ctx.lineTo(75,cy);
    const end=px-26, coils=14;
    for(let i=0;i<=coils;i++)ctx.lineTo(75+(end-75)*i/coils,cy+(i===0||i===coils?0:(i%2?18:-18)));
    ctx.lineTo(px,cy);ctx.stroke();
    ctx.fillStyle='#D44A3A';ctx.beginPath();ctx.arc(px,cy,26,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#545454';ctx.font=labelSize+'px sans-serif';ctx.fillText('当前参数下的位移曲线',50,316);
    const gx=50,gy=410,gw=620,gh=68;
    ctx.strokeStyle='#d7d7d7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+gw,gy);ctx.stroke();
    ctx.strokeStyle='#D44A3A';ctx.lineWidth=3;ctx.beginPath();
    const start=Math.floor(time/6)*6, offset=phase-omega*time;
    for(let i=0;i<=300;i++){const tt=start+i/300*6;const xx=gx+gw*i/300;const yy=gy-A/1.2*gh*Math.cos(omega*tt+offset);if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.stroke();
    ctx.fillStyle='#545454';ctx.font=Math.max(18,14*720/Math.max(canvas.clientWidth,240))+'px sans-serif';ctx.fillText(start.toFixed(0)+' s',gx,502);ctx.textAlign='right';ctx.fillText((start+6).toFixed(0)+' s',gx+gw,502);ctx.textAlign='left';
    const dotx=gx+gw*((time%6)/6),doty=gy-A/1.2*gh*Math.cos(phase);
    ctx.fillStyle='#121212';ctx.beginPath();ctx.arc(dotx,doty,6,0,2*Math.PI);ctx.fill();
  }
  function frame(now){if(playing&&previous!==null){const dt=Math.min((now-previous)/1000,.05);time+=dt;phase+=dt*2*Math.PI*Number(freq.value);}previous=now;draw();requestAnimationFrame(frame);}
  document.querySelector('#toggle').addEventListener('click',()=>{playing=!playing;previous=null;document.querySelector('#toggle').textContent=playing?'暂停演示':'继续演示';draw();});
  document.querySelector('#reset').addEventListener('click',()=>{playing=false;time=0;phase=0;previous=null;amp.value='.8';freq.value='.5';document.querySelector('#toggle').textContent='开始演示';draw();});
  amp.addEventListener('input',draw);freq.addEventListener('input',draw);
  document.addEventListener('visibilitychange',()=>{previous=null;});
  window.demoState=data;
  draw();requestAnimationFrame(frame);
}
