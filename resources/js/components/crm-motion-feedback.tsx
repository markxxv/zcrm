import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';

export function CrmMotionFeedback() {
    const [feedback, setFeedback] = useState<{ message: string; id: number } | null>(null);
    const sequence = useRef(0);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        let mascotAnimation: Animation | undefined;
        const listener = (event: Event) => {
            const { message, celebrate } = (event as CustomEvent<{ message: string; celebrate: boolean }>).detail;
            setFeedback({ message, id: ++sequence.current });
            clearTimeout(timer);
            timer = setTimeout(() => setFeedback(null), 2600);
            if (celebrate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                const mascot = document.querySelector<HTMLElement>('[data-crm-mascot]');
                mascotAnimation?.cancel();
                mascotAnimation = mascot?.animate?.([
                    { transform: 'translateY(0) rotate(0deg)' },
                    { transform: 'translateY(-7px) rotate(-3deg)', offset: 0.35 },
                    { transform: 'translateY(0) rotate(1deg)', offset: 0.75 },
                    { transform: 'translateY(0) rotate(0deg)' },
                ], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' });
            }
        };
        window.addEventListener('crm:feedback', listener);
        return () => {
            window.removeEventListener('crm:feedback', listener);
            clearTimeout(timer);
            mascotAnimation?.cancel();
        };
    }, []);

    return <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-4">
        {feedback && <div key={feedback.id} className="crm-toast flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-xs font-medium text-background shadow-lg">
            <Check aria-hidden="true" className="crm-check size-4" />
            {feedback.message}
        </div>}
    </div>;
}
