// Onboarding is a one-time tour; it never gates the parcours and holds no progress.
export const ONBOARD_KEY="devlab-onboarded-v1";
export const ONBOARD_SEEN="seen";
export function readOnboarded(storage){
 try{return storage.getItem(ONBOARD_KEY)===ONBOARD_SEEN;}catch{return false;}
}
export function saveOnboarded(storage){
 try{storage.setItem(ONBOARD_KEY,ONBOARD_SEEN);return true;}catch{return false;}
}
export function resetOnboarding(storage){
 try{storage.removeItem(ONBOARD_KEY);return true;}catch{return false;}
}
// Show only for a first visit without progress. A blocked storage means the tour
// could never be remembered, so it would nag: stay quiet instead.
export function shouldShowOnboarding({storage,hasProgress=false,force=false}={}){
 if(force)return true;
 if(hasProgress)return false;
 try{return storage.getItem(ONBOARD_KEY)!==ONBOARD_SEEN;}catch{return false;}
}
