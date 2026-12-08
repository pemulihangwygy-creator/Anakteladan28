import json, re, subprocess, unicodedata, difflib, pathlib, sys
from faster_whisper import WhisperModel

root=pathlib.Path('.')
model=WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
def clean(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if c.isalnum())
def duration(path):
    output=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(path)],text=True)
    return float(output.strip())
all_scenes=[]
for i in range(1,10):
    raw=(root/'scenes'/f'y{i}.mjs').read_text()
    scene=json.loads(raw.removeprefix('export default ').strip().removesuffix(';'))
    path=root/'public/audio'/f'y{i}.mp3'
    scene['duration']=duration(path)
    segments, info=model.transcribe(str(path),language='id',beam_size=5,word_timestamps=True,vad_filter=False,condition_on_previous_text=False)
    recognized=[]
    for seg in segments:
        for w in (seg.words or []):
            if clean(w.word): recognized.append({'text':w.word.strip(),'start':round(w.start,3),'end':round(w.end,3)})
    expected=scene['text'].split()
    a=[clean(w) for w in expected]
    b=[clean(w['text']) for w in recognized]
    matcher=difflib.SequenceMatcher(None,a,b,autojunk=False)
    assigned=[None]*len(expected)
    exact=0
    for tag, a1,a2,b1,b2 in matcher.get_opcodes():
        if tag=='equal':
            for j in range(a2-a1): assigned[a1+j]=(recognized[b1+j]['start'],recognized[b1+j]['end']);exact+=1
        elif tag=='replace' and b2>b1:
            start=recognized[b1]['start'];end=recognized[b2-1]['end']
            weights=[max(1,len(a[j])) for j in range(a1,a2)]; total=sum(weights)
            t=start
            for j,weight in zip(range(a1,a2),weights):
                endj=t+(end-start)*weight/total
                assigned[j]=(t,endj);t=endj
    score=exact/max(1,len(expected))
    print(f'y{i} exact word match {score:.1%}: '+ ' '.join(w['text'] for w in recognized),flush=True)
    if score < .62: raise RuntimeError(f'y{i} word recognition too different ({score:.1%}); manual review needed')
    for j,entry in enumerate(assigned):
        if entry is not None: continue
        previous=assigned[j-1][1] if j else 0
        following=next((v[0] for v in assigned[j+1:] if v is not None),scene['duration'])
        run_end=j
        while run_end+1<len(assigned) and assigned[run_end+1] is None: run_end+=1
        n=run_end-j+1
        for k in range(n): assigned[j+k]=(previous+(following-previous)*k/n,previous+(following-previous)*(k+1)/n)
    scene['words']=[{'text':w,'start':round(max(0,t[0]),3),'end':round(max(t[0]+.04,t[1]),3)} for w,t in zip(expected,assigned)]
    scene['alignmentMatch']=round(score,3)
    scene.pop('pauses',None)
    all_scenes.append(scene)
(root/'scenes'/'alignment.json').write_text(json.dumps(all_scenes,ensure_ascii=False,indent=2)+'\n')
