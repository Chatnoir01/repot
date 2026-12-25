// Le compilateur C de Campus, utilisable depuis Node : le même code que dans le navigateur.
import "../academy-v4/c/analyse.js";
import "../academy-v4/c/generation.js";
import "../academy-v4/c/bibliotheque.js";
export const CampusC=globalThis.CampusC;
export async function executer(sources,options={}){const p=CampusC.compiler(sources,options);return {...await CampusC.executer(p,options),avertissements:p.avertissements};}
/* Rend {stdout, stderr, code}. Un refus du compilateur ou un arrêt du programme lève une erreur. */
export async function compileRun(source,stdin=""){const r=await executer(source,{stdin});if(!r.ok)throw new Error(r.erreur);return {stdout:r.stdout.trim(),stderr:r.stderr,code:r.exitCode};}
