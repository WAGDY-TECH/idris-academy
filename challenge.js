(function(){
"use strict";
var ACADEMY_URL = "https://wagdy-tech.github.io/idris-academy/";
var WHATSAPP_NUMBER = "966543769043";
var KEY_QUIZ = "idris14.quiz.v1";
var KEY_DAYS = "idris14.days.v1";
var KEY_SRC  = "idris14.src.v1";

function $(id){ return document.getElementById(id); }
function storeGet(key){
  try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
  catch(e){ return null; }
}
function storeSet(key, value){
  try { localStorage.setItem(key, JSON.stringify(value)); } catch(e){}
}

/* ---- مصدر الزيارة ?src= ---- */
var src = "";
try {
  var params = new URLSearchParams(window.location.search);
  var rawSrc = params.get("src") || "";
  src = rawSrc.replace(/[<>\n\r]/g, "").trim().slice(0, 60);
  if (src) storeSet(KEY_SRC, src);
  else src = storeGet(KEY_SRC) || "";
} catch(e){ src = storeGet(KEY_SRC) || ""; }

/* ---- بيانات الاختبار ---- */
var QUESTIONS = [
  { area:"HTML", text:"أي وسم يُستخدم لصنع العنوان الرئيسي في الصفحة؟",
    options:["<code>&lt;h1&gt;</code>","<code>&lt;p&gt;</code>","<code>&lt;div&gt;</code>","<code>&lt;span&gt;</code>"], correct:0 },
  { area:"HTML", text:"إزاي تعمل رابط يفتح صفحة تانية؟",
    options:["<code>&lt;link&gt;</code> لوحده","<code>&lt;a href=\"...\"&gt;</code>","<code>&lt;url&gt;</code>","<code>&lt;href&gt;</code>"], correct:1 },
  { area:"CSS", text:"أي خاصية في CSS بتغيّر لون النص؟",
    options:["<code>background</code>","<code>font-color</code>","<code>color</code>","<code>text-style</code>"], correct:2 },
  { area:"CSS", text:"عايز ترتّب بطاقات جنب بعض وتوسّطها. أنسب بداية؟",
    options:["<code>float</code> لكل بطاقة","<code>display:flex</code> مع <code>justify-content:center</code>","تكبير الخط","<code>position:fixed</code>"], correct:1 },
  { area:"JavaScript", text:"إزاي تعرّف متغير في JavaScript الحديثة؟",
    options:["<code>var-name</code>","<code>let name</code>","<code>dim name</code>","<code>name :=</code>"], correct:1 },
  { area:"JavaScript", text:"عايز كود يشتغل لما المستخدم يضغط زر. تستخدم إيه؟",
    options:["<code>addEventListener('click', ...)</code>","<code>onpress</code>","<code>click()</code> في CSS","<code>&lt;button&gt;</code> لوحده يكفي"], correct:0 },
  { area:"استخدام AI", text:"أي طلب للذكاء الاصطناعي هيديك نتيجة أفضل لبناء قسم في موقعك؟",
    options:["«اعمل لي موقع»","«اكتب أي كود»","«اعمل قسم أسعار بـHTML وCSS، متجاوب مع الهاتف، 3 بطاقات، واشرح كل جزء»","«انسخ موقع مشهور»"], correct:2 },
  { area:"استخدام AI", text:"الذكاء الاصطناعي ادّاك كود ومشتغلش. أفضل خطوة؟",
    options:["تسيبه وتوقف","تقرأ رسالة الخطأ وتبعتها له وتطلب إصلاحها وتجرّب بنفسك","تنشره زي ما هو","تغيّر المتصفح"], correct:1 }
];

var LEVELS = [
  { min:0, name:"مبتدئ تمامًا", startDay:1,
    reco:"ابدأ من اليوم 1 وامشِ بالترتيب. الدروس المجانية في HTML هتكفيك لأول أيام التحدي، وكل يوم هيبني على اللي قبله." },
  { min:4, name:"عندك أساس", startDay:4,
    reco:"راجع أيام 1 إلى 3 بسرعة للتأكد من الأساس، وابدأ فعليًا من اليوم 4 (ألوان وخطوط CSS)، وركّز وقتك على التطبيق." },
  { min:7, name:"جاهز للتطبيق", startDay:8,
    reco:"عدّي على أيام 1 إلى 7 كمراجعة سريعة، وابدأ فعليًا من اليوم 8 (JavaScript)، وخلّي تركيزك على المشروع والإطلاق في آخر أيام التحدي." }
];
function levelFor(score){
  var lvl = LEVELS[0];
  LEVELS.forEach(function(l){ if (score >= l.min) lvl = l; });
  return lvl;
}

/* ---- حالة الاختبار ---- */
var quizState = { step:0, answers:new Array(QUESTIONS.length).fill(null) };
var savedQuiz = storeGet(KEY_QUIZ);

function renderQuestion(){
  var q = QUESTIONS[quizState.step];
  $("quiz-progress").setAttribute("aria-valuenow", String(quizState.step));
  $("quiz-progress-fill").style.width = (quizState.step / QUESTIONS.length * 100) + "%";
  $("quiz-step-label").textContent = "السؤال " + (quizState.step + 1) + " من " + QUESTIONS.length;
  $("quiz-area-label").textContent = q.area;
  $("q-area").textContent = q.area;
  $("q-text").innerHTML = q.text;
  var box = $("q-options");
  box.innerHTML = "";
  q.options.forEach(function(opt, i){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "opt";
    b.setAttribute("aria-pressed", quizState.answers[quizState.step] === i ? "true" : "false");
    b.innerHTML = '<span class="mark" aria-hidden="true"><svg class="icon"><use href="#i-check"/></svg></span><span>' + opt + "</span>";
    b.addEventListener("click", function(){
      quizState.answers[quizState.step] = i;
      Array.prototype.forEach.call(box.children, function(c, j){
        c.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
      $("quiz-next").disabled = false;
    });
    box.appendChild(b);
  });
  $("quiz-back").disabled = quizState.step === 0;
  $("quiz-next").disabled = quizState.answers[quizState.step] === null;
  $("quiz-next").firstChild.textContent = quizState.step === QUESTIONS.length - 1 ? "شوف النتيجة" : "التالي";
}

function finishQuiz(){
  var score = 0;
  var areas = {};
  QUESTIONS.forEach(function(q, i){
    if (!areas[q.area]) areas[q.area] = { got:0, total:0 };
    areas[q.area].total++;
    if (quizState.answers[i] === q.correct){ score++; areas[q.area].got++; }
  });
  var lvl = levelFor(score);
  savedQuiz = { answers: quizState.answers.slice(), score: score, level: lvl.name,
                startDay: lvl.startDay, areas: areas, ts: Date.now() };
  storeSet(KEY_QUIZ, savedQuiz);
  showResult();
  updateWhatsApp();
}

function showResult(){
  if (!savedQuiz) return;
  $("quiz-intro").hidden = true;
  $("quiz-play").hidden = true;
  $("quiz-result").hidden = false;
  $("result-level").textContent = savedQuiz.level;
  $("result-score").textContent = savedQuiz.score + " من " + QUESTIONS.length;
  var chips = $("result-areas");
  chips.innerHTML = "";
  Object.keys(savedQuiz.areas || {}).forEach(function(area){
    var a = savedQuiz.areas[area];
    var s = document.createElement("span");
    s.className = "area-chip";
    s.innerHTML = area + ": <b>" + a.got + "/" + a.total + "</b>";
    chips.appendChild(s);
  });
  var lvl = levelFor(savedQuiz.score);
  $("result-reco").innerHTML = "<b>نقطة بدايتك المقترحة: اليوم " + lvl.startDay + ".</b> " + lvl.reco;
}

$("quiz-start").addEventListener("click", function(){
  quizState = { step:0, answers:new Array(QUESTIONS.length).fill(null) };
  $("quiz-intro").hidden = true;
  $("quiz-result").hidden = true;
  $("quiz-play").hidden = false;
  renderQuestion();
  var first = $("q-options").querySelector(".opt");
  if (first) first.focus();
});
$("quiz-back").addEventListener("click", function(){
  if (quizState.step > 0){ quizState.step--; renderQuestion(); }
});
$("quiz-next").addEventListener("click", function(){
  if (quizState.answers[quizState.step] === null) return;
  if (quizState.step < QUESTIONS.length - 1){ quizState.step++; renderQuestion(); }
  else finishQuiz();
});
$("quiz-retake").addEventListener("click", function(){
  quizState = { step:0, answers:new Array(QUESTIONS.length).fill(null) };
  $("quiz-result").hidden = true;
  $("quiz-play").hidden = false;
  renderQuestion();
  var first = $("q-options").querySelector(".opt");
  if (first) first.focus();
});

/* ---- خطة 14 يوم ---- */
var DAYS = [
  { t:"فكرة الموقع وهيكله", task:"اختار فكرة صفحة واحدة (عنك، خدمة، أو منتج) واكتب أقسامها على ورقة أو ملف.", out:"مخطط أقسام واضح لموقعك.", ac:"ابدأ بدروس HTML في الأكاديمية" },
  { t:"أول صفحة HTML", task:"اعمل ملف صفحة فيه عنوان رئيسي وفقرات وقائمة بأقسام فكرتك.", out:"صفحة تفتح في المتصفح وتعرض محتواك.", ac:"HTML: الدروس 1 إلى 10 (مجانية)" },
  { t:"روابط وصور ونموذج", task:"ضيف رابطًا، وصورة بنص بديل alt، ونموذج تواصل شكلي (اسم ورسالة وزر).", out:"صفحة مكتملة المحتوى الأساسي.", ac:"HTML: الدروس 1 إلى 10 (مجانية)" },
  { t:"ألوان وخطوط CSS", task:"اختار لونين أساسيين وخطًا واضحًا، وطبّقهم على العناوين والنصوص والخلفية.", out:"هوية بصرية أولى لصفحتك.", ac:"CSS: الدروس 1 إلى 3 (مجانية)" },
  { t:"تخطيط Flexbox", task:"رتّب أقسامك وبطاقاتك بـFlexbox بدل ما تكون تحت بعض بشكل عشوائي.", out:"تخطيط مرن ومنظم.", ac:"موضوعات CSS في الأكاديمية" },
  { t:"تجاوب الهاتف", task:"ضيف قاعدة media query وجرّب الصفحة على عرض هاتف صغير، وصلّح أي قص أو زحمة.", out:"صفحة مريحة على الهاتف بدون تمرير أفقي.", ac:"موضوعات CSS في الأكاديمية" },
  { t:"تحسينات بصرية", task:"ظبط المسافات والحدود وظلًا خفيفًا وحالات hover وfocus للأزرار والروابط.", out:"واجهة أنضف وأسهل في الاستخدام.", ac:"موضوعات CSS في الأكاديمية" },
  { t:"أول JavaScript", task:"اعمل زرًا يغيّر نصًا أو لونًا في الصفحة عند الضغط عليه.", out:"أول تفاعل حقيقي في موقعك.", ac:"JavaScript: الدروس 1 إلى 3 (مجانية)" },
  { t:"قائمة تفاعلية", task:"ضيف خانة وزرًا يضيف عنصرًا لقائمة، وزر حذف لكل عنصر.", out:"تطبيق صغير شغال داخل صفحتك.", ac:"موضوعات JavaScript في الأكاديمية" },
  { t:"نموذج يتحقق ويرّد", task:"امنع إرسال النموذج وهو فاضي، واعرض رسالة نجاح واضحة عند الإرسال الصحيح.", out:"تجربة استخدام أوضح للزائر.", ac:"موضوعات JavaScript في الأكاديمية" },
  { t:"استخدام AI بذكاء", task:"اكتب طلبًا محددًا للذكاء الاصطناعي لتحسين قسم واحد، وراجع النتيجة وافهمها قبل ما تستخدمها.", out:"قسم محسّن بمساعدة AI وانت فاهم كوده.", ac:"موضوعات الذكاء الاصطناعي في الأكاديمية" },
  { t:"إصلاح ومراجعة", task:"افحص الروابط، النصوص البديلة للصور، تباين الألوان، وشكل الصفحة على الهاتف.", out:"قائمة أخطاء وصلّحتها بنفسك.", ac:"راجع دروس HTML وCSS في الأكاديمية" },
  { t:"تجهيز العرض", task:"اكتب عنوانًا ووصفًا لصفحتك، وجهّز لقطة شاشة ووصفًا قصيرًا للمشروع.", out:"مشروع جاهز يتعرض على الناس.", ac:"درس Pro الأول (مجاني)" },
  { t:"إطلاق وعرض", task:"شارك موقعك (رابط أو ملف) مع 3 أشخاص واطلب رأيًا محددًا، واكتب خطوتك الجاية.", out:"أول موقع لك منشور أو قابل للمشاركة.", ac:"كمّل مسارك في أكاديمية إدريس" }
];

var savedDays = storeGet(KEY_DAYS);
var daysDone = Array.isArray(savedDays) && savedDays.length === DAYS.length
  ? savedDays.map(Boolean) : new Array(DAYS.length).fill(false);

function doneCount(){ return daysDone.filter(Boolean).length; }

function renderDays(){
  var list = $("days-list");
  list.innerHTML = "";
  DAYS.forEach(function(d, i){
    var li = document.createElement("li");
    li.className = "day" + (daysDone[i] ? " done" : "");
    li.innerHTML =
      '<div class="day-num" aria-hidden="true">' + (daysDone[i]
        ? '<svg class="icon"><use href="#i-check"/></svg>' : (i + 1)) + "</div>" +
      '<div class="day-body">' +
        "<h3>اليوم " + (i + 1) + ": " + d.t + "</h3>" +
        "<p>" + d.task + "</p>" +
        '<p class="outcome"><b>النتيجة:</b> ' + d.out + "</p>" +
        '<p class="academy">في الأكاديمية: ' + d.ac + ' — <a href="' + ACADEMY_URL + '" target="_blank" rel="noopener">افتح الأكاديمية</a></p>' +
        '<button type="button" class="day-toggle" data-day="' + i + '" aria-pressed="' + daysDone[i] + '">' +
          '<svg class="icon icon-sm" aria-hidden="true"><use href="#i-check"/></svg>' +
          (daysDone[i] ? "مكتمل — اضغط للإلغاء" : "علّم اليوم كمكتمل") +
        "</button>" +
      "</div>";
    list.appendChild(li);
  });
  Array.prototype.forEach.call(list.querySelectorAll(".day-toggle"), function(btn){
    btn.addEventListener("click", function(){
      var i = Number(btn.getAttribute("data-day"));
      daysDone[i] = !daysDone[i];
      storeSet(KEY_DAYS, daysDone);
      renderDays();
      updateWhatsApp();
      var again = list.querySelector('[data-day="' + i + '"]');
      if (again) again.focus();
    });
  });
  var n = doneCount();
  $("plan-progress").setAttribute("aria-valuenow", String(n));
  $("plan-progress-fill").style.width = (n / DAYS.length * 100) + "%";
  $("plan-progress-label").textContent = "أنجزت " + n + " من 14 يوم";
  $("plan-progress-pct").textContent = Math.round(n / DAYS.length * 100) + "%";
  $("complete-banner").className = "complete-banner" + (n === DAYS.length ? " show" : "");
}

/* إعادة تعيين بتأكيد داخل الصفحة */
var resetArmed = false, resetTimer = null;
$("plan-reset").addEventListener("click", function(){
  if (!resetArmed){
    resetArmed = true;
    $("plan-reset-label").textContent = "متأكد؟ اضغط تاني لإعادة التعيين";
    $("plan-reset-cancel").hidden = false;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(disarmReset, 6000);
    return;
  }
  daysDone = new Array(DAYS.length).fill(false);
  storeSet(KEY_DAYS, daysDone);
  disarmReset();
  renderDays();
  updateWhatsApp();
});
$("plan-reset-cancel").addEventListener("click", disarmReset);
function disarmReset(){
  resetArmed = false;
  clearTimeout(resetTimer);
  $("plan-reset-label").textContent = "إعادة تعيين التقدم";
  $("plan-reset-cancel").hidden = true;
}

/* ---- ملخص وواتساب ---- */
function summaryText(forWhatsApp){
  var lines = [];
  if (forWhatsApp) lines.push("السلام عليكم، عايز أشترك في أكاديمية إدريس Pro.");
  lines.push("بدأت تحدي 14 يومًا لبناء أول موقع من أكاديمية إدريس.");
  if (savedQuiz){
    lines.push("نتيجة اختبار المستوى: " + savedQuiz.level + " (" + savedQuiz.score + " من " + QUESTIONS.length + ")، ونقطة البداية المقترحة: اليوم " + savedQuiz.startDay + ".");
  }
  lines.push("تقدمي في التحدي: " + doneCount() + " من 14 يوم.");
  if (src) lines.push("مصدر الزيارة: " + src);
  if (!forWhatsApp) lines.push("رابط الأكاديمية: " + ACADEMY_URL);
  return lines.join("\n");
}
function updateWhatsApp(){
  $("whatsapp-btn").href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(summaryText(true));
}

$("copy-summary").addEventListener("click", function(){
  var text = summaryText(false);
  var status = $("copy-status");
  function ok(){
    status.textContent = "اتنسخ الملخص. الصقه في أي مكان تحبه.";
    $("copy-fallback").className = "share-fallback";
  }
  function fail(){
    status.textContent = "";
    $("copy-fallback-text").value = text;
    $("copy-fallback").className = "share-fallback show";
    $("copy-fallback-text").focus();
    $("copy-fallback-text").select();
  }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(ok, function(){
      if (!legacyCopy(text)) fail(); else ok();
    });
  } else if (!legacyCopy(text)) fail(); else ok();
});
function legacyCopy(text){
  try {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var done = document.execCommand("copy");
    document.body.removeChild(ta);
    return done;
  } catch(e){ return false; }
}

/* ---- بدء ---- */
if (savedQuiz) showResult();
renderDays();
updateWhatsApp();
})();
