let ctx:AudioContext|undefined
export let enabled=true
export function unlock(){
 try{ctx??=new AudioContext();if(ctx.state==='suspended')void ctx.resume().catch(() => {})}catch{}
}
export function sound(on:boolean){enabled=on}
export function tone(freq:number,end=freq,time=.14,delay=0,volume=.06){
 if(!enabled||!ctx)return
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
 o.type='sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+time)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+time)
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+time)
}
export function chime(finish=false){(finish?[523,659,784,1047,1319]:[784,1047]).forEach((f,i)=>tone(f,f,.5,i*.085))}

export function rustle(duration: number, delay = 0, volume = .085) {
 if (!enabled || !ctx || ctx.state !== 'running') return
 const frames = Math.ceil(duration * ctx.sampleRate)
 const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
 const samples = buffer.getChannelData(0)
 for (let i = 0; i < frames; i++) samples[i] = Math.random() * 2 - 1
 const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain()
 const start = ctx.currentTime + delay
 source.buffer = buffer
 filter.type = 'lowpass'
 filter.frequency.setValueAtTime(1500, start)
 filter.frequency.exponentialRampToValueAtTime(270, start + duration)
 gain.gain.setValueAtTime(0, start)
 gain.gain.linearRampToValueAtTime(volume, start + duration * .2)
 gain.gain.exponentialRampToValueAtTime(.0001, start + duration)
 source.connect(filter).connect(gain).connect(ctx.destination)
 source.start(start)
}
