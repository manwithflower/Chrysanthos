const items = Array.isArray(window.MENU_ITEMS) ? window.MENU_ITEMS : [];
const categories = Array.isArray(window.MENU_CATEGORIES) ? window.MENU_CATEGORIES : [];
const subgroups = Array.isArray(window.MENU_SUBGROUPS) ? window.MENU_SUBGROUPS : [];
const dips = Array.isArray(window.DIP) ? window.DIP : [];
const storeInfo = window.STORE_INFO || {};
const SAUCE_CATS = ['BWL', 'GLZ', 'KFC', 'SKW', 'SID'];
// 인기 메뉴는 menuCode 기준으로 이 목록만 수정하면 관리할 수 있습니다.
const FEATURED_MENU_CODES = ['BWL01', 'BWL02', 'GLZ01', 'HDG03', 'KOR02'];
// 메뉴별 선택 옵션을 편집할 때 menuCode에 옵션 이름 배열을 추가합니다.
const MENU_OPTIONS = Object.fromEntries(items.filter((item) => !item.isPlaceholder).map((item) => [item.menuCode, Array.from({ length: 10 }, (_, index) => `옵션 ${index + 1}`)]));
let language = 'ko';
let cart = [];
let cur = null;
let qty = 1;
let sel = new Set();
let lastPageScrollY = 0;
let lastMenuCard = null;
let categorySections = [];
let scrollFrame = 0;
let pendingNavigationId = null;
let scrollSettleTimer = 0;

const copy = {
  ko: {
    skip: '메뉴로 바로 가기', choose: '언어를 선택하세요', menuTitle: '메뉴', metaDescription: 'CHRYSANTHOS 한국 메뉴를 둘러보세요.', heroAlt: 'CHRYSANTHOS 메뉴 대표 이미지', noteLang: '한국어와 영어를 제공합니다. 다른 언어는 번역 준비 중입니다.',
    store: '매장 안내', draft: '시안용', hours: '운영 시간', location: '위치',
    nav: '메뉴 탐색', quick: '인기 메뉴', menuNote: '알레르기와 식이 정보는 확인된 내용만 표시합니다. 일부 정보는 확인 중입니다.', optionsTitle: '메뉴 옵션',
    promotionClose: '닫기', promotionReady: '프로모션 안내 준비 중', promotionDesc: '새로운 소식을 준비하고 있습니다.', browse: '메뉴 둘러보기',
    closeDetail: '메뉴 상세 닫기', photoPending: '사진 준비 중', allergen: '알레르기 정보', allergenReview: '알레르기 확인', allergenMissing: '엑셀에 알레르기 정보 미기재', allergenDirect: '엑셀 메뉴 행에 입력된 정보입니다.', allergenPartial: '일부 재료 연결 정보가 비어 있어 전체 확인이 필요합니다.', allergenDerived: '재료 및 레시피 시트의 기록을 합산했습니다.', diet: '식이 정보', spicy: '매운맛', pending: '확인 중',
    sauceTitle: '딥핑 소스 추가', quantityLess: '수량 줄이기', quantityMore: '수량 늘리기', add: '장바구니에 담기',
    cart: '장바구니', total: '총액', offline: '결제 또는 서버 전송 없이 직원에게 보여주는 용도입니다.',
    showStaff: '직원에게 보여주기', back: '메뉴로 돌아가기', staffTag: '직원 확인용', staffEyebrow: '직원에게 보여주세요', order: '주문 내역',
    noOrder: '장바구니가 비어 있습니다.', sauce: '소스', remove: '삭제',
    staffDisclaimer: '이 화면은 주문 내용을 보여주기 위한 것입니다. 결제되거나 전송되지 않습니다.', menuPending: '메뉴 정보 준비 중', menuPendingDescription: '메뉴 이름과 상세 정보가 확정되면 이곳에 표시됩니다.', placeholderLabel: '메뉴 준비 중',
    itemCount: (n) => `${n}개`, sauceChoice: '추가 소스 선택', promotionArt: '프로모션 안내 준비 중',
    allergyNames: { GLU:'글루텐 함유 곡류',CRU:'갑각류',EGG:'난류',FIS:'어류',PEA:'땅콩',SOY:'대두',MIL:'우유',NUT:'견과류',CEL:'셀러리',MUS:'겨자',SES:'참깨',SUL:'아황산류',LUP:'루핀',MOL:'연체류' },
    tagNames: { spicy:'매운맛',vegan:'비건',vegetarian:'채식',korean_import:'한국 수입 제품' }
  },
  en: {
    skip: 'Skip to menu', choose: 'Choose your language', menuTitle: 'Menu', metaDescription: 'Explore the CHRYSANTHOS menu.', heroAlt: 'CHRYSANTHOS menu', noteLang: 'Korean and English are available. Other languages are being prepared.',
    store: 'Store information', draft: 'Preview', hours: 'Opening hours', location: 'Location',
    nav: 'Explore the menu', quick: 'Popular menu', menuNote: 'Only confirmed allergen and dietary details are shown. Some information is still being checked.', optionsTitle: 'Menu options',
    promotionClose: 'Close', promotionReady: 'Promotions coming soon', promotionDesc: 'New updates are being prepared.', browse: 'Browse the menu',
    closeDetail: 'Close menu details', photoPending: 'Photo coming soon', allergen: 'Allergen information', allergenReview: 'Allergen review', allergenMissing: 'No allergens are listed in the workbook', allergenDirect: 'Entered in the workbook menu row.', allergenPartial: 'Some recipe or ingredient links are missing; confirm the complete list.', allergenDerived: 'Combined from the workbook ingredient and recipe records.', diet: 'Dietary information', spicy: 'Spice level', pending: 'To be confirmed',
    sauceTitle: 'Add dipping sauces', quantityLess: 'Decrease quantity', quantityMore: 'Increase quantity', add: 'Add to basket',
    cart: 'Basket', total: 'Total', offline: 'Show this screen to staff. Nothing is paid or sent to a server.',
    showStaff: 'Show staff', back: 'Back to menu', staffTag: 'For staff', staffEyebrow: 'Please show this to staff', order: 'Order summary',
    noOrder: 'Your basket is empty.', sauce: 'Sauce', remove: 'Remove',
    staffDisclaimer: 'This screen displays your selections for staff. No payment is taken and no order is sent.', menuPending: 'Menu information coming soon', menuPendingDescription: 'Menu names and details will appear here when confirmed.', placeholderLabel: 'Coming soon',
    itemCount: (n) => `${n} items`, sauceChoice: 'Choose extra sauces', promotionArt: 'Promotions coming soon',
    allergyNames: { GLU:'Cereals containing gluten',CRU:'Crustaceans',EGG:'Eggs',FIS:'Fish',PEA:'Peanuts',SOY:'Soybeans',MIL:'Milk',NUT:'Nuts',CEL:'Celery',MUS:'Mustard',SES:'Sesame',SUL:'Sulphites',LUP:'Lupin',MOL:'Molluscs' },
    tagNames: { spicy:'Spicy',vegan:'Vegan',vegetarian:'Vegetarian',korean_import:'Korean import' }
  }
};
const t = (key) => copy[language][key];
const $ = (selector) => document.querySelector(selector);
const welcome = $('#welcome-screen');
const menuPage = $('#menu-page');
const menuList = $('#menu-list');
const categoryList = $('#category-list');
const carousel = $('#car');
const detailDialog = $('#item-detail-dialog');
const cartDialog = $('#cart-dialog');
const promotionDialog = $('#promotion-dialog');
const staffScreen = $('#staff');

function itemName(item) { if (item?.isPlaceholder) return t('menuPending'); return item?.names?.[language] || item?.names?.en || item?.names?.ko || ''; }
function itemDescription(item) { if (item?.isPlaceholder) return t('menuPendingDescription'); return item?.descriptions?.[language] || item?.descriptions?.en || item?.descriptions?.ko || ''; }
function categoryName(category) { return category?.names?.[language] || category?.names?.en || category?.names?.ko || ''; }
function money(value) {
  return new Intl.NumberFormat(language === 'ko' ? 'ko-KR' : 'en-IE', { style: 'currency', currency: 'EUR' }).format(Number(value) || 0);
}
function priceOf(item) { return Number.isFinite(Number(item?.price)) ? Number(item.price) : 0; }
function saucesFor(row) { return (row?.s || []).map((code) => dips.find((dip) => dip.menuCode === code)).filter(Boolean); }
function rowKey(code, sauceCodes) { return `${code}|${[...sauceCodes].sort().join()}`; }
function rowTotal(row) {
  const base = items.find((item) => item.menuCode === row.c);
  return row.q * (priceOf(base) + saucesFor(row).reduce((sum, dip) => sum + priceOf(dip), 0));
}
function cartTotal() { return cart.reduce((sum, row) => sum + rowTotal(row), 0); }
function cartCount() { return cart.reduce((sum, row) => sum + row.q, 0); }
function setText(id, value) { const el = document.getElementById(id); if (el) el.textContent = value; }
function restoreScrollY(scrollY) {
  const root=document.documentElement, previous=root.style.scrollBehavior;
  root.style.scrollBehavior='auto'; window.scrollTo(0,scrollY); root.style.scrollBehavior=previous;
}

function renderStaticCopy() {
  document.documentElement.lang = language;
  document.title=`CHRYSANTHOS | ${t('menuTitle')}`;
  document.querySelector('meta[name="description"]').content=t('metaDescription');
  const hero=document.querySelector('.menu-hero'); hero.setAttribute('aria-label',t('heroAlt')); hero.querySelector('img').alt=t('heroAlt');
  document.querySelector('.category-nav').setAttribute('aria-label',t('nav'));
  carousel.setAttribute('aria-label',t('quick'));
  setText('skip-link', t('skip')); setText('welcome-title', t('choose')); setText('language-note', t('noteLang'));
  ['welcome-store-heading','footer-store-heading'].forEach((id) => {
    const heading=document.getElementById(id); if(!heading)return;
    heading.replaceChildren(document.createTextNode(`${t('store')} `));
    const draft=document.createElement('span'); draft.className='draft-inline'; draft.textContent=`(${t('draft')})`; heading.append(draft);
  });
  setText('quick-title', t('quick')); setText('menu-note-text', t('menuNote'));
  setText('promotion-close', t('promotionClose')); $('#promotion-close').setAttribute('aria-label', t('promotionClose'));
  setText('promotion-art-label', t('promotionArt')); setText('promotion-title', t('promotionReady')); setText('promotion-description', t('promotionDesc')); setText('browse-menu', t('browse'));
  setText('detail-close', t('promotionClose')); $('#detail-close').setAttribute('aria-label', t('closeDetail'));
  setText('detail-image-placeholder', t('photoPending'));
  setText('custom-options-title', t('optionsTitle'));
  $('#detail-prev').setAttribute('aria-label', language === 'ko' ? '이전 메뉴' : 'Previous menu');
  $('#detail-next').setAttribute('aria-label', language === 'ko' ? '다음 메뉴' : 'Next menu');
  $('#back-to-top').setAttribute('aria-label', language === 'ko' ? '맨 위로 이동' : 'Back to top');
  $('#qty-minus').setAttribute('aria-label', t('quantityLess')); $('#qty-plus').setAttribute('aria-label', t('quantityMore')); setText('add-to-cart', t('add'));
  setText('bar-label', t('cart')); setText('cart-close', t('promotionClose')); $('#cart-close').setAttribute('aria-label', t('promotionClose'));
  setText('cart-title', t('cart')); setText('cart-total-label', t('total')); setText('offline-note', t('offline')); setText('show-staff', t('showStaff'));
  setText('staff-back-label', t('back')); $('#staff-close').setAttribute('aria-label', t('back')); setText('staff-tag', t('staffTag'));
  setText('staff-eyebrow', t('staffEyebrow')); setText('staff-title', t('order')); setText('staff-total-label', t('total')); setText('staff-disclaimer', t('staffDisclaimer'));
  document.querySelectorAll('[data-language]').forEach((button) => {
    const labels = { el:'Ελληνικά',en:'English',de:'Deutsch',fr:'Français',it:'Italiano',ko:'한국어' };
    const label=labels[button.dataset.language];
    button.setAttribute('aria-label',label);
    if(button.classList.contains('language-option')) { const span=button.querySelector('span'); if(span)span.textContent=label; }
    if(button.classList.contains('menu-language-option')) button.title=label;
    const selected = button.dataset.language === language;
    if (button.classList.contains('menu-language-option')) {
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
      if (!button.disabled) button.title = button.dataset.language === 'en' ? 'English' : '한국어';
    } else if (button.classList.contains('language-option')) {
      button.classList.toggle('is-ready', selected);
      if (!button.disabled) button.setAttribute('aria-pressed', String(selected));
    }
  });
  renderStoreInfo('welcome-store-info'); renderStoreInfo('footer-store-info');
}
function renderStoreInfo(targetId) {
  const list = document.getElementById(targetId);
  if (!list) return;
  list.replaceChildren();
  [[t('hours'), storeInfo.openingHours || (language === 'ko' ? '정보 입력 예정' : 'To be added')], [t('location'), storeInfo.location || (language === 'ko' ? '주소 입력 예정' : 'Address to be added')]].forEach(([label, value]) => {
    const dt = document.createElement('dt'); dt.textContent = label;
    const dd = document.createElement('dd'); dd.textContent = value;
    list.append(dt, dd);
  });
}
function imageOrPlaceholder(item, className = 'menu-card-image') {
  if (!item.image) {
    const placeholder = document.createElement('div'); placeholder.className = `photo-placeholder menu-card-placeholder ${className}`; placeholder.textContent = t('photoPending'); placeholder.setAttribute('aria-hidden', 'true'); return placeholder;
  }
  const image = document.createElement('img'); image.className = className; image.src = item.image; image.alt = ''; image.loading = 'lazy';
  image.addEventListener('error', () => { const replacement = document.createElement('div'); replacement.className = 'photo-placeholder menu-card-placeholder'; replacement.textContent = t('photoPending'); image.replaceWith(replacement); }, { once: true });
  return image;
}
function menuIcon(kind) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  const shapes={
    spicy:'M13.2 2.2c.9 3.1-1.6 4.7-.5 7.1.5 1.1 1.5 1.6 2.4 1.2 1.2-.5 1.4-2.1 1.1-3.1 2.3 1.9 3.5 4.1 3.5 6.4a7.7 7.7 0 1 1-15.4 0c0-3.6 2.1-6.1 4.7-8.5-.1 2.4.4 3.5 1.4 3.6 1.5.1 2.3-3.3 2.8-6.7Z',
    vegetarian:'M20.5 3.5C12.2 3.6 5.4 5.7 5.4 11.9c0 3.2 2.1 5.5 5.1 5.5 6.1 0 9.6-6.7 10-13.9ZM3.5 20.5c3.4-5.2 7.3-8.6 13-12',
    vegan:'M20.5 3.5C12.2 3.6 5.4 5.7 5.4 11.9c0 3.2 2.1 5.5 5.1 5.5 6.1 0 9.6-6.7 10-13.9ZM3.5 20.5c3.4-5.2 7.3-8.6 13-12',
    korean_import:'M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4ZM3 12h18M12 3c2.4 2.5 3.6 5.5 3.6 9S14.4 18.5 12 21c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3Z',
    allergen:'M12 3 22 21H2L12 3Zm0 5.2v6m0 3.1v.1'
  };
  path.setAttribute('d',shapes[kind]||shapes.allergen);
  if(kind==='spicy'){path.setAttribute('fill','currentColor');path.setAttribute('stroke','none');}
  else {path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');}
  svg.append(path); return svg;
}
function makeTag(kind,label,title='') {
  const badge=document.createElement('span'); badge.className=`menu-tag is-${kind}`;
  if(title) badge.title=title;
  badge.append(menuIcon(kind)); const text=document.createElement('span'); text.textContent=label; badge.append(text);
  return badge;
}
function makeCard(item, compact = false) {
  const card = document.createElement(compact ? 'button' : 'article');
  card.className = item.isPlaceholder ? 'menu-card is-placeholder' : (compact ? 'quick-card' : 'menu-card');
  if (compact) card.type = 'button'; else if (!item.isPlaceholder) { card.tabIndex = 0; card.setAttribute('role', 'button'); }
  card.dataset.menuId = item.id;
  const copyBox = document.createElement('div'); copyBox.className = compact ? 'quick-copy' : 'menu-copy';
  const name = document.createElement(compact ? 'strong' : 'h3'); name.textContent = itemName(item);
  const price = document.createElement('p'); price.className = 'item-price'; price.textContent = money(item.price);
  if (item.isPlaceholder) {
    const titleRow = document.createElement('div'); titleRow.className = 'item-title-row'; titleRow.append(name); copyBox.append(titleRow);
    const desc = document.createElement('p'); desc.className = 'menu-description'; desc.textContent = itemDescription(item); copyBox.append(desc);
    const note = document.createElement('span'); note.className = 'placeholder-note'; note.textContent = t('placeholderLabel'); copyBox.append(note);
    card.append(copyBox, imageOrPlaceholder(item));
    return card;
  }
  if (!compact) {
    const titleRow = document.createElement('div'); titleRow.className = 'item-title-row'; titleRow.append(name);
    const tags = document.createElement('span'); tags.className = 'menu-tags';
    (item.dietaryTags || []).forEach((tag) => { if (t('tagNames')[tag]) tags.append(makeTag(tag,t('tagNames')[tag])); });
    const allergenNames = (item.allergens || []).map((code) => t('allergyNames')[code] || code);
    const allergenLabel = allergenNames.length ? `${allergenNames.join(', ')}${item.allergenStatus==='partial'?'*':''}` : t('allergenMissing');
    tags.append(makeTag('allergen',allergenLabel,item.allergenStatus==='partial'?t('allergenPartial'):t('allergen')));
    titleRow.append(tags); copyBox.append(titleRow);
    const desc = document.createElement('p'); desc.className = 'menu-description'; desc.textContent = itemDescription(item); copyBox.append(desc);
  } else { copyBox.append(name, price); }
  if (!compact) copyBox.append(price);
  card.append(copyBox, imageOrPlaceholder(item));
  return card;
}
function makeCategoryPhoto(item) {
  if (item?.image) { const img = document.createElement('img'); img.className = 'category-photo'; img.src = item.image; img.alt = ''; img.loading = 'lazy'; return img; }
  const placeholder = document.createElement('span'); placeholder.className = 'category-photo-placeholder'; placeholder.textContent = t('photoPending'); return placeholder;
}
function renderMenu() {
  const byCategory = new Map();
  items.forEach((item) => { if (!byCategory.has(item.categoryCode)) byCategory.set(item.categoryCode, []); byCategory.get(item.categoryCode).push(item); });
  ['BEV', 'ALC'].forEach((code) => { if (!byCategory.has(code)) byCategory.set(code, [{ id: `pending-${code}`, categoryCode: code, isPlaceholder: true, image: null, sortOrder: 0 }]); });
  categoryList.replaceChildren(); menuList.replaceChildren(); carousel.replaceChildren(); categorySections=[];
  const visibleCategories = categories.filter((category) => byCategory.has(category.code)).sort((a,b) => a.sortOrder - b.sortOrder);
  visibleCategories.forEach((category, index) => {
    const group = byCategory.get(category.code).sort((a,b) => a.sortOrder - b.sortOrder);
    const section = document.createElement('section'); section.className = 'category-section'; section.id = `menu-category-${category.code}`;
    const heading = document.createElement('h2'); heading.textContent = categoryName(category);
    const list = document.createElement('ul'); list.className = 'menu-items';
    let activeSubgroup = null;
    group.forEach((item) => {
      if(category.code==='BEV' && item.subgroupCode && item.subgroupCode!==activeSubgroup) {
        activeSubgroup=item.subgroupCode;
        const subgroup=subgroups.find((entry)=>entry.code===activeSubgroup);
        if(subgroup){const label=document.createElement('li');label.className='menu-subgroup-title';const title=document.createElement('h3');title.textContent=categoryName(subgroup);label.append(title);list.append(label);}
      }
      const li = document.createElement('li'); li.append(makeCard(item)); list.append(li);
    });
    section.append(heading, list); menuList.append(section);
    categorySections.push(section);
    const link = document.createElement('a'); link.className = 'category-link'; link.href = `#${section.id}`; link.setAttribute('aria-label', `${categoryName(category)} ${language === 'ko' ? '카테고리로 이동' : 'category'}`);
    link.append(makeCategoryPhoto(group[0])); const label = document.createElement('span'); label.className = 'category-label'; label.textContent = categoryName(category); link.append(label); categoryList.append(link);
    link.addEventListener('click',(event)=>{event.preventDefault();navigateToCategory(section.id);});
  });
  FEATURED_MENU_CODES.map((code) => items.find((item) => item.menuCode === code)).filter(Boolean).forEach((item) => carousel.append(makeCard(item, true)));
  scheduleActiveCategoryUpdate();
}
function setActiveCategory(sectionId) {
  categoryList.querySelectorAll('.category-link').forEach((link)=>{
    const selected=link.hash===`#${sectionId}`;
    if(selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
    if(selected && (link.offsetLeft<categoryList.scrollLeft || link.offsetLeft+link.offsetWidth>categoryList.scrollLeft+categoryList.clientWidth)) {
      const left=Math.max(0,link.offsetLeft-categoryList.clientWidth/2+link.offsetWidth/2);
      categoryList.scrollTo({left,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
  });
}
function updateActiveCategoryFromScroll() {
  scrollFrame=0;
  if(pendingNavigationId || !categorySections.length)return;
  const navBottom=document.querySelector('.category-nav').getBoundingClientRect().bottom+8;
  let active=categorySections[0];
  for(const section of categorySections){if(section.getBoundingClientRect().top<=navBottom)active=section;else break;}
  setActiveCategory(active.id);
}
function scheduleActiveCategoryUpdate() {
  if(scrollFrame)return;
  scrollFrame=requestAnimationFrame(updateActiveCategoryFromScroll);
}
function scrollToPageY(top) {
  const root=document.documentElement, previous=root.style.scrollBehavior;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){root.style.scrollBehavior='auto';window.scrollTo(0,top);root.style.scrollBehavior=previous;}
  else window.scrollTo({top,behavior:'smooth'});
}
function navigateToCategory(sectionId) {
  const target=document.getElementById(sectionId); if(!target)return;
  pendingNavigationId=sectionId; setActiveCategory(sectionId);
  const top=window.scrollY+target.getBoundingClientRect().top-document.querySelector('.category-nav').offsetHeight-12;
  scrollToPageY(Math.max(0,top));
  window.clearTimeout(scrollSettleTimer);
  scrollSettleTimer=window.setTimeout(finishCategoryNavigation,180);
}
function finishCategoryNavigation() {
  if(!pendingNavigationId)return;
  window.clearTimeout(scrollSettleTimer); pendingNavigationId=null; updateActiveCategoryFromScroll();
}
function handlePageScroll() {
  if(pendingNavigationId){window.clearTimeout(scrollSettleTimer);scrollSettleTimer=window.setTimeout(finishCategoryNavigation,180);}
  else scheduleActiveCategoryUpdate();
}
function showFact(label, value) { const dt = document.createElement('dt'); dt.textContent = label; const dd = document.createElement('dd'); dd.textContent = value; $('#detail-facts').append(dt,dd); }
function detail(item, card) {
  cur = item; qty = 1; sel = new Set(); lastPageScrollY = window.scrollY; lastMenuCard = card;
  $('#detail-name').textContent = itemName(item); $('#detail-description').textContent = itemDescription(item);
  $('#detail-facts').replaceChildren();
  const allergens = (item.allergens || []).map((code) => t('allergyNames')[code] || code);
  showFact(t('allergen'), allergens.length ? allergens.join(', ') : t('allergenMissing'));
  const allergenReview = item.allergenStatus === 'partial' ? t('allergenPartial') : (item.allergenStatus === 'derived' ? t('allergenDerived') : (item.allergenStatus === 'explicit' ? t('allergenDirect') : t('allergenMissing')));
  showFact(t('allergenReview'), allergenReview);
  const diets = (item.dietaryTags || []).map((tag) => t('tagNames')[tag] || '').filter(Boolean);
  showFact(t('diet'), diets.length ? diets.join(', ') : t('pending'));
  showFact(t('spicy'), (item.dietaryTags || []).includes('spicy') ? t('tagNames').spicy : t('pending'));
  const image = $('#detail-image');
  if (item.image) { image.src = item.image; image.alt = `${itemName(item)} ${language === 'ko' ? '사진' : 'photo'}`; image.hidden = false; $('#detail-image-placeholder').hidden = true; image.onerror = () => { image.hidden = true; $('#detail-image-placeholder').hidden = false; }; }
  else { image.removeAttribute('src'); image.alt = ''; image.hidden = true; $('#detail-image-placeholder').hidden = false; }
  renderCustomOptions(); updateDetailPrice(); $('#qty-value').textContent = String(qty);
  if (!detailDialog.open) detailDialog.showModal();
  $('#detail-close').focus({ preventScroll: true });
  if (Math.abs(window.scrollY-lastPageScrollY)>1) restoreScrollY(lastPageScrollY);
}
function renderCustomOptions() {
  const fieldset = $('#custom-options'), list = $('#custom-options-list');
  const options = MENU_OPTIONS[cur?.menuCode] || [];
  list.replaceChildren(); fieldset.hidden = options.length === 0;
  options.forEach((name, index) => {
    const label = document.createElement('label'); label.className = 'custom-option';
    const input = document.createElement('input'); input.type = 'checkbox'; input.name = `menu-option-${cur.menuCode}`; input.value = name;
    const text = document.createElement('span'); text.textContent = name;
    label.append(input, text); list.append(label);
  });
}
function showAdjacentItem(item) {
  if (!item) return;
  const savedScrollY = lastPageScrollY, sourceCard = lastMenuCard;
  cur = item; qty = 1; sel = new Set();
  $('#detail-name').textContent = itemName(item); $('#detail-description').textContent = itemDescription(item);
  $('#detail-facts').replaceChildren();
  const allergens = (item.allergens || []).map((code) => t('allergyNames')[code] || code);
  showFact(t('allergen'), allergens.length ? allergens.join(', ') : t('allergenMissing'));
  const allergenReview = item.allergenStatus === 'partial' ? t('allergenPartial') : (item.allergenStatus === 'derived' ? t('allergenDerived') : (item.allergenStatus === 'explicit' ? t('allergenDirect') : t('allergenMissing')));
  showFact(t('allergenReview'), allergenReview);
  const diets = (item.dietaryTags || []).map((tag) => t('tagNames')[tag] || '').filter(Boolean);
  showFact(t('diet'), diets.length ? diets.join(', ') : t('pending'));
  showFact(t('spicy'), (item.dietaryTags || []).includes('spicy') ? t('tagNames').spicy : t('pending'));
  const image = $('#detail-image');
  if (item.image) { image.src = item.image; image.alt = `${itemName(item)} ${language === 'ko' ? '사진' : 'photo'}`; image.hidden = false; $('#detail-image-placeholder').hidden = true; }
  else { image.removeAttribute('src'); image.alt = ''; image.hidden = true; $('#detail-image-placeholder').hidden = false; }
  lastPageScrollY = savedScrollY; lastMenuCard = sourceCard;
  renderCustomOptions(); updateDetailPrice(); $('#qty-value').textContent = '1';
  detailDialog.scrollTop = 0;
}
function updateDetailPrice() {
  const extra = [...sel].reduce((sum,code) => sum + priceOf(dips.find((dip) => dip.menuCode === code)),0);
  $('#detail-price').textContent = money(qty * (priceOf(cur) + extra));
}
function addToCart() {
  if (!cur) return;
  const sources = [...sel].sort(); const key = rowKey(cur.menuCode, sources);
  const existing = cart.find((row) => rowKey(row.c,row.s) === key);
  if (existing) existing.q += qty; else cart.push({ c: cur.menuCode, s: sources, q: qty });
  detailDialog.close(); renderCart();
}
function renderCart() {
  const list = $('#cart-items'); list.replaceChildren();
  if (!cart.length) { const empty = document.createElement('li'); empty.className='cart-empty'; empty.textContent=t('noOrder'); list.append(empty); }
  cart.forEach((row,index) => {
    const item = items.find((entry) => entry.menuCode === row.c); if (!item) return;
    const li = document.createElement('li'); li.className='cart-line';
    const info = document.createElement('div'); info.className='cart-line-info';
    const title = document.createElement('strong'); title.textContent=itemName(item);
    const desc = document.createElement('span'); desc.textContent = row.s.length ? `${t('sauce')}: ${saucesFor(row).map(itemName).join(', ')}` : '';
    const code = document.createElement('small'); code.textContent=item.menuCode;
    info.append(title,desc,code);
    const controls = document.createElement('div'); controls.className='cart-line-controls';
    const minus = document.createElement('button'); minus.type='button'; minus.textContent='−'; minus.setAttribute('aria-label',language==='ko'?'수량 줄이기':'Decrease quantity'); minus.addEventListener('click',()=>changeCartQty(index,-1));
    const count = document.createElement('span'); count.textContent=String(row.q);
    const plus = document.createElement('button'); plus.type='button'; plus.textContent='+'; plus.setAttribute('aria-label',language==='ko'?'수량 늘리기':'Increase quantity'); plus.addEventListener('click',()=>changeCartQty(index,1));
    const total = document.createElement('strong'); total.textContent=money(rowTotal(row));
    controls.append(minus,count,plus); li.append(info,controls,total); list.append(li);
  });
  const total = money(cartTotal()); setText('cart-total',total); setText('bar-total',total); setText('bar-count',String(cartCount()));
  $('#bar').hidden = cart.length === 0;
}
function changeCartQty(index, amount) { if (!cart[index]) return; cart[index].q += amount; if (cart[index].q <= 0) cart.splice(index,1); renderCart(); }
function openStaff() {
  if (!cart.length) return;
  if (cartDialog.open) cartDialog.close();
  $('#staff-items').replaceChildren();
  cart.forEach((row) => {
    const item=items.find((entry)=>entry.menuCode===row.c); if (!item) return;
    const li=document.createElement('li'); li.className='staff-line';
    const description=document.createElement('div'); description.className='staff-line-copy';
    const code=document.createElement('span'); code.className='staff-code'; code.textContent=item.menuCode;
    const name=document.createElement('strong'); name.textContent=`${itemName(item)} × ${row.q}`;
    description.append(code,name);
    if (row.s.length) { const sauces=document.createElement('span'); sauces.className='staff-sauces'; sauces.textContent=`${t('sauce')}: ${saucesFor(row).map(itemName).join(', ')}`; description.append(sauces); }
    const price=document.createElement('strong'); price.className='staff-line-price'; price.textContent=money(rowTotal(row));
    li.append(description,price); $('#staff-items').append(li);
  });
  $('#staff-time').textContent=new Intl.DateTimeFormat(language==='ko'?'ko-KR':'en-IE',{dateStyle:'medium',timeStyle:'short'}).format(new Date());
  setText('staff-total',money(cartTotal())); staffScreen.hidden=false; document.documentElement.classList.add('staff-open'); $('#staff-close').focus({preventScroll:true});
}
function closeStaff() { staffScreen.hidden=true; document.documentElement.classList.remove('staff-open'); $('#bar').focus({preventScroll:true}); }
function closePromotion() { if (promotionDialog.open) promotionDialog.close(); }
function beginMenu(lang) {
  language=lang; renderStaticCopy(); renderMenu();
  if (!welcome.hidden) { welcome.hidden=true; menuPage.hidden=false; document.documentElement.classList.add('menu-open'); if (promotionDialog.showModal) promotionDialog.showModal(); }
}

document.querySelectorAll('[data-language]:not(:disabled)').forEach((button)=>button.addEventListener('click',()=>{
  const chosen=button.dataset.language; const firstSelection=!welcome.hidden;
  language=chosen; renderStaticCopy(); renderMenu(); renderCart();
  if (detailDialog.open && cur) { const selectedCur=cur, selectedCard=$(`.menu-card[data-menu-id="${cur.id}"]`) || lastMenuCard, selectedQty=qty, selectedSauces=new Set(sel); detail(selectedCur,selectedCard); qty=selectedQty; sel=selectedSauces; $('#qty-value').textContent=String(qty); renderCustomOptions(); updateDetailPrice(); }
  if (staffScreen && !staffScreen.hidden) openStaff();
  if (firstSelection) { welcome.hidden=true; menuPage.hidden=false; document.documentElement.classList.add('menu-open'); promotionDialog.showModal(); }
}));
$('#promotion-close').addEventListener('click',closePromotion); $('#browse-menu').addEventListener('click',closePromotion);
promotionDialog.addEventListener('close',()=>{ const heading=menuList.querySelector('.category-section h2'); if (heading) { heading.tabIndex=-1; heading.focus({preventScroll:true}); } requestAnimationFrame(scheduleActiveCategoryUpdate); });
$('#detail-close').addEventListener('click',()=>detailDialog.close());
detailDialog.addEventListener('click',(event)=>{ if (event.target===detailDialog) detailDialog.close(); });
detailDialog.addEventListener('close',()=>{ const y=lastPageScrollY, card=lastMenuCard; requestAnimationFrame(()=>{restoreScrollY(y); card?.focus({preventScroll:true}); lastMenuCard=null; cur=null;}); });
menuList.addEventListener('click',(event)=>{const card=event.target.closest('.menu-card'); if(!card)return; const item=items.find((entry)=>entry.id===card.dataset.menuId); if(item)detail(item,card);});
carousel.addEventListener('click',(event)=>{const card=event.target.closest('.quick-card'); if(!card)return; const item=items.find((entry)=>entry.id===card.dataset.menuId); if(item)detail(item,card);});
[menuList,carousel].forEach((root)=>root.addEventListener('keydown',(event)=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('.menu-card,.quick-card')){event.preventDefault();event.target.click();}}));
$('#qty-minus').addEventListener('click',()=>{qty=Math.max(1,qty-1);$('#qty-value').textContent=String(qty);updateDetailPrice();});
$('#qty-plus').addEventListener('click',()=>{qty+=1;$('#qty-value').textContent=String(qty);updateDetailPrice();});
$('#add-to-cart').addEventListener('click',addToCart);
$('#bar').addEventListener('click',()=>{renderCart();cartDialog.showModal();}); $('#cart-close').addEventListener('click',()=>cartDialog.close());
cartDialog.addEventListener('click',(event)=>{if(event.target===cartDialog)cartDialog.close();}); $('#show-staff').addEventListener('click',openStaff); $('#staff-close').addEventListener('click',closeStaff);
document.addEventListener('keydown',(event)=>{if(event.key==='Escape'&&!staffScreen.hidden)closeStaff();});

const swipeSurface = $('.detail-figure');
let swipeStartX = 0, swipeStartY = 0;
swipeSurface.addEventListener('pointerdown', (event) => { swipeStartX = event.clientX; swipeStartY = event.clientY; }, { passive: true });
swipeSurface.addEventListener('pointerup', (event) => {
  const deltaX = event.clientX - swipeStartX, deltaY = event.clientY - swipeStartY;
  if (Math.abs(deltaX) < 55 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25 || !cur) return;
  const available = items.filter((item) => !item.isPlaceholder && item.categoryCode !== 'DIP');
  const index = available.findIndex((item) => item.menuCode === cur.menuCode);
  const next = available[index + (deltaX < 0 ? 1 : -1)];
  showAdjacentItem(next);
}, { passive: true });
$('#detail-prev').addEventListener('click', () => moveDetail(-1));
$('#detail-next').addEventListener('click', () => moveDetail(1));
function moveDetail(direction) {
  if (!cur) return;
  const available = items.filter((item) => !item.isPlaceholder && item.categoryCode !== 'DIP');
  const index = available.findIndex((item) => item.menuCode === cur.menuCode);
  const next = available[index + direction];
  showAdjacentItem(next);
}
$('#back-to-top').addEventListener('click', () => scrollToPageY(0));

renderStaticCopy(); renderMenu(); renderCart();
window.addEventListener('scroll',handlePageScroll,{passive:true});
window.addEventListener('scrollend',finishCategoryNavigation,{passive:true});
window.addEventListener('resize',scheduleActiveCategoryUpdate,{passive:true});

