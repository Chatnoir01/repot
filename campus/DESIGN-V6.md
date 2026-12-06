# Campus V6 — activité d'abord, compagnon sur la carte

## Périmètre
- Navigation principale : Accueil (reprise), Apprendre (carte), Pratiquer (aventures), Studio, Progression. Ressources séparées. Menu latéral à partir de 1080 px et barre basse sous 701 px. Anciennes ancres préservées.
- Accueil compact ; consigne, progression de session et activité au premier plan ; assistance Nox déplacée après le contenu de la mission. Aucun changement aux moteurs d'exécution, aux scores ou aux données de cours.
- Carte : voie réservée à l'avatar, distincte des boutons numérotés ; accès clavier, sélection libre, état de preuve conservé. Le personnage rejoint l'étape consultée. La sélection avance automatiquement après un nouveau test réellement réussi, en sautant les étapes déjà testées/pratiquées. Une simple consultation, un quiz, un échec ou une pratique déclarée ne déclenche pas cette avance.
- V35 inchangé : le clip existant « Marche sur place » est accéléré à 1,65× pendant le déplacement, puis retour au repos. Ce n'est pas une nouvelle capture de course. Un seul renderer ; aucun téléchargement lourd sans activation, image statique si mouvement réduit, statut de chargement et retour à l'image en cas d'erreur. Passage dans le Studio natif sans rechargement ; les laboratoires externes à cette page gardent leur navigation actuelle.
- La refonte suivante devra consolider les interfaces séparées (bibliothèque, Fondations, labs), les exercices par compétence et difficulté et les contenus de tous les parcours. Ce lot ne prétend pas refondre tous ces contenus.

## Validation
- Tests unitaires : 245, dont les transitions de preuve, limitation du temps de déplacement et respect de la préférence de mouvement.
- Vérificateur de structure : 10 pages.
- Build éditeur et viewer local ; fichier GLB inchangé.
- Le test navigateur `scripts/campus-layout-smoke.mjs` vérifie 320/390/820/1440 px, parcours accessible statique, déplacement 3D avec clip et renderer unique, échec/réussite réels du Studio. Intégré à la CI navigateur ; les autres tests ne sont pas supprimés.
- Aucun benchmark sur appareil physique ou jugement qualitatif de l'apparence n'est déduit d'un test automatisé.
