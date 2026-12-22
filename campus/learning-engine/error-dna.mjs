// Classification of observed error symptoms. Families describe what was observed;
// strategies name a next check. They never confirm a cause.
const strategies=new Map([['loop-boundary','boundary-comparison'],['loop-variable-name','rename-and-compare'],['loop-choice','parallel-trace'],['array-index','index-visualization']]);
// Observable mismatch kinds produced by logic-engine (compareBehavior / compareRows) and checkSuite.
export const observations=Object.freeze([
 'missing-output','extra-output','whitespace','numeric-value','different-output','same-display-mismatch',
 'result-table','missing-row','extra-row','row-shape','missing-column','extra-column','cell-type','cell-value'
]);
const observationFamilies=Object.freeze({
 'missing-output':['output-missing','check-output-reached'],
 'extra-output':['output-extra','check-extra-output'],
 'whitespace':['output-whitespace','compare-characters'],
 'numeric-value':['output-numeric','trace-values'],
 'different-output':['output-different','compare-value'],
 'same-display-mismatch':['output-format','check-types-and-format'],
 'result-table':['sql-result-table','check-result-table'],
 'missing-row':['sql-missing-row','check-filter'],
 'extra-row':['sql-extra-row','check-filter'],
 'row-shape':['sql-row-shape','check-row-shape'],
 'missing-column':['sql-missing-column','check-select-columns'],
 'extra-column':['sql-extra-column','check-select-columns'],
 'cell-type':['sql-cell-type','check-sql-types'],
 'cell-value':['sql-cell-value','check-cell-value']
});
export function isObservation(value){return typeof value==='string'&&Object.hasOwn(observationFamilies,value);}
export function diagnose(event){
 const result=(family,strategy,evidence='',conceptualEvidence=false,observation=null)=>({family,strategy,evidence,conceptualEvidence,observation});
 if(!event||typeof event!=='object')return result('unknown','none');
 const stderr=typeof event.stderr==='string'?event.stderr.slice(0,5000):'';
 switch(event.kind){
 case 'technical-error':return result('technical','retry-runtime',stderr);
 case 'compile-error':
  if(/undeclared|unknown identifier|not declared|undefined name/i.test(stderr))return result('identifier','check-declaration',stderr);
  if(/expected\s+['"]?\}['"]?|missing\s+['"]?\}['"]?|unmatched\s+['"]?\{/i.test(stderr))return result('block-brace','check-block',stderr);
  if(/incompatible|invalid conversion|cannot convert|too (?:few|many) arguments|assigning to .* from/i.test(stderr))return result('type-mismatch','check-types',stderr);
  if(/semicolon|expected|unexpected|syntax|token/i.test(stderr))return result('syntax-delimiter','inspect-diagnostic',stderr);
  return result('compile-unknown','inspect-diagnostic',stderr);
 case 'prediction':if(event.passed===false)return result('prediction-mismatch',strategies.get(event.concept)||'ask-explanation','Incorrect prediction; cause unconfirmed.',true);break;
 case 'test':case 'transfer':if(event.passed===false){
  if(isObservation(event.observation)){const [family,strategy]=observationFamilies[event.observation];return result(family,strategy,'Failed behavioral check; cause unconfirmed.',false,event.observation);}
  return result('output-mismatch','compare-expected-actual','Failed behavioral check; cause unconfirmed.');
 }break;
 }
 return result('unknown','none');
}
