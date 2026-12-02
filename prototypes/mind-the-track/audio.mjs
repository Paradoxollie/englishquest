// One speaker at a time. First announcements take priority over optional replays.
export class StationAudio {
  constructor(files, availability, speaking) {
    this.files=files; this.availability=availability; this.speaking=speaking; this.queue=[]; this.enabled=true; this.serial=0; this.paused=false;
    this.context=null; this.player=null; this.current=null; this.timer=null;
  }
  unlock() {
    if (!this.enabled) return;
    try {
      const Context=window.AudioContext || window.webkitAudioContext;
      if (Context && !this.context) this.context=new Context();
      if (this.context?.state==="suspended") this.context.resume().catch(()=>{});
      this.player ??= new Audio();
    } catch { /* Transcripts also work on devices without audio output. */ }
  }
  tone(kind) {
    if (!this.enabled || !this.context || this.context.state!=="running") return;
    const ctx=this.context, start=ctx.currentTime;
    const notes={point:[470,210],whistle:[740,980],arrival:[523,784],steam:[170,92],finish:[392,494,587,784],boost:[510,760]};
    (notes[kind] || []).forEach((hz,i)=>{
      const osc=ctx.createOscillator(), gain=ctx.createGain(), t=start+i*(kind==="point" ? 0.024 : 0.077);
      osc.type=kind==="point" ? "triangle" : kind==="steam" ? "sawtooth" : "sine";
      osc.frequency.setValueAtTime(hz,t); osc.frequency.exponentialRampToValueAtTime(hz*(kind==="steam"?0.45:0.98),t+0.12);
      gain.gain.setValueAtTime(0.0001,t); gain.gain.exponentialRampToValueAtTime(kind==="point"?0.085:0.048,t+0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001,t+0.14);
      osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+0.15);
    });
  }
  interrupt() {
    this.serial++; clearTimeout(this.timer); this.current=null;
    if (this.player) {
      this.player.onended=this.player.onerror=this.player.onplaying=this.player.onloadedmetadata=null;
      this.player.pause();
    }
  }
  stop() { this.queue=[]; this.paused=false; this.interrupt(); }
  suspend() {
    this.paused=true;
    if (this.current) {
      const offset=this.player?.currentTime || 0;
      this.queue.unshift({...this.current,offset});
      this.interrupt();
    }
  }
  resume() { this.paused=false; this.next(); }
  setEnabled(on) { this.enabled=on; if (!on) this.stop(); else this.unlock(); }
  announce(train,replay=false) {
    if (!this.enabled || !train.card.clip) return;
    if ((!replay && (this.current?.replay || this.current?.late)) ||
        (replay && this.current?.late && this.current.train.id===train.id)) this.interrupt();
    if (this.queue.some(item=>item.train.id===train.id)) {this.next();return;}
    if (!replay && this.current?.train.id===train.id) return;
    const item={train,replay,offset:0};
    const firstReplay=this.queue.findIndex(entry=>entry.replay);
    if (!replay && firstReplay>=0) this.queue.splice(firstReplay,0,item);
    else this.queue.push(item);
    this.next();
  }
  next() {
    if (this.current || this.paused || !this.enabled || !this.queue.length) return;
    const item=this.queue.shift(), {train,offset}=item, token=++this.serial;
    this.current=item;
    this.speaking?.(train.id);
    const finish=()=>{
      if (token!==this.serial) return;
      this.interrupt();
      this.next();
    };
    const unavailable=()=>{
      if (token!==this.serial) return;
      this.availability(train.id,false);
      finish();
    };
    const src=this.files[train.card.clip];
    if (!src) {unavailable();return;}
    try {this.player ??= new Audio();} catch {unavailable();return;}
    this.player.onloadedmetadata=()=>{
      if (offset>0 && token===this.serial && offset<this.player.duration) this.player.currentTime=offset;
    };
    this.player.onended=finish;
    this.player.onerror=unavailable;
    this.player.onplaying=()=>{
      if (token!==this.serial) return;
      clearTimeout(this.timer);
      item.late=false;
      this.availability(train.id,true);
      this.timer=setTimeout(unavailable,12000);
    };
    this.player.src=src;
    // Keep the original file loading while the pupil reads. A new train can then take the speaker.
    this.timer=setTimeout(()=>{
      if (token!==this.serial) return;
      item.late=true;
      this.availability(train.id,false);
      if (this.queue.some(entry=>!entry.replay)) {finish();return;}
      const remaining=Math.max(0,1000*(train.entrySeconds || 5.75)-1200);
      this.timer=setTimeout(finish,remaining);
    },1200);
    try {this.player.play()?.catch(unavailable);} catch {unavailable();}
  }
  remove(id) {
    this.queue=this.queue.filter(item=>item.train.id!==id);
    if (this.current?.train.id===id) { this.interrupt(); this.next(); }
  }
}
