"""Run against index.html and the downloaded single file with Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import json, os, sys

target = Path(sys.argv[1] if len(sys.argv)>1 else "index.html").resolve()
key = "brief:projects:1"

def check_page(browser, width):
    page = browser.new_page(viewport={"width":width,"height":880}, offline=True, reduced_motion="reduce")
    page.set_default_timeout(3000)
    errors = []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(target.as_uri())
    button = lambda s: page.get_by_role("button",name=s,exact=True)
    field = lambda s: page.get_by_label(s,exact=True)
    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),width
    expect(field("Brief title")).to_have_value("Smart Trading Alerts")
    page.locator(".launch-path button").nth(1).press("Enter")
    expect(page.locator(".entry textarea").nth(2)).to_be_focused()
    page.locator(".entry textarea").nth(2).fill("Price alerts <review>")
    button("Overview").click()
    expect(page.locator(".launch-path")).to_contain_text("Price alerts <review>")
    page.evaluate("window.print=()=>{window.didPrint=!document.querySelector('#preview').hidden}")
    button("Export").click()
    button("Print or save PDF").press("Enter")
    assert page.evaluate("window.didPrint"),"Printing must open the full preview first"
    assert page.evaluate("new Set([...document.querySelectorAll('[id]')].map(e=>e.id)).size===document.querySelectorAll('[id]').length")
    button("Edit").click()
    expect(page.locator(".waffle .on")).to_have_count(40)
    button("Change cover").click()
    button("Aurora").click()
    expect(page.locator("body")).to_have_attribute("data-theme","Aurora")
    page.locator(".waffle i").nth(64).click()
    expect(page.locator(".waffle .on")).to_have_count(65)
    slider = field("Target percentage")
    for action,count in [("Home",0),("End",100),("ArrowLeft",99)]:
        slider.press(action)
        expect(page.locator(".waffle .on")).to_have_count(count)
    fits()
    field("Problem").fill('A price | change <script>bad()</script>')
    page.reload()
    expect(field("Problem")).to_have_value('A price | change <script>bad()</script>')
    for tab,add,term,name in [("Scope","Add requirement","Requirement","Test scope"),
                              ("Timeline","Add milestone","Milestone","Test milestone"),
                              ("Risks","Add risk","Risk","Test risk")]:
        button(tab).click()
        if tab == "Scope":
            field("User flow").fill("Enter another step\n" * 8)
            assert field("User flow").evaluate("e => e.scrollHeight <= e.clientHeight + 2")
            field("Requirement details").first.fill("Given A\nThen B")
            field("Requirement details").nth(1).fill("  ")
            field("User flow").fill("Open dashboard\nSelect <alert>\nReview C:\\test settings")
            expect(page.locator(".journey li")).to_have_count(3)
        button(add).click()
        page.get_by_label(term+" name",exact=True).last.fill(name)
        fits()
    button("Preview").click()
    for s in ["Test scope","Test milestone","Test risk","99%","<script>bad()</script>"]:
        expect(page.locator("#preview")).to_contain_text(s)
    fits()
    button("Export").click()
    with page.expect_download() as d:
        button("Download Markdown").click()
    data = d.value.path().read_text()
    assert "  - [ ] Given A\n  - [ ] Then B" in data and "[ ]   " not in data
    assert '## User flow'  in data and '2. Select &lt;alert&gt;' in data
    assert 'Test milestone' in data and '99%' in data and '<script>' not in data
    button("Edit").click()
    button("Open briefs").click()
    button("New brief").click()
    field("Brief title").fill("Second draft")
    expect(page.locator(".waffle .on")).to_have_count(0)
    page.reload()
    expect(field("Brief title")).to_have_value("Second draft")
    button("Open briefs").click()
    button("Smart Trading Alerts").click()
    expect(field("Problem")).to_have_value('A price | change <script>bad()</script>')
    expect(slider).to_have_value("99")
    expect(page.locator("body")).to_have_attribute("data-theme","Aurora")
    button("Scope").click()
    button("Remove requirement 1").click()
    button("Undo").click()
    expect(field("Requirement name").first).to_have_value("Set a price threshold from a chart")
    button("Overview").click()
    field("Owner").fill("A long name with many words to test wrapping")
    field("Launch target").fill("Next quarter after sign-off")
    button("Preview").click()
    expect(page.locator(".reading")).to_contain_text("A long name with many words to test wrapping")
    fits()
    button("Edit").click()
    page.locator("#read-md").set_input_files(dict(name="saved.md",mimeType="text/markdown",buffer=data.encode()))
    expect(field("Owner")).not_to_have_value("A long name with many words to test wrapping")
    assert page.evaluate("markdown()") == data
    assert page.evaluate("store.items.length") == 3
    assert not errors,errors
    page.close()

def check_start(browser, width):
    page = browser.new_page(viewport={"width":width,"height":800}, offline=True)
    page.set_default_timeout(3000)
    url = target.as_uri()
    title = page.get_by_label("Brief title", exact=True)
    save = page.get_by_role("button", name="Save .md", exact=True)
    page.goto(url + "#new")
    expect(title).to_have_value("", timeout=1000)
    expect(title).to_be_focused()
    expect(save).to_be_visible()
    assert page.evaluate("location.hash === ''")
    page.goto(url + "#new")
    expect(title).to_have_value("")
    title.fill("Shared folders")
    page.get_by_label("Problem", exact=True).fill("Teams lose track of files.")
    page.reload()
    expect(title).to_have_value("Shared folders")
    with page.expect_download() as d:
        save.click()
    assert d.value.suggested_filename == "Shared-folders.md"
    text = d.value.path().read_text()
    assert "# Shared folders" in text and "Teams lose track" in text and "Trading Alerts" not in text
    page.goto(url + "#new")
    expect(title).to_have_value("")
    page.get_by_role("button", name="Open briefs").click()
    expect(page.locator("#projects button")).to_have_count(3)
    page.get_by_role("button", name="Shared folders").click()
    expect(page.get_by_label("Problem", exact=True)).to_have_value("Teams lose track of files.")
    page.close()

with sync_playwright() as p:
    b=p.chromium.launch(**({"executable_path":os.environ["CHROME"]} if os.getenv("CHROME") else {}))
    for w in [1360,800,390,320]:
        check_start(b,w)
        check_page(b,w)
        print("Passed",w)
    pg=b.new_page()
    faults=[]
    pg.on("console",lambda msg:faults.append(msg.text) if msg.type=="error" else None)
    pg.goto(target.as_uri())
    pg.evaluate("key=>localStorage.setItem(key,'private malformed test')",key)
    pg.reload()
    expect(pg.get_by_role("status").first).to_contain_text("Not saved")
    pg.get_by_label("Brief title",exact=True).fill("Never overwrite")
    assert pg.evaluate("key=>localStorage.getItem(key)",key)=="private malformed test"
    pg.evaluate("key=>localStorage.removeItem(key)",key)
    pg.add_init_script("Storage.prototype.setItem=()=>{throw Error('private example')}")
    pg.reload()
    pg.get_by_label("Problem",exact=True).fill("private example")
    expect(pg.get_by_role("status").first).to_contain_text("Not saved")
    assert len(faults)>=2 and all("private" not in msg and set(json.loads(msg))=={"version","operation","code"} for msg in faults),faults
    with pg.expect_download() as d:
        pg.get_by_role("button", name="Save .md", exact=True).click()
    assert "private example" in d.value.path().read_text()
    print(faults)
    b.close()

starter = Path("PRD.md").read_text()
readme = Path("README.md").read_text()
assert f"```markdown\n{starter}```" in readme
assert "/releases/latest/download/PRD.md" in readme and "/#new" in readme
