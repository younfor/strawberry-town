import asyncio,edge_tts,json,io,re,os,sys,hashlib,pathlib
import numpy as np
import soundfile as sf
D=pathlib.Path('edge');D.mkdir(exist_ok=True)
M=pathlib.Path('streams');M.mkdir(exist_ok=True)
voices=json.load(open('speech.json')); sem=asyncio.Semaphore(3)
async def job(keys,en,rate):
    if not keys:return
    texts=[voices[k][0] if en else voices[k] for k in keys]
    voice='en-US-JennyNeural' if en else 'zh-CN-XiaoxiaoNeural'
    text=(' ' if en else '').join(texts)
    path=M/hashlib.sha256((voice+text+rate).encode()).hexdigest()
    f=path.with_suffix('.mp3'); g=path.with_suffix('.json')
    bounds=[]; audio=b''
    for t in range(4):
      try:
        if not g.exists():
          async with sem:
            bounds=[];audio=b''
            stream=edge_tts.Communicate(text,voice,rate=rate,boundary='SentenceBoundary')
            async for x in stream.stream():
              if x['type']=='audio':audio+=x['data']
              elif x['type']=='SentenceBoundary':bounds.append((x['offset']/1e7,x['text']))
            f.write_bytes(audio);g.write_text(json.dumps(bounds,ensure_ascii=False))
        bounds=json.load(open(g));data,sr=sf.read(f,dtype='float32')
        break
      except Exception as err:
        print('retry',keys[0],str(err)[:100],flush=True)
        if t==3:return
        await asyncio.sleep(t+1)
    if len(keys)>1 and len(bounds)!=len(keys):
        m=len(keys)//2
        await job(keys[:m],en,rate);await job(keys[m:],en,rate);return
    cuts=[0]
    for start,txt in bounds[1:] if len(keys)>1 else []:
        at=int(sr*start)
        marks=np.arange(at-int(.35*sr),at+int(.15*sr),int(sr*.008))
        gaps=[np.max(np.abs(data[n-1700:n+1700]))+abs(n-at+2950)*.00000003 for n in marks]
        cuts.append(marks[np.argmin(gaps)])
    cuts.append(len(data))
    for i,k in enumerate(keys):
        seg=data[cuts[i]:cuts[i+1]]
        valid=np.flatnonzero(abs(seg)>.004)
        if len(valid)<100 or valid[-1]-valid[0] < sr*.14:
            print('short!',k,flush=True)
            if len(keys)>1:await job([k],en,rate)
            continue
        s=seg[max(valid[0]-2400,0):valid[-1]+4600]
        s=s*min(.89/max(.03,np.max(abs(s))),.136/max(.01,np.sqrt(np.mean(s*s))))
        sf.write(D/(k+'.mp3'),s,sr,format='MP3',compression_level=.53)
    print('OK',keys[0],len(keys),flush=True)
async def main():
    batches=[]
    for prefix,n,size,en,rate in [('a',26,13,1,'-14%'),('w',60,12,1,'-16%'),('s',60,10,1,'-14%'),('f',16,8,0,'-10%'),('z',810,16,0,'-12%')]:
        for i in range(0,n,size):
            keys=[prefix+str(j) for j in range(i,min(i+size,n))]
            if prefix=='f':
                for k in keys:voices[k]+='。'
            batches.append(job(keys,en,rate))
    for k,v in voices.items():
        if re.fullmatch('[awsfz][0-9]+',k):continue
        batches.append(job([k],isinstance(v,list),'-10%'))
    await asyncio.gather(*batches)
    print('missing',[k for k in voices if not (D/(k+'.mp3')).exists()])
async def incremental():
    keys=[k for k in voices if not (D/(k+'.mp3')).exists()]
    await asyncio.gather(*(job([k],isinstance(voices[k],list),'-12%') for k in keys))
    missing=[k for k in voices if not (D/(k+'.mp3')).exists()]
    print('missing',missing)
    if missing:raise SystemExit(1)
asyncio.run(incremental() if '--missing' in sys.argv else main())
