import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { Form, Head } from '@inertiajs/react';
import { Send } from 'lucide-react';
import '../../../css/login-send-button.css';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    return (
        <>
            <Head title="Log in" />

            <main className="flex min-h-svh items-center justify-center bg-muted px-4 py-6 dark:bg-background">
                <div className="isolate w-full max-w-sm">
                    <img
                        src="/img/mascot.webp"
                        alt=""
                        aria-hidden="true"
                        width={900}
                        height={900}
                        className="pointer-events-none relative mx-auto -mb-14 block w-48 select-none sm:-mb-16 sm:w-56 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-10 motion-safe:duration-700 motion-safe:ease-out"
                    />

                    <section className="relative z-10 rounded-2xl bg-card p-6 text-card-foreground shadow-xl shadow-black/5 sm:p-8 dark:bg-sidebar dark:shadow-black/20 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300 motion-safe:ease-out">
                        <h1 className="mb-6 text-center text-xl font-semibold">Log in</h1>

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                            className="grid gap-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:delay-75 motion-safe:fill-mode-both">
                                        <Label htmlFor="email">Email address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoComplete="email"
                                            placeholder="email@example.com"
                                            aria-invalid={Boolean(errors.email)}
                                            aria-describedby={errors.email ? 'login-email-error' : undefined}
                                            className="h-10 rounded-lg border-0 bg-muted shadow-none transition-[background-color,box-shadow] duration-200 focus-visible:bg-muted/70 motion-reduce:transition-none"
                                        />
                                        <InputError id="login-email-error" role="alert" message={errors.email} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200" />
                                    </div>

                                    <div className="grid gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:delay-100 motion-safe:fill-mode-both">
                                        <div className="flex flex-wrap items-center justify-between gap-1">
                                            <Label htmlFor="password">Password</Label>
                                            {canResetPassword && (
                                                <TextLink href={request()} className="text-xs">
                                                    Forgot password?
                                                </TextLink>
                                            )}
                                        </div>
                                        <Input
                                            id="password"
                                            type="password"
                                            name="password"
                                            required
                                            autoComplete="current-password"
                                            placeholder="Password"
                                            aria-invalid={Boolean(errors.password)}
                                            aria-describedby={errors.password ? 'login-password-error' : undefined}
                                            className="h-10 rounded-lg border-0 bg-muted shadow-none transition-[background-color,box-shadow] duration-200 focus-visible:bg-muted/70 motion-reduce:transition-none"
                                        />
                                        <InputError id="login-password-error" role="alert" message={errors.password} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200" />
                                    </div>

                                    <div className="flex items-center gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:delay-150 motion-safe:fill-mode-both">
                                        <Checkbox id="remember" name="remember" />
                                        <Label htmlFor="remember">Remember me</Label>
                                    </div>

                                    <div className="mt-1 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:delay-200 motion-safe:fill-mode-both">
                                        <Button
                                            type="submit"
                                            className="login-send-button relative h-10 w-full overflow-hidden rounded-lg disabled:opacity-100"
                                            disabled={processing}
                                            aria-busy={processing}
                                            aria-label={processing ? 'Signing in…' : errors.email || errors.password ? 'Try again' : 'Log in'}
                                            data-test="login-button"
                                            data-phase={processing ? 'sending' : errors.email || errors.password ? 'retry' : 'idle'}
                                        >
                                            <span aria-hidden="true" className="login-send-icon relative inline-grid size-4 shrink-0 place-items-center">
                                                {processing ? (
                                                    <>
                                                        <span className="login-send-trail" />
                                                        <Send className="login-send-flight absolute size-4" />
                                                        <span className="login-send-dots absolute inset-0 flex items-center justify-center gap-[3px]">
                                                            <span />
                                                            <span />
                                                            <span />
                                                        </span>
                                                    </>
                                                ) : (
                                                    <Send className={errors.email || errors.password ? 'login-send-return size-4' : 'size-4'} />
                                                )}
                                            </span>
                                            <span aria-hidden="true" className="login-send-label grid text-center">
                                                <span className="login-send-idle col-start-1 row-start-1">
                                                    {errors.email || errors.password ? 'Try again' : 'Log in'}
                                                </span>
                                                <span className="login-send-loading col-start-1 row-start-1">
                                                    Signing in…
                                                </span>
                                            </span>
                                        </Button>
                                        <span role="status" className="sr-only">
                                            {processing ? 'Signing in…' : ''}
                                        </span>
                                    </div>
                                </>
                            )}
                        </Form>

                        {status && (
                            <div role="status" className="mt-4 text-center text-sm font-medium text-green-600 dark:text-green-400">
                                {status}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
