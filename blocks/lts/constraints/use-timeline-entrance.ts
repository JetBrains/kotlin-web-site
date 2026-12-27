import { useEffect, useRef } from 'react';

type TimelineClassNames = {
    pending: string;
    playing: string;
};

export function useTimelineEntrance<T extends HTMLElement>({ pending, playing }: TimelineClassNames) {
    const ref = useRef<T>(null);

    useEffect(() => {
        const element = ref.current;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        if (!element || reducedMotion.matches || !('IntersectionObserver' in window)) return;

        const isBelowViewport = element.getBoundingClientRect().top > window.innerHeight;
        if (isBelowViewport) element.classList.add(pending);

        let frame = 0;
        const play = () => {
            element.classList.remove(pending);
            element.classList.add(playing);
            frame = requestAnimationFrame(() => {
                const animations = element.getAnimations?.({ subtree: true }) ?? [];
                Promise.all(animations.map((animation) => animation.finished))
                    .then(() => element.classList.remove(playing))
                    .catch(() => undefined);
            });
        };

        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                observer.disconnect();
                if (!reducedMotion.matches) play();
            },
            { threshold: 0.5 }
        );
        observer.observe(element);

        const stop = () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
            element.classList.remove(pending, playing);
        };
        const onMotionChange = () => {
            if (reducedMotion.matches) stop();
        };
        reducedMotion.addEventListener('change', onMotionChange);

        return () => {
            stop();
            reducedMotion.removeEventListener('change', onMotionChange);
        };
    }, [pending, playing]);

    return ref;
}
