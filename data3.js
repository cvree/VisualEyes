// Body systems: which groups each one shows, and what the glands make.
const words=s=>new Set(s.split(' '));
const GLANDS='hypothalamus pituitary pineal thyroid parathyroid thymus adrenals pancreas ovaries testes'.split(' ');
const FEMALE=words('uterus ovaries uterine_tubes vagina breasts'),PRIVATE=words('uterus ovaries uterine_tubes vagina breasts repro testes');
const SYS={
endocrine:{name:'Endocrine',noun:'gland',say:'Glands that send hormones through the blood. They work with the nervous system to run growth, energy, stress and reproduction.',s:words(GLANDS.join(' '))},
digestive:{name:'Digestive',minor:words('teeth tongue bile_ducts appendix'),noun:'organ',say:'The path food takes from the mouth to the rectum, and the glands that help break it down.',s:words('teeth salivary tongue pharynx esophagus stomach small_int large_int appendix liver gallbladder bile_ducts pancreas')},
breathing:{name:'Respiratory',noun:'part',say:'The airway from the nose to the lungs, and the diaphragm that draws air in.',s:words('nose pharynx epiglottis larynx_c trachea lungs diaphragm')},
urinary:{name:'Urinary',noun:'part',say:'The kidneys filter the blood, and the rest carries, stores and releases urine.',s:words('kidneys ureters bladder urethra a_renal v_renal')},
heart_s:{name:'Heart',title:'The heart',noun:'part',say:'The pump, its valves, its own blood supply and the great vessels.',s:words('heart aorta a_coronary v_coronary a_pulmonary v_pulmonary v_cava_sup v_cava_inf')},
brain_s:{name:'Brain',title:'The brain',noun:'part',say:'The lobes and folds of the brain, with the deep structures and brainstem beneath them.',s:words('brain cerebellum brainstem deep_brain hypothalamus pituitary pineal')},
senses:{name:'Senses',title:'The senses',noun:'part',say:'The eyes, ears, nose and tongue, with the muscles that aim the eyes.',s:words('eyes eye_m lacrimal_app ear ossicles nose tongue')},
female:{name:'Reproductive, female',title:'Female reproductive system',noun:'organ',say:'The female organs, set in this model’s male pelvis, so their exact fit is approximate.',s:words('uterus ovaries uterine_tubes vagina breasts bladder')},
male:{name:'Reproductive, male',title:'Male reproductive system',noun:'organ',say:'The male organs and the ducts that carry sperm.',s:words('repro testes bladder urethra')}};
Object.keys(SYS).forEach(k=>SYS[k].s.forEach(s=>{if(!INFO[s]&&!/^(hypothalamus|testes|uterus|ovaries|uterine_tubes|vagina|breasts)$/.test(s))SYS[k].s.delete(s)}));

for(const[k,a]of Object.entries({
hypothalamus:['Hypothalamus','head','Deep in the brain, just above the pituitary','Links the brain to the hormones, and controls hunger, thirst, body heat and sleep','It weighs about 4 grams and runs the pituitary gland.','#d98f5c'],
testes:['Testes','hip','In the scrotum','Make sperm and testosterone','They hang outside the body because sperm form best a few degrees below body heat.','#e3b49c'],
uterus:['Uterus','hip','Between the bladder and the rectum','Holds and feeds a growing baby, and pushes it out at birth','It is about the size of a pear, and grows to the size of a watermelon in pregnancy.','#d9757c'],
ovaries:['Ovaries','hip','Either side of the uterus','Release eggs and make estrogen and progesterone','A baby girl is born with all the egg cells she will ever have.','#f0c9a4'],
uterine_tubes:['Uterine tubes','hip','From the uterus toward each ovary','Catch the egg and carry it to the uterus','Fertilization usually happens here. They are also called fallopian tubes.','#e59a8e'],
vagina:['Vagina','hip','Below the uterus, behind the bladder and urethra','Passage from the uterus to the outside, and the birth canal','Its lining stays acidic, which helps keep infections out.','#cf7f86'],
breasts:['Mammary glands','chest','On the front of the chest, over pectoralis major','Make milk after childbirth','Each has 15 to 20 lobes that drain to the nipple. Only the gland is drawn, not the fat around it.','#e8b7a6']
})){INFO[k]={id:k,kind:'o',name:a[0],region:a[1],where:a[2],does:a[3],fact:a[4]};ORGAN_COLOR[k]=a[5]}
INFO.repro.does='Carry, feed and deliver sperm';INFO.repro.where='From the scrotum up into the pelvis';

// Hormones: [name, what it does]
const HORMONES={
hypothalamus:[['Releasing hormones','Tell the pituitary when to act'],['Oxytocin and ADH','Made here, then stored in the back of the pituitary']],
pituitary:[['Growth hormone','Growth of bone and muscle'],['TSH','Switches on the thyroid'],['ACTH','Makes the adrenals release cortisol'],['FSH and LH','Run the ovaries and testes'],['Prolactin','Milk production'],['ADH','Holds on to water in the kidneys'],['Oxytocin','Contractions in birth, and milk release']],
pineal:[['Melatonin','Tells the body that it is night']],
thyroid:[['T3 and T4','Set how fast cells burn energy'],['Calcitonin','Lowers blood calcium a little']],
parathyroid:[['Parathyroid hormone','Raises blood calcium']],
thymus:[['Thymosins','Help T cells mature']],
adrenals:[['Cortisol','Stress, blood sugar and inflammation'],['Aldosterone','Keeps salt, which holds blood pressure up'],['Adrenaline','Fight or flight'],['Androgens','Weak sex hormones']],
pancreas:[['Insulin','Lowers blood sugar'],['Glucagon','Raises blood sugar']],
ovaries:[['Estrogen','Female development and the monthly cycle'],['Progesterone','Prepares and keeps the lining of the uterus']],
testes:[['Testosterone','Male development, muscle and sperm']],
kidneys:[['Erythropoietin','Tells bone marrow to make red blood cells'],['Renin','Starts the chain that raises blood pressure']],
heart:[['ANP','Lowers blood pressure by shedding salt']],
stomach:[['Gastrin','Turns on stomach acid'],['Ghrelin','Makes you hungry']]};
// one fair question each: [gland, question]
const HORMONE_Q=[['pituitary','Which gland makes growth hormone?'],['pituitary','Which gland releases TSH, which switches on the thyroid?'],['pituitary','Which gland releases FSH and LH?'],['hypothalamus','Which part of the brain controls the pituitary?'],['pineal','Which gland makes melatonin?'],['thyroid','Which gland sets how fast your cells burn energy?'],['thyroid','Which gland needs iodine to make T3 and T4?'],['parathyroid','Which glands raise the calcium in your blood?'],['thymus','Where do T cells mature?'],['adrenals','Which glands make cortisol?'],['adrenals','Which glands release adrenaline?'],['adrenals','Which glands make aldosterone, which keeps salt in the body?'],['pancreas','Which gland makes insulin?'],['pancreas','Which gland makes glucagon, which raises blood sugar?'],['ovaries','Which glands make most of the estrogen?'],['ovaries','Which glands make progesterone?'],['testes','Which glands make most of the testosterone?']];

LESSONS.push(
{id:'glands',name:'Your hormone glands',sub:'What each gland makes, from head to pelvis',view:'endocrine',frame:'Waist up',steps:[
 ['hypothalamus','It starts in the brain. The hypothalamus watches your blood and decides which hormones you need.','look'],
 ['pituitary','It gives orders to the pituitary, a pea-sized gland that controls most of the others.','look'],
 ['pineal','The pineal gland makes melatonin when it gets dark, so you feel sleepy.','look'],
 ['thyroid','The thyroid wraps the front of your windpipe, below the Adam’s apple. It sets how fast you burn energy.','touch'],
 ['parathyroid','Four tiny parathyroids sit behind it. They keep blood calcium up.','look'],
 ['thymus','The thymus trains T cells. It is large in children and shrinks with age.','look'],
 ['adrenals','The adrenals sit on the kidneys. They make cortisol for stress and adrenaline for danger.','look'],
 ['pancreas','The pancreas makes insulin to lower blood sugar and glucagon to raise it.','look']]},
{id:'meal',name:'Follow a meal',sub:'From the first bite to the large intestine',view:'digestive',frame:'Waist up',steps:[
 ['teeth','Teeth cut and grind each bite.','look'],
 ['salivary','Salivary glands wet it and start breaking down starch.','look'],
 ['esophagus','The esophagus squeezes it down to the stomach in under ten seconds.','look'],
 ['stomach','The stomach churns it with acid. Touch your upper left belly.','touch'],
 ['liver','The liver makes bile, which breaks up fat.','touch'],
 ['gallbladder','The gallbladder stores that bile until you eat.','look'],
 ['pancreas','The pancreas adds enzymes for protein, fat and starch.','look'],
 ['small_int','The small intestine takes in almost all the nutrients.','touch'],
 ['large_int','The large intestine takes back water. What is left moves on to the rectum.','look']]},
{id:'breath',name:'Follow a breath',sub:'From the nose to the lungs',view:'breathing',frame:'Head and shoulders',steps:[
 ['larynx_c','Air passes the larynx, your voice box. Hum and feel it buzz.','look'],
 ['epiglottis','The epiglottis folds down when you swallow, to keep food out.','look'],
 ['trachea','The trachea is held open by rings of cartilage. It splits again and again inside the lungs.','look'],
 ['lungs','The lungs pass oxygen into the blood. Together they hold about six litres.','touch'],
 ['diaphragm','The diaphragm pulls down to draw air in. Take a deep breath and feel your belly rise.','look']]});
