import html.parser

VOID = {
    "meta", "link", "br", "hr", "img", "input", "source", "use", "area",
    "col", "embed", "track", "wbr", "path", "rect", "circle", "line",
    "polyline", "polygon", "ellipse", "stop",
}


class Checker(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.errors = []

    def handle_startendtag(self, tag, attrs):
        pass  # self-closing: nothing pushed, nothing popped

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append(f"unexpected </{tag}>")
            return
        if self.stack[-1] == tag:
            self.stack.pop()
        else:
            self.errors.append(f"expected </{self.stack[-1]}> got </{tag}>")
            if tag in self.stack:
                while self.stack and self.stack.pop() != tag:
                    pass


FILES = [
    "index.html",
    "paket/index.html",
    "datacenter/index.html",
    "tentang/index.html",
    "faq/index.html",
    "kontak/index.html",
    "admin/index.html",
]

ok = True
for path in FILES:
    parser = Checker()
    parser.feed(open(path, encoding="utf-8").read())
    leftover = [t for t in parser.stack if t not in ("html", "body")]
    status = "OK " if not parser.errors and not leftover else "BAD"
    if status == "BAD":
        ok = False
    print(f"{status} {path:28} errors={parser.errors[:3]} unclosed={leftover[:5]}")

print("\nALL VALID" if ok else "\nPROBLEMS FOUND")
