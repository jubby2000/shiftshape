"""One-off: rewrite 'The default differs per theme.' comments in contract.ts to the contract defaults."""
import re, sys

p = 'packages/core/src/contract.ts'
s = open(p).read()
subs = [
    ('/** Emphasis level of the button. The default differs per theme. */', "/** Emphasis level of the button. Default 'ghost'. */"),
    ("/** Visible lines when `isMultiline` is set. The default differs per theme. */", '/** Visible lines when `isMultiline` is set. Default 3. */'),
    ("/** Width of the dialog. 'fullscreen' fills the viewport. The default differs per theme. */", "/** Width of the dialog. 'fullscreen' fills the viewport. Default 'md'. */"),
    ('/** Edge the sheet attaches to. The default differs per theme. */', "/** Edge the sheet attaches to. Defaults to the theme's convention (e.g. bottom on iOS, end on desktop systems). */"),
    ('/** Side of the trigger where the tooltip appears. The default differs per theme. */', "/** Side of the trigger where the tooltip appears. Default 'top'. */"),
    ('/** Where the toast stack sits. The default differs per theme. */', "/** Where the toast stack sits. Defaults to the theme's convention (e.g. bottom on Material, top on iOS). */"),
    ('/** Hint in the search input. The default differs per theme. */', "/** Hint in the search input. Default 'Search or type a command…'. */"),
    ("/** Number of lines when `shape` is 'text'. The default differs per theme. */", "/** Number of lines when `shape` is 'text'. Default 3. */"),
]
missing = [a for a, _ in subs if a not in s]
for a, b in subs:
    s = s.replace(a, b)
left = re.findall(r'.*default differs per theme.*', s, flags=re.I)
open(p, 'w').write(s)
print('missing:', missing)
print('still differing:', *left, sep='\n  ')
