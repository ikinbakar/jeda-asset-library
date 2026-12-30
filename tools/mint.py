"""Refresh with python tools/mint.py /path/to/mint/catalog.json"""
import json,re,sys
from pathlib import Path
groups='''aircraft vehicles outdoor Pesawat
bathroom-home props indoor Kamar_mandi
birds nature outdoor Burung
boats vehicles outdoor Kapal
buildings buildings outdoor Bangunan
camping props outdoor Kemah
cars vehicles outdoor Mobil
characters characters both Tokoh
christmas props both Natal
clothing props both Pakaian
construction props outdoor Konstruksi
dinosaurs nature outdoor Dinosaurus
electronics props both Elektronik
farm-animals nature outdoor Ternak
food props both Makanan
fruits-vegetables props both Buah_dan_sayur
furniture props indoor Furnitur
garden-outdoor props outdoor Taman
insects nature both Serangga
kitchen props indoor Dapur
medical-science props indoor Medis_dan_sains
medieval-fantasy props both Fantasi
music props both Musik
office-school props indoor Kantor_dan_sekolah
pets nature both Hewan_peliharaan
plants nature both Tanaman
rocks-nature geology outdoor Batu_dan_alam
sci-fi props both Fiksi_ilmiah
sea-life nature outdoor Biota_laut
space astronomy outdoor Antariksa
sports props both Olahraga
street-props props outdoor Perabot_jalan
tools props both Perkakas
toys props both Mainan
trains-transit vehicles outdoor Transportasi_umum
trees nature outdoor Pohon
wild-animals nature outdoor Satwa_liar
halloween-seasonal props both Halloween'''
labels={k:[c,e,n.replace('_',' ')] for k,c,e,n in map(str.split,groups.splitlines())}
words={}
for line in """motorcycle motor sepeda motor
scooter skuter motor matic
bike sepeda
bicycle sepeda
bridge jembatan
house rumah
home rumah
apartment apartemen kos kosan kost
dormitory asrama kos kosan
skyscraper pencakar langit gedung tinggi
building gedung bangunan
tower menara
station stasiun terminal
bus bis bus
car mobil
taxi taksi
truck truk
van mobil van
train kereta api
railway rel kereta
plane pesawat
helicopter helikopter
boat perahu
ship kapal
wheel roda
road jalan
street jalan
helmet helm
shop toko warung
store toko
garage garasi bengkel
workshop bengkel
school sekolah
hospital rumah sakit
mosque masjid
temple kuil candi
castle kastel istana
village desa kampung
city kota
market pasar
smartphone hp ponsel handphone telepon genggam
phone hp ponsel telepon
television tv televisi
computer komputer
camera kamera
fridge kulkas
refrigerator kulkas
fan kipas angin
watch jam tangan
clock jam
lamp lampu
light lampu cahaya
table meja
desk meja kerja
chair kursi
bench bangku kursi
couch sofa
bed tempat tidur kasur
cabinet lemari
shelf rak
cup cangkir
glass gelas kaca
bottle botol
bowl mangkuk
plate piring
door pintu
window jendela
floor lantai
wall dinding
room ruangan kamar
office kantor
kitchen dapur
palm palem kelapa
mountain gunung
rock batu
volcano gunung berapi
earth bumi
moon bulan
sun matahari
rocket roket
satellite satelit
dog anjing
cat kucing
horse kuda
cow sapi
chicken ayam
fish ikan
shark hiu
bird burung
elephant gajah
tiger harimau
lion singa
human manusia
woman wanita perempuan
man pria laki laki
girl anak perempuan
boy anak laki laki
baby bayi
police polisi
soldier tentara
worker pekerja
doctor dokter
farmer petani
driver sopir
skeleton kerangka tulang
head kepala
hand tangan
heart jantung hati
shirt baju kaus
dress gaun
hat topi
bag tas
ball bola
cartoon kartun
red merah
white putih
black hitam
green hijau
yellow kuning
blue biru
wooden kayu
stone batu
vintage antik jadul
small kecil
large besar
old tua lama
young muda
potted pot
flower bunga
water air
fire api
garden taman
tree pohon
plant tanaman
train kereta api
airport bandara
food makanan
rice nasi beras
bread roti
coffee kopi
restaurant restoran rumah makan
cafe kafe
bank bank
factory pabrik
windmill kincir angin
guitar gitar
tractor traktor
ambulance ambulans
mechanic mekanik
tire ban
ship kapal
ladder tangga
engine mesin
knife pisau
key kunci
money uang
umbrella payung
book buku
motorbike motor sepeda motor""".splitlines():
 k,v=line.split(' ',1);words[k]=v
rows=[];seen=set();links=set()
for a in json.load(open(sys.argv[1])):
 s=a['slug'];h=a['glbUrl'].split('/')[-1];k=a['category']
 assert re.fullmatch('[a-z0-9-]+',s) and re.fullmatch('[a-f0-9]{64}',h)
 assert a['glbUrl']=='https://cdn.mint.gg/owned-artifacts/'+h
 assert a['imageUrl']=='https://mint.gg/free-3d-models/'+s+'.webp'
 assert s not in seen and h not in links and k in labels
 seen.add(s);links.add(h)
 c,e,_=labels[k]; tokens=set(s.split('-'))
 if tokens.intersection('motorcycle motorbike scooter bicycle car truck bus train'.split()) and not tokens.intersection('station stop helmet toy driver'.split()):c,e='vehicles','outdoor'
 if 'interior' in tokens or tokens.intersection('television fridge refrigerator bed'.split()):e='indoor'
 if tokens.intersection('garden park street patio outdoor'.split()):e='outdoor'
 if k in ('wild-animals','farm-animals','birds','pets','sea-life','insects','dinosaurs'):c='animals'
 if k in ('furniture','electronics','clothing','food','fruits-vegetables','medical-science'):c={'fruits-vegetables':'food','medical-science':'science'}.get(k,k)
 rows.append([s,h,a['glbBytes'],a['triangles'],k,a['style'],c,e])
Path('mint.json').write_text(json.dumps(dict(groups=labels,words=words,models=rows),separators=(',',':'))+'\n')
