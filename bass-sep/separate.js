// 曲からベースの音だけを取り出す Worker。モデルは SCNet（MIT, NOTICE.txt 参照）
// 受信: {k, l, r} 11秒分のステレオ(44.1kHz) → 送信: {k, y} ベースだけのモノラル
/* global ort, BASE */
importScripts(BASE+'ort.wasm.min.js');
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = BASE;
const N=4096, H=1024, T=476, F=2049, LEN=(T-1)*H;
const COS=new Float64Array(N/2), SIN=new Float64Array(N/2), REV=new Uint16Array(N);
for(let i=0;i<N/2;i++){ COS[i]=Math.cos(2*Math.PI*i/N); SIN[i]=Math.sin(2*Math.PI*i/N); }
for(let i=1;i<N;i++) REV[i]=REV[i>>1]>>1 | (i&1)*(N>>1);
function fft(re, im){   // exp(-i…)。共役を取れば逆変換になる
  for(let i=0;i<N;i++){ const j=REV[i]; if(i<j){ let t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
  for(let len=2;len<=N;len<<=1){ const h=len>>1, s=N/len;
    for(let a=0;a<N;a+=len) for(let k=0;k<h;k++){ const c=COS[k*s], d=SIN[k*s], p=a+k, q=p+h, tr=re[q]*c+im[q]*d, ti=im[q]*c-re[q]*d; re[q]=re[p]-tr; im[q]=im[p]-ti; re[p]+=tr; im[p]+=ti; } }
}
let session;
self.onmessage = async ({data:{k, l, r}})=>{
  try {
    session = session || ort.InferenceSession.create(BASE+'scnet.int8.onnx', {executionProviders:['wasm']});
    const s = await session, spec = new Float32Array(4*F*T), re=new Float64Array(N), im=new Float64Array(N);
    const at=(x,i)=>{ if(i<0) i=-i; if(i>=LEN) i=2*LEN-2-i; return x[i]||0; };
    for(let t=0;t<T;t++){   // 左右を実部・虚部に入れて1回のFFTで済ませる
      for(let i=0;i<N;i++){ const p=t*H-N/2+i; re[i]=at(l,p); im[i]=at(r,p); }
      fft(re,im);
      for(let f=0;f<F;f++){ const g=(N-f)%N, a=re[f], b=im[f], c=re[g], d=im[g];
        spec[f*T+t]=(a+c)/128; spec[(F+f)*T+t]=(b-d)/128; spec[(2*F+f)*T+t]=(b+d)/128; spec[(3*F+f)*T+t]=(c-a)/128; }
    }
    const out = (await s.run({[s.inputNames[0]]:new ort.Tensor('float32', spec, [1,4,F,T])}))[s.outputNames[0]].data;
    const B=4*F*T, y=new Float32Array(LEN+N), w=new Float32Array(LEN+N);   // 出力の2番目の楽器がベース。左右の平均だけ戻す
    for(let t=0;t<T;t++){
      re.fill(0); im.fill(0);
      for(let f=0;f<F;f++){ const a=(out[B+f*T+t]+out[B+(2*F+f)*T+t])*32, b=-(out[B+(F+f)*T+t]+out[B+(3*F+f)*T+t])*32;
        re[f]=a; im[f]=b; if(f && f<N/2){ re[N-f]=a; im[N-f]=-b; } }
      im[0]=im[N/2]=0;
      fft(re,im);
      for(let i=0;i<N;i++){ y[t*H+i]+=re[i]/N; w[t*H+i]++; }
    }
    const o=new Float32Array(l.length); for(let i=0;i<o.length;i++) o[i]=y[i+N/2]/(w[i+N/2]||1);
    self.postMessage({k, y:o}, [o.buffer]);
  } catch(e){ self.postMessage({k, err:String(e && e.message || e)}); }
};
