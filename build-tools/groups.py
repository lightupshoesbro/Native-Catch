import json,collections,sys
d=json.load(open('/tmp/fj/data_v18.json'))
sp=d['sp']
inv=set(str(r[0]) for v in d['inv'].values() for r in v)
cnt=collections.defaultdict(int)
for k,v in d['rec'].items():
  for r in v: cnt[str(r[0])]+=r[2]
for k,v in d['unc'].items():
  for r in v: cnt.setdefault(str(r[0]),0)
nat=[i for i in cnt if i not in inv and i in sp and not sp[i]['i']]
TH=int(sys.argv[1]) if len(sys.argv)>1 else 10
GS=int(sys.argv[2]) if len(sys.argv)>2 else 3
groups={}
byfam=collections.defaultdict(list)
for i in nat: byfam[(sp[i]['k'],sp[i]['f'])].append(i)
for (k,f),ids in byfam.items():
  if len(ids)>=TH:
    bg=collections.defaultdict(list)
    for i in ids: bg[sp[i]['g']].append(i)
    rest=[]
    for g,gi in bg.items():
      if len(gi)>=GS: groups[(k,'g',g)]=gi
      else: rest+=gi
    if rest: groups[(k,'f',f)]=rest
  else: groups[(k,'f',f)]=ids
c=collections.Counter(k[0] for k in groups); print(len(groups),c)
big=sorted(groups.items(),key=lambda x:-len(x[1]))[:40]
for k,v in big: print(k,len(v))
if len(sys.argv)>3:
  out=[]
  for (k,t,n),ids in sorted(groups.items()):
    labs=collections.Counter(sp[i]['l'] for i in ids).most_common(2)
    top=max(ids,key=lambda i:cnt[i])
    out.append(f"{k}|{t}|{n}|{len(ids)}|{sum(cnt[i] for i in ids)}|{'/'.join(l for l,_ in labs)}|{sp[top]['n']}")
  open(sys.argv[3],'w').write('\n'.join(out))
