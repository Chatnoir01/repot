const strategies=new Map([['loop-boundary','boundary-comparison'],['loop-variable-name','rename-and-compare'],['loop-choice','parallel-trace'],['array-index','index-visualization']]);
export function diagnose(event){
 const result=(family,strategy,evidence='',conceptualEvidence=false)=>({family,strategy,evidence,conceptualEvidence});
 if(!event||typeof event!=='object')return result('unknown','none');
 const stderr=typeof event.stderr==='string'?event.stderr.slice(0,5000):'';
 switch(event.kind){
 case 'technical-error':return result('technical','retry-runtime',stderr);
 case 'compile-error':
 if(/undeclared|unknown identifier|not declared|undefined name/i.test(stderr))return result('identifier','check-declaration',stderr);
 if(/semicolon|expected|unexpected|syntax|token/i.test(stderr))return result('syntax-delimiter','inspect-diagnostic',stderr);
 return result('compile-unknown','inspect-diagnostic',stderr);
 case 'prediction':if(event.passed===false)return result('prediction-mismatch',strategies.get(event.concept)||'ask-explanation','Incorrect prediction; cause unconfirmed.',true);break;
 case 'test':case 'transfer':if(event.passed===false)return result('output-mismatch','compare-expected-actual','Failed behavioral check; cause unconfirmed.');
 }
 return result('unknown','none');
}