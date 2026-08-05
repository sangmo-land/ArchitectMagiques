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

            <section className="mx-auto max-w-[1680px] px-6 pt-40 pb-16 md:px-10 md:pt-48 md:pb-20 lg:px-14">
                <span className="type-label text-mist flex items-center gap-4">
                    <span
                        className="bg-line-strong h-px w-8"
                        aria-hidden="true"
                    />
                    {t('contact.label')}
                </span>

                <h1 className="type-title text-ink mt-8">
                    <RevealLines lines={[t('contact.title_lead')]} />
                    <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em]">
                        <motion.span
                            className="text-royal block italic"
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
            </section>

            <section className="mx-auto max-w-[1680px] px-6 pb-28 md:px-10 md:pb-36 lg:px-14">
                <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
                    <aside className="lg:col-span-4">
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
                                                className="type-subheading text-ink hover:text-royal underline-offset-4 transition-colors hover:underline"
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
                                                <dd key={number} className="mt-3">
                                                    <a
                                                        href={`tel:${number.replace(/[\s-]+/g, '')}`}
                                                        className="numeric type-subheading text-ink hover:text-royal underline-offset-4 transition-colors hover:underline"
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
                                                [studio.city, studio.country]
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
                                    className="border-ink/40 bg-bone border px-8 py-20 text-center"
                                    role="status"
                                >
                                    <p className="type-heading text-ink">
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

                                    <div className="sm:col-span-2">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="type-label border-line-strong text-ink hover:border-ink hover:bg-ink hover:text-paper w-full border px-8 py-5 transition-all duration-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                        >
                                            {processing
                                                ? t('contact.form.submitting')
                                                : t('contact.form.submit')}
                                        </button>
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
    const { t } = useTranslation();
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
            'mt-2 w-full border-0 border-b bg-transparent px-0 py-3 text-ink placeholder:text-mist/60',
            'focus:border-ink focus:ring-0',
            error ? 'border-ink' : 'border-line-strong',
        ),
    };

    return (
        <div className={className}>
            <label htmlFor={id} className="type-label text-mist block">
                {label}
                {required && (
                    <span
                        className="text-royal ml-1"
                        title={t('contact.form.required')}
                    >
                        *
                    </span>
                )}
            </label>

            {textarea ? (
                <textarea {...shared} rows={5} />
            ) : (
                <input {...shared} type={type} />
            )}

            {error && (
                <p
                    id={errorId}
                    className="type-micro text-royal mt-2"
                    role="alert"
                >
                    {error}
                </p>
            )}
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
        <div>
            <label htmlFor={id} className="type-label text-mist block">
                {label}
            </label>

            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className={cn(
                    'text-ink focus:border-ink mt-2 w-full border-0 border-b bg-transparent px-0 py-3 focus:ring-0',
                    error ? 'border-ink' : 'border-line-strong',
                    // The native menu inherits the page background on most
                    // platforms; force readable option colours on dark.
                    '[&>option]:bg-bone [&>option]:text-ink',
                )}
            >
                <option value="">{t('common.select')}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>

            {error && (
                <p
                    id={errorId}
                    className="type-micro text-royal mt-2"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

Contact.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
