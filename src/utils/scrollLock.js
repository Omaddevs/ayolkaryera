/** Nested modal/panel scroll lock — page-shell yoki body scrollini xavfsiz bloklash */

let lockCount = 0;
let savedScrollTop = 0;
let scrollEl = null;

function getScrollEl() {
  return document.querySelector('.page-shell') || document.scrollingElement || document.documentElement;
}

export function lockScroll() {
  if (lockCount === 0) {
    scrollEl = getScrollEl();
    savedScrollTop = scrollEl?.scrollTop ?? window.scrollY ?? 0;

    if (scrollEl?.classList?.contains('page-shell')) {
      scrollEl.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'hidden';
    }
  }
  lockCount += 1;
}

export function unlockScroll() {
  if (lockCount <= 0) return;
  lockCount -= 1;
  if (lockCount > 0) return;

  const el = scrollEl || getScrollEl();
  if (el?.classList?.contains('page-shell')) {
    el.style.removeProperty('overflow');
    el.scrollTop = savedScrollTop;
  } else {
    document.body.style.removeProperty('overflow');
    document.body.style.removeProperty('position');
    document.body.style.removeProperty('width');
    document.body.style.removeProperty('top');
    window.scrollTo(0, savedScrollTop);
  }
  scrollEl = null;
  savedScrollTop = 0;
}

/** Marshrut o'zgarganda yoki xato holatda scrollni qayta tiklash */
export function forceUnlockScroll() {
  lockCount = 0;
  document.querySelectorAll('.page-shell').forEach((el) => {
    el.style.removeProperty('overflow');
  });
  document.body.style.removeProperty('overflow');
  document.body.style.removeProperty('position');
  document.body.style.removeProperty('width');
  document.body.style.removeProperty('top');
  scrollEl = null;
  savedScrollTop = 0;
}
