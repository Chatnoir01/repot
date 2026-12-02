// Catalog entries do not imply execution, courses or assessment support.
const entries=[
  {
    "id": "c",
    "name": "C",
    "family": "Généraliste",
    "runtime": "browser",
    "track": "c"
  },
  {
    "id": "js",
    "name": "JavaScript",
    "family": "Web",
    "runtime": "browser",
    "track": "js"
  },
  {
    "id": "web",
    "name": "HTML/CSS",
    "family": "Web",
    "runtime": "preview",
    "track": "web"
  },
  {
    "id": "python",
    "name": "Python",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "cpp",
    "name": "C++",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "csharp",
    "name": "C#",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "java",
    "name": "Java",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "go",
    "name": "Go",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "rust",
    "name": "Rust",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "zig",
    "name": "Zig",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "ruby",
    "name": "Ruby",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "d",
    "name": "D",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "nim",
    "name": "Nim",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "crystal",
    "name": "Crystal",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "v",
    "name": "V",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "odin",
    "name": "Odin",
    "family": "Généraliste",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "typescript",
    "name": "TypeScript",
    "family": "Web",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "php",
    "name": "PHP",
    "family": "Web",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "html",
    "name": "HTML",
    "family": "Web",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "css",
    "name": "CSS",
    "family": "Web",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "wasm",
    "name": "WebAssembly",
    "family": "Web",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "swift",
    "name": "Swift",
    "family": "Mobile",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "kotlin",
    "name": "Kotlin",
    "family": "Mobile",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "dart",
    "name": "Dart",
    "family": "Mobile",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "objc",
    "name": "Objective-C",
    "family": "Mobile",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "r",
    "name": "R",
    "family": "Données",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "julia",
    "name": "Julia",
    "family": "Données",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "matlab",
    "name": "MATLAB",
    "family": "Données",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "octave",
    "name": "GNU Octave",
    "family": "Données",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "sql",
    "name": "SQL",
    "family": "Bases de données",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "plsql",
    "name": "PL/SQL",
    "family": "Bases de données",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "tsql",
    "name": "T-SQL",
    "family": "Bases de données",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "bash",
    "name": "Bash",
    "family": "Automatisation",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "powershell",
    "name": "PowerShell",
    "family": "Automatisation",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "perl",
    "name": "Perl",
    "family": "Automatisation",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "lua",
    "name": "Lua",
    "family": "Automatisation",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "awk",
    "name": "AWK",
    "family": "Automatisation",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "haskell",
    "name": "Haskell",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "ocaml",
    "name": "OCaml",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "elixir",
    "name": "Elixir",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "erlang",
    "name": "Erlang",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "fsharp",
    "name": "F#",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "scala",
    "name": "Scala",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "clojure",
    "name": "Clojure",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "lisp",
    "name": "Common Lisp",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "scheme",
    "name": "Scheme",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "racket",
    "name": "Racket",
    "family": "Fonctionnel",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "prolog",
    "name": "Prolog",
    "family": "Logique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "datalog",
    "name": "Datalog",
    "family": "Logique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "asm-x86",
    "name": "Assembleur x86",
    "family": "Bas niveau",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "asm-arm",
    "name": "Assembleur ARM",
    "family": "Bas niveau",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "asm-riscv",
    "name": "Assembleur RISC-V",
    "family": "Bas niveau",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "vhdl",
    "name": "VHDL",
    "family": "Électronique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "verilog",
    "name": "Verilog",
    "family": "Électronique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "systemverilog",
    "name": "SystemVerilog",
    "family": "Électronique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "gdscript",
    "name": "GDScript",
    "family": "Jeux",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "solidity",
    "name": "Solidity",
    "family": "Blockchain",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "move",
    "name": "Move",
    "family": "Blockchain",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "cairo",
    "name": "Cairo",
    "family": "Blockchain",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "cobol",
    "name": "COBOL",
    "family": "Historique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "fortran",
    "name": "Fortran",
    "family": "Historique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "pascal",
    "name": "Pascal",
    "family": "Historique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "ada",
    "name": "Ada",
    "family": "Historique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "basic",
    "name": "BASIC",
    "family": "Historique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "smalltalk",
    "name": "Smalltalk",
    "family": "Historique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "apl",
    "name": "APL",
    "family": "Historique",
    "runtime": "unavailable",
    "track": null
  },
  {
    "id": "forth",
    "name": "Forth",
    "family": "Historique",
    "runtime": "unavailable",
    "track": null
  }
];
export function languages(){return entries.map(x=>({...x}));}
export function language(id){const x=entries.find(x=>x.id===id);return x?{...x}:null;}
export function searchLanguages(query=""){const q=String(query).trim().toLowerCase();return languages().filter(x=>(x.name+" "+x.family+" "+x.id).toLowerCase().includes(q));}
export function canExecute(id){return language(id)?.runtime==="browser";}
