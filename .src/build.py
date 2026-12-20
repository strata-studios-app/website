#!/usr/bin/env python3
"""Builds the static stratastudios.app site into the website repo. Markdown in, HTML out."""
import html, os, re, shutil, sys
import markdown

SRC = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
FONTS = sys.argv[2]

ADDRESS = "2524 N Broadway, Ste 554 #108357, Edmond, OK 73034"
PHONE = "(405) 237-9026"

CLIMB = ('<svg class="climb" viewBox="14 6 92 104" aria-hidden="true" focusable="false">'
         '<path class="lo" d="M26 96 L60 64 L94 96"/><path class="up" d="M26 70 L60 38 L94 70"/>'
         '<circle class="pt" cx="60" cy="19" r="9"/></svg>')

CSP = ("default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; "
       "base-uri 'none'; form-action 'none'")

# The App Store (Dec 20, 2026). Campaign links: one ct per placement, yymm-channel-asset; PT is Apple's provider token
# (App Store Connect, Analytics, Campaigns). Until it is filled the links still open the app's page, just without attribution.
APP_ID = "6830008471"
PT = ""
def app_url(ct):
    q = (f"pt={PT}&" if PT else "") + f"ct={ct}&mt=8"
    return f"https://apps.apple.com/app/apple-store/id{APP_ID}?{q}"
# Short links on our own domain (stratastudios.app/<slug>): each opens the App Store page with its own campaign token.
SHORT = {"get": "2612-site-get", "ig": "2612-ig-story", "fb": "2612-fb-story", "snap": "2612-snap-story"}
BADGE = ('<a class="badge" href="{u}"><img src="/img/app-store-badge.svg" alt="Download on the App Store" '
         'width="162" height="54"></a>')

FOOT_LINKS = [("Support", "/strata/support"), ("Privacy Policy", "/strata/privacy"),
              ("Consumer Health Data", "/strata/consumer-health-data"),
              ("Terms of Use", "/strata/terms"), ("Security", "/security")]


def page(path, title, eyebrow, h1, body, desc):
    links = "".join(f'<a href="{u}">{html.escape(t)}</a>' for t, u in FOOT_LINKS)
    # ChatGPT business profile verification (homepage only), added Dec 14, 2026.
    verify = '<meta name="business-profile-verification" content="a62KRJDtf4asnCbVjb_NhXOilviYKJHeXAjilKE2vlE">\n' if path == "/" else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="no-referrer">
<meta name="author" content="Joshua Antonious">
<meta name="description" content="{html.escape(desc)}">
<meta name="color-scheme" content="light dark">
<meta name="apple-itunes-app" content="app-id={APP_ID}">
{verify}<title>{html.escape(title)}</title>
<link rel="canonical" href="https://stratastudios.app{path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Strata">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="https://stratastudios.app{path}">
<meta property="og:image" content="https://stratastudios.app/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="strata. Train with a purpose.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/site.css?v=3">
</head>
<body>
<header class="top"><a class="brand" href="/" aria-label="Strata Studios home">{CLIMB}<span class="word">strata<span class="dot">.</span></span></a></header>
<main>
<p class="eyebrow">{html.escape(eyebrow)}</p>
<h1>{html.escape(h1)}</h1>
<div class="rule"></div>
{body}
</main>
<footer><nav>{links}</nav><p class="mono">STRATA STUDIOS LLC · {html.escape(ADDRESS.upper())}</p></footer>
</body>
</html>
"""


def md(name):
    text = open(os.path.join(SRC, name), encoding="utf-8").read()
    out = markdown.markdown(text, extensions=["tables", "toc"], output_format="html5")
    return out.replace("<table>", '<div class="tw"><table>').replace("</table>", "</table></div>")


def write(rel, content):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(content)


# Clean everything this script builds. Keep .git, the sources, the share card and hand-built pages (testers/).
KEEP = {".git", ".src", "img", "testers"}
for e in os.listdir(OUT):
    if e not in KEEP:
        fp = os.path.join(OUT, e)
        shutil.rmtree(fp) if os.path.isdir(fp) else os.remove(fp)

os.makedirs(os.path.join(OUT, "fonts"))
for f in ["archivo-latin-400-normal.woff2", "archivo-latin-600-normal.woff2", "archivo-latin-800-normal.woff2",
          "archivo-latin-900-normal.woff2", "ibm-plex-mono-latin-400-normal.woff2", "ibm-plex-mono-latin-500-normal.woff2"]:
    src = os.path.join(FONTS, "archivo" if f.startswith("archivo") else "ibm-plex-mono", "files", f)
    shutil.copy(src, os.path.join(OUT, "fonts", f))
shutil.copy(os.path.join(SRC, "site.css"), os.path.join(OUT, "site.css"))
shutil.copy(os.path.join(SRC, "favicon.svg"), os.path.join(OUT, "favicon.svg"))

write("CNAME", "stratastudios.app\n")
write(".nojekyll", "")

legal = [("terms", "Terms of Use", "STRATA · LEGAL", "Terms of Use",
          "Strata Terms of Use: the agreement between you and Strata Studios LLC."),
         ("privacy", "Privacy Policy", "STRATA · LEGAL", "Privacy Policy",
          "How Strata handles information. Your workout, body and health information stays on your phone."),
         ("consumer-health-data", "Consumer Health Data Privacy Policy", "STRATA · LEGAL",
          "Consumer Health Data Privacy Policy",
          "Strata's consumer health data policy for Washington, Nevada, Connecticut and everyone else.")]
for slug, title, eb, h1, desc in legal:
    write(f"strata/{slug}.html", page(f"/strata/{slug}", f"{title} · Strata", eb, h1, md(f"{slug}.md"), desc))

support = f"""
<p class="lead">Email us about anything in Strata. We reply within one business day.</p>
<h2>Help with the app</h2>
<p>Email <a href="mailto:support@stratastudios.app">support@stratastudios.app</a>. In Strata, More › Help &amp; feedback opens an email with your app version filled in.</p>
<h2>Membership and billing</h2>
<p>Apple bills every Strata membership. To cancel, open Settings › your name › Subscriptions on your iPhone, or More › Membership in Strata, which opens that screen. Cancel at least 24 hours before a renewal or the end of a free trial to avoid the next charge. Deleting the app does not cancel a membership.</p>
<p>Apple handles refunds. Start one from More › Membership in Strata, or at <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>.</p>
<h2>Your data</h2>
<p>Your workouts, body and health information stay on your iPhone. Export or delete everything in More › Privacy &amp; security. Privacy questions and requests: <a href="mailto:privacy@stratastudios.app">privacy@stratastudios.app</a>. Read the <a href="/strata/privacy">Privacy Policy</a> and the <a href="/strata/consumer-health-data">Consumer Health Data Privacy Policy</a>.</p>
<h2>Legal notices</h2>
<p>Notices of disputes and arbitration opt-outs go to <a href="mailto:legal@stratastudios.app">legal@stratastudios.app</a>. See the <a href="/strata/terms">Terms of Use</a>.</p>
<h2>Security</h2>
<p>Found a security problem? See our <a href="/security">security policy</a>.</p>
<h2>Important</h2>
<p>Strata is for adults 18 and older. It is fitness guidance, not medical advice. In an emergency, call 911. If you're in crisis, call or text 988.</p>
<div class="card"><p class="mono">CONTACT</p><p>Strata Studios LLC<br>{html.escape(ADDRESS)}<br>{html.escape(PHONE)}<br><a href="mailto:support@stratastudios.app">support@stratastudios.app</a></p></div>
"""
write("strata/support.html", page("/strata/support", "Support · Strata", "STRATA · SUPPORT", "Support", support,
                                  "Help with Strata: support, membership and billing, privacy and legal contacts."))

security = """
<p>Found a security problem in Strata or on stratastudios.app? Email <a href="mailto:security@stratastudios.app">security@stratastudios.app</a> with the details. We reply within 2 business days. Please give us 90 days to fix it before you publish anything. We don't offer a bounty. If you act in good faith, follow this policy, and don't access, keep or share anyone else's data, we won't pursue legal action against you for your research.</p>
"""
write("security.html", page("/security", "Security · Strata Studios", "STRATA STUDIOS · SECURITY", "Security", security,
                            "How to report a security problem in Strata or on stratastudios.app."))

write(".well-known/security.txt", "Contact: mailto:security@stratastudios.app\nExpires: 2027-10-31T00:00:00.000Z\n"
      "Preferred-Languages: en\nCanonical: https://stratastudios.app/.well-known/security.txt\n"
      "Policy: https://stratastudios.app/security\n")

home_links = "".join(f'<li><a href="{u}">{html.escape(t)}</a></li>' for t, u in [
    ("Strata support", "/strata/support"), ("Privacy Policy", "/strata/privacy"),
    ("Consumer Health Data Privacy Policy", "/strata/consumer-health-data"),
    ("Terms of Use", "/strata/terms")])
home = f"""
<p class="lead">We make Strata, a strength-training app for iPhone.</p>
<p class="tag">Train with a purpose.</p>
<p class="get">{BADGE.format(u=html.escape(app_url("2612-site-home")))}</p>
<ul class="links">{home_links}</ul>
"""
write("index.html", page("/", "Strata Studios", "STRATA STUDIOS LLC", "Strata Studios", home,
                         "Strata Studios makes Strata, a strength-training app for iPhone."))
write("strata/index.html", page("/strata/", "Strata", "STRATA", "Strata", home.replace(
    "We make Strata, a strength-training app for iPhone.", "A strength-training app for iPhone, by Strata Studios."),
    "Strata, a strength-training app for iPhone, by Strata Studios."))

nf = '<p class="lead">That page isn\'t here.</p><p><a href="/">Go to the home page</a> or <a href="/strata/support">get support</a>.</p>'
write("404.html", page("/404", "Page not found · Strata Studios", "STRATA STUDIOS · 404", "Page not found", nf,
                       "Page not found."))
# Short links: an instant redirect to the App Store (no script; the page's policy allows none), with the badge as the
# fallback if a browser doesn't follow it. Not indexed.
for slug, ct in SHORT.items():
    u = html.escape(app_url(ct))
    write(f"{slug}/index.html", f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta http-equiv="refresh" content="0; url={u}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<meta name="author" content="Joshua Antonious">
<meta name="color-scheme" content="light dark">
<title>Strata</title>
<link rel="canonical" href="https://apps.apple.com/app/id{APP_ID}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/site.css?v=3">
</head>
<body>
<main class="go"><p class="get">{BADGE.format(u=u)}</p></main>
</body>
</html>
""")
print("built", OUT)
