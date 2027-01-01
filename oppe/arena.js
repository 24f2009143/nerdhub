import { execute, stop } from "./runtime.js";

const judge = "# Only run your own reviewed solution. This executes local code without a sandbox.\nimport json, os, subprocess, tempfile\nfrom pathlib import Path\n\ndata = json.loads(__PAYLOAD__)\njava = data[\"java\"]\nwith tempfile.TemporaryDirectory() as folder:\n    src = Path(folder) / (\"Main.java\" if java else \"answer.sh\")\n    src.write_text(data[\"code\"], encoding=\"utf-8\")\n    if java:\n        subprocess.run([\"javac\", \"-encoding\", \"UTF-8\", \"--release\", \"17\", src.name],\n                       cwd=folder, check=True, timeout=30)\n    command = [\"java\", \"-cp\", \".\", \"Main\"] if java else [\"bash\", \"answer.sh\"]\n    passed = 0\n    for i, test in enumerate(data[\"cases\"]):\n        result = subprocess.run(command, cwd=folder, input=test[\"input\"]+\"\\n\",\n                                env=dict(os.environ, LC_ALL=\"C\"), timeout=5,\n                                capture_output=True, text=True, encoding=\"utf-8\")\n        actual = result.stdout.removesuffix(\"\\n\")\n        ok = result.returncode == 0 and actual == test[\"output\"]\n        passed += ok\n        print(\"Public\" if i < 2 else \"Hidden\", i+1 if i < 2 else i-1, \"PASS\" if ok else \"FAIL\")\n        if not ok and i < 2:\n            print(\"Expected\", repr(test[\"output\"]), \"received\", repr(actual), result.stderr[:500])\n    print(f\"{passed}/{len(data['cases'])} passed\")\n    raise SystemExit(int(passed != len(data[\"cases\"])))\n";

function downloadSource(java, code, cases) {
  const payload = JSON.stringify({ java, code, cases });
  return judge.replace("__PAYLOAD__", () => JSON.stringify(payload));
}

function matches(actual, expected) {
  return actual.replace(/\r\n/g, "\n").replace(/\n$/, "") === expected;
}

function grade(results, cases) {
  return cases.map(({ output }, i) => {
    const r = results[i];
    const label = i < 2 ? "Public " + (i + 1) : "Hidden " + (i - 1);
    if (r && !r.errorText && matches(r.output, output)) return label + " · Passed";
    if (i >= 2) return label + (r?.errorText ? " · Runtime error" : " · Failed");
    return label + " · " + (r?.errorText || "Expected " + JSON.stringify(output) +
      ", got " + JSON.stringify(r?.output));
  }).join("\n");
}

const root = document.documentElement;
const isDark = () => root.dataset.theme === "dark";
const paint = () => root.classList.toggle("dark", isDark());
paint();
new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
document.querySelector("#theme").onclick = () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  window.nhTheme?.choose(root.dataset.theme);
};

const track = document.body.dataset.track;
const local = track === "java" || track === "sc";
const data = JSON.parse(document.querySelector("#cases").textContent);
const starter = track === "java" ?
  "import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        \n    }\n}" :
  track === "sc" ? "#!/usr/bin/env bash\n" : "# Read from standard input\n";

for (const card of document.querySelectorAll("article")) {
  const cases = data[card.id];
  const area = card.querySelector(".practice");
  const key = "nh:arena:v1:" + track + ":" + card.id;
  const editor = area.querySelector("textarea");
  const result = area.querySelector("pre");
  const say = text => { result.textContent = text; };
  editor.value = starter;
  try { editor.value = localStorage.getItem(key) ?? starter; } catch {}
  editor.oninput = () => {
    say("");
    try { localStorage.setItem(key, editor.value); }
    catch { say("Storage unavailable. Copy your draft before leaving."); }
  };
  area.hidden = false;
  if (local) {
    area.querySelector("button").onclick = () => {
      const source = downloadSource(track === "java", editor.value, cases);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([source], { type: "text/plain" }));
      a.download = card.id + ".py";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      say("Review the downloaded file. Run only your own trusted code.\npython3 " + a.download);
    };
    const prediction = area.querySelector(".prediction");
    const input = area.querySelector(".challenge");
    const feedback = area.querySelector("output");
    let i = 2;
    input.textContent = cases[i].input;
    area.querySelector(".check").onclick = () => {
      if (!matches(prediction.value, cases[i].output)) {
        feedback.textContent = "Try again. Check spacing and order.";
        return;
      }
      i++;
      feedback.textContent = (i - 2) + " of 3 correct";
      if (i === cases.length) {
        area.querySelector(".check").disabled = true;
        prediction.readOnly = true;
      } else {
        input.textContent = cases[i].input;
        prediction.value = "";
      }
    };
  } else {
    const cancel = area.querySelector(".stop");
    cancel.onclick = stop;
    for (const button of area.querySelectorAll("[data-count]")) {
      button.onclick = async () => {
        const tests = cases.slice(0, Number(button.dataset.count));
        const controls = document.querySelectorAll("[data-count]");
        controls.forEach(b => b.disabled = true);
        editor.readOnly = true;
        cancel.hidden = false;
        try {
          const results = await execute(editor.value, tests.map(t => t.input), false, say);
          say(grade(results, tests));
        } catch (error) {
          say(error.message);
        } finally {
          controls.forEach(b => b.disabled = false);
          editor.readOnly = false;
          cancel.hidden = true;
        }
      };
    }
  }
}
