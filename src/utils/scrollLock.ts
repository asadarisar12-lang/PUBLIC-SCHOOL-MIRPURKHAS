let lockCount = 0;

export function lockBodyScroll(): () => void {
  lockCount += 1;
  document.body.style.overflow = 'hidden';

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.body.style.overflow = '';
    }
  };
}

export function resetBodyScrollLock(): void {
  lockCount = 0;
  document.body.style.overflow = '';
}

export function scrollToSectionId(id: string, offset = 96): void {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}
