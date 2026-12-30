# Run after `npm run build` with `npx vite preview --port 4173` running.
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(); pg = ctx.new_page(); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto('http://localhost:4173/')
    pg.evaluate('navigator.serviceWorker.ready.then(() => true)'); pg.reload()
    manifest = pg.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(r => r.json())")
    assert manifest['display'] == 'standalone'
    cdp = ctx.new_cdp_session(pg)
    print('install errors:', cdp.send('Page.getInstallabilityErrors')['installabilityErrors'])
    ctx.set_offline(True); pg.goto('http://localhost:4173/properties')
    expect(pg.get_by_role('heading', name='Browse properties')).to_be_visible()
    assert not errors, errors
    print('offline load: OK')
