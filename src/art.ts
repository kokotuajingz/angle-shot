export const canvas=document.querySelector('canvas')!
export let c=canvas.getContext('2d')!
export const ink='#18493e',cream='#fff9dd',gold='#efb54f'
export function oval(x:number,y:number,w:number,h:number,color:string,a=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()
}
export function path(d:string,f:string,s='',w=1){
 const p=new Path2D(d)
 if(f){c.fillStyle=f;c.fill(p)}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
}
export function at(x:number,y:number,k:number,draw:()=>void){c.save();c.translate(x,y);c.scale(k,k);draw();c.restore()}
export function star(x:number,y:number,r:number,color=cream){
 at(x,y,r,()=>path('M0 -1 Q.12 -.1 .8 0 Q.12 .1 0 1 Q-.12 .1 -.8 0 Q-.12 -.1 0 -1',color))
}
function tree(x:number,y:number,k:number,color:string,light:string){
 at(x,y,k,()=>{
 path('M-4 0L0 -89L5 0Z','#76523b')
 for(let i=0;i<3;i++) at(0,-18-i*24,1-i*.17,()=>{
 path('M0 -61 Q-14 -24 -31 -6 Q-38 4 0 3 Q37 4 31 -6 Q14 -24 0 -61',color)
 path('M0 -61 Q-15 -23 -31 -6 Q-33 -1 -16 -7 L-4 -16L-9 -7Q8 -12 13 -22Z',light)
 })
 })
}
let seed=13
function rng(){seed=(seed*16807)%2147483647;return seed/2147483647}
function island(x:number,y:number,k:number,trees=true){
 at(x,y,k,()=>{
 const oldSeed=seed
 seed=31
 path('M-165 3 Q-158 44 -133 53 L-111 59 L-96 91 L-63 103 L-37 148 L-13 152 L3 177 L34 156 L55 119 L93 107 L108 84 L136 74 L166 5Z','#855746')
 path('M-161 6 L-120 51 L-91 42 L-72 86 L-37 100 L-17 143 L4 149 L25 94 L66 75 L85 22Z','#bd7951')
 path('M-103 27 L-84 75 L-54 86 L-66 46 M-39 50 L-24 97 L0 110 L12 58 M46 54 L38 99 L75 81 L87 43','#dc9962')
 path('M-161 0Q-183 35 -141 32Q-123 64 -89 40Q-77 64 -54 50Q-16 86 6 45Q44 64 58 39Q90 56 104 39Q166 54 168 0Z','#215943')
 if(trees){
 tree(-80,-2,1.55,'#286653','#4d9763');tree(-130,-2,.82,'#397e57','#78ae61');tree(111,0,1.05,'#23604b','#499464')
 }
 for(let i=0;i<23;i++){
 const xx=rng()*288-144
 oval(xx,-4-rng()*10,16+rng()*16,9+rng()*21,['#388353','#60a653','#96c655'][i%3])
 }
 oval(0,6,172,30,'#439750');oval(0,-1,171,23,'#90b963');oval(-5,-6,155,16,'#bfd183')
 path('M-143 2Q-80 -23 41 -13 Q101 -10 138 -2 Q37 -10 -52 -6Z','#e7e4a689')
 for(let i=0;i<16;i++){
   const xx=rng()*252-126,yy=rng()*18-8
   path(`M${xx} ${yy} q-4 -6 -7 -5 m7 5 q2 -7 6 -8`,'','#66864c91',1.3)
 }
 for(let i=0;i<17;i++){
 const xx=rng()*304-152,yy=12+rng()*12
 oval(xx,yy,10+rng()*12,9+rng()*10,i%2?'#70b74b':'#8fc950')
 if(i%4===0){
 const n=4+Math.floor(rng()*8)
 for(let j=0;j<n;j++)oval(xx+Math.sin(j)*4,yy+j*9,5,9,j%3?'#347a41':'#68ad40',j%2?.48:-.48)
 }
 if(Math.abs(xx)>46){
 const h=yy-27-rng()*16
 for(let a=0;a<6;a++)oval(xx+5*Math.cos(a),h+5*Math.sin(a),3.6,3.6,cream)
 oval(xx,h,3.6,3.6,gold)
 }
 }
 seed=oldSeed
 })
}
function sky(){
 const g=c.createLinearGradient(0,0,0,720)
 g.addColorStop(0,'#a9d7cc');g.addColorStop(.48,'#faedc9');g.addColorStop(1,'#efbd98')
 c.fillStyle=g;c.fillRect(-40,-40,1360,800)
 const glow=c.createRadialGradient(640,309,20,640,309,530)
 glow.addColorStop(0,'#fffbdc');glow.addColorStop(1,'#fff9c900')
 c.fillStyle=glow;c.fillRect(-40,-40,1360,800)
 for(let i=0;i<2300;i++){
   const x=rng()*1360-40,y=rng()*800-40
   oval(x,y,.6+rng()*1.15,.32+rng()*.7,i%2?'#fff9dd40':'#785a3914',-.2)
 }
 for(const [x,y,k] of [[65,158,1],[358,115,.42],[1190,215,1.4],[946,87,.43],[265,361,.7],[909,420,1]]){
 at(x,y,k,()=>path('M-196 0Q-156 -10 -112 -11 Q-106 -49 -65 -37 C-59 -107 50 -110 54 -35Q84 -60 107 -17Q161 -12 178 -3Q-36 9 -196 0','#fffae6cd'))
 }
 for(let i=0;i<3;i++){
 const col=['#acd5b3','#80bea1','#509d89'][i]
 for(let x=-50;x<1450;x+=100){
 const y=340+i*105+rng()*122+120*Math.sin(Math.PI*x/1280)
 const w=65+70*rng()
 path('M'+(x-w)+' 810 Q'+(x-w)+' '+y+' '+x+' '+y+' Q'+(x+w)+' '+y+' '+(x+w)+' 810Z',col)
 }
 for(let j=0;j<18;j++)oval(rng()*1300,460+100*i+rng()*100,90,5,'#fff9d860')
 }
}
function foreground(){
 for(const side of [0,1]){
 c.save();if(side){c.translate(1280,0);c.scale(-1,1)}
 for(let i=0;i<20;i++){
 const x=i*24,y=581+Math.sin(i*.5)*28+x*.42
 tree(x,y+34,.48+rng()*.7,'#367e6b','#529779')
 oval(x,y+68,80,85,'#296952')
 }
 for(let i=0;i<65;i++){
 const x=rng()*540-40,y=605+x*.35+rng()*95
 oval(x,y,45,50,i<32?'#235c48':'#164638')
 if(i>45)oval(x,y-47,12,33,'#3b8051',rng()*2-1)
 }
 c.restore()
 }
}
let layers:HTMLCanvasElement[]=[]
export function prepare(){
 seed=53
 const main=c
 layers=[sky,()=>{
 island(640,680,.94,false);island(90,494,.65);island(1170,416,.62);island(960,596,.26)
 },foreground].map(draw=>{
 const layer=document.createElement('canvas')
 layer.width=2040;layer.height=1200
 c=layer.getContext('2d')!;c.scale(1.5,1.5);c.translate(40,40);c.lineJoin='round';draw()
 return layer
 })
 c=main
}
export function background(t:number,pan:number){
 const m=c.getTransform()
 const w=Math.max(1360,c.canvas.width/m.a+30),h=Math.max(800,c.canvas.height/m.d)
 c.drawImage(layers[0],640-w/2+pan*6,360-h/2,w,h)
 c.drawImage(layers[1],-40,-40,1360,800)
 c.save()
 c.globalAlpha=.55
 const drift=Math.sin(t*.23)*18
 for(const [x,y,k] of [[195,322,.55],[1090,272,.62],[740,550,1.12]]){
 at(x+drift,y,k,()=>path('M-168 5 Q-120 -16 -89 -10 Q-77 -54 -35 -31 Q4 -75 55 -25 Q95 -35 114 -4 Q145 -7 177 7 Q82 27 -168 5','#fff6dc'))
 }
 c.restore()
 c.drawImage(layers[2],640-w/2-pan*11,360-h/2,w,h)
 for(let i=1;i<=28;i++){
 const x=(i*307+t*6)%1300,y=(i*159+720-(t*10)%720)%720
 star(x,y,2+Math.sin(i+t)*1.9,i%2?cream:'#ffdb66')
 }
}
export function gem(x:number,y:number,k:number,t:number){
 at(x,y,k,()=>{
 const g=c.createRadialGradient(0,0,12,0,0,64)
 g.addColorStop(0,'#ffd77b99');g.addColorStop(1,'#ffcb3000')
 c.fillStyle=g;c.fillRect(-65,-65,130,130)
 c.rotate(.07*Math.sin(t*2))
 path('M0 -34L22 -10L17 13L0 34L-17 13L-22 -10Z','#ffbd21','#fffde3',7)
 path('M0 -34L22 -10L17 13L0 34L-17 13L-22 -10Z','#ffbc1a','#bd6b1a',2.4)
 path('M0 -31L-20 -10L-8 -5L0 -11L9 -6Z','#fff79a')
 path('M0 -31L20 -10L9 -6Z','#ffdc52')
 path('M-20 -9L-15 12L0 31L-8 -5 M0 31L9 -6L20 -9L15 12Z','#ed7915')
 path('M0 -10L8 -5L0 19L-8 -5Z','#ffe598')
 path('M-18 -10 -1 -28 M3 -25 17 -11 M-15 9 -4 25', '', '#fff0b499', 1.55)
 star(-10,-14,9);star(28,-24,6+Math.sin(t*3)*3);star(-27,17,5)
 })
}

export function titleIsland(x:number,y:number,k:number){
 island(x,y,k)
}

export function launchPerch(x:number,y:number){
 at(x,y,1,()=>{
   oval(0,6,53,12,'#28453a28')
   path('M-52 2 Q-49 26 -28 31 L-9 51 L9 53 L32 28 Q48 24 52 2Z','#a6775d')
   path('M-45 7 L-27 29 L-12 28 L0 46 L3 16Z','#d29d72')
   oval(0,2,54,13,'#537e57')
   oval(-2,-2,51,10,'#adc37d')
   for(const side of [-1,1]){
     path(`M${side*36} 2 q${side*5} -13 ${side*11} -15 M${side*36} 2 q${side*2} -8 ${side*1} -14`,'','#446e52',1.8)
     star(side*38,-15,4,'#fff3cc')
   }
 })
}

export function cacheScene(draw: () => void) {
 const layer = document.createElement('canvas')
 layer.width = 1920; layer.height = 1080
 const previous = c
 c = layer.getContext('2d')!
 c.scale(1.5, 1.5)
 c.lineCap = c.lineJoin = 'round'
 draw()
 c = previous
 return layer
}
