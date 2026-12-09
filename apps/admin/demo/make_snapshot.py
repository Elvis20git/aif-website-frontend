"""Builds demo/snapshot.json: real API responses from a seeded database, for the offline admin preview.
Run from api/ with the dev env loaded:  python ../apps/admin/demo/make_snapshot.py"""
import base64, json, os, re, sys
from pathlib import Path
sys.path.insert(0, os.getcwd())
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "aif.settings")
os.environ["DJANGO_ALLOWED_HOSTS"] = "testserver,localhost"
import django; django.setup()
from django.conf import settings
from django.utils import timezone
from rest_framework.test import APIClient
from accounts import services
from accounts.models import User
from cms.models import Enquiry, MediaAsset, Page

PW = "Demo-Only-Passw0rd!"
def client(u):
    c = APIClient(); c.force_login(u); s = c.session; s["mfa_passed"] = True; s["last_seen"] = int(timezone.now().timestamp()); s.save()
    User.objects.filter(pk=u.pk).update(must_change_password=False, mfa_enabled=True); return c

admin = User.objects.get(roles__key="super_admin"); admin.name = "Demo Super Admin"; admin.save()
ed_u = User.objects.filter(email="editor@demo.aif").first() or services.create_user(admin, "editor@demo.aif", "Demo Editor", PW, ["editor"])
ap_u = User.objects.filter(email="approver@demo.aif").first() or services.create_user(admin, "approver@demo.aif", "Demo Approver", PW, ["approver"])
services.create_user(admin, "webadmin@demo.aif", "Demo Website Admin", PW, ["website_admin"]) if not User.objects.filter(email="webadmin@demo.aif").exists() else None
ad, ed = client(admin), client(ed_u)

# a change awaiting approval
who = Page.objects.get(slug="about/who-we-are")
d = ed.get(f"/api/admin/pages/{who.id}").json()["data"]
d["sections"][0]["data"]["eyebrow"] = "About AIF"
ed.put(f"/api/admin/pages/{who.id}", {"data": d}, format="json")
ed.post(f"/api/admin/pages/{who.id}/submit", {"note": "Example change for the preview: adds a label above the page title."}, format="json")
# an unsubmitted draft article
img = MediaAsset.objects.filter(kind="image", category="News").first().id
ed.post("/api/admin/news", {"data": {"title": "Example draft article (preview only)", "slug": "example-draft-article", "excerpt": "This draft shows how a new article looks in the admin before it is submitted.",
        "featuredImage": {"mediaId": img}, "body": {"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Article text goes here."}]}]},
        "gallery": [], "publishDate": timezone.localdate().isoformat(), "author": "", "category": "Community", "featured": False, "showReport": False, "seoDescription": "", "reviewNotes": [], "imagePosition": ""}}, format="json")
if not Enquiry.objects.exists():
    Enquiry.objects.create(name="Example Visitor", email="visitor@example.org", organisation="Example Organisation", topic="Partnerships", message="This is an example enquiry so you can see how contact-form messages appear in the admin.")

snap = {}
def get(path):
    r = ad.get(path); snap[path] = r.json() if r.status_code == 200 else None; return snap[path]
get("/api/auth/me"); get("/api/admin/dashboard"); get("/api/admin/schema"); get("/api/admin/approval-rules"); get("/api/admin/product-categories")
get("/api/admin/users"); get("/api/admin/enquiries"); get("/api/admin/audit-logs/verify")
snap["/api/admin/audit-logs"] = ad.get("/api/admin/audit-logs?detail=1").json()
media = get("/api/admin/media?pageSize=200")
for m in media["results"]: get(f"/api/admin/media/{m['id']}")
for st in ("pending", "history"):
    snap[f"/api/admin/approvals?status={st}"] = ad.get(f"/api/admin/approvals?status={st}").json()
    for a in snap[f"/api/admin/approvals?status={st}"]["results"]: get(f"/api/admin/approvals/{a['id']}")
for coll in ("pages", "news", "executives", "products", "partners", "reports"):
    lst = get(f"/api/admin/{coll}")
    snap[f"/api/admin/{coll}?status=archived"] = {**lst, "results": []}
    for r in lst["results"]:
        det = get(f"/api/admin/{coll}/{r['id']}")
        for rv in det["revisions"]: get(f"/api/admin/revisions/{rv['id']}")
for coll in ("navigation", "settings"):
    det = get(f"/api/admin/{coll}/1")
    for rv in det["revisions"]: get(f"/api/admin/revisions/{rv['id']}")

root = Path(settings.MEDIA_ROOT)
images = {}
for mid in sorted(set(re.findall(r"/media/img/(\d+)/w\d+\.webp", json.dumps(snap)))):
    images[mid] = "data:image/webp;base64," + base64.b64encode((root / "img" / mid / "w480.webp").read_bytes()).decode()
out = Path(__file__).with_name("snapshot.json")
text = json.dumps({"responses": snap, "images": images}, ensure_ascii=False)
out.write_text(text, encoding="utf-8")
print(f"{len(snap)} responses, {len(images)} images, {len(text)//1024} KB -> {out}")
