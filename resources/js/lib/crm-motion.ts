/** beUI motion patterns: https://beui.dev/docs/motion-patterns.
 * Native enhancement only: no extra runtime dependency or forced navigation.
 */
export function crmMotion(): boolean {
    return typeof window !== 'undefined'
        && 'startViewTransition' in document
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function crmFeedback(message: string, celebrate = false): void {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('crm:feedback', { detail: { message, celebrate } }));
    }
}
