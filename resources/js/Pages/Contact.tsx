import Reveal, { RevealLines } from '@/Components/site/Reveal';
import SiteLayout from '@/Layouts/SiteLayout';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types/site';
import { Head, useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, type ReactNode } from 'react';

/**
 * A form option: a stable key that gets stored, plus its label in the active
 * locale. The two are kept apart so the studio's enquiry records stay
 * comparable across languages.
 */
interface Option {
    value: string;
    label: string;
}

interface ContactProps {
    projectTypes: Option[];
    budgetRanges: Option[];
    studio: {
        email: string | null;
        phone: string | null;
        phone_secondary: string | null;
        address: string | null;
        city: string | null;
        country: string | null;
        opening_hours: string | null;
    };
}

export default function Contact({
    projectTypes,
    budgetRanges,
    studio,
}: ContactProps) {
    const { flash } = usePage<SharedProps>().props;
    const { t, path } = useTranslation();

    const { data, setData, post, processing, errors, reset, wasSuccessful } =
        useForm({
            name: '',
            email: '',
            phone: '',
            company: '',
            location: '',
            project_type: '',
            budget_range: '',
            message: '',
            website: '', // honeypot
        });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        // Posts to the current locale's endpoint so validation errors come back
        // in the language the visitor is reading.
        post(path('/contact'), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <>
            <Head title={t('nav.contact')} />

            <section className="blueprint relative overflow-hidden">
                {/* The page opens on a made surface rather than on flat
                    colour: a setting-out grid fading out before it
                    reaches the type, and one wide wash carrying both
                    brand colours at once. */}
                <div
                    className="glow-brand pointer-events-none absolute inset-x-0 -top-32 h-[560px] opacity-60 blur-[90px]"
                    aria-hidden="true"
                />
                <div className="relative mx-auto max-w-[1680px] px-6 pt-40 pb-16 md:px-10 md:pt-48 md:pb-20 lg:px-14">
                    <span className="type-label text-gold flex items-center gap-4">
                        <span
                            className="rule-gold h-px w-10"
                            aria-hidden="true"
                        />
                        {t('contact.label')}
                    </span>

                    <h1 className="type-title text-chalk mt-8">
                        <RevealLines lines={[t('contact.title_lead')]} />
                        <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em]">
                            <motion.span
                                className="text-gold block italic"
                                initial={{ y: '110%' }}
                                animate={{ y: 0 }}
                                transition={{
                                    duration: 1.1,
                                    delay: 0.09,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                            >
                                {t('contact.title_accent')}
                            </motion.span>
                        </span>
                    </h1>
                </div>
            </section>

            <section className="mx-auto max-w-[1680px] px-6 pb-28 md:px-10 md:pb-36 lg:px-14">
                <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
                    <aside className="lg:col-span-4">
                        <div
                            className="lg:sticky"
                            style={{
                                top: 'calc(var(--header-h, 66px) + 2.5rem)',
                            }}
                        >
                            <Reveal>
                                <dl className="border-line-strong space-y-9 border-t pt-8">
                                    {studio.email && (
                                        <div>
                                            <dt className="type-label text-mist">
                                                {t('contact.email')}
                                            </dt>
                                            <dd className="mt-3">
                                                <a
                                                    href={`mailto:${studio.email}`}
                                                    className="type-subheading text-chalk hover:text-gold underline-offset-4 transition-colors hover:underline"
                                                >
                                                    {studio.email}
                                                </a>
                                            </dd>
                                        </div>
                                    )}

                                    {studio.phone && (
                                        <div>
                                            <dt className="type-label text-mist">
                                                {t('contact.telephone')}
                                            </dt>
                                            {/* Each number is its own dialable
                                            link — one `tel:` holding both
                                            would dial neither. */}
                                            {[
                                                studio.phone,
                                                studio.phone_secondary,
                                            ]
                                                .filter((n): n is string =>
                                                    Boolean(n),
                                                )
                                                .map((number) => (
                                                    <dd
                                                        key={number}
                                                        className="mt-3"
                                                    >
                                                        <a
                                                            href={`tel:${number.replace(/[\s-]+/g, '')}`}
                                                            className="numeric type-subheading text-chalk hover:text-gold underline-offset-4 transition-colors hover:underline"
                                                        >
                                                            {number}
                                                        </a>
                                                    </dd>
                                                ))}
                                        </div>
                                    )}

                                    {(studio.address || studio.city) && (
                                        <div>
                                            <dt className="type-label text-mist">
                                                {t('contact.studio')}
                                            </dt>
                                            <dd className="type-body text-ash mt-3 whitespace-pre-line">
                                                {[
                                                    studio.address,
                                                    [
                                                        studio.city,
                                                        studio.country,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(', '),
                                                ]
                                                    .filter(Boolean)
                                                    .join('\n')}
                                            </dd>
                                        </div>
                                    )}

                                    {studio.opening_hours && (
                                        <div>
                                            <dt className="type-label text-mist">
                                                {t('contact.hours')}
                                            </dt>
                                            <dd className="type-body text-ash mt-3">
                                                {studio.opening_hours}
                                            </dd>
                                        </div>
                                    )}
                                </dl>

                                <p className="border-line type-body text-mist mt-10 border-t pt-6 text-pretty">
                                    {t('contact.reassurance')}
                                </p>
                            </Reveal>
                        </div>
                    </aside>

                    <div className="lg:col-span-8">
                        <AnimatePresence mode="wait">
                            {wasSuccessful && flash.success ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{
                                        duration: 0.6,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className="border-gold/40 bg-onyx border px-8 py-20 text-center"
                                    role="status"
                                >
                                    <p className="type-heading text-chalk">
                                        {t('contact.success_title')}
                                    </p>
                                    <p className="measure-tight type-body text-ash mx-auto mt-5">
                                        {flash.success}
                                    </p>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="form"
                                    onSubmit={submit}
                                    noValidate
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="border-line-strong grid gap-x-8 gap-y-8 border-t pt-8 sm:grid-cols-2"
                                >
                                    <Field
                                        label={t('contact.form.name')}
                                        required
                                        value={data.name}
                                        onChange={(v) => setData('name', v)}
                                        error={errors.name}
                                        autoComplete="name"
                                    />
                                    <Field
                                        label={t('contact.form.email')}
                                        type="email"
                                        required
                                        value={data.email}
                                        onChange={(v) => setData('email', v)}
                                        error={errors.email}
                                        autoComplete="email"
                                    />
                                    <Field
                                        label={t('contact.form.telephone')}
                                        type="tel"
                                        value={data.phone}
                                        onChange={(v) => setData('phone', v)}
                                        error={errors.phone}
                                        autoComplete="tel"
                                    />
                                    <Field
                                        label={t('contact.form.company')}
                                        value={data.company}
                                        onChange={(v) => setData('company', v)}
                                        error={errors.company}
                                        autoComplete="organization"
                                    />
                                    <SelectField
                                        label={t('contact.form.project_type')}
                                        value={data.project_type}
                                        onChange={(v) =>
                                            setData('project_type', v)
                                        }
                                        options={projectTypes}
                                        error={errors.project_type}
                                    />
                                    <SelectField
                                        label={t('contact.form.budget')}
                                        value={data.budget_range}
                                        onChange={(v) =>
                                            setData('budget_range', v)
                                        }
                                        options={budgetRanges}
                                        error={errors.budget_range}
                                    />
                                    <Field
                                        label={t('contact.form.location')}
                                        value={data.location}
                                        onChange={(v) => setData('location', v)}
                                        error={errors.location}
                                        className="sm:col-span-2"
                                    />
                                    <Field
                                        label={t('contact.form.message')}
                                        required
                                        textarea
                                        value={data.message}
                                        onChange={(v) => setData('message', v)}
                                        error={errors.message}
                                        className="sm:col-span-2"
                                    />

                                    {/* Honeypot — hidden from people, catnip for bots */}
                                    <div className="hidden" aria-hidden="true">
                                        <label htmlFor="website">
                                            {t('contact.form.website')}
                                        </label>
                                        <input
                                            id="website"
                                            type="text"
                                            tabIndex={-1}
                                            autoComplete="off"
                                            value={data.website}
                                            onChange={(e) =>
                                                setData(
                                                    'website',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-8 gap-y-4 sm:col-span-2">
                                        {/* The site's button: ink fill wiping
                                            up from the base, gold lozenge as
                                            ornament, arrow that travels. Same
                                            object as the hero's, so the two
                                            read as one vocabulary. */}
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="group type-label border-line-strong text-chalk hover:border-gold relative w-full overflow-hidden border px-9 py-5 transition-colors duration-500 disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="bg-gold absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100 group-disabled:scale-y-0"
                                            />

                                            <span className="relative flex items-center justify-center gap-4">
                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'bg-gold group-hover:bg-obsidian group-disabled:group-hover:bg-gold h-1.5 w-1.5 shrink-0 transition-colors duration-500',
                                                        processing &&
                                                            'animate-pulse',
                                                    )}
                                                />
                                                <span className="group-hover:text-obsidian group-disabled:group-hover:text-chalk transition-colors duration-500">
                                                    {processing
                                                        ? t(
                                                              'contact.form.submitting',
                                                          )
                                                        : t(
                                                              'contact.form.submit',
                                                          )}
                                                </span>
                                                <span
                                                    aria-hidden="true"
                                                    className="group-hover:text-obsidian group-disabled:group-hover:text-chalk inline-block transition-[transform,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
                                                >
                                                    →
                                                </span>
                                            </span>
                                        </button>

                                        <p className="type-micro text-ash">
                                            {t('contact.form.required_note')}
                                        </p>
                                    </div>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </section>
        </>
    );
}

interface FieldProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
    required?: boolean;
    textarea?: boolean;
    className?: string;
    autoComplete?: string;
}

/**
 * The label sits above the well and takes its cue from the field's state: mist
 * at rest, ink once you are in it. `peer` rather than React state, so there is
 * no re-render on every focus.
 */
function FieldLabel({
    htmlFor,
    children,
    required,
}: {
    htmlFor: string;
    children: ReactNode;
    required?: boolean;
}) {
    const { t } = useTranslation();

    return (
        <label
            htmlFor={htmlFor}
            // `ash`, not the `mist` used for decorative metadata elsewhere: a
            // field label is essential text, and mist measures 2.6:1 on paper
            // against the 4.5:1 that small text needs. Ash is 5.3:1.
            className="type-label text-ash peer-focus:text-chalk order-first mb-2.5 block transition-colors duration-300"
        >
            {children}
            {required && (
                <span
                    className="text-gold ml-1"
                    title={t('contact.form.required')}
                >
                    *
                </span>
            )}
        </label>
    );
}

/**
 * The message under a failed field. Marked with a rule and a glyph as well as
 * royal, because colour on its own is not a message.
 */
function FieldError({ id, children }: { id: string; children: ReactNode }) {
    return (
        <motion.p
            id={id}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="type-micro text-gold mt-2.5 flex items-start gap-2"
        >
            <span
                aria-hidden="true"
                className="border-gold text-gold mt-px flex h-3.5 w-3.5 shrink-0 items-center justify-center border text-[9px] leading-none"
            >
                !
            </span>
            {children}
        </motion.p>
    );
}

/**
 * The rule that wipes in along the base of a focused field. Purely decorative
 * — the well's own lift already carries the state — but it is the same
 * left-origin wipe the nav links and the buttons use, so a field reads as part
 * of the same object.
 */
function FocusRule({ invalid }: { invalid?: boolean }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] peer-focus:scale-x-100',
                invalid ? 'bg-[#c2603a]' : 'bg-gold',
            )}
        />
    );
}

function Field({
    label,
    value,
    onChange,
    error,
    type = 'text',
    required = false,
    textarea = false,
    className,
    autoComplete,
}: FieldProps) {
    const id = useId();
    const errorId = `${id}-error`;

    const shared = {
        id,
        value,
        required,
        autoComplete,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
        onChange: (
            e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => onChange(e.target.value),
        className: cn(
            'peer field-well type-body px-4 py-3.5',
            error && 'field-well-invalid',
        ),
    };

    return (
        // `flex-col` with the label ordered first: the input has to precede the
        // label in the DOM for `peer-focus` to reach it, but it has to sit
        // under the label on the page.
        <div className={cn('flex flex-col', className)}>
            <div className="relative order-last">
                {textarea ? (
                    <textarea
                        {...shared}
                        rows={6}
                        className={cn(shared.className, 'resize-y')}
                    />
                ) : (
                    <input {...shared} type={type} />
                )}

                <FocusRule invalid={Boolean(error)} />

                {/* A blade down the leading edge, so a failed field is
                    identifiable at a glance and without colour vision. */}
                {error && (
                    <span
                        aria-hidden="true"
                        className="bg-gold absolute inset-y-0 left-0 w-0.5"
                    />
                )}
            </div>

            <FieldLabel htmlFor={id} required={required}>
                {label}
            </FieldLabel>

            <div className="order-last">
                <AnimatePresence>
                    {error && <FieldError id={errorId}>{error}</FieldError>}
                </AnimatePresence>
            </div>
        </div>
    );
}

function SelectField({
    label,
    value,
    onChange,
    options,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: Option[];
    error?: string;
}) {
    const { t } = useTranslation();
    const id = useId();
    const errorId = `${id}-error`;

    return (
        <div className="flex flex-col">
            <div className="relative order-last">
                <select
                    id={id}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    className={cn(
                        'peer field-well type-body cursor-pointer appearance-none py-3.5 pr-12 pl-4',
                        error && 'field-well-invalid',
                        // The native menu inherits the page background on most
                        // platforms; force readable option colours.
                        '[&>option]:bg-obsidian [&>option]:text-chalk',
                        // Nothing chosen yet reads as placeholder, not value.
                        value === '' && 'text-ash',
                    )}
                >
                    <option value="">{t('common.select')}</option>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                {/* `appearance-none` takes the platform arrow with it, so the
                    caret is drawn here. Pointer-events off, or it would swallow
                    the click that opens the menu. */}
                <span
                    aria-hidden="true"
                    className="text-ash peer-focus:text-chalk pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 transition-colors duration-300"
                >
                    <svg
                        width="11"
                        height="7"
                        viewBox="0 0 11 7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                    >
                        <path d="M1 1L5.5 5.5L10 1" />
                    </svg>
                </span>

                <FocusRule invalid={Boolean(error)} />

                {error && (
                    <span
                        aria-hidden="true"
                        className="bg-gold absolute inset-y-0 left-0 w-0.5"
                    />
                )}
            </div>

            <FieldLabel htmlFor={id}>{label}</FieldLabel>

            <div className="order-last">
                <AnimatePresence>
                    {error && <FieldError id={errorId}>{error}</FieldError>}
                </AnimatePresence>
            </div>
        </div>
    );
}

Contact.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
