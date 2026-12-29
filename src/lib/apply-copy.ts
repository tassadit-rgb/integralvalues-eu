import { useSiteLanguage, type SiteLocale } from "@/lib/site-language";

// Presentation only; the stable screening values and submission payload are not translated.
const copy: Record<string, readonly [string, string]> = {
  "Email": [
    "Courriel",
    "البريد الإلكتروني"
  ],
  "Secure link": [
    "Lien sécurisé",
    "الرابط الآمن"
  ],
  "Screening": [
    "Présélection",
    "الفرز الأولي"
  ],
  "Profile & referees": [
    "Profil et références",
    "الملف المهني والمراجع"
  ],
  "Application progress": [
    "Progression de la candidature",
    "تقدّم طلب الانضمام"
  ],
  "How we handle your information": [
    "Comment nous traitons vos informations",
    "كيف نتعامل مع معلوماتك"
  ],
  "Controller.": [
    "Responsable du traitement.",
    "مسؤول معالجة البيانات."
  ],
  "Integral Values Psy & Co is the data controller for this application.": [
    "Integral Values Psy & Co est responsable du traitement de cette candidature.",
    "تتولى Integral Values Psy & Co مسؤولية معالجة بيانات طلب الانضمام."
  ],
  "Purpose.": [
    "Finalité.",
    "الغرض."
  ],
  "Your details, screening answers, network preference, campaign entry (if specified) and referee contacts are used only to assess and route your application to the selected associate network(s) through the shared Integral Values intake. Optional professional turnover, investment and pro bono estimates help tailor a possible collaboration proposal; they are not screening or exclusion criteria. This is not consent to marketing.": [
    "Vos coordonnées, réponses de présélection, choix de réseau, origine de campagne (si indiquée) et coordonnées de vos référents sont utilisés uniquement pour évaluer et orienter votre candidature vers le ou les réseaux sélectionnés via le dispositif commun d’Integral Values. Les estimations facultatives de chiffre d’affaires professionnel, d’investissement et de disponibilité pro bono aident à adapter une éventuelle proposition de collaboration ; elles ne constituent ni des critères de présélection ni des critères d’exclusion. Il ne s’agit pas d’un consentement à la prospection commerciale.",
    "تُستخدم بياناتك وإجابات الفرز الأولي وتفضيل الشبكة ومصدر الحملة (إن ذُكر) وبيانات الاتصال بالمراجع فقط لتقييم طلبك وتوجيهه إلى شبكة أو شبكات الشركاء المختارة عبر آلية الاستقبال المشتركة لدى Integral Values. وتساعد التقديرات الاختيارية للإيرادات المهنية والاستثمار والعمل التطوعي في إعداد مقترح تعاون محتمل؛ وهي ليست معايير للفرز أو الاستبعاد. ولا يُعدّ ذلك موافقة على التسويق."
  ],
  "Referees.": [
    "Référents.",
    "المراجع المهنية."
  ],
  "We contact your referees only if your application moves to review — please make sure they agree to be named.": [
    "Nous contactons vos référents uniquement si votre candidature passe en phase d’examen. Assurez-vous de leur accord pour être cités.",
    "لا نتواصل مع مراجعك المهنية إلا إذا انتقل طلبك إلى مرحلة المراجعة؛ يرجى التأكد من موافقتهم على ذكر أسمائهم."
  ],
  "Retention.": [
    "Conservation.",
    "الاحتفاظ بالبيانات."
  ],
  "Application data is kept only as long as necessary for review, follow-up and applicable legal or accountability requirements. We do not sell it for marketing.": [
    "Les données de candidature sont conservées uniquement le temps nécessaire à l’examen, au suivi et au respect des obligations légales ou de responsabilité applicables. Nous ne les vendons pas à des fins commerciales.",
    "نحتفظ ببيانات الطلب فقط للمدة اللازمة للمراجعة والمتابعة والوفاء بالمتطلبات القانونية أو متطلبات المساءلة المعمول بها. ولا نبيعها لأغراض تسويقية."
  ],
  "Your rights.": [
    "Vos droits.",
    "حقوقك."
  ],
  "Depending on applicable law, you may request access, correction, deletion or restriction of your personal data by writing to us via the": [
    "Selon le droit applicable, vous pouvez demander l’accès à vos données personnelles, leur rectification, leur effacement ou la limitation de leur traitement en nous écrivant via la",
    "بحسب القانون المعمول به، يمكنك طلب الوصول إلى بياناتك الشخصية أو تصحيحها أو حذفها أو تقييد معالجتها بالتواصل معنا عبر"
  ],
  "contact page": [
    "page de contact",
    "صفحة الاتصال"
  ],
  "Which associate network interests you? / Quel réseau vous intéresse ?": [
    "Quel réseau d’associés vous intéresse ?",
    "ما شبكة الشركاء التي تهمك؟"
  ],
  "One application, one review. Choose the network or networks you would like to join.": [
    "Une seule candidature, un seul examen. Choisissez le ou les réseaux que vous souhaitez rejoindre.",
    "طلب واحد ومراجعة واحدة. اختر الشبكة أو الشبكات التي ترغب في الانضمام إليها."
  ],
  "Network interest": [
    "Choix de réseau",
    "الشبكة المختارة"
  ],
  "Both networks": [
    "Les deux réseaux",
    "كلتا الشبكتين"
  ],
  "Your collaboration preferences": [
    "Vos préférences de collaboration",
    "تفضيلات التعاون لديك"
  ],
  "Optional and nonbinding. These professional figures help tailor a potential collaboration proposal during individual review. They are not eligibility criteria, do not affect screening, and imply no commitment, guaranteed missions or revenue. Do not share personal income.": [
    "Informations facultatives et sans engagement. Ces données professionnelles servent à adapter une éventuelle proposition de collaboration lors de l’examen individuel. Elles ne constituent pas des critères d’éligibilité, n’influencent pas la présélection et n’impliquent aucun engagement, aucune mission garantie ni aucun revenu garanti. Ne communiquez pas vos revenus personnels.",
    "بيانات اختيارية وغير ملزمة. تساعد هذه الأرقام المهنية في تكييف مقترح تعاون محتمل خلال المراجعة الفردية. وهي ليست معايير للأهلية ولا تؤثر في الفرز الأولي ولا تعني أي التزام أو ضمان لمهام أو إيرادات. لا تفصح عن دخلك الشخصي."
  ],
  "Current annual professional turnover (approximate)": [
    "Chiffre d’affaires professionnel annuel actuel (approximatif)",
    "الإيرادات المهنية السنوية الحالية (تقريباً)"
  ],
  "Annual turnover targeted through the network (estimate)": [
    "Chiffre d’affaires annuel visé grâce au réseau (estimation)",
    "الإيرادات السنوية المستهدفة عبر الشبكة (تقدير)"
  ],
  "Annual professional investment budget (if agreed)": [
    "Budget annuel d’investissement professionnel (si accord)",
    "ميزانية الاستثمار المهني السنوية (في حال الاتفاق)"
  ],
  "Optional whole amount": [
    "Montant entier facultatif",
    "مبلغ صحيح اختياري"
  ],
  "Currency for these approximate figures": [
    "Devise de ces estimations",
    "عملة هذه التقديرات"
  ],
  "Not provided": [
    "Non renseigné",
    "غير محدد"
  ],
  "Not provided / discuss another currency": [
    "Non renseigné / discuter d’une autre devise",
    "غير محدد / مناقشة عملة أخرى"
  ],
  "No turnover target": [
    "Aucun objectif de chiffre d’affaires",
    "لا يوجد هدف للإيرادات"
  ],
  "No current turnover / zero": [
    "Aucun chiffre d’affaires actuel / zéro",
    "لا توجد إيرادات حالية / صفر"
  ],
  "Under 10,000": [
    "Moins de 10 000",
    "أقل من 10,000"
  ],
  "10,000–24,999": [
    "10 000–24 999",
    "10,000–24,999"
  ],
  "25,000–49,999": [
    "25 000–49 999",
    "25,000–49,999"
  ],
  "50,000–99,999": [
    "50 000–99 999",
    "50,000–99,999"
  ],
  "100,000–249,999": [
    "100 000–249 999",
    "100,000–249,999"
  ],
  "250,000 or more": [
    "250 000 ou plus",
    "250,000 أو أكثر"
  ],
  "Prefer to discuss / not yet known": [
    "À discuter / encore inconnu",
    "أفضل المناقشة / غير معروف بعد"
  ],
  "Pro bono availability (optional)": [
    "Disponibilité pro bono (facultative)",
    "التفرغ للعمل التطوعي المهني (اختياري)"
  ],
  "Not available at present": [
    "Indisponible actuellement",
    "غير متاح حالياً"
  ],
  "Up to 2% of professional time": [
    "Jusqu’à 2 % du temps professionnel",
    "حتى 2% من الوقت المهني"
  ],
  "3–5% of professional time": [
    "3–5 % du temps professionnel",
    "3–5% من الوقت المهني"
  ],
  "6–10% of professional time": [
    "6–10 % du temps professionnel",
    "6–10% من الوقت المهني"
  ],
  "Over 10% of professional time": [
    "Plus de 10 % du temps professionnel",
    "أكثر من 10% من الوقت المهني"
  ],
  "Open to discussion": [
    "Ouvert à la discussion",
    "متاح للمناقشة"
  ],
  "Availability for separately agreed unpaid activities; distinct from any applicable IV solidarity clause or supervision. No pro bono commitment is created by applying.": [
    "Disponibilité pour des activités non rémunérées convenues séparément, distinctes de toute clause de solidarité IV ou supervision applicable. La candidature ne crée aucun engagement pro bono.",
    "التفرغ لأنشطة غير مدفوعة يُتفق عليها بشكل منفصل، وهي مستقلة عن أي بند تضامن أو إشراف مهني معمول به في IV. ولا يترتب على تقديم الطلب أي التزام بالعمل التطوعي."
  ],
  "Please enter your full name": [
    "Veuillez saisir votre nom complet",
    "يرجى إدخال اسمك الكامل"
  ],
  "Please enter your country": [
    "Veuillez indiquer votre pays",
    "يرجى إدخال بلدك"
  ],
  "Please enter your profession": [
    "Veuillez indiquer votre profession",
    "يرجى إدخال مهنتك"
  ],
  "Please describe your qualifications (at least 10 characters)": [
    "Veuillez décrire vos qualifications (au moins 10 caractères)",
    "يرجى وصف مؤهلاتك (10 أحرف على الأقل)"
  ],
  "Please list the fields you practise in": [
    "Veuillez indiquer vos domaines de pratique",
    "يرجى ذكر مجالات ممارستك المهنية"
  ],
  "Referee name is required": [
    "Le nom du référent est requis",
    "اسم المرجع المهني مطلوب"
  ],
  "Enter a valid referee email": [
    "Saisissez une adresse e-mail valide pour le référent",
    "يرجى إدخال بريد إلكتروني صالح للمرجع"
  ],
  "Describe how they know your practice": [
    "Précisez comment cette personne connaît votre pratique",
    "وضّح كيف يعرف هذا المرجع ممارستك المهنية"
  ],
  "This secure link is invalid or has expired.": [
    "Ce lien sécurisé est invalide ou a expiré.",
    "هذا الرابط الآمن غير صالح أو منتهي الصلاحية."
  ],
  "This application has already been submitted.": [
    "Cette candidature a déjà été envoyée.",
    "تم تقديم هذا الطلب بالفعل."
  ],
  "Private link opened — you can answer the questions now.": [
    "Lien privé ouvert : vous pouvez maintenant répondre aux questions.",
    "تم فتح الرابط الخاص؛ يمكنك الآن الإجابة عن الأسئلة."
  ],
  "We could not open this private link.": [
    "Nous n’avons pas pu ouvrir ce lien privé.",
    "تعذّر فتح هذا الرابط الخاص."
  ],
  "Enter a valid email address": [
    "Saisissez une adresse e-mail valide",
    "يرجى إدخال عنوان بريد إلكتروني صالح"
  ],
  "Please confirm you have read the privacy notice to continue": [
    "Veuillez confirmer avoir lu la notice de confidentialité pour continuer",
    "يرجى تأكيد قراءة إشعار الخصوصية للمتابعة"
  ],
  "Please choose a network.": [
    "Veuillez choisir un réseau.",
    "يرجى اختيار شبكة."
  ],
  "We could not start your application. Please try again.": [
    "Nous n’avons pas pu démarrer votre candidature. Veuillez réessayer.",
    "تعذّر بدء طلبك. يرجى المحاولة مرة أخرى."
  ],
  "Please answer the questions for your newly selected network.": [
    "Veuillez répondre aux questions du réseau nouvellement sélectionné.",
    "يرجى الإجابة عن أسئلة الشبكة التي اخترتها الآن."
  ],
  "Check the optional professional figures.": [
    "Vérifiez les estimations professionnelles facultatives.",
    "يرجى التحقق من الأرقام المهنية الاختيارية."
  ],
  "Enter a whole amount without separators": [
    "Saisissez un montant entier sans séparateur",
    "أدخل مبلغاً صحيحاً دون فواصل"
  ],
  "Select a currency for the professional figures, or leave them blank.": [
    "Sélectionnez une devise pour les données professionnelles ou laissez-les vides.",
    "اختر عملة للأرقام المهنية أو اتركها فارغة."
  ],
  "Please consent to the processing of your application data": [
    "Veuillez consentir au traitement des données de votre candidature",
    "يرجى الموافقة على معالجة بيانات طلبك"
  ],
  "Please confirm your referees agreed to be contacted": [
    "Veuillez confirmer que vos référents acceptent d’être contactés",
    "يرجى تأكيد موافقة مراجعك المهنية على الاتصال بهم"
  ],
  "Please confirm the information you provided is accurate": [
    "Veuillez confirmer l’exactitude des informations fournies",
    "يرجى تأكيد دقة المعلومات التي قدمتها"
  ],
  "Please correct the highlighted fields.": [
    "Veuillez corriger les champs signalés.",
    "يرجى تصحيح الحقول المحددة."
  ],
  "Application received — our team will review it individually.": [
    "Candidature reçue : notre équipe l’examinera individuellement.",
    "تم استلام طلبك؛ سيراجعه فريقنا بصورة فردية."
  ],
  "We could not send your application. Please try again.": [
    "Nous n’avons pas pu envoyer votre candidature. Veuillez réessayer.",
    "تعذّر إرسال طلبك. يرجى المحاولة مرة أخرى."
  ],
  "Associate Network": [
    "Réseau d’associés",
    "شبكة الشركاء"
  ],
  "Track an existing application": [
    "Suivre une candidature existante",
    "متابعة طلب قائم"
  ],
  "Step {n} of 4": [
    "Étape {n} sur 4",
    "الخطوة {n} من 4"
  ],
  "Complete": [
    "Terminé",
    "مكتمل"
  ],
  "Your application": [
    "Votre candidature",
    "طلب الانضمام"
  ],
  "One private application for Integral Values and OM Academy. Choose your network, answer its six questions, then complete your professional profile and three referees.": [
    "Une candidature confidentielle commune à Integral Values et OM Academy. Choisissez votre réseau, répondez à ses six questions, puis complétez votre profil professionnel et indiquez trois référents.",
    "طلب خاص واحد لكل من Integral Values وOM Academy. اختر شبكتك، وأجب عن أسئلتها الستة، ثم أكمل ملفك المهني وبيانات ثلاثة مراجع."
  ],
  "Application form": [
    "Formulaire de candidature",
    "نموذج طلب الانضمام"
  ],
  "Start with your email": [
    "Commencez par votre adresse e-mail",
    "ابدأ ببريدك الإلكتروني"
  ],
  "Your private link": [
    "Votre lien privé",
    "رابطك الخاص"
  ],
  "Check your eligibility": [
    "Vérifiez votre éligibilité",
    "تحقق من أهليتك"
  ],
  "Complete your profile": [
    "Complétez votre profil",
    "أكمل ملفك المهني"
  ],
  "Application submitted": [
    "Candidature envoyée",
    "تم تقديم الطلب"
  ],
  "Enter the email address we can use if your application moves forward. Your private link expires after seven days.": [
    "Saisissez l’adresse e-mail que nous pourrons utiliser si votre candidature progresse. Votre lien privé expire après sept jours.",
    "أدخل عنوان البريد الإلكتروني الذي يمكننا استخدامه إذا انتقل طلبك إلى المرحلة التالية. تنتهي صلاحية رابطك الخاص بعد سبعة أيام."
  ],
  "Email address": [
    "Adresse e-mail",
    "عنوان البريد الإلكتروني"
  ],
  "I have read the privacy notice and agree that Integral Values Psy & Co may store my email address to create and manage this application.": [
    "J’ai lu la notice de confidentialité et j’accepte qu’Integral Values Psy & Co conserve mon adresse e-mail afin de créer et gérer cette candidature.",
    "قرأت إشعار الخصوصية وأوافق على احتفاظ Integral Values Psy & Co بعنوان بريدي الإلكتروني لإنشاء هذا الطلب وإدارته."
  ],
  "Preparing…": [
    "Préparation…",
    "جارٍ الإعداد…"
  ],
  "Create my secure link": [
    "Créer mon lien sécurisé",
    "إنشاء الرابط الآمن الخاص بي"
  ],
  "Open your secure application link": [
    "Ouvrez votre lien de candidature sécurisé",
    "افتح رابط طلبك الآمن"
  ],
  "A private link has been created for": [
    "Un lien privé a été créé pour",
    "تم إنشاء رابط خاص لـ"
  ],
  "Open it to unlock the questionnaire. Keep it private; it expires after seven days.": [
    "Ouvrez-le pour accéder au questionnaire. Gardez-le confidentiel ; il expire après sept jours.",
    "افتحه للوصول إلى الاستبيان. احتفظ به بشكل خاص؛ تنتهي صلاحيته بعد سبعة أيام."
  ],
  "Secure link copied.": [
    "Lien sécurisé copié.",
    "تم نسخ الرابط الآمن."
  ],
  "Copy the private link manually.": [
    "Copiez manuellement le lien privé.",
    "يرجى نسخ الرابط الخاص يدوياً."
  ],
  "Copy link": [
    "Copier le lien",
    "نسخ الرابط"
  ],
  "Open secure link": [
    "Ouvrir le lien sécurisé",
    "فتح الرابط الآمن"
  ],
  "Applying as": [
    "Candidature de",
    "الطلب باسم"
  ],
  "Both networks use the Integral Values professional-practice preselection first. If those criteria do not apply to you, select OM Academy only for its education and mentoring questions.": [
    "Pour les deux réseaux, la présélection de pratique professionnelle d’Integral Values s’applique d’abord. Si ces critères ne vous concernent pas, choisissez uniquement OM Academy pour accéder à ses questions sur l’éducation et le mentorat.",
    "تعتمد كلتا الشبكتين أولاً الفرز الأولي للممارسة المهنية لدى Integral Values. إذا لم تنطبق عليك هذه المعايير، فاختر OM Academy فقط للإجابة عن أسئلة التعليم والإرشاد المهني."
  ],
  "passed": [
    "réussie",
    "مستوفى"
  ],
  "ready for individual review": [
    "prête pour un examen individuel",
    "جاهز للمراجعة الفردية"
  ],
  "passed with notes": [
    "réussie avec réserves",
    "مستوفى مع ملاحظات"
  ],
  "Retake screening": [
    "Reprendre la présélection",
    "إعادة الفرز الأولي"
  ],
  "Continue": [
    "Continuer",
    "متابعة"
  ],
  "· referral code provided": [
    "· code de parrainage fourni",
    "· تم تقديم رمز الإحالة"
  ],
  "Professional information only. Do not include patient details, clinical cases, personal health information, CVs or diplomas at this stage.": [
    "Informations professionnelles uniquement. N’incluez à ce stade aucune donnée de patient, aucun cas clinique, aucune information de santé personnelle, aucun CV ni diplôme.",
    "معلومات مهنية فقط. لا تُدرج في هذه المرحلة أي بيانات للمرضى أو حالات سريرية أو معلومات صحية شخصية أو سير ذاتية أو شهادات."
  ],
  "Full name": [
    "Nom complet",
    "الاسم الكامل"
  ],
  "Phone (optional)": [
    "Téléphone (facultatif)",
    "الهاتف (اختياري)"
  ],
  "Country": [
    "Pays",
    "البلد"
  ],
  "Profession": [
    "Profession",
    "المهنة"
  ],
  "Educator, mentor, trainer, subject expert…": [
    "Éducateur, mentor, formateur, expert d’un domaine…",
    "مربٍّ، مرشد، مدرّب، خبير تخصص…"
  ],
  "Clinical psychologist, coach, supervisor…": [
    "Psychologue clinicien, coach, superviseur…",
    "أخصائي نفسي سريري، مدرب، مشرف مهني…"
  ],
  "Fields of practice": [
    "Domaines de pratique",
    "مجالات الممارسة"
  ],
  "Education, leadership, research, professional expertise": [
    "Éducation, leadership, recherche, expertise professionnelle",
    "التعليم، القيادة، البحث، الخبرة المهنية"
  ],
  "Counselling, coaching, cross-culture, CORE": [
    "Accompagnement psychologique, coaching, interculturel, CORE",
    "الإرشاد، التدريب، التفاعل بين الثقافات، CORE"
  ],
  "Qualifications & experience": [
    "Qualifications et expérience",
    "المؤهلات والخبرة"
  ],
  "Anything else (optional)": [
    "Autres informations (facultatif)",
    "معلومات أخرى (اختياري)"
  ],
  "Three referees for review": [
    "Trois référents pour l’examen",
    "ثلاثة مراجع للمراجعة"
  ],
  "Name three professional referees who can speak to your relevant expertise, education, mentoring or professional practice and ethics.": [
    "Indiquez trois référents professionnels qui peuvent témoigner de votre expertise, de votre expérience en éducation, en mentorat ou en pratique professionnelle, et de votre éthique.",
    "اذكر ثلاثة مراجع مهنيين يمكنهم التحدث عن خبرتك ذات الصلة أو التعليم أو الإرشاد المهني أو الممارسة المهنية وأخلاقياتها."
  ],
  "Name three professional referees who can speak to your relevant practice, ethics and supervision history.": [
    "Indiquez trois référents professionnels qui peuvent témoigner de votre pratique, de votre éthique et de votre parcours de supervision.",
    "اذكر ثلاثة مراجع مهنيين يمكنهم التحدث عن ممارستك ذات الصلة وأخلاقياتك وخبرتك في الإشراف المهني."
  ],
  "We contact them only if your application moves to review.": [
    "Nous ne les contactons que si votre candidature passe en phase d’examen.",
    "لا نتواصل معهم إلا إذا انتقل طلبك إلى مرحلة المراجعة."
  ],
  "Referee {n} — name": [
    "Référent {n} — nom",
    "المرجع {n} — الاسم"
  ],
  "Relationship": [
    "Lien professionnel",
    "العلاقة المهنية"
  ],
  "Colleague, programme lead, employer…": [
    "Collègue, responsable de programme, employeur…",
    "زميل، مسؤول برنامج، جهة عمل…"
  ],
  "Supervisor, colleague, training director…": [
    "Superviseur, collègue, directeur de formation…",
    "مشرف، زميل، مدير تدريب…"
  ],
  "I agree that Integral Values Psy & Co may process the information in this application for the purpose of assessing my eligibility for the selected associate network(s) and, if I choose to provide optional professional estimates, to tailor a potential collaboration proposal. These estimates are not screening criteria.": [
    "J’accepte qu’Integral Values Psy & Co traite les informations de cette candidature afin d’évaluer mon éligibilité au(x) réseau(x) d’associés sélectionné(s) et, si je choisis de fournir des estimations professionnelles facultatives, d’adapter une éventuelle proposition de collaboration. Ces estimations ne sont pas des critères de présélection.",
    "أوافق على معالجة Integral Values Psy & Co للمعلومات الواردة في هذا الطلب بغرض تقييم أهليتي لشبكة أو شبكات الشركاء المختارة، وفي حال اخترت تقديم تقديرات مهنية اختيارية، لتكييف مقترح تعاون محتمل. هذه التقديرات ليست معايير للفرز الأولي."
  ],
  "I confirm that the three referees named above have agreed to be listed and may be contacted by Integral Values if my application moves to review.": [
    "Je confirme que les trois référents cités ci-dessus ont accepté d’être mentionnés et qu’Integral Values peut les contacter si ma candidature passe en phase d’examen.",
    "أؤكد أن المراجع الثلاثة المذكورين أعلاه وافقوا على إدراج أسمائهم، وأنه يجوز لـ Integral Values التواصل معهم إذا انتقل طلبي إلى مرحلة المراجعة."
  ],
  "I confirm that the information I have provided is accurate to the best of my knowledge.": [
    "Je confirme que les informations que j’ai fournies sont exactes à ma connaissance.",
    "أؤكد أن المعلومات التي قدمتها صحيحة حسب علمي."
  ],
  "Sending…": [
    "Envoi…",
    "جارٍ الإرسال…"
  ],
  "Submit application": [
    "Envoyer ma candidature",
    "إرسال الطلب"
  ],
  "Your data is processed solely to review your application and manage the affiliation process.": [
    "Vos données sont traitées uniquement pour examiner votre candidature et gérer le processus d’affiliation.",
    "تُعالج بياناتك فقط لمراجعة طلبك وإدارة إجراءات الانضمام."
  ],
  "Thank you.": [
    "Merci.",
    "شكراً لك."
  ],
  "Your application and three referees have been received. Each profile is reviewed individually and our team will contact you with the next step.": [
    "Votre candidature et les coordonnées de vos trois référents ont été reçues. Chaque profil est examiné individuellement et notre équipe vous contactera pour la prochaine étape.",
    "تم استلام طلبك وبيانات مراجعك الثلاثة. تتم مراجعة كل ملف بشكل فردي وسيتواصل معك فريقنا بشأن الخطوة التالية."
  ],
  "Your reference code": [
    "Votre code de référence",
    "رمز طلبك المرجعي"
  ],
  "Track my application": [
    "Suivre ma candidature",
    "متابعة طلبي"
  ],
  "What is your current professional qualification?": [
    "Quelle est votre qualification professionnelle actuelle ?",
    "ما مؤهلك المهني الحالي؟"
  ],
  "Clinical psychologist, psychotherapist, certified coach (ICF or equivalent), supervisor or intercultural specialist.": [
    "Psychologue clinicien, psychothérapeute, coach certifié (ICF ou équivalent), superviseur ou spécialiste interculturel.",
    "أخصائي نفسي سريري، معالج نفسي، مدرب معتمد (ICF أو ما يعادله)، مشرف أو متخصص في التفاعل بين الثقافات."
  ],
  "Licensed / certified and practising": [
    "Habilité / certifié et en exercice",
    "مرخص أو معتمد وأمارس المهنة"
  ],
  "Currently completing certification": [
    "En cours de certification",
    "أستكمل إجراءات الاعتماد حالياً"
  ],
  "No recognised qualification yet": [
    "Pas encore de qualification reconnue",
    "لا أمتلك مؤهلاً معترفاً به بعد"
  ],
  "How many years of independent practice do you have?": [
    "Combien d’années de pratique indépendante avez-vous ?",
    "كم سنة من الممارسة المستقلة لديك؟"
  ],
  "Three years or more": [
    "Trois ans ou plus",
    "ثلاث سنوات أو أكثر"
  ],
  "Between one and three years": [
    "Entre un et trois ans",
    "بين سنة وثلاث سنوات"
  ],
  "Less than one year": [
    "Moins d’un an",
    "أقل من سنة"
  ],
  "Do you hold professional liability insurance?": [
    "Avez-vous une assurance responsabilité civile professionnelle ?",
    "هل لديك تأمين للمسؤولية المهنية؟"
  ],
  "Yes, currently active": [
    "Oui, actuellement en vigueur",
    "نعم، ساري المفعول حالياً"
  ],
  "In progress / renewing": [
    "En cours de souscription / renouvellement",
    "قيد الاشتراك أو التجديد"
  ],
  "No": [
    "Non",
    "لا"
  ],
  "Can you commit to the supervision cycle — at least one session per month over six to nine months?": [
    "Pouvez-vous vous engager dans le cycle de supervision : au moins une séance par mois pendant six à neuf mois ?",
    "هل يمكنك الالتزام بدورة الإشراف المهني، جلسة واحدة على الأقل شهرياً لمدة ستة إلى تسعة أشهر؟"
  ],
  "Yes, I can hold that rhythm": [
    "Oui, je peux maintenir ce rythme",
    "نعم، يمكنني الالتزام بهذه الوتيرة"
  ],
  "I would need to discuss the pace": [
    "Je souhaiterais discuter du rythme",
    "أحتاج إلى مناقشة الوتيرة"
  ],
  "Do you accept the solidarity clause — an indicative 5 to 10 % of your declared annual time?": [
    "Acceptez-vous la clause de solidarité : à titre indicatif, 5 à 10 % de votre temps annuel déclaré ?",
    "هل تقبل بند التضامن الذي يمثل نسبة استرشادية من 5 إلى 10% من وقتك السنوي المصرّح به؟"
  ],
  "Spread across supervision, transmission and supervised solidarity sessions. It never reduces your standard remuneration.": [
    "Réparti entre supervision, transmission et séances solidaires supervisées. Cela ne réduit jamais votre rémunération habituelle.",
    "يوزّع هذا الوقت بين الإشراف ونقل الخبرة وجلسات التضامن الخاضعة للإشراف. ولا يؤدي أبداً إلى خفض أجرك المعتاد."
  ],
  "Yes, I accept the commitment": [
    "Oui, j’accepte cet engagement",
    "نعم، أقبل هذا الالتزام"
  ],
  "I would like to discuss the scope": [
    "Je souhaiterais discuter du périmètre",
    "أود مناقشة نطاق الالتزام"
  ],
  "Do you agree to practise under the integrative charter of ethics, confidentiality and quality?": [
    "Acceptez-vous d’exercer dans le cadre de la charte intégrative d’éthique, de confidentialité et de qualité ?",
    "هل توافق على الممارسة وفق الميثاق التكاملي للأخلاقيات والسرية والجودة؟"
  ],
  "The charter frames ethics and standards — never your therapeutic or coaching method.": [
    "La charte encadre l’éthique et les normes, jamais votre méthode thérapeutique ou de coaching.",
    "يحدد الميثاق الأخلاقيات والمعايير، ولا يفرض أبداً أسلوبك العلاجي أو التدريبي."
  ],
  "Yes, I agree": [
    "Oui, j’accepte",
    "نعم، أوافق"
  ],
  "I would like to read it in full first": [
    "Je souhaiterais d’abord la lire intégralement",
    "أود قراءته كاملاً أولاً"
  ],
  "Which area best describes your professional expertise?": [
    "Quel domaine décrit le mieux votre expertise professionnelle ?",
    "ما المجال الذي يصف خبرتك المهنية على أفضل وجه؟"
  ],
  "Education, training or curriculum design": [
    "Éducation, formation ou conception de programmes",
    "التعليم أو التدريب أو تصميم المناهج"
  ],
  "Leadership, coaching or organisational development": [
    "Leadership, coaching ou développement organisationnel",
    "القيادة أو التدريب أو التطوير التنظيمي"
  ],
  "Research, professional practice or subject expertise": [
    "Recherche, pratique professionnelle ou expertise spécialisée",
    "البحث أو الممارسة المهنية أو الخبرة التخصصية"
  ],
  "Other relevant expertise": [
    "Autre expertise pertinente",
    "خبرة أخرى ذات صلة"
  ],
  "How have you developed your relevant expertise?": [
    "Comment avez-vous développé votre expertise pertinente ?",
    "كيف طوّرت خبرتك ذات الصلة؟"
  ],
  "Formal qualifications or professional certification": [
    "Qualifications officielles ou certification professionnelle",
    "مؤهلات رسمية أو اعتماد مهني"
  ],
  "Professional experience or portfolio": [
    "Expérience professionnelle ou portfolio",
    "خبرة مهنية أو ملف أعمال"
  ],
  "Currently developing expertise / in training": [
    "Expertise en cours de développement / en formation",
    "أطور خبرتي حالياً / قيد التدريب"
  ],
  "What experience do you have in your field?": [
    "Quelle expérience avez-vous dans votre domaine ?",
    "ما خبرتك في مجالك؟"
  ],
  "Less than one year / emerging practitioner": [
    "Moins d’un an / professionnel en début de parcours",
    "أقل من سنة / ممارس في بداية مسيرته"
  ],
  "How would you like to contribute to OM Academy?": [
    "Comment souhaiteriez-vous contribuer à OM Academy ?",
    "كيف ترغب في المساهمة في OM Academy؟"
  ],
  "Mentoring or professional guidance": [
    "Mentorat ou accompagnement professionnel",
    "الإرشاد أو التوجيه المهني"
  ],
  "Teaching, workshops or learning resources": [
    "Enseignement, ateliers ou ressources pédagogiques",
    "التدريس أو ورش العمل أو الموارد التعليمية"
  ],
  "Research, content or programme development": [
    "Recherche, contenus ou développement de programmes",
    "البحث أو تطوير المحتوى أو البرامج"
  ],
  "Open to discussing the best contribution": [
    "Ouvert à discuter de la meilleure contribution possible",
    "متاح لمناقشة أنسب مساهمة"
  ],
  "How do you approach quality and continuous development?": [
    "Comment abordez-vous la qualité et le développement continu ?",
    "كيف تتعامل مع الجودة والتطوير المستمر؟"
  ],
  "I use feedback, reflection and ongoing learning": [
    "J’utilise le retour d’expérience, la réflexion et l’apprentissage continu",
    "أستفيد من الملاحظات والتأمل والتعلم المستمر"
  ],
  "I am developing my approach": [
    "Je développe actuellement mon approche",
    "أعمل على تطوير منهجي حالياً"
  ],
  "I would like to discuss the standards": [
    "Je souhaiterais discuter des normes",
    "أود مناقشة المعايير"
  ],
  "Are you willing to work within professional ethics, respectful learning environments and confidentiality?": [
    "Êtes-vous disposé à travailler dans le respect de l’éthique professionnelle, d’environnements d’apprentissage respectueux et de la confidentialité ?",
    "هل أنت مستعد للعمل وفق الأخلاقيات المهنية، وفي بيئات تعلم قائمة على الاحترام، مع الالتزام بالسرية؟"
  ],
  "Yes": [
    "Oui",
    "نعم"
  ],
  "I would like to review the standards first": [
    "Je souhaiterais d’abord prendre connaissance des normes",
    "أود الاطلاع على المعايير أولاً"
  ],
  "I would like to discuss expectations": [
    "Je souhaiterais discuter des attentes",
    "أود مناقشة التوقعات"
  ],
  "Affiliation is not open to you yet.": [
    "L’affiliation ne vous est pas encore ouverte.",
    "الانضمام غير متاح لك بعد."
  ],
  "Based on your answers, one or more core conditions — recognised qualification, independent practice, insurance, supervision rhythm, solidarity clause or the ethics charter — are not met at this stage. You are welcome to begin with the supervision path and apply for affiliation once those conditions are in place.": [
    "D’après vos réponses, une ou plusieurs conditions essentielles — qualification reconnue, pratique indépendante, assurance, rythme de supervision, clause de solidarité ou charte d’éthique — ne sont pas remplies à ce stade. Vous êtes invité à commencer par le parcours de supervision et à déposer une candidature une fois ces conditions réunies.",
    "بناءً على إجاباتك، لم تستوفِ بعد شرطاً أساسياً أو أكثر: المؤهل المعترف به، الممارسة المستقلة، التأمين، وتيرة الإشراف، بند التضامن أو ميثاق الأخلاقيات. يمكنك بدء مسار الإشراف المهني والتقدم للانضمام بعد استيفاء هذه الشروط."
  ],
  "Review my answers": [
    "Revoir mes réponses",
    "مراجعة إجاباتي"
  ],
  "Screening complete": [
    "Présélection terminée",
    "اكتمل الفرز الأولي"
  ],
  "Ready for individual review.": [
    "Prêt pour un examen individuel.",
    "جاهز للمراجعة الفردية."
  ],
  "You meet the self-reported preselection criteria.": [
    "Vos déclarations satisfont aux critères de présélection.",
    "وفقاً لإجاباتك، تستوفي معايير الفرز الأولي."
  ],
  "You may apply — a few points need discussion.": [
    "Vous pouvez candidater : certains points restent à discuter.",
    "يمكنك تقديم الطلب؛ هناك بعض النقاط التي تحتاج إلى مناقشة."
  ],
  "Complete your professional profile and referees. Your expertise and fit will be reviewed individually; this is not acceptance or verification.": [
    "Complétez votre profil professionnel et indiquez vos référents. Votre expertise et votre adéquation seront examinées individuellement ; il ne s’agit ni d’une acceptation ni d’une vérification.",
    "أكمل ملفك المهني وبيانات مراجعك. ستتم مراجعة خبرتك وملاءمتك بصورة فردية؛ وهذا لا يعني القبول أو التحقق."
  ],
  "You can now complete the application form. Your screening answers are attached to your file for review; your qualifications are not yet verified.": [
    "Vous pouvez maintenant compléter le formulaire de candidature. Vos réponses de présélection sont jointes à votre dossier pour examen ; vos qualifications ne sont pas encore vérifiées.",
    "يمكنك الآن إكمال نموذج الطلب. تُرفق إجابات الفرز الأولي بملفك للمراجعة؛ ولم يتم التحقق من مؤهلاتك بعد."
  ],
  "Your profile is ready for review. The team can discuss the points you flagged.": [
    "Votre profil est prêt à être examiné. L’équipe pourra discuter des points que vous avez signalés.",
    "ملفك جاهز للمراجعة. ويمكن للفريق مناقشة النقاط التي أشرت إليها."
  ],
  "Continue to the application": [
    "Continuer vers la candidature",
    "المتابعة إلى طلب الانضمام"
  ],
  "Six short questions about your expertise and contribution to OM Academy. No clinical-practice requirements apply to this education track.": [
    "Six questions courtes sur votre expertise et votre contribution à OM Academy. Ce parcours éducatif n’exige aucun critère de pratique clinique.",
    "ستة أسئلة قصيرة حول خبرتك ومساهمتك في OM Academy. لا تنطبق متطلبات الممارسة السريرية على هذا المسار التعليمي."
  ],
  "Six short questions, about two minutes. Choose the answer that best reflects your practice.": [
    "Six questions courtes, environ deux minutes. Choisissez la réponse qui reflète le mieux votre pratique.",
    "ستة أسئلة قصيرة تستغرق نحو دقيقتين. اختر الإجابة التي تعكس ممارستك على أفضل وجه."
  ],
  "{n} of {total} answered": [
    "{n} réponses sur {total}",
    "تمت الإجابة عن {n} من أصل {total}"
  ],
  "Question {n} of {total}": [
    "Question {n} sur {total}",
    "السؤال {n} من أصل {total}"
  ],
  "Please answer every question before continuing.": [
    "Veuillez répondre à chaque question avant de continuer.",
    "يرجى الإجابة عن جميع الأسئلة قبل المتابعة."
  ],
  "See my screening result": [
    "Voir mon résultat de présélection",
    "عرض نتيجة الفرز الأولي"
  ]
};

export function applicationText(locale:SiteLocale, english:string, values:Record<string,string|number>={}) {
  const translated=locale==="en"?english:copy[english]?.[locale==="fr"?0:1]??english;
  return translated.replace(/\{(\w+)\}/g,(match,key:string)=>String(values[key]??match));
}
export function useApplicationCopy() {
  const { locale } = useSiteLanguage();
  const t=(english:string,values:Record<string,string|number>={})=>applicationText(locale,english,values);
  const errorText = (english: string) => {
    if (locale === "en" || copy[english]) return t(english);
    // Zod's generic limits include the numerical maximum; preserve it in the localized UI.
    const max = /Too big: expected string to have <=(\d+) characters/i.exec(english);
    if (max) return locale === "fr" ? `Maximum ${max[1]} caractères.` : `الحد الأقصى ${max[1]} حرفاً.`;
    return locale === "fr" ? "Veuillez vérifier ce champ." : "يرجى التحقق من هذا الحقل.";
  };
  return { locale, t, errorText };
}
