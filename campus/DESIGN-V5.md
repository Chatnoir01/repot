# Campus — design V5 (jetons racine)

Dernière mise à jour : 11 décembre 2026.

V5 est la **couche de jetons partagée** définie dans `product-shell.css`. Contrairement à
V11, ses valeurs sont déclarées sur `:root` : elles s'appliquent donc à **toutes** les pages
du Campus, y compris les sous-pages qui ne chargent pas `design-v11.css`
(`essentiel/`, `fondations/`, `labs/`, `universal/`).

## Jetons

| Jeton | Valeur | Rôle |
|---|---|---|
| `--campus-paper` | `#f5f6f8` | fond clair |
| `--campus-surface` | `#ffffff` | panneau clair |
| `--campus-ink` | `#101214` | texte principal |
| `--campus-muted` | `#565d6c` | texte secondaire |
| `--campus-border` | `#dfe2e8` | filets |
| `--campus-soft` | `#e8efff` | fond d'accent doux |
| `--campus-accent` | `#315fc4` | accent principal |
| `--campus-accent-dark` | `#244a9f` | accent : survol/actif |
| `--campus-night` | `#101214` | fond sombre |
| `--campus-night-panel` | `#191c20` | panneau sombre |
| `--campus-night-code` | `#101214` | terminal/éditeur (V5) |
| `--campus-night-border` | `#626a75` | filets sombres |
| `--campus-night-ink` | `#f8f8fb` | texte sombre |
| `--campus-night-muted` | `#bfc6d1` | texte sombre secondaire |
| `--campus-night-accent` | `#79a9ff` | accent sombre |
| `--campus-success` / `--campus-warning` / `--campus-danger` | `#216b4d` / `#805c16` / `#a33842` | états |
| `--campus-radius-control` / `--campus-radius-panel` | `8px` / `14px` | rayons |
| `--campus-touch` | `44px` | cible tactile minimale |
| `--campus-font` / `--campus-mono` | system-ui / ui-monospace | polices V5 |

## Relation avec V11

`design-v11.css` redéfinit une partie de ces jetons sous `body:has(.play-home)` :
le Campus principal bascule alors en palette V11 (`--campus-paper:#f5f3ea`,
`--campus-night-code:#0d1210`, `--campus-accent:#1f5c41`), tandis que les sous-pages
restent en V5. Voir `DESIGN-V11.md`.

## Tests

- `tests/v5-design-tokens.test.mjs` : contrastes WCAG AA des paires V5.
- `tests/campus-product-shell.test.mjs` : en-tête partagé et présence de la feuille.
- `tests/campus-workspace-system.test.mjs` : cohérence avec `workspace-system.css`.

`scripts/design-smoke.mjs` (navigateur) vérifie lui que la racine affiche bien les jetons
V5 sur les sous-pages, et les jetons V11 sur le studio du Campus.
