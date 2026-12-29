'use client';

import { useEffect } from 'react';
import { animate, createScope } from 'animejs';

export default function useCatalogMotion(rootRef, filterKey, bagCount) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const scope = createScope({ root }).add(() => {
      animate(root.querySelectorAll('.catalog-intro > *'), {
        opacity: [0, 1], translateY: [12, 0], duration: 480, delay: (_, i) => i * 65, ease: 'outCubic',
      });
    });
    return () => scope.revert();
  }, [rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const scope = createScope({ root });
    const cards = root.querySelectorAll('.tienda-card');
    if (!('IntersectionObserver' in window)) return () => scope.revert();
    const observer = new IntersectionObserver((entries) => {
      const entering = entries.filter((entry) => entry.isIntersecting);
      if (!entering.length) return;
      entering.forEach((entry) => observer.unobserve(entry.target));
      scope.add(() => {
        entering.forEach((entry, index) => animate(entry.target, {
          opacity: [0, 1], translateY: [18, 0], duration: 520, delay: Math.min(index, 4) * 65, ease: 'outCubic',
        }));
      });
    }, { threshold: 0.12 });
    cards.forEach((card) => observer.observe(card));
    return () => { observer.disconnect(); scope.revert(); };
  }, [rootRef, filterKey]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const motions = new Map();
    const play = (target, parameters) => {
      motions.get(target)?.cancel();
      motions.set(target, animate(target, parameters));
    };
    const hover = (event, entering) => {
      if (event.pointerType !== 'mouse') return;
      const card = event.target.closest('.tienda-card');
      if (!card || (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) return;
      const image = card.querySelector('.tienda-card-image img, .tienda-card-image svg');
      if (image) play(image, { scale: entering ? 1.045 : 1, duration: 350, ease: 'outCubic' });
    };
    const enter = (event) => hover(event, true);
    const leave = (event) => hover(event, false);
    const click = (event) => {
      const button = event.target.closest('.tienda-add');
      if (!button || button.disabled) return;
      play(button, {
        keyframes: [{ scale: 0.97, duration: 90 }, { scale: 1, duration: 180 }], ease: 'outCubic',
      });
    };
    root.addEventListener('pointerover', enter);
    root.addEventListener('pointerout', leave);
    root.addEventListener('click', click);
    return () => {
      root.removeEventListener('pointerover', enter);
      root.removeEventListener('pointerout', leave);
      root.removeEventListener('click', click);
      motions.forEach((motion, target) => { motion.revert(); target.style.removeProperty('transform'); });
    };
  }, [rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !bagCount || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const badge = root.querySelector('.tienda-bag span');
    if (!badge) return;
    const motion = animate(badge, { keyframes: [{ scale: 1.2, duration: 150 }, { scale: 1, duration: 200 }], ease: 'outCubic' });
    return () => motion.revert();
  }, [rootRef, bagCount]);
}
