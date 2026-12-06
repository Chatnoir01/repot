// Nox reflects evidence from the existing learning engine. Nothing here grants XP or mastery.
const feedback = {
 route: ["Repos","Ton parcours","Sélectionne une étape. Nox se déplace sans modifier tes résultats."],
 welcome: ["Salut","Prêt à apprendre ?","Choisis une notion et avance à ton rythme."],
 lesson: ["Présentation","On découvre la notion","Lis l’exemple, puis essaie de prévoir ce que le code va faire."],
 mission: ["Repos","À toi de jouer","Observe le code et réfléchis avant de répondre."],
 help: ["Réflexion","On reprend ensemble","Utilise l’explication ou un exemple différent, sans pression."],
 "quiz-correct": ["Réussite","Bonne réponse !","Maintenant, confirme ton raisonnement avec un autre exemple ou du vrai code."],
 "quiz-assisted": ["Salut","Bonne réponse avec aide","Refais un exemple sans aide pour vérifier ce que tu as compris."],
 "quiz-incorrect": ["Réflexion","Une occasion d’apprendre","Compare ton raisonnement avec l’explication, puis réessaie."],
 "practice-correct": ["Réussite","Exemple réussi !","Tu as répondu correctement à cette variante. Continue à pratiquer."],
 "practice-incorrect": ["Réflexion","Regarde ce qui change","Reprends les étapes de cet exemple."],
 "code-running": ["Compilation","Exécution en cours","Le moteur de code travaille. Attendons son résultat réel."],
 "code-passed": ["Réussite","Tests réussis !","Les cas de test ont réussi pour ce programme."],
 "code-failed": ["Réflexion","À corriger","Observe le résultat attendu et celui de ton programme."],
 "code-finished": ["Salut","Exécution terminée","Observe la sortie. Une exécution seule ne valide pas un projet."],
 "code-stopped": ["Repos","Exécution interrompue","Ton code reste disponible. Tu peux relancer."],
 "code-unverified": ["Réflexion","Pas de validation","Vérifie les messages du moteur et relance si nécessaire."],
 studio: ["Repos","Bienvenue au studio","Écris, exécute et teste ton programme."],
 summary: ["Salut","Regarde ton bilan","Révise les notions difficiles et confirme tes réponses par la pratique."]
};
export const noxEvents=Object.freeze(Object.keys(feedback));
export function noxMessage(type){const [clip,title,body]=feedback[Object.hasOwn(feedback,type)?type:"mission"];return {clip,title,body};}
export function predictionEvent(correct,assisted=false){return correct?(assisted?"quiz-assisted":"quiz-correct"):"quiz-incorrect";}
export function testEvent(status){return status==="passed"?"code-passed":status==="failed"?"code-failed":"code-unverified";}
export function motionAllowed({enabled,visible,foreground,reducedMotion,busy=false}){return enabled&&visible&&foreground&&!reducedMotion&&!busy;}
