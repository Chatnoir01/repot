export function learningModes({visual=false,prediction=false,manual=false}={}){
 return ["course",...(visual?["simulation"]:[]),...(prediction?["prediction"]:[]),manual?"manual-project":"code-test"];
}
export const modeLabels=Object.freeze({course:"Cours",simulation:"Simulation",prediction:"Prédiction","manual-project":"Projet visuel","code-test":"Programmation testée"});
