class ContraMobileAudio extends AudioWorkletProcessor {
 constructor(){super();this.l=new Float32Array(32768);this.r=new Float32Array(32768);this.read=0;this.write=0;this.port.onmessage=e=>{if(e.data.clear){this.read=this.write;return;}for(let i=0;i<e.data.length;i+=2){this.l[this.write&32767]=e.data[i];this.r[this.write&32767]=e.data[i+1];this.write++;if(this.write-this.read>8192)this.read=this.write-2048;}};}
 process(_,outputs){const out=outputs[0];for(let i=0;i<out[0].length;i++){const ready=this.read<this.write;out[0][i]=ready?this.l[this.read&32767]:0;if(out[1])out[1][i]=ready?this.r[this.read&32767]:0;if(ready)this.read++;}return true;}
}
registerProcessor('contra-mobile-audio',ContraMobileAudio);
