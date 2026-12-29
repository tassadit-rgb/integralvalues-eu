// Versioned OM Academy professional education/mentoring preselection.
// No clinical licence, clinical insurance, IV supervision or solidarity gate.
export const SCREENING_TRACKS = ["iv","om"] as const;
export type ScreeningTrack = typeof SCREENING_TRACKS[number];
export const SCREENING_VERSIONS:Record<ScreeningTrack,string>={iv:"iv-practice-v1",om:"om-education-v1"};
export const SCREENING_TRACK_KEY="screening_track";
export const SCREENING_VERSION_KEY="screening_version";
export function trackForInterest(value:unknown):ScreeningTrack|null {
  return value==="om"?"om":value==="iv"||value==="both"?"iv":null;
}
type OMQuestion={id:string;question:string;help?:string;options:{value:string;label:string}[]};
export const OM_SCREENING_QUESTIONS:OMQuestion[]=[
  {id:"om_expertise",question:"Which area best describes your professional expertise?",options:[
    {value:"education",label:"Education, training or curriculum design"},
    {value:"leadership",label:"Leadership, coaching or organisational development"},
    {value:"research",label:"Research, professional practice or subject expertise"},
    {value:"other",label:"Other relevant expertise"}]},
  {id:"om_training",question:"How have you developed your relevant expertise?",options:[
    {value:"formal",label:"Formal qualifications or professional certification"},
    {value:"practice",label:"Professional experience or portfolio"},
    {value:"developing",label:"Currently developing expertise / in training"}]},
  {id:"om_experience",question:"What experience do you have in your field?",options:[
    {value:"3_plus",label:"Three years or more"},
    {value:"1_3",label:"Between one and three years"},
    {value:"under_1",label:"Less than one year / emerging practitioner"}]},
  {id:"om_delivery",question:"How would you like to contribute to OM Academy?",options:[
    {value:"mentor",label:"Mentoring or professional guidance"},
    {value:"teach",label:"Teaching, workshops or learning resources"},
    {value:"research",label:"Research, content or programme development"},
    {value:"discuss",label:"Open to discussing the best contribution"}]},
  {id:"om_quality",question:"How do you approach quality and continuous development?",options:[
    {value:"feedback",label:"I use feedback, reflection and ongoing learning"},
    {value:"developing",label:"I am developing my approach"},
    {value:"discuss",label:"I would like to discuss the standards"}]},
  {id:"om_ethics",question:"Are you willing to work within professional ethics, respectful learning environments and confidentiality?",options:[
    {value:"yes",label:"Yes"},
    {value:"read_first",label:"I would like to review the standards first"},
    {value:"discuss",label:"I would like to discuss expectations"}]},
];
// Every complete, recognized set is routed to manual review; no automatic
// acceptance or claim of verified credentials.
export function scoreOmAnswers(answers:Record<string,string>) {
  if(Object.keys(answers).length!==OM_SCREENING_QUESTIONS.length ||
    !OM_SCREENING_QUESTIONS.every(q=>q.options.some(option=>option.value===answers[q.id])))
    throw new Error("Invalid OM Academy screening answers");
  return "conditional" as const;
}

export function validateApplicationScreening(interest:unknown,providedTrack:unknown,answers:Record<string,string>,claimed:unknown,ivScore:(answers:Record<string,string>)=>"eligible"|"conditional"|"not_eligible") {
  const track=trackForInterest(interest);
  if(!track || track!==providedTrack) throw new Error("Screening track mismatch; please repeat the screening.");
  const outcome=track==="om"?scoreOmAnswers(answers):ivScore(answers);
  if(outcome!==claimed || outcome==="not_eligible") throw new Error("Screening mismatch; please repeat the screening.");
  return {track,outcome};
}
