const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const htmlFiles = fs.readdirSync(root).filter(file => file.endsWith('.html'));

function replaceAll(text, oldText, newText) {
  return text.split(oldText).join(newText);
}

const productMenus = [
  ['product-thermopanels.html', 'Фасадные термопанели'],
  ['product-brick-mesh.html', 'Гибкий кирпич'],
  ['product-panels-flex.html', 'Панели из гибкого мрамора'],
  ['product-board-flex.html', 'Доска из гибкого камня'],
  ['product-wallpaper-flex.html', 'Обои из гибкого мрамора'],
  ['product-facade-decor.html', 'Фасадный декор'],
];

for (const file of htmlFiles) {
  const filePath = path.join(root, file);
  let text = fs.readFileSync(filePath, 'utf8');

  text = text
    .replace(/КАМЕННЫЙ ДОМ/g, 'ПИТОНТЕРМО')
    .replace(/Каменный Дом/g, 'ПИТОНТЕРМО')
    .replace(/Каменного Дома/g, 'ПИТОНТЕРМО')
    .replace(/«ПитонТермо»|<<ПитонТермо>>/g, '«ПИТОНТЕРМО»')
    .replace(/>ПитонТермо</g, '>ПИТОНТЕРМО<')
    .replace(/ПитонТермо/g, 'ПИТОНТЕРМО')
    .replace(/https:\/\/kamenniy-dom\.ru/g, 'https://piton_termo.ru')
    .replace(/info@kamenniy-dom\.ru/g, 'PitonTermo@yandex.ru')
    .replace(/https:\/\/t\.me\/kamenniydom/g, 'https://t.me/')
    .replace(/https:\/\/wa\.me\/79XXXXXXXXX/g, 'https://wa.me/79887553610')
    .replace(/tel:\+7 \(988\) 735-54-51: \+7 \(988\) 755-36-10/g, 'tel:+79887355451')
    .replace(/tel:\+7\(988\) 735-54-51: \+7 \(988\) 755-36-10/g, 'tel:+79887355451')
    .replace(/tel:\+7 \(988\) 735-54-51/g, 'tel:+79887355451')
    .replace(/tel:\+78652XXXXXX/g, 'tel:+79887355451')
    .replace(/\+7 \(8652\) XX-XX-XX/g, '+7 (988) 735-54-51')
    .replace(/\+7 \(9XX\) XXX-XX-XX/g, '+7 (988) 755-36-10')
    .replace(/\+7 \(988\) 735-54-51: \+7 \(988\) 755-36-10/g, '+7 (988) 735-54-51')
    .replace(/\+7-8652-XX-XX-XX/g, '+7-988-735-54-51')
    .replace(/г\. Ставрополь, ул\. Промышленная, д\. 15/g, 'Ставропольский край, село Грачевка, ул. Шоссейная, 28')
    .replace(/Ставропольский край село Грачевка\s*Улица шоссейная 28/g, 'Ставропольский край, село Грачевка,<br>ул. Шоссейная, 28')
    .replace(/© 2024/g, '© 2026');

  text = text.replace(/<a href="([^"]+)" class="dropdown-item(?: active)?">[^<]+<\/a>/g, (match, href) => {
    const product = productMenus.find(item => item[0] === href);
    return product ? match.replace(/>[^<]+<\/a>$/, `>${product[1]}</a>`) : match;
  });
  text = text.replace(/<div class="dropdown">[\s\S]*?<\/div>/, `<div class="dropdown">${productMenus.map(([href, name]) => `<a href="${href}" class="dropdown-item">${name}</a>`).join('')}</div>`);
  text = text.replace(/<div class="mobile-dropdown-list">[\s\S]*?<\/div>/, `<div class="mobile-dropdown-list">${productMenus.map(([href, name]) => `<a href="${href}">${name}</a>`).join('')}</div>`);
  text = text.replace(/<h4>Товары<\/h4><div class="footer-links">[\s\S]*?<\/div>/, `<h4>Товары</h4><div class="footer-links">${productMenus.map(([href, name]) => `<a href="${href}">${name}</a>`).join('')}</div>`);
  text = text.replace(/<h4>Товары<\/h4>\s*<div class="footer-links">[\s\S]*?<\/div>/, `<h4>Товары</h4>\n          <div class="footer-links">\n${productMenus.map(([href, name]) => `            <a href="${href}">${name}</a>`).join('\n')}\n          </div>`);

  text = text.replace(/<p class="footer-desc">[\s\S]*?<\/p>/, '<p class="footer-desc">Фасадные термопанели, гибкий кирпич и фасадный декор. Изготовление от 1 месяца индивидуально под каждого.</p>');
  text = text.replace(/<a href="tel:\+79887355451">\+7 \(988\) 735-54-51<\/a><\/div><div class="footer-contact-item">/, '<a href="tel:+79887355451">+7 (988) 735-54-51</a><br><a href="tel:+79887553610">+7 (988) 755-36-10</a></div><div class="footer-contact-item">');
  text = text.replace(/<a href="tel:\+79887355451" class="header-phone">([\s\S]*?)<\/a>/g, (match, content) => match.replace(content, content.replace(/\+7 \(988\) 735-54-51(?![\s\S]*\+7 \(988\) 755-36-10)/, '+7 (988) 735-54-51')));

  text = text.replace(/<a href="#" aria-label="ВКонтакте"[^>]*>[\s\S]*?<\/a>/, '<a href="https://max.ru/" aria-label="MAX" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 01-12.5 7.46L3 21l2.04-5.5A8.5 8.5 0 1121 11.5z"/><path d="M8 14V9l4 4 4-4v5"/></svg></a>');

  if (file !== 'index.html') {
    text = text.replace(/<div class="mobile-menu-contact"><a href="tel:\+79887355451" class="header-phone">([\s\S]*?)<\/a>/, '<div class="mobile-menu-contact"><a href="tel:+79887355451" class="header-phone">$1</a><a href="tel:+79887553610" class="header-phone">+7 (988) 755-36-10</a>');
  }

  fs.writeFileSync(filePath, text, 'utf8');
  console.log(`Updated shared content: ${file}`);
}
