import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {trainEducation,evaluateEducation,classificationMetrics} from '../../src/education-neural.js';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const pack=read('train.json'),validation=read('validation-intents.json'),holdout=read('i08-holdout.json');
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const reserved=new Set([...pack.rows,...validation].map(x=>norm(x.text)));
for(const x of holdout){if(reserved.has(norm(x.text)))throw Error('Holdout duplicado');reserved.add(norm(x.text));}
const options={epochs:40,seed:51,validation,patience:5};
const baseline=trainEducation(pack,options),balanced=trainEducation(pack,{...options,balance:true});
const metrics=(m,rows)=>classificationMetrics(evaluateEducation(m,rows).matrix);
const a=metrics(baseline.model,validation),b=metrics(balanced.model,validation);
const choose=b.macroF1>a.macroF1&&b.accuracy>=a.accuracy-.03;
const result=choose?balanced:baseline;
const report={selected:choose?'balanced':'baseline',count:result.count,excluded:result.excluded,curve:result.curve,validationCurve:result.validationCurve,validation:evaluateEducation(result.model,validation),comparison:{baseline:a,balanced:b},holdout:metrics(result.model,holdout),holdoutMatrix:evaluateEducation(result.model,holdout).matrix};
const raw=JSON.stringify(result.model),hash=createHash('sha256').update(raw).digest('hex');
writeFileSync(new URL('education-weights.json',import.meta.url),raw);writeFileSync(new URL('education-metrics.json',import.meta.url),JSON.stringify(report,null,2));console.log('SHA256 pesos:',hash);console.log(JSON.stringify(report));