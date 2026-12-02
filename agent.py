import ast
import operator
from datetime import datetime
from zoneinfo import ZoneInfo
from urllib.parse import quote
import httpx

_ALLOWED = {
    ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
    ast.Div: operator.truediv, ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod, ast.Pow: operator.pow, ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}

def safe_calculate(expression: str):
    """Evaluate a restricted arithmetic expression without eval()."""
    if len(expression) > 120:
        raise ValueError("Expression is too long.")
    tree = ast.parse(expression, mode="eval")
    def visit(node):
        if isinstance(node, ast.Expression):
            return visit(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return node.value
        if isinstance(node, ast.BinOp) and type(node.op) in _ALLOWED:
            left, right = visit(node.left), visit(node.right)
            if isinstance(node.op, ast.Pow) and abs(right) > 8:
                raise ValueError("Exponent is too large.")
            return _ALLOWED[type(node.op)](left, right)
        if isinstance(node, ast.UnaryOp) and type(node.op) in _ALLOWED:
            return _ALLOWED[type(node.op)](visit(node.operand))
        raise ValueError("Only basic arithmetic is allowed.")
    result = visit(tree)
    if isinstance(result, (int, float)) and abs(result) > 1e100:
        raise ValueError("Result is too large.")
    return result

async def web_search(query: str, limit: int = 5):
    """Best-effort search using DuckDuckGo's public HTML endpoint."""
    url = "https://html.duckduckgo.com/html/?q=" + quote(query)
    headers = {"User-Agent": "Mozilla/5.0 (compatible; FreeAIAgent/1.0)"}
    async with httpx.AsyncClient(timeout=12, follow_redirects=True, headers=headers) as client:
        response = await client.get(url)
        response.raise_for_status()
        from html.parser import HTMLParser
        class Parser(HTMLParser):
            def __init__(self):
                super().__init__(); self.items=[]; self.capture=False; self.title=""; self.href=""
            def handle_starttag(self, tag, attrs):
                attrs=dict(attrs)
                if tag == "a" and "result__a" in attrs.get("class",""):
                    self.capture=True; self.title=""; self.href=attrs.get("href","")
            def handle_data(self, data):
                if self.capture: self.title += data
            def handle_endtag(self, tag):
                if tag == "a" and self.capture:
                    if self.title.strip(): self.items.append({"title":self.title.strip(),"url":self.href})
                    self.capture=False
        parser=Parser(); parser.feed(response.text)
        return parser.items[:limit]

async def run_tool(name: str, arguments: dict):
    if name == "calculator":
        return {"result": safe_calculate(str(arguments.get("expression", "")))}
    if name == "datetime":
        now = datetime.now().astimezone()
        return {"local_datetime": now.isoformat(), "timezone": str(now.tzinfo)}
    if name == "web_search":
        query = str(arguments.get("query", "")).strip()
        if not query: raise ValueError("Search query is required.")
        return {"results": await web_search(query)}
    raise ValueError("Unknown tool.")
