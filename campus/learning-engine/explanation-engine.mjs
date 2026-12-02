// Original prompts inspired by established pedagogy, not an AI diagnosis.
const strategies={
  "compile-error": [
    [
      "diagnostic",
      "Lire le diagnostic",
      "Repère le premier diagnostic du compilateur et la ligne concernée. Lis aussi la ligne précédente."
    ],
    [
      "contrast",
      "Comparer deux formes",
      "Compare la déclaration ou les délimiteurs signalés avec un exemple C valide de cette notion."
    ],
    [
      "isolation",
      "Réduire le problème",
      "Dans une copie, isole l'instruction signalée et les déclarations nécessaires. Compile cette version minimale."
    ],
    [
      "self-explain",
      "Expliquer son intention",
      "Décris ce que chaque élément de la ligne doit faire. Vérifie que le compilateur peut reconnaître chaque nom et chaque symbole."
    ],
    [
      "one-change",
      "Tester une hypothèse",
      "Change un seul élément que le diagnostic justifie, puis compile de nouveau. Note si le premier message disparaît."
    ]
  ],
  "prediction": [
    [
      "prediction",
      "Prédire et vérifier",
      "Écris ta prédiction avant l'exécution, puis compare-la au résultat observé."
    ],
    [
      "trace",
      "Tracer les valeurs",
      "Sur papier ou dans la vue d'observation, note les valeurs avant et après chaque instruction pertinente."
    ],
    [
      "self-explain",
      "Expliquer le raisonnement",
      "Explique à voix haute pourquoi chaque instruction s'exécute ou non."
    ],
    [
      "contrast",
      "Comparer deux cas",
      "Prends deux entrées simples qui diffèrent sur un seul point. Prédis chaque résultat avant de les vérifier."
    ],
    [
      "application",
      "Transférer à un usage réel",
      "Ouvre l'application concrète de cette notion. Identifie la partie qui applique le même principe."
    ]
  ],
  "test": [
    [
      "evidence",
      "Comparer les résultats",
      "Repère le premier écart entre la sortie attendue et la sortie réelle. Il indique le symptôme, pas nécessairement la cause."
    ],
    [
      "trace",
      "Suivre les valeurs",
      "Note les valeurs des variables qui contribuent au résultat, juste avant et après leur modification."
    ],
    [
      "boundary",
      "Explorer les cas limites",
      "Essaie une entrée minimale et une entrée proche d'un seuil, si le programme accepte des entrées. Compare les résultats."
    ],
    [
      "self-explain",
      "Expliquer chaque décision",
      "Décris à voix haute l'objectif puis les étapes réellement exécutées. À quel moment les deux divergent-ils ?"
    ],
    [
      "isolation",
      "Isoler et vérifier",
      "Dans une copie, réduis le programme à la partie qui produit l'écart, puis vérifie une hypothèse à la fois."
    ],
    [
      "application",
      "Relier à une application",
      "Consulte l'exemple concret associé au cours et compare son raisonnement au tien, sans copier une solution aveuglément."
    ]
  ]
};
export function explanationFor(kind,attempt=0){
 if(!Object.hasOwn(strategies,kind)||!Number.isSafeInteger(attempt)||attempt<0)return null;
 const items=strategies[kind],index=attempt%items.length;
 const [id,title,prompt]=items[index];return {id,title,prompt,index,total:items.length};
}
export function isLearningFailure(event){return event?.kind==="compile-error"||(["prediction","test"].includes(event?.kind)&&event.passed===false);}
