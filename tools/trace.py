"""Record the steps of a stepped code cell by really running its Python.

A cell opts in with two attributes:
    <div class="py" data-title="..." data-trace="insertion-sort" data-call="insertion_sort([7, 3, 9, 1])">
This runs the cell, then the call, and writes docs/walks/trace-<name>.js. Each event is one line of the called
function: its line number in the cell, and the local variables before and after it ran. The walkthrough
(docs/walks/code-<name>.js) picks which events to show and says what each one means.

    python3 tools/trace.py           rewrite every recording
    python3 tools/trace.py --check   fail if any recording no longer matches its cell
"""
import ast, contextlib, html, io, json, pathlib, re, sys

DOCS = pathlib.Path(__file__).resolve().parent.parent / "docs"
CELL = re.compile(r'<div class="py"([^>]*\bdata-trace="[^>]*)>\s*<textarea class="src">(.*?)</textarea>', re.S)
LIMIT = 5000


def plain(v):
    """A copy that JSON can hold, so later changes to a list don't rewrite earlier steps."""
    if v is None or isinstance(v, (bool, int, float, str)):
        return v
    if isinstance(v, (list, tuple)):
        return [plain(x) for x in v]
    if isinstance(v, dict):
        return {str(k): plain(x) for k, x in v.items()}
    return repr(v)


def record(source, call):
    name = ast.parse(call, mode="eval").body.func.id
    ns = {"__name__": "cell"}
    with contextlib.redirect_stdout(io.StringIO()):
        exec(compile(source, "<cell>", "exec"), ns)
    target, events, result, frames = ns[name].__code__, [], [], []

    def local(frame, kind, arg):
        now = {k: plain(v) for k, v in frame.f_locals.items()}
        if events and "after" not in events[-1]:
            events[-1]["after"] = now
        if kind == "line":
            if len(events) >= LIMIT:
                raise SystemExit(f"{call}: more than {LIMIT} steps; use a smaller input")
            events.append({"line": frame.f_lineno, "before": now})
        elif kind == "return":
            result.append(plain(arg))
        return local

    def tracer(frame, kind, arg):
        if frame.f_code is target and not frames:   # the outermost call only
            frames.append(frame)
            return local

    code = compile(call, "<call>", "eval")
    sys.settrace(tracer)
    try:
        eval(code, ns)
    finally:
        sys.settrace(None)
    fn = next(n for n in ast.parse(source).body if isinstance(n, ast.FunctionDef) and n.name == name)
    return {"call": call, "first": fn.lineno, "source": "\n".join(source.split("\n")[fn.lineno - 1:fn.end_lineno]),
            "events": events, "result": result[-1]}


def main():
    check, stale, n = "--check" in sys.argv, [], 0
    for page in sorted((DOCS / "chapters").glob("*.html")):
        for attrs, body in CELL.findall(page.read_text()):
            get = lambda a: html.unescape(re.search(rf'\b{a}="([^"]*)"', attrs).group(1))
            name, n = get("data-trace"), n + 1
            data = json.dumps(record(html.unescape(body).lstrip("\n"), get("data-call")), ensure_ascii=False)
            text = f"// Written by tools/trace.py from a cell in {page.name}. Don't edit: change the cell and run it again.\nWalk.trace('{name}', {data});\n"
            out = DOCS / "walks" / f"trace-{name}.js"
            if check:
                if not out.exists() or out.read_text() != text:
                    stale.append(name)
            else:
                out.write_text(text)
                print("wrote", out.relative_to(DOCS.parent))
    if stale:
        sys.exit("out of date, run tools/trace.py: " + ", ".join(stale))
    if check:
        print(f"{n} recording(s) match their cells")


main()
