# Which group each structure of the source belongs to.
# Line: group kind layer segments ~ regex, tried in order on "own name > parent > grandparent ..." (lower case).
# Segments "-" are worked out from the nearest bones. A group "x" leaves the structure out.
RULES={
'skeletal':r'''
frontal b 0 head ~ ^(frontal bone|sinus of frontal)
parietal b 0 head ~ ^parietal
temporal b 0 head ~ ^temporal
occipital b 0 head ~ ^occipital
sphenoid b 0 head ~ sphenoid
ethmoid b 0 head ~ ethmoid
vomer b 0 head ~ ^vomer
palatine b 0 head ~ ^palatine
lacrimal b 0 head ~ ^lacrimal
concha b 0 head ~ ^inferior nasal concha
zygomatic b 0 head ~ ^zygomatic
maxilla b 0 head ~ ^maxilla
nasal b 0 head ~ ^nasal bone
nasal_c b 0 head ~ nasal cartilages
mandible b 0 head ~ ^mandible
teeth b 0 head ~ > teeth
ossicles b 0 head ~ ossicles
hyoid b 0 ax ~ ^hyoid
larynx_c b 0 ax ~ laryngeal cart
atlas b 0 ax ~ ^atlas
axis b 0 ax ~ ^axis
cervical b 0 ax ~ ^vertebra c
thoracic b 0 ax ~ ^vertebra t
lumbar b 0 ax ~ ^vertebra l
sacrum b 0 pelvis ~ ^sacrum
coccyx b 0 pelvis ~ ^coccyx
sternum b 0 thorax ~ > sternum
ribs b 0 thorax ~ rib
clavicle b 0 gi ~ ^clavicle
scapula b 0 gi ~ ^scapula
humerus b 0 ua ~ ^humerus
radius b 0 fa ~ ^radius
ulna b 0 fa ~ ^ulna
scaphoid b 0 ha ~ ^scaphoid
lunate b 0 ha ~ ^lunate
triquetrum b 0 ha ~ ^triquetrum
pisiform b 0 ha ~ ^pisiform
trapezium b 0 ha ~ ^trapezium
trapezoid b 0 ha ~ ^trapezoid
capitate b 0 ha ~ ^capitate
hamate b 0 ha ~ ^hamate
metacarpals b 0 mc ~ ^\w+ metacarpal
prox_phal b 0 fi ~ ^proximal .* hand
mid_phal b 0 fi ~ ^middle .* hand
dist_phal b 0 fi ~ ^distal .* hand
hipbone b 0 pelvis ~ ^hip bone
femur b 0 th ~ ^femur
patella b 0 sh ~ ^patella
tibia b 0 sh ~ ^tibia
fibula b 0 sh ~ ^fibula
talus b 0 fo ~ ^talus
calcaneus b 0 fo ~ ^calcaneus
midtarsals b 0 fo ~ ^(cuboid|navicular|\w+ cuneiform)
metatarsals b 0 fo ~ metatarsal bone|^sesamoid
toes b 0 fo ~ phal.* foot
''',
'muscular':r'''
j_wrist j 0 - ~ ^(flexor retinaculum of wrist|extensor retinaculum of wrist|palmar aponeurosis|superficial transverse metacarpal)
j_knee j 0 - ~ patellar retinaculum
j_ankle j 0 - ~ retinaculum
j_foot j 0 - ~ ^(plantar aponeurosis|superficial transverse metatarsal)
j_knee j 0 - ~ patellar retinaculum
x x 0 - ~ fascia(e|\b)(?! latae).*> fasciae|^\S.* > fasciae|septum|iliopectineal arch
bursae_leg j 0 - ~ bursae of lower
bursae_arm j 0 - ~ bursae of upper
sheaths_foot j 0 - ~ tendon sheaths of lower
sheaths_hand j 0 - ~ tendon sheaths of upper
j_pelvis j 0 - ~ ^inguinal ligament
int_oblique m 1 ax ~ ^internal abdominal
trans_abd m 2 ax ~ ^transversus abd
quad_lumb m 2 ax ~ ^quadratus lumb
pyramidalis m 0 ax ~ ^pyramidalis
rectus_abd m 0 ax ~ ^(rectus abd|linea alba)
ext_oblique m 0 ax ~ ^external abd
prevertebral m 2 ax ~ ^(longus c|rectus (anterior|lateralis) cap)
platysma m 0 ax ~ ^platysma
scalenes m 1 ax ~ ^scalen
scm m 0 ax_gi ~ ^sternocl
hyoids m 1 ax_head_gi ~ infrahyoid|suprahyoid
larynx_m m 2 ax ~ laryngeal
pharynx_m m 2 ax ~ pharyngeal muscles
eye_m m 1 head ~ extra-ocular
masseter m 0 head ~ masseter$|masseter >
pterygoids m 2 head ~ ^.*pterygoid
temporalis m 0 head ~ ^temporalis
palate_m m 2 ax ~ soft palate
tongue_m m 2 ax ~ muscles of tongue
frontalis m 0 head ~ ^frontalis
occipitalis m 0 head ~ epicranius
buccinator m 1 head ~ ^buc
brow_m m 0 head ~ ^(corrugator|procerus)
nose_m m 0 head ~ ^(depressor septi|levator nasol|nasalis)
orb_oris m 0 head ~ ^orbicularis oris
orb_oculi m 0 head ~ orbicularis oculi
zygomaticus m 0 head ~ ^zygomaticus
lips_m m 0 head ~ facial muscles
erector m 1 ax ~ erector spinae
interspinales m 2 ax ~ interspinales|intertransvers
splenius m 1 ax ~ splenius
suboccipital m 2 ax ~ suboccipital
multifidus m 2 ax ~ transversospinal
lat m 0 ax_ua ~ ^latissimus
levator_scap m 1 ax_gi ~ ^levator scap
rhomboids m 1 ax_gi ~ ^rhomboid
serratus_post m 1 ax ~ ^serratus post
trapezius m 0 ax_gi ~ trapezius
toe_ext m 0 sh_fo ~ extensor (hallucis|digitorum) longus
fibularis m 0 sh_fo ~ ^fibularis
tib_ant m 0 sh_fo ~ ^tibialis ant
rectus_fem m 0 pelvis_th_sh ~ ^rectus fem
sartorius m 0 pelvis_th_sh ~ ^sartorius
vastus_int m 1 th_sh ~ ^vastus int
vastus_lat m 0 th_sh ~ ^vastus lat
vastus_med m 0 th_sh ~ ^vastus med
obturator_ext m 2 pelvis_th ~ ^obturator ext
piriformis m 2 pelvis_th ~ deep gluteal
iliopsoas m 2 ax_th ~ iliopsoas muscle
gracilis m 0 pelvis_th_sh ~ ^gracilis
adductors m 0 pelvis_th ~ medial compartment of thigh
toe_ext_brev m 1 fo ~ ^extensor .* brevis > muscles of foot
foot_intr m 1 fo ~ muscles of foot
achilles m 0 sh_fo ~ ^calcaneal tendon
gastroc m 0 th_sh_fo ~ gastrocnemius
plantaris m 1 th_sh_fo ~ ^plantaris
soleus m 1 sh_fo ~ ^soleus
tib_post m 2 sh_fo ~ deep part of posterior compartment of leg
biceps_fem m 0 pelvis_th_sh ~ ^(long|short) head of biceps fem
semimemb m 0 pelvis_th_sh ~ ^semimem
semitend m 0 pelvis_th_sh ~ ^semitend
glute_max m 0 pelvis_th ~ ^gluteus max
glute_med m 0 pelvis_th ~ ^gluteus med
glute_min m 2 pelvis_th ~ ^gluteus min
tfl m 0 pelvis_th_sh ~ tensor fasciae|iliotibial
brachialis m 1 ua_fa ~ ^brachialis
coracobrachialis m 1 gi_ua ~ ^coracob
biceps m 0 gi_ua_fa ~ biceps brachii
fdp m 2 fa_ha_fi ~ ^flexor (digitorum prof|pollicis longus)
pron_quad m 2 fa ~ ^pronator quad
pronator_teres m 0 ua_fa ~ pronator teres
fcr m 0 ua_fa_ha ~ ^flexor carpi rad
fcu m 0 ua_fa_ha ~ flexor carpi uln
fds m 1 ua_fa_ha_fi ~ digitorum superf
palmaris m 0 ua_fa_ha ~ ^palmaris longus
hypothenar m 0 ha_fi ~ digiti minimi.*> muscles of hand
thenar m 0 ha_fi ~ pollicis.*> muscles of hand
interossei m 1 ha_fi ~ muscles of hand
triceps m 0 gi_ua_fa ~ triceps brachii
anconeus m 0 ua_fa ~ ^anconeus
supinator m 2 ua_fa ~ ^supinator
thumb_ext m 1 fa_ha_fi ~ pollicis
ext_dig m 0 ua_fa_ha_fi ~ ^extensor (indicis|digit)
brachioradialis m 0 ua_fa ~ ^brachiorad
ecr m 0 ua_fa_ha ~ ^extensor carpi rad
ecu m 0 ua_fa_ha ~ extensor carpi uln
teres_major m 0 gi_ua ~ ^teres maj
teres_minor m 0 gi_ua ~ ^teres min
deltoid m 0 gi_ua ~ deltoid
infraspinatus m 0 gi_ua ~ ^infrasp
supraspinatus m 1 gi_ua ~ ^suprasp
subscapularis m 2 gi_ua ~ ^subscap
pelvic_floor m 2 pelvis ~ pelvic diaphragm
perineal_m m 2 pelvis ~ perineal muscles
diaphragm m 2 ax ~ ^diaphragm
intercostals m 1 ax ~ intercostal
pec_minor m 1 ax_gi ~ ^pectoralis minor
serratus m 0 ax_gi ~ ^serratus ant
subclavius m 2 ax_gi ~ ^subclavius
trans_thor m 2 ax ~ ^transversus thor
levatores m 2 ax ~ levatores
pec_major m 0 ax_gi_ua ~ pectoralis major
''',
'visceral':r'''
omentum o 0 ax ~ peritoneal|mesocolon
gallbladder o 0 ax ~ ^gallbladder
bile_ducts o 0 ax ~ bile duct
esophagus o 0 ax ~ ^oesoph
appendix o 0 ax ~ appendix
large_int o 0 ax ~ large intestine
small_int o 0 ax ~ small intestine
stomach o 0 ax ~ stomach
x x 0 - ~ segment of liver
liver o 0 ax ~ liver
tongue o 0 ax ~ ^tongue
mouth o 0 ax ~ ^(gingiva|soft palate|uvula)
salivary o 0 ax ~ salivary
pancreas o 0 ax ~ pancrea
pharynx o 0 ax ~ > pharynx
pineal o 0 head ~ ^pineal
adrenals o 0 ax ~ ^suprarenal
parathyroid o 0 ax ~ parathyroid
thyroid o 0 ax ~ ^thyroid
pituitary o 0 head ~ hypophysis
repro o 0 pelvis ~ genital
epiglottis o 0 ax ~ ^epiglottis
lungs o 0 thorax ~ lobe of
nose o 0 head ~ nasal cavity
trachea o 0 ax ~ trachea|bronch
pleura o 0 thorax ~ pleura
ureters o 0 ax_pelvis ~ ^ureter|renal pelvis|calices
urethra o 0 pelvis ~ ^urethra
bladder o 0 pelvis ~ bladder
kidneys o 0 ax ~ kidney
''',
'nervous':r'''
n_spinal v 0 ax n ~ ^(white matter of spinal cord|(anterior|posterior) horn of spinal cord)
x x 0 - ~ > (grey|white) matter of spinal|(posterior|lateral|anterior|anterolateral) (funiculus|fasciculus|horn).*spinal cord|^central canal|^interpeduncular
n_spinal v 0 ax n ~ > spinal cord
x x 0 - ~ ^white matter of telen
deep_brain o 0 head ~ ^(corpus callosum|fornix|.*commissure|.*ventricle|septum pell|stria|hippocampus)|walls of lateral|corpus striatum|basal forebrain|midbrain >.*central mes|tegmentum of mid|aqueduct
n_optic v 0 head n ~ ^optic (chiasm|tract)|^optic nerve
deep_brain o 0 head ~ diencephalon
brainstem o 0 head ~ brainstem
cerebellum o 0 head ~ cerebellum|vermis
brain o 0 head ~ cerebrum
deep_brain o 0 head ~ choroid plexus
meninges o 0 ax ~ meninges
n_roots v 0 ax n ~ root of spinal nerve|spinal gangl|cauda equina|roots of nerves
n_sympath v 0 ax n ~ autonomic|sympath
n_olfact v 0 head n ~ ^olfactory
n_eye v 0 head n ~ ^(oculomotor|trochlear|abducens)
n_glosso v 0 ax n ~ ^glosso
n_hypo v 0 ax n ~ ^hypoglossal
n_vagus v 0 ax n ~ ^vagus
n_facial v 0 ax n ~ facial nerve
n_vestib v 0 head n ~ vestibulocochlear
n_trigem v 0 head n ~ trigeminal|mandibular nerve|maxillary nerve|ophthalmic nerve
n_accessory v 0 ax_gi n ~ ^accessory nerve
n_trigem v 0 head n ~ cranial nerves
n_musculo v 0 gi_ua_fa n ~ musculocut
n_ulnar v 0 gi_ua_fa_ha_fi n ~ ulnar nerve(?!\))
n_median v 0 gi_ua_fa_ha_fi n ~ median nerve
n_axillary v 0 gi_ua n ~ axillary nerve
n_radial v 0 gi_ua_fa_ha_fi n ~ radial nerve
n_brachial v 0 - n ~ brachial
n_lumbar v 0 - n ~ ilio-?inguinal|iliohypo|genitofem|lateral femoral cut|lumbar nerves|^superior subscap
n_obturator v 0 pelvis_th n ~ obturator nerve
n_femoral v 0 pelvis_th_sh_fo n ~ femoral nerve
n_sacral v 0 pelvis_th n ~ posterior femoral cut
n_tibial v 0 th_sh_fo n ~ tibial nerve
n_fibular v 0 th_sh_fo n ~ fibular nerve
n_sciatic v 0 pelvis_th n ~ ^sciatic
n_sacral v 0 - n ~ sacral plexus
n_lumbar v 0 - n ~ lumbar plexus|lumbosacral
n_intercost v 0 ax n ~ thoracic nerves|intercostal
ear o 0 head ~ > ear
lacrimal_app o 0 head ~ lacrimal
eyes o 0 head ~ > eye
''',
'cardiovascular':r'''
a_coronary v 0 thorax a ~ arteries of heart
heart o 0 thorax ~ > heart
a_pulmonary v 0 ax v ~ pulmonary arteries
a_renal v 0 ax a ~ renal artery
a_gut v 0 ax a ~ coeliac|mesenteric artery
a_pelvic v 0 - a ~ testicular|internal iliac|median sacral|inferior epigastric artery
a_foot v 0 sh_fo a ~ dorsalis pedis|plantar arter|plantar arch
a_tibial v 0 sh_fo a ~ tibial artery
a_popliteal v 0 th_sh a ~ popliteal artery
a_femoral v 0 - a ~ femoral artery
a_iliac v 0 pelvis_th a ~ iliac artery
aorta o 0 ax ~ ^(ascending aorta|aortic arch|thoracic aorta|abdominal aorta|aorta)
a_trunk v 0 ax a ~ spinal cord|internal thoracic artery|costocervical|intercostal|phrenic arter|lumbar arteries|subcostal art
a_brain v 0 head a ~ arterial circle|cerebral artery|cerebellar artery|basilar|choroid(al)? artery
a_eye v 0 head a ~ ophthalmic artery
a_face v 0 ax_head a ~ external carotid
a_vertebral v 0 ax a ~ vertebral artery
a_hand v 0 ha_fi a ~ palmar arch|dorsal carpal anast|(carpal|metacarpal|digital) .*hand|princeps
a_radial v 0 ua_fa_ha a ~ radial artery
a_ulnar v 0 ua_fa_ha a ~ ulnar artery
a_brachial v 0 ua_fa a ~ brachial artery
a_shoulder v 0 - a ~ subscapular artery|thoraco-acromial|circumflex humeral|lateral thoracic artery|thyrocervical
a_subclavian v 0 ax_gi_ua a ~ subclavian artery|axillary artery|brachiocephalic trunk
a_brain v 0 head a ~ internal carotid artery \(|> internal carotid artery
a_carotid v 0 ax_head a ~ carotid artery
a_trunk v 0 - a ~ aorta
v_coronary v 0 thorax v ~ cardiac veins
v_pulmonary v 0 ax a ~ pulmonary veins
v_sinus v 0 head v ~ dural venous|basilar venous
v_eye v 0 head v ~ orbital veins
v_saph_small v 0 th_sh_fo v ~ ^small saph
v_foot v 0 sh_fo v ~ plantar|venous arch of foot|of foot|dorsal metatarsal
v_tibial v 0 sh_fo v ~ tibial veins|^fibular veins
v_femoral v 0 - v ~ popliteal vein|deep femoral vein|circumflex femoral|^genicular
v_saph_great v 0 pelvis_th_sh_fo v ~ great saphenous
v_femoral v 0 - v ~ femoral vein
v_gut v 0 ax v ~ tributaries of hepatic portal
v_portal v 0 ax v ~ hepatic portal
v_hepatic v 0 ax v ~ hepatic veins
v_renal v 0 ax v ~ renal vein
v_pelvic v 0 - v ~ internal iliac vein|testicular|epigastric vein > external|iliolumbar
v_iliac v 0 pelvis_th v ~ iliac vein
v_jugular v 0 ax v ~ ^(internal|external|anterior) jugular
v_face v 0 ax_head v ~ facial vein|internal jugular|external jugular
v_hand v 0 ha_fi v ~ (hand|digital|palmar).*vein|dorsal venous network|palmar arch
v_cubital v 0 ua_fa v ~ cubital vein
v_basilic v 0 gi_ua_fa_ha v ~ ^basilic
v_cephalic v 0 ax_gi_ua_fa_ha v ~ ^cephalic
v_axillary v 0 ax_gi_ua_fa v ~ brachial veins|^axillary|^(left |right )?subclavian
v_shoulder v 0 - v ~ axillary vein
v_azygos v 0 ax v ~ azygos|lumbar veins
v_face v 0 ax v ~ vertebral vein|^occipital
v_trunk v 0 ax v ~ internal thoracic|superior intercostal
v_cava_sup v 0 ax v ~ superior vena cava|brachiocephalic
v_cava_inf v 0 ax v ~ inferior vena cava
''',
'joints':r'''
j_foot j 0 - ~ joints of foot
j_ankle j 0 - ~ ankle joint|syndesmosis|tibiofibular|membrane of leg
j_hip j 0 - ~ hip joint
j_knee j 0 - ~ knee joint
j_pelvis j 0 pelvis ~ pelvic girdle
j_jaw j 0 head ~ joints of skull
j_elbow j 0 ua_fa ~ elbow|radio-ulnar synd|forearm
j_shoulder j 0 - ~ glenohumeral|pectoral girdle
j_wrist j 0 - ~ distal radio-ulnar|carpometa|intercarpal|radiocarpal|intermetacarpal
j_fingers j 0 ha_fi ~ joints of hand
discs b 0 ax ~ ^intervertebral disc
j_spine j 0 ax ~ vertebral column
j_larynx j 0 ax ~ laryngeal
j_ribs j 0 ax ~ thoracic joints
j_foot j 0 - ~ lower limb
''',
'lymphoid':r'''
thymus o 0 ax ~ thymus
spleen o 0 ax ~ ^spleen
tonsil o 0 ax ~ tonsil
ln_chest l 0 ax ~ thoracic lymph
ln_belly l 0 ax ~ abdominal lymph
ln_pelvis l 0 pelvis ~ pelvic lymph
ln_leg l 0 - ~ lower limb
ln_arm l 0 - ~ upper limb
ln_neck l 0 ax ~ of neck
ln_head l 0 ax_head ~ of head
''','regions':'','insertions':''}
import re
def parse():
    o={}
    for sy,t in RULES.items():
        o[sy]=[]
        for ln in t.strip().split('\n'):
            if not ln: continue
            h,rx=ln.split(' ~ ',1); h=h.split(); o[sy].append((h[0],h[1],int(h[2]),h[3].replace('_',' '),h[4] if len(h)>4 else None,re.compile(rx)))
    return o
FIX=[(r'^\((.*)\)$',r'\1'),(r'\*',''),(r'^Lat_Fis-ant-Horizont','Lateral sulcus, anterior horizontal part'),(r'^Lat_Fis-ant-Vertical','Lateral sulcus, anterior vertical part'),(r'^Lat_Fis-post','Lateral sulcus, posterior part'),(r'^Sulcus interm_prim-Jensen','Intermediate sulcus of Jensen'),(r'^\?+$','Unnamed coronary vein'),(r'^\?x$','Branch of the artery of pterygoid canal'),(r'of left atrioventricular valve','of left atrioventricular (mitral) valve'),(r'of right atrioventricular valve','of right atrioventricular (tricuspid) valve'),(r"^Inferior vein of left ventricle \(.*",'Posterior vein of left ventricle'),(r'Bucinator','Buccinator'),(r'first finger of foot','big toe'),(r'second finger of foot','second toe'),(r'third finger of foot','third toe'),(r'fourth finger of foot','fourth toe'),(r'fifth finger of foot','little toe'),(r'first finger of hand','thumb'),(r'second finger of hand','index finger'),(r'third finger of hand','middle finger'),(r'fourth finger of hand','ring finger'),(r'fifth finger of hand','little finger'),(r' tooth$',''),(r'^Jejunum$','Jejunum and ileum'),(r'Oesophagus','Esophagus'),(r'^White matter of spinal cord$','Spinal cord'),(r'^(Anterior|Posterior) horn of spinal cord$',r'\1 horn of spinal cord (grey matter)'),(r'^Tendon sheath - abd.*','Tendon sheath of abductor pollicis longus and extensor pollicis brevis'),(r'\.$',''),(r"'$",''),(r' \((inferior part|Superior part)\)',lambda m:', '+m[1].lower()),(r'^Hip bone$','Hip bone (ilium, ischium and pubis)'),(r'\s+',' '),(r'\bdigit of hand','the fingers')]
def pretty(n):
    for a,b in FIX: n=re.sub(a,b,n)
    n=re.sub(r'\b(left|right) (?!(coronary leaflet|semilunar|atri|ventri|anterior|medial|posterior|colic|gastr))','',n,flags=re.I) if not re.search(r'atri|ventri|leaflet|coronary|lobe|colic|gastr|segment',n) else n
    return re.sub(' +',' ',n).strip().replace('  ',' ')[:1].upper()+re.sub(' +',' ',n).strip()[1:]
def pick(R,sy,t):
    ven='venous system' in t
    for r in R[sy]:
        if sy=='cardiovascular' and r[0]!='x' and r[0].startswith('v_')!=ven: continue
        if r[5].search(t): return r
if __name__=='__main__':
    from zl import *
    import collections,sys
    R=parse(); G=collections.defaultdict(list); bad=[]
    for s in m['structures']:
        if not s.get('meshes') or s['system'] in('regions','insertions'): continue
        path=[nm(s['id'])]; q=s
        while q.get('parent') in S: q=S[q['parent']]; path.append(nm(q['id']))
        t=' > '.join(path).lower()
        r=pick(R,s['system'],t)
        if not r: bad.append(t); continue
        G[r[0]].append((pretty(nm(s['id'])),s.get('side')))
    print('UNMATCHED',len(bad),*bad[:60],sep='\n  ')
    for k,v in G.items(): print(k,len(v),'; '.join(dict.fromkeys(a for a,_ in v))[:900])
