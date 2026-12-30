# Browser walkthrough of the built demo. Run: npm run build:preview && python3 scripts/e2e.py
import pathlib, sys
from playwright.sync_api import sync_playwright, expect

root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'dist-preview/index.html').read_text()
shots = root / 'scripts/shots'; shots.mkdir(exist_ok=True)
errors = []

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1366, 'height': 900})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and errors.append(m.text))
    pg.route('http://app.test/', lambda r: r.fulfill(body=html, content_type='text/html'))
    pg.goto('http://app.test/')
    nav = lambda name: pg.locator('aside').get_by_role('link', name=name).click()
    shot = lambda n: (pg.wait_for_timeout(700), pg.screenshot(path=shots / f'{n}.png'))
    def login(kind):
        pg.locator('header').get_by_role('link', name='Log in').click()
        pg.get_by_role('button', name=kind, exact=True).click()
        expect(pg.locator('aside')).to_be_visible()
    def logout():
        pg.locator('aside').get_by_role('button', name='Logout').click()
        expect(pg.locator('header').get_by_role('link', name='Log in')).to_be_visible()

    expect(pg.get_by_role('heading', level=1)).to_contain_text('Find Your Perfect Home'); shot('home')
    pg.get_by_label('Location').select_option('Dhaka'); pg.get_by_role('button', name='Search', exact=True).click()
    expect(pg.get_by_text('properties found')).to_be_visible(); shot('listing')
    login('Tenant'); shot('tenant')
    nav('Browse Properties'); pg.get_by_label('Search properties').fill('Bashundhara')
    pg.get_by_role('link', name='View details').first.click()
    pg.get_by_role('button', name='Apply for rental').click()
    pg.get_by_label('Occupation').fill('Engineer'); pg.get_by_label('Expected move-in date').fill('2027-02-01')
    pg.get_by_role('button', name='Submit application').click()
    expect(pg.get_by_text('Application submitted')).to_be_visible(); shot('details')
    pg.locator('header').get_by_role('link', name='Dashboard').click()
    for n in ['My Applications', 'Saved Properties', 'Visit Requests', 'Rental Agreements', 'Maintenance Requests', 'Payment Records', 'Profile']:
        nav(n); expect(pg.locator('h1')).to_be_visible()
    nav('Rental Agreements')
    with pg.expect_download() as d: pg.get_by_role('button', name='Download PDF').click()
    d.value.save_as(shots / 'agreement.pdf')
    logout()

    login('Owner'); shot('owner')
    nav('Rental Applications'); card = pg.locator('article', has_text='Bashundhara')
    card.get_by_role('button', name='Accept').click()
    card.get_by_role('button', name='Generate agreement').click()
    pg.get_by_role('button', name='Create agreement').click()
    expect(pg.get_by_text('Agreement created')).to_be_visible()
    nav('Add Property')
    pg.get_by_label('Property title').fill('Sunny flat in Banasree'); pg.get_by_label('Description').fill('A sunny flat with two balconies near the school.')
    pg.get_by_label('Monthly rent').fill('21000'); pg.get_by_label('Security deposit').fill('42000'); pg.get_by_label('Full address').fill('Road 4, Block C')
    pg.get_by_label('Area', exact=True).fill('Banasree'); pg.get_by_label('Property size').fill('1000')
    pg.get_by_label('Upload images').set_input_files(str(shots / 'home.png'))
    pg.get_by_role('button', name='Add property', exact=True).click()
    expect(pg.get_by_role('heading', name='Sunny flat in Banasree')).to_be_visible()
    for n in ['Visit Requests', 'Tenants', 'Rental Agreements', 'Maintenance Requests', 'Rental Records', 'Profile']:
        nav(n); expect(pg.locator('h1')).to_be_visible()
    logout()

    login('Admin'); shot('admin')
    nav('Listings'); row = pg.locator('tr', has_text='Banasree'); row.get_by_role('button', name='Verify').click()
    expect(row.get_by_text('Verified')).to_be_visible(); shot('listings')
    nav('Users'); nav('Reports'); logout()

    pg.set_viewport_size({'width': 390, 'height': 844})
    def overflow(name):
        w = pg.evaluate('document.documentElement.scrollWidth')
        if w > 391: errors.append(f'{name} overflows on mobile: {w}px')
    overflow('home'); shot('m-home')
    pg.get_by_label('Menu').click(); pg.locator('header').get_by_role('link', name='Properties').click(); overflow('properties'); shot('m-list')
    pg.get_by_role('link', name='View details').first.click(); overflow('details')
    pg.get_by_label('Menu').click(); pg.locator('header').get_by_role('link', name='Log in').click()
    pg.get_by_role('button', name='Owner', exact=True).click(); pg.wait_for_timeout(500); overflow('owner'); shot('m-owner')
    b.close()

print('ERRORS:', errors if errors else 'none')
sys.exit(1 if errors else 0)
