# Open the pilot page headless, click through every subject and action, and save screenshots.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e))); page.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' and 'fonts.g' not in m.text and 'ERR_' not in m.text else None)
    page.goto('file:///home/claude/game/art/pilot/pilot.html'); page.wait_for_timeout(1500)
    n = page.evaluate("SUB.length")
    for i in range(n):
        page.evaluate(f"pick({i})"); acts = page.evaluate("Object.keys(SUB[cur].acts)")
        for a in acts:
            page.evaluate(f"act='{a}'; t0=performance.now(); ui()"); page.wait_for_timeout(430)
            page.locator('#cv').screenshot(path=f'shots/pilot-{i}-{a}.png')
        if page.evaluate("!!SUB[cur].hero"):
            for g in range(page.evaluate("GEARS.length")):
                page.evaluate(f"gear={g}; act='Run'; ui()"); page.wait_for_timeout(260); page.locator('#cv').screenshot(path=f'shots/pilot-gear{g}.png')
    page.evaluate("pick(0)"); page.wait_for_timeout(300); page.screenshot(path='shots/pilot-page.png', full_page=True)
    print('subjects', n, 'scrollW', page.evaluate("document.documentElement.scrollWidth"), 'ERR', errs); b.close()
