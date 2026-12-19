export const javascriptPilot = Object.freeze(["js-first", "js-access", "js-cart"]);

export function nextPilotMission(getSession) {
 const sessions = javascriptPilot.map(getSession);
 const index = sessions.findIndex(session => session?.step !== 3);
 if (index === -1) return null;
 return {id:javascriptPilot[index], index, started:sessions.some(session => session?.step > 0)};
}

export function restoredPilotMission(state,hash) {
 return hash==="#play-arena"&&javascriptPilot.includes(state?.campusPilot)?state.campusPilot:null;
}

export function pilotHistoryState(state,id) {
 const next={...state};
 if(javascriptPilot.includes(id))next.campusPilot=id;
 else delete next.campusPilot;
 return next;
}

export function followingPilotMission(id) {
 const index = javascriptPilot.indexOf(id);
 return index < 0 ? undefined : javascriptPilot[index + 1] ?? null;
}
