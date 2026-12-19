export function pythonTestProgram(workbook,draft){
 const files=Object.fromEntries(Object.entries(workbook.files).flatMap(([path,file])=>
  typeof file.text==="string"&&/^[\w.-]+(?:\/[\w.-]+)*$/.test(path)&&!path.split("/").some(part=>part==="."||part==="..")
   ?[[path,Object.hasOwn(draft,path)?draft[path]:file.text]]:[]
 ));
 const tests=workbook.tests.filter(path=>path.endsWith(".py")&&Object.hasOwn(files,path));
 if(!tests.length)return null;
 return [
  "import json, os, sys, tempfile, pytest",
  "from pathlib import Path",
  "files, tests = json.loads("+JSON.stringify(JSON.stringify([files,tests]))+")",
  "home = os.getcwd()",
  "with tempfile.TemporaryDirectory() as folder:",
  "    os.chdir(folder)",
  "    sys.path.insert(0, folder)",
  "    for filename, text in files.items():",
  "        path = Path(filename)",
  "        path.parent.mkdir(parents=True, exist_ok=True)",
  "        path.write_text(text, encoding='utf-8')",
  "    try:",
  "        status = pytest.main(['-q', '--color=no', '--capture=sys', '--tb=short', '-p', 'no:cacheprovider', *tests])",
  "    finally:",
  "        os.chdir(home)",
  "    if status != 0:",
  "        raise RuntimeError(f'Tests non validés (pytest : {status})')"
 ].join("\n");
}
