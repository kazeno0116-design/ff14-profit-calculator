"""Check the rendered portal and the guide with nested disclosure panels."""
def check_theme(p, base):
    for width in (320, 1024, 1440, 1920):
        p.set_viewport_size(dict(width=width, height=900))
        p.goto(base)
        assert p.locator('.mosaic .tile').count() == 5
        assert p.locator('.shortcuts a').count() == 4
        assert p.locator('#site-updates a.site-update-item').first.get_attribute('href')
        p.wait_for_selector('#newsUpdatedAt:not(:empty)')
        p.click('#newsPause')
        p.click('.news-dot:first-child')
        p.click('#newsNext')
        assert p.locator('.news-slide.is-active').get_attribute('data-index') == '1'
        p.click('#newsPrev')
        assert p.locator('.news-slide.is-active').get_attribute('data-index') == '0'
        assert p.evaluate("""[...document.querySelectorAll('.bulletins .site-update-item,.news-slide.is-active')]
            .every(el=>parseFloat(getComputedStyle(el).paddingInlineStart)>=16 &&
                       parseFloat(getComputedStyle(el).paddingInlineEnd)>=16)""")
        if width <= 1440:
            p.click('#menuButton')
            assert p.is_visible('#brandToggle')
            p.keyboard.press('Escape')
            assert not p.is_visible('#brandToggle')
            assert p.evaluate("document.activeElement.id === 'menuButton'")
        else:
            p.click('#brandToggle')
            p.click('#reopenSidebar')
            assert p.is_visible('#brandToggle')
        p.evaluate("""async () => {
          for (const card of document.querySelectorAll('.tile')) {
            const src = getComputedStyle(card, '::before').backgroundImage;
            if (!src.startsWith('url(')) throw Error(src);
            const image = new Image();
            image.src = src.slice(5,-2);
            await image.decode();
          }
        }""")
        p.locator('.tile[href="./beginner/"]').click()
        p.wait_for_url('**/beginner/')
        p.evaluate("document.fonts.ready")
        assert p.evaluate("""() => {
          const cards = [...document.querySelectorAll('.v122-guide-card')];
          const rect = el => el.getBoundingClientRect();
          const aligned = values => Math.max(...values) - Math.min(...values) < 1;
          return cards.length === 15 &&
            cards.every(c => parseFloat(getComputedStyle(c.querySelector('.v122-guide-card-copy span')).fontSize) >= 14) &&
            aligned(cards.map(c => rect(c.querySelector('.v122-guide-image')).height)) &&
            ['strong', 'span', 'em'].every(tag => aligned(cards.map(c =>
              rect(c.querySelector(tag)).top - rect(c).top))) &&
            cards.every(c => c.scrollHeight <= c.clientHeight + 1 &&
              getComputedStyle(c.querySelector('img')).objectFit === 'contain');
        }"""), width
        p.goto(base+'beginner/start.html')
        p.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
        p.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
        assert p.evaluate("""[...document.images].every(img =>
            img.clientWidth > 0 && img.clientHeight > 0 &&
            getComputedStyle(img).objectFit === 'contain')"""), width
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
    print('theme OK')
