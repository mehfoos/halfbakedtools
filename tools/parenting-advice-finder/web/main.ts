// Browser code for the topic page: the optional "Narrow it down" questions. Nothing is sent anywhere; the answers
// live in the page address (AGENTS.md, principle 4).
import { parse, toSearch, plan, type Answers } from "./narrow.ts";

export function start(doc: Document) {
  const form = doc.getElementById("narrow");
  const advice = doc.getElementById("advice");
  if (!form || !advice) return;
  const sections = [...advice.querySelectorAll<HTMLElement>(".advice-section")];
  const points = [...advice.querySelectorAll<HTMLElement>(".point")].map((el) => ({ id: el.id, focus: el.dataset.focus, el }));

  const apply = (a: Answers) => {
    const { first, highlight } = plan(a, points);
    sections.forEach((s, i) => {
      const k = first.indexOf(s.dataset.section!);
      s.style.order = k >= 0 ? String(k - first.length) : String(i);
      s.classList.toggle("highlight", k >= 0);
    });
    for (const p of points) p.el.classList.toggle("highlight", highlight.includes(p.id));
  };

  const answers = parse(location.search);
  for (const name of ["focus", "seen"] as const) {
    const input = form.querySelector<HTMLInputElement>(`input[name="${name}"][value="${answers[name]}"]`);
    if (input) input.checked = true;
  }
  if (answers.focus || answers.seen) (form as HTMLDetailsElement).open = true;
  apply(answers);

  form.addEventListener("change", () => {
    const get = (n: string) => form.querySelector<HTMLInputElement>(`input[name="${n}"]:checked`)?.value ?? "";
    const a = parse(toSearch({ focus: get("focus") as Answers["focus"], seen: get("seen") as Answers["seen"] }));
    history.replaceState(null, "", location.pathname + toSearch(a) + location.hash);
    apply(a);
  });
}
