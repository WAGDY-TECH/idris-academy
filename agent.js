const stations=[
{t:'حدد هدف الوكيل',p:'الوكيل الناجح له مهمة واحدة واضحة ونتيجة يمكن الحكم عليها. لا تبدأ بـ«اعمل لي كل شيء».',task:'اكتب جملة واحدة: الوكيل يساعد [من؟] في [مهمة محددة] حتى يحصل على [نتيجة قابلة للقياس].'},
{t:'فكك المهمة ومعايير القبول',p:'قسّم العمل لخطوات صغيرة، وحدد شكل النجاح قبل التنفيذ: ماذا يجب أن يظهر؟ وما الذي يمنع قبوله؟',task:'اكتب 3 إلى 5 خطوات، وتحت كل خطوة شرط قبول واحد يمكن اختباره.'},
{t:'اكتب مواصفة لا برومبت عشوائي',p:'المواصفة تشمل الهدف والمدخلات والمخرجات والقواعد والأمثلة وطريقة التعامل مع النقص والخطأ.',task:'استخدم منشئ المواصفة أسفل الصفحة، وراجع كل خانة قبل نسخها.'},
{t:'اعمل Skill للوكيل',p:'المهارة ملف تعليمات يعتمد عليه الوكيل كل مرة: متى يستخدمها، خطواتها، قواعدها، وأمثلتها الجيدة والسيئة.',task:'حوّل خطواتك المتكررة إلى ملف SKILL.md قصير وواضح، بلا حشو.'},
{t:'الأدوات والصلاحيات بأقل قدر',p:'كل صلاحية زائدة مخاطرة زائدة. القراءة غير الكتابة، والإرسال والنشر والدفع والحذف تحتاج موافقة بشرية.',task:'اكتب ما يستطيع الوكيل فعله وحده، وما يجب أن يتوقف عنده ويسألك.'},
{t:'اختبر قبل ما تثق',p:'جرّب الحالة العادية، والناقصة، والخاطئة، والحدّية. نجاح مرة واحدة لا يعني أن الوكيل موثوق.',task:'جهّز 5 حالات اختبار على الأقل، وسجّل النتيجة المتوقعة قبل التجربة.'},
{t:'مشروع أخير لمهنة حقيقية',p:'اختر مشكلة صغيرة من مهنة تعرفها، وابنِ وكيلاً واحداً لها، ثم قيّم النتيجة والتكلفة ووقت المراجعة.',task:'سلّم مواصفة الوكيل ونتائج اختباره وقائمة أخطائه، لا لقطة شاشة فقط.'}
];
const quiz=[
{q:'ما أول خطوة صحيحة لبناء وكيل؟',o:['إعطاؤه كل الصلاحيات','تحديد مهمة ونتيجة قابلة للقياس','اختيار أغلى نموذج'],a:1},
{q:'ما وظيفة ملف Skill؟',o:['تعليمات ثابتة لطريقة تنفيذ مهمة','كلمة مرور للوكيل','بديل عن الاختبار'],a:0},
{q:'متى يجب أن يتوقف الوكيل ويسأل؟',o:['عند كل خطوة بسيطة','قبل الإرسال أو الدفع أو الحذف أو عند نقص معلومة أساسية','لا يتوقف أبداً'],a:1},
{q:'اختبار وكيل موثوق يشمل:',o:['حالة عادية واحدة','حالات عادية وناقصة وخاطئة وحدّية','رأي صديق فقط'],a:1},
{q:'إذا نجح الوكيل مرة واحدة:',o:['نثق فيه نهائياً','نختبره أكثر ونسجل أخطاءه','نزيد صلاحياته فوراً'],a:1}
];
const finalItems=['الهدف والمستخدم والنتيجة مكتوبون بوضوح','المدخلات والمخرجات ومعايير القبول محددة','الصلاحيات أقل ما يكفي، والخطوات الحساسة بموافقة بشرية','اختبرت حالات عادية وناقصة وخاطئة وحدّية','سجلت الأخطاء ووقت المراجعة والتكلفة التقريبية','عندي نسخة احتياطية من المواصفة والمهارة'];
const key='idris-agent-path-v1';
let state={done:[],checks:[],quiz:null,fields:{}};
try{state={...state,...JSON.parse(localStorage.getItem(key)||'{}')}}catch(e){}
const $=id=>document.getElementById(id);
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(e){}}
function renderStations(){
 $('stations').innerHTML=stations.map((s,i)=>`<details class="station ${state.done.includes(i)?'done':''}" ${i===0?'open':''}>
 <summary><span class="num">${i+1}</span><span class="station-title">${s.t}</span><span class="station-state">${state.done.includes(i)?'تمت':'ابدأ'}</span></summary>
 <div class="station-body"><p>${s.p}</p><div class="task"><b>مهمتك:</b> ${s.task}</div>
 <label class="check"><input type="checkbox" data-station="${i}" ${state.done.includes(i)?'checked':''}><span>نفذت مهمة هذه المحطة</span></label></div></details>`).join('');
 document.querySelectorAll('[data-station]').forEach(c=>c.addEventListener('change',()=>{
  const i=+c.dataset.station;
  state.done=c.checked?[...new Set([...state.done,i])]:state.done.filter(x=>x!==i);
  save();renderStations();updateProgress();
 }));
}
function renderQuiz(){
 $('quizForm').innerHTML=quiz.map((x,i)=>`<fieldset class="question"><legend>${i+1}. ${x.q}</legend>${x.o.map((o,j)=>`<label class="option"><input type="radio" name="q${i}" value="${j}"><span>${o}</span></label>`).join('')}</fieldset>`).join('');
}
function renderFinal(){
 $('finalChecks').innerHTML=finalItems.map((x,i)=>`<label class="check"><input type="checkbox" data-final="${i}" ${state.checks.includes(i)?'checked':''}><span>${x}</span></label>`).join('');
 document.querySelectorAll('[data-final]').forEach(c=>c.addEventListener('change',()=>{
  const i=+c.dataset.final;
  state.checks=c.checked?[...new Set([...state.checks,i])]:state.checks.filter(x=>x!==i);
  save();updateProgress();
 }));
}
const fields=['fProfession','fGoal','fInputs','fOutput','fTools','fLimits','fTests'];
function val(id,fallback){return ($(id).value||'').trim()||fallback}
function buildSpec(){
 const spec=`# مواصفة وكيل: ${val('fGoal','[اكتب هدف الوكيل]')}

## المجال
${val('fProfession','[اكتب المهنة أو المجال]')}

## الهدف
${val('fGoal','[نتيجة واحدة واضحة وقابلة للقياس]')}

## المدخلات
${val('fInputs','[ما الذي سيستلمه الوكيل؟]')}

## النتيجة المطلوبة
${val('fOutput','[شكل المخرجات ومعايير قبولها]')}

## الأدوات المسموحة
${val('fTools','[أقل أدوات تكفي للمهمة]')}

## الحدود والصلاحيات
${val('fLimits','[ما الممنوع؟ ومتى يتوقف الوكيل ويسأل؟]')}
- لا ترسل أو تنشر أو تدفع أو تحذف دون موافقة بشرية صريحة.
- إذا نقصت معلومة أساسية، اسأل سؤالاً واحداً محدداً بدل التخمين.
- لا تخترع أسعاراً أو بيانات غير موجودة في المدخلات.

## خطوات التنفيذ
1. افهم الهدف وتحقق من اكتمال المدخلات.
2. نفّذ بأقل صلاحيات ممكنة.
3. راجع النتيجة مقابل معايير القبول.
4. اعرض النتيجة مع أي نقص أو مخاطرة بوضوح.

## حالات الاختبار
${val('fTests','[حالة عادية، ناقصة، خاطئة، حدّية]')}

## تقرير التسليم
- ما تم تنفيذه
- نتائج الاختبار
- الأخطاء أو الحدود المتبقية
- ما يحتاج موافقة بشرية`;
 $('specOut').value=spec;
 fields.forEach(id=>state.fields[id]=$(id).value);save();
}
function updateProgress(){
 const n=state.done.length,pct=Math.round(n/stations.length*100);
 $('progressText').textContent=`أنجزت ${n} من ${stations.length} محطات`;
 $('progressPct').textContent=pct+'%';$('progressFill').style.width=pct+'%';
 $('finalResult').textContent=state.checks.length===finalItems.length?'قائمة الجاهزية كاملة. مشروعك جاهز للمراجعة والتجربة الحقيقية.':`أكملت ${state.checks.length} من ${finalItems.length} في قائمة الجاهزية.`;
 const src=new URLSearchParams(location.search).get('src')||'agent-path';
 const quizText=state.quiz===null?'لم أكمل الاختبار بعد':`نتيجتي في الاختبار ${state.quiz} من ${quiz.length}`;
 const msg=`أهلاً، أنا أتعلم في أكاديمية إدريس وأكملت ${n} من ${stations.length} محطات في مسار «وكيل AI عملي». ${quizText}. عايز أكمل وأعرف خطوة الاشتراك. المصدر: ${src}`;
 $('whatsappBtn').href='https://wa.me/966543769043?text='+encodeURIComponent(msg);
}
$('quizBtn').addEventListener('click',()=>{
 let score=0,answered=0;
 quiz.forEach((x,i)=>{const picked=document.querySelector(`input[name=q${i}]:checked`);if(picked){answered++;if(+picked.value===x.a)score++}});
 if(answered<quiz.length){$('quizResult').textContent=`جاوب على كل الأسئلة الأول: أكملت ${answered} من ${quiz.length}.`;return}
 state.quiz=score;save();updateProgress();
 $('quizResult').textContent=score===quiz.length?'ممتاز: 5 من 5. انت جاهز تبني مشروعك الأخير.':`نتيجتك ${score} من ${quiz.length}. راجع المحطات اللي غلطت فيها وحاول تاني.`;
});
fields.forEach(id=>{$(id).value=state.fields[id]||'';$(id).addEventListener('input',buildSpec)});
$('copyBtn').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText($('specOut').value);$('copyResult').textContent='اتنسخت المواصفة. الصقها للوكيل أو احفظها في ملف.'}
 catch(e){$('specOut').select();document.execCommand('copy');$('copyResult').textContent='اتنسخت المواصفة.'}
});
$('downloadBtn').addEventListener('click',()=>{
 const blob=new Blob([$('specOut').value],{type:'text/markdown;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='agent-spec.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 $('copyResult').textContent='نزل ملف agent-spec.md.';
});
renderStations();renderQuiz();renderFinal();buildSpec();updateProgress();
if(state.quiz!==null)$('quizResult').textContent=`نتيجتك المحفوظة ${state.quiz} من ${quiz.length}.`;
