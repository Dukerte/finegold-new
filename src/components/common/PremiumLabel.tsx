import { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function PremiumLabel() {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const note = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const anchor = button.current;
    const box = note.current;
    if (!open || !anchor || !box) return;

    function position() {
      const rect = anchor!.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = box!;
      const left = Math.min(rect.left + rect.width / 2 - width / 2, document.documentElement.clientWidth - width - 12);
      const top = rect.top > height + 20 ? rect.top - height - 8 : rect.bottom + 8;
      box!.style.left = Math.max(12, left) + 'px';
      box!.style.top = Math.max(12, Math.min(top, window.innerHeight - height - 12)) + 'px';
    }
    function dismiss(event: Event) {
      const target = event.target as Node;
      if (!anchor!.contains(target) && !box!.contains(target)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        anchor!.focus({ preventScroll: true });
      }
    }
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('pointerdown', dismiss, true);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('pointerdown', dismiss, true);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <span className="inline-flex items-center whitespace-nowrap">
      Премиум
      <button ref={button} type="button" aria-label="Премиумд юу багтах вэ?"
        aria-expanded={open} aria-controls={open ? id : undefined} aria-describedby={open ? id : undefined}
        onClick={() => setOpen(value => !value)}
        className="-my-1 inline-grid size-8 place-items-center rounded-full text-[#deb975] hover:text-[#ffe1a5] focus-visible:outline-2 focus-visible:outline-[#deb975]">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="10" cy="10" r="8" />
          <path strokeLinecap="round" d="M10 9v5M10 6v.3" />
        </svg>
      </button>
      {open && createPortal(
        <span ref={note} id={id} role="note"
          className="fixed z-[2147483647] max-h-[80dvh] w-[min(310px,calc(100vw-24px))] overflow-auto rounded-xl border border-[#d5ae6566] bg-[#191610] px-4 py-3 text-left text-[13px] leading-5 text-[#f2e7cf] shadow-xl">
          Үйлдвэрлэлийн өртөг, Сорьцын баталгаажуулалт, Сав баглаа, Branding болон Менежментийн зардал, Үйлчилгээний хөлс зэрэг багтана.
        </span>, document.body
      )}
    </span>
  );
}
