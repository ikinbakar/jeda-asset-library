"""Build the static CC0 audio catalog from pinned metadata only."""
import json, re, urllib.request, urllib.parse, sys
from pathlib import Path
S='Mcamento8/open-game-sfx-index'
M='uncle-sheepsky/duru-ai-cc0-bgm'
pins={S:'34bbe8b525b5ceff3804915ea745532af11f6055',M:'21f08fd3e3e63454e6993666ae48a45ab7db60cc'}
def read(url,key):
 if len(sys.argv)==2:return (Path(sys.argv[1])/key).read_text()
 with urllib.request.urlopen(url,timeout=60) as f:return f.read().decode()
def tree(repo,key):
 t=json.loads(read(f'https://api.github.com/repos/{repo}/git/trees/{pins[repo]}?recursive=1',key))
 assert not t.get('truncated') and t['sha']==pins[repo]
 return {x['path']:x.get('size') for x in t['tree']}
def root(r):return f'https://raw.githubusercontent.com/{r}/{pins[r]}/'
sf,mu=tree(S,'sfxtree'),tree(M,'mt')
data=json.loads(read(root(S)+'index.json','sidx'))
groups=dict(zip(data['batches'],['Kartu dan dadu','Digital','Benturan','Antarmuka','Jingle','Retro 8-bit','Pertarungan','Langkah kaki','Menu','Pukulan','Notifikasi','Petualangan','Zombi','Benda sehari-hari','Fiksi ilmiah','Tombol','Suara manusia','Suara petarung']))
assert len(groups)==18 and groups['impact-sounds']=='Benturan' and groups['oga-footsteps']=='Langkah kaki'
items=[];seen=set();sources={}
for x in data['sounds']:
 f=x['formats'][0];p=x['file_'+f];h=x['sha256_'+f];group=x['pack']
 assert x['license']=='CC0-1.0' and sf[p]==x['size_'+f] and sf[p]>0
 if h in seen:continue
 seen.add(h);sources[group]=x['source']
 name=re.sub('([a-z])([A-Z0-9])',r'\1 \2',x['title']).replace('_',' ')
 name=re.sub('^sfx |\\.mp3$','',name)
 label=groups[group]
 if 'footstep' in name.lower():label='Langkah kaki'
 tags=' '.join(x['tags']+x['mood'])
 items.append(dict(id='fx-'+h[:16],name=name[0].upper()+name[1:],group=label,pack=group,path=urllib.parse.quote(p),seconds=x['duration_sec'],bytes=sf[p],tags=tags,sha256=h))
sources['duru']='https://github.com/'+M+'/blob/'+pins[M]+'/README.md'
songs=[]
for line in read(root(M)+'README.md','mread').splitlines():
 if not line.startswith('| `') or '| original' not in line:continue
 k=line.split('`')[1];p='mp3/'+k+'.mp3'
 assert mu[p]>0
 a,b=re.search(r'\| (\d+):(\d+)',line).groups()
 mood='Santai' if 'lofi' in k or 'zoneout' in k else 'Narasi' if '-bed-' in k or 'ep2-music' in k else 'Ceria' if k in ['duru-reacts','duru-rondo'] else 'Arcade'
 name=re.sub('^(duru-|hyak-)(zoneout-..-|bed-)?','',k).replace('-',' ').title()
 songs.append(dict(id=k,name=name,group=mood,pack='duru',path=p,seconds=int(a)*60+int(b),bytes=mu[p],tags='musik lagu bgm instrumental '+k,pause='Contains silence' in line))
assert len(songs)==39 and len(items)==1449
songs.sort(key=lambda i:i['id']!='duru-roomscene-lofi')
items.sort(key=lambda i:0 if 'footstep_carpet_000' in i['path'] else 1 if re.search(r'(doorOpen_1|bookOpen|click1\.|glass_001|doorClose_1|cloth1\.|wood01|coin\.)',i['path']) else 2)
out={'license':'CC0-1.0','roots':{'sfx':root(S),'music':root(M)},'sources':sources,'music':songs,'sfx':items}
Path('audio.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(items),len(songs),sum(x['pause'] for x in songs))
