// Geometry shared by the live SVG and the stand-alone local PDF.
// All inputs are local integer scores. No assets, network or persistence.
export const AREAS = [
  { key: "career", label: "Career", short: "Career", hint: "Work, purpose, contribution", color: "#E5279A" },
  { key: "finances", label: "Finances", short: "Finances", hint: "Income, savings, security", color: "#A5199B" },
  { key: "health", label: "Health", short: "Health", hint: "Body, sleep, energy", color: "#9C78D5" },
  { key: "family_friends", label: "Family & Friends", short: "Family & Friends", hint: "Close relationships", color: "#AEB5E8" },
  { key: "romance", label: "Romance", short: "Romance", hint: "Love & intimacy", color: "#F5A55E" },
  { key: "personal_growth", label: "Personal Growth", short: "Growth", hint: "Learning, self-awareness", color: "#75E8D5" },
  { key: "fun_recreation", label: "Fun & Recreation", short: "Fun & Rest", hint: "Play, hobbies, rest", color: "#00CEE5" },
  { key: "physical_environment", label: "Environment", short: "Environment", hint: "Home, space, surroundings", color: "#100850" },
] as const;
export type AreaKey = (typeof AREAS)[number]["key"];
export type Scores = Record<AreaKey, number>;
export const emptyScores = (): Scores => Object.fromEntries(AREAS.map(a => [a.key, 5])) as Scores;
export const averageScore = (scores: Scores) => (AREAS.reduce((sum,a) => sum + scores[a.key],0) / AREAS.length).toFixed(1);
export const centerAngle = (i: number) => (-90 + i * 45) * Math.PI / 180;
const polar = (cx: number, cy: number, r: number, angle: number) => [cx + Math.cos(angle)*r, cy + Math.sin(angle)*r];
export function petalPoints(i: number, value: number, cx: number, cy: number, inner: number, outer: number) {
  const a = centerAngle(i), half = 20 * Math.PI / 180;
  const r = inner + (outer-inner)*value/10;
  return Array.from({length: 19},(_,j)=>polar(cx,cy,r,a-half+2*half*j/18))
    .concat(Array.from({length: 19},(_,j)=>polar(cx,cy,inner,a+half-2*half*j/18)));
}
export function ringPoints(i:number, value:number, cx:number,cy:number,inner:number,outer:number) {
  const a=centerAngle(i),half=20*Math.PI/180,r=inner+(outer-inner)*value/10;
  return Array.from({length:19},(_,j)=>polar(cx,cy,r,a-half+2*half*j/18));
}
export function labelPoint(i:number,cx:number,cy:number,r:number) { return polar(cx,cy,r,centerAngle(i)); }

export type WheelLocale = "en" | "fr" | "ar";
type AreaCopy = { label: string; short: string; hint: string };
type WheelCopy = {
  kicker:string; title:string; intro:string; home:string; discreet:string; today:string; petals:string;
  average:string; avgLabel:string; judgment:string; rate:string; download:string; reset:string; printable:string;
  error:string; privacyTitle:string; privacy:string; disclaimer:string; language:string; outOf:string;
  pdfTitle:string; pdfSubtitle:string; reflection:string; ratingScale:string; pdfPrivacy:string; pdfKeep:string; date:string;
  areas: Record<AreaKey,AreaCopy>;
};
export const WHEEL_COPY: Record<WheelLocale,WheelCopy> = {
  en:{
    kicker:"Private self check-in", title:"Wheel of Life",
    intro:"Eight colors, eight life areas, one moment for you. Rate each area from 1 to 10. Adjust the starting values of 5 and watch your wheel grow.",
    home:"← Home", discreet:"Private by design: no account, saving or submission of your answers.",
    today:"Today’s wheel", petals:"Each colored petal extends to your rating.", average:"Average", avgLabel:"AVERAGE / 10",
    judgment:"Your numbers, not a judgment.", rate:"Rate your eight areas", download:"Download PDF", reset:"Reset values",
    printable:"A printable, one-page personal copy.", error:"Download failed. Please try again.",
    privacyTitle:"Your answers stay on this device.",
    privacy:"No account, notes, saved history or submission. Your answers live only in this page's memory; use Reset values or refresh to clear them. Closing the tab discards them. Download the PDF only if you want to keep a local copy. Standard website access is separate from your answers.",
    disclaimer:"This is an informational self-reflection tool, not a diagnosis or clinical assessment. Please do not send health information through general contact forms.",
    language:"Language", outOf:"out of", pdfTitle:"My Wheel of Life", pdfSubtitle:"Eight life areas. A moment to reflect, not a diagnosis.",
    reflection:"Your reflection", ratingScale:"Each value is your own rating from 1 to 10.",
    pdfPrivacy:"Private self-reflection. Your answers were generated on this device only.",
    pdfKeep:"Keep this copy somewhere private if you choose to save or share it.", date:"Date",
    areas:Object.fromEntries(AREAS.map(a=>[a.key,{label:a.label,short:a.short,hint:a.hint}])) as Record<AreaKey,AreaCopy>,
  },
  fr:{
    kicker:"Bilan personnel confidentiel",title:"Roue de la vie",
    intro:"Huit couleurs, huit domaines de vie, un moment pour vous. Évaluez chaque domaine de 1 à 10. Ajustez les valeurs initiales de 5 et voyez votre roue évoluer.",
    home:"← Accueil",discreet:"Confidentiel par conception : aucun compte, enregistrement ni envoi de vos réponses.",
    today:"Ma roue aujourd’hui",petals:"Chaque pétale coloré s’étend selon votre note.",average:"Moyenne",avgLabel:"MOYENNE / 10",
    judgment:"Vos notes, sans jugement.",rate:"Évaluez vos huit domaines",download:"Télécharger le PDF",reset:"Réinitialiser",
    printable:"Une page personnelle à imprimer.",error:"Le téléchargement a échoué. Veuillez réessayer.",
    privacyTitle:"Vos réponses restent sur cet appareil.",
    privacy:"Aucun compte, aucune note libre, aucun historique ni envoi. Vos réponses restent uniquement dans la mémoire de cette page ; réinitialisez les valeurs ou actualisez la page pour les effacer. Fermer l’onglet les efface. Téléchargez le PDF uniquement si vous souhaitez en conserver une copie locale. L’accès habituel au site est distinct de vos réponses.",
    disclaimer:"Cet outil est destiné à la réflexion personnelle et à l’information ; il ne constitue ni un diagnostic ni une évaluation clinique. N’envoyez pas de données de santé via les formulaires de contact généraux.",
    language:"Langue",outOf:"sur",pdfTitle:"Ma roue de la vie",pdfSubtitle:"Huit domaines de vie. Un moment de réflexion, sans diagnostic.",
    reflection:"Votre réflexion",ratingScale:"Chaque valeur correspond à votre propre note de 1 à 10.",
    pdfPrivacy:"Réflexion personnelle confidentielle. Vos réponses ont été générées sur cet appareil.",
    pdfKeep:"Conservez cette copie dans un endroit privé si vous souhaitez la garder ou la partager.",date:"Date",
    areas:{
      career:{label:"Carrière",short:"Carrière",hint:"Travail, sens, contribution"},
      finances:{label:"Finances",short:"Finances",hint:"Revenus, épargne, sécurité"},
      health:{label:"Santé",short:"Santé",hint:"Corps, sommeil, énergie"},
      family_friends:{label:"Famille et amis",short:"Famille et amis",hint:"Relations proches"},
      romance:{label:"Vie amoureuse",short:"Amour",hint:"Amour et intimité"},
      personal_growth:{label:"Développement personnel",short:"Évolution",hint:"Apprentissage, conscience de soi"},
      fun_recreation:{label:"Loisirs et détente",short:"Loisirs",hint:"Jeu, activités, repos"},
      physical_environment:{label:"Environnement",short:"Cadre de vie",hint:"Logement, espace, entourage"},
    },
  },
  ar:{
    kicker:"مراجعة ذاتية خاصة",title:"عجلة الحياة",
    intro:"ثمانية ألوان، وثمانية مجالات للحياة، ولحظة مخصصة لك. قيّم كل مجال من 1 إلى 10. عدّل القيم الأولية البالغة 5 وشاهد عجلتك تتغير.",
    home:"الرئيسية →",discreet:"خصوصيتك أولاً: لا حساب ولا حفظ ولا إرسال لإجاباتك.",
    today:"عجلتي اليوم",petals:"يمتد كل جزء ملون وفقاً لتقييمك.",average:"المتوسط",avgLabel:"المتوسط من 10",
    judgment:"أرقامك للتأمل، وليست حكماً عليك.",rate:"قيّم مجالات حياتك الثمانية",download:"تنزيل ملف PDF",reset:"إعادة ضبط القيم",
    printable:"نسخة شخصية من صفحة واحدة قابلة للطباعة.",error:"تعذّر التنزيل. يرجى المحاولة مرة أخرى.",
    privacyTitle:"تبقى إجاباتك على هذا الجهاز.",
    privacy:"لا حساب ولا ملاحظات حرة ولا سجل محفوظ ولا إرسال. تبقى إجاباتك في ذاكرة هذه الصفحة فقط؛ أعد ضبط القيم أو حدّث الصفحة لمسحها. يؤدي إغلاق علامة التبويب إلى مسحها. نزّل ملف PDF فقط إذا أردت الاحتفاظ بنسخة محلية. استخدام الموقع المعتاد منفصل عن إجاباتك.",
    disclaimer:"هذه أداة للتأمل الذاتي والمعلومات، وليست تشخيصاً أو تقييماً سريرياً. يرجى عدم إرسال معلومات صحية عبر نماذج الاتصال العامة.",
    language:"اللغة",outOf:"من",pdfTitle:"عجلة حياتي",pdfSubtitle:"ثمانية مجالات للحياة. لحظة للتأمل، وليست تشخيصاً.",
    reflection:"تأملك الشخصي",ratingScale:"كل قيمة هي تقييمك الشخصي من 1 إلى 10.",
    pdfPrivacy:"تأمل ذاتي خاص. تم إنشاء إجاباتك على هذا الجهاز فقط.",
    pdfKeep:"احتفظ بهذه النسخة في مكان خاص إذا رغبت في حفظها أو مشاركتها.",date:"التاريخ",
    areas:{
      career:{label:"المسار المهني",short:"المهنة",hint:"العمل، الهدف، المساهمة"},
      finances:{label:"الشؤون المالية",short:"المال",hint:"الدخل، الادخار، الأمان"},
      health:{label:"الصحة",short:"الصحة",hint:"الجسم، النوم، الطاقة"},
      family_friends:{label:"العائلة والأصدقاء",short:"العائلة والأصدقاء",hint:"العلاقات القريبة"},
      romance:{label:"الحياة العاطفية",short:"الحب",hint:"الحب والحميمية"},
      personal_growth:{label:"النمو الشخصي",short:"النمو",hint:"التعلم والوعي بالذات"},
      fun_recreation:{label:"الترفيه والاسترخاء",short:"الترفيه",hint:"اللعب والهوايات والراحة"},
      physical_environment:{label:"البيئة المحيطة",short:"البيئة",hint:"المنزل، المساحة، المحيط"},
    },
  },
};

// Native browser canvas shapes Arabic (including connected letters and bidi) and
// French accents using system fonts, then embeds a high-resolution JPEG in a
// one-page PDF. No browser navigation, external fonts, uploads or dependencies.
// The PDF is a print-quality image page; text is not selectable in any language.
export function buildWheelPdf(scores: Scores, locale: WheelLocale): Blob {
  const t=WHEEL_COPY[locale],rtl=locale==="ar",W=595,H=842;
  const canvas=document.createElement("canvas");
  canvas.width=W*3;canvas.height=H*3;
  const c=canvas.getContext("2d");
  if(!c)throw new Error("Missing canvas");
  c.scale(3,3);
  const ink="#100850",paper="#FFFFFF",muted="#504875";
  const rect=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const line=(points:number[][],color:string,width:number,closed=false,solid=false)=>{
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(closed)c.closePath();if(solid){c.fillStyle=color;c.fill();}else{c.strokeStyle=color;c.lineWidth=width;c.stroke();}
  };
  const circle=(x:number,y:number,r:number,color:string)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();};
  const txt=(x:number,y:number,s:string,size:number,bold=false,color=ink,align:CanvasTextAlign=rtl?"right":"left",direction:CanvasDirection=rtl?"rtl":"ltr",maxWidth?:number)=>{
    c.font=`${bold?"700":"400"} ${size}px Arial, "DejaVu Sans", sans-serif`;
    c.fillStyle=color;c.textAlign=align;c.direction=direction;c.textBaseline="alphabetic";
    if(maxWidth)c.fillText(s,x,y,maxWidth);else c.fillText(s,x,y);
  };
  const start=rtl?563:32;
  rect(0,0,W,H,paper);rect(0,0,W,13,ink);
  AREAS.forEach((a,i)=>rect(rtl?555-i*12:32+i*12,32,8,8,a.color));
  txt(start,57,"INTEGRAL VALUES",11,true,ink,rtl?"right":"left","ltr");
  const date=new Intl.DateTimeFormat(locale==="ar"?"ar":locale,{dateStyle:"medium"}).format(new Date());
  txt(rtl?32:563,57,t.date+": "+date,10,false,muted,rtl?"left":"right");
  txt(start,94,t.pdfTitle,29,true);
  txt(start,116,t.pdfSubtitle,12,false,muted,rtl?"right":"left",rtl?"rtl":"ltr",531);
  const cx=W/2,cy=335,inner=48,outer=155;
  AREAS.forEach((a,i)=>{
    line(petalPoints(i,10,cx,cy,inner,outer),"#F0ECF8",0,true,true);
    line(petalPoints(i,scores[a.key],cx,cy,inner,outer),a.color,0,true,true);
    [2,4,6,8,10].forEach(v=>line(ringPoints(i,v,cx,cy,inner,outer),paper,0.9));
    const [x,y]=labelPoint(i,cx,cy,177);
    circle(x,y,13,a.color);
    txt(x,y+4,String(scores[a.key]),12,true,i===1||i===7?paper:ink,"center","ltr");
    const [lx,ly]=(i===2||i===6)?[x,y+23]:labelPoint(i,cx,cy,203);
    txt(lx,ly+3,t.areas[a.key].short,10,true,ink,"center",rtl?"rtl":"ltr");
  });
  circle(cx,cy,44,ink);
  txt(cx,cy+4,locale==="fr"?averageScore(scores).replace(".",","):averageScore(scores),26,true,paper,"center","ltr");
  txt(cx,cy+23,t.avgLabel,8,true,paper,"center",rtl?"rtl":"ltr");
  txt(start,558,t.reflection,20,true);
  txt(start,575,t.ratingScale,11,false,muted);
  AREAS.forEach((a,i)=>{
    const x=32+(rtl?1-i%2:i%2)*271,y=586+Math.floor(i/2)*42;
    rect(x,y,260,36,"#F7F5FB");
    rect(rtl?x+255:x,y,5,36,a.color);
    txt(rtl?x+246:x+14,y+22,t.areas[a.key].label,12,true,ink,rtl?"right":"left",rtl?"rtl":"ltr",185);
    txt(rtl?x+12:x+248,y+22,String(scores[a.key])+"/10",12,true,ink,rtl?"left":"right","ltr");
  });
  rect(32,764,531,1,"#E1DBF0");
  txt(start,785,t.pdfPrivacy,10,false,muted,rtl?"right":"left",rtl?"rtl":"ltr",531);
  txt(start,801,t.pdfKeep,10,false,muted,rtl?"right":"left",rtl?"rtl":"ltr",531);
  txt(start,820,"integralvalues.eu",10,true,ink,rtl?"right":"left","ltr");

  const encoded=canvas.toDataURL("image/jpeg",0.96);
  if(!encoded.startsWith("data:image/jpeg;base64,"))throw new Error("Missing JPEG");
  const binary=atob(encoded.slice(encoded.indexOf(",")+1));
  const imageBuffer=new ArrayBuffer(binary.length),image=new Uint8Array(imageBuffer);
  for(let i=0;i<binary.length;i++)image[i]=binary.charCodeAt(i);
  if(image[0]!==255||image[1]!==216)throw new Error("Invalid JPEG");
  const parts: BlobPart[]=[];
  let length=0;
  const add=(part:string|ArrayBuffer)=>{parts.push(part);length+=typeof part==="string"?part.length:part.byteLength;};
  add("%PDF-1.4\n");
  const offsets=[0];
  const object=(body:string)=>{offsets.push(length);add(`${offsets.length-1} 0 obj\n${body}\nendobj\n`);};
  object(`<< /Type /Catalog /Pages 2 0 R /Lang (${locale}) >>`);
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  offsets.push(length);
  add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.byteLength} >>\nstream\n`);
  add(imageBuffer);add("\nendstream\nendobj\n");
  const stream=`q\n${W} 0 0 ${H} 0 0 cm\n/Im0 Do\nQ\n`;
  object(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
  const xref=length;
  add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`+offsets.slice(1).map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts,{type:"application/pdf"});
}
