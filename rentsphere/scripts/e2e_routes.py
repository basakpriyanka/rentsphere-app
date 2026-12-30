# Unauthorized access and UI registration against the normal (URL-routed) build.
# Run: npm run build && npx vite preview --port 4173 &  then  python3 scripts/e2e_routes.py
from playwright.sync_api import sync_playwright, expect

BASE = 'http://localhost:4173'
with sync_playwright() as p:
    pg = p.chromium.launch().new_page()
    pg.route('https://fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto(BASE + '/admin')
    expect(pg.get_by_role('heading', name='Log in')).to_be_visible()
    for role, name in [('Tenant', 'Rafi Karim'), ('Owner', 'Sumaiya Islam')]:
        pg.goto(BASE + '/register')
        pg.get_by_text(role, exact=True).click()
        pg.get_by_label('Full name').fill(name)
        pg.get_by_label('Email').fill(f'{role.lower()}.new@example.com')
        pg.get_by_label('Phone number').fill('01812345678')
        pg.get_by_label('Password').fill('Passw0rd99')
        pg.get_by_role('button', name='Create account').click()
        expect(pg.locator('aside')).to_contain_text(name)
        pg.goto(BASE + '/admin')
        expect(pg.get_by_role('heading', name='Access denied')).to_be_visible()
        pg.goto(BASE + f'/{role.lower()}')
        pg.locator('aside').get_by_role('button', name='Logout').click()
        expect(pg.locator('header').get_by_role('link', name='Log in')).to_be_visible()
print('route protection and registration: OK')
