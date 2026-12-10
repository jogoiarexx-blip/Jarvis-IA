// Explicit user-reported outcomes, without source code or automatic retraining.
export const PATCH_FEEDBACK_KEY='jarvis-patch-feedback-v1';
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const validRules=new Set(['json-trailing-comma','math-pi','math-e','number-nan','console-warn','math-pi-mixed','math-infinity','number-infinity']);
export function validateFeedback(rows){
 if(!Array.isArray(rows)||rows.length>100)throw Error('Histórico de validações inválido');
 const seen=new Set();return rows.map(x=>{
 if(!x||!hash(x.hash)||seen.has(x.hash)||!['aprovado pelo usuário','reprovado pelo usuário'].includes(x.outcome)||!Array.isArray(x.rules)||!x.rules.length||x.rules.length>16||x.rules.some(r=>!validRules.has(r))||typeof x.at!=='string'||x.at.length>32||!Number.isFinite(Date.parse(x.at)))throw Error('Registro inválido');
 seen.add(x.hash);return {hash:x.hash,outcome:x.outcome,rules:[...new Set(x.rules)],at:x.at};});
}
export function recordFeedback(rows,x,approved=false){if(approved!==true)throw Error('Confirmação necessária');return validateFeedback([...validateFeedback(rows).filter(r=>r.hash!==x.hash),x].slice(-100));}
export function summarizeFeedback(rows){const totals={};for(const x of validateFeedback(rows))for(const rule of x.rules){const t=totals[rule]??={approved:0,rejected:0};t[x.outcome==='aprovado pelo usuário'?'approved':'rejected']++;}return totals;}
