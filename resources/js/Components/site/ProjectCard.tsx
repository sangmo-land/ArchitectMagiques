import Plate from '@/Components/site/Plate';
import { useTranslation } from '@/i18n';
import { pad } from '@/lib/utils';
import type { ProjectCard as ProjectCardType } from '@/types/site';
import { Link } from '@inertiajs/react';

interface ProjectCardProps {
    project: ProjectCardType;
    index?: number;
    aspect?: 'portrait' | 'landscape' | 'square';
    priority?: boolean;
}

const ASPECT = {
    portrait: 'aspect-[3/4]',
    landscape: 'aspect-[4/3]',
    square: 'aspect-square',
};

export default function ProjectCard({
    project,
    index,
    aspect = 'landscape',
    priority = false,
}: ProjectCardProps) {
    const { t, path } = useTranslation();

    return (
        <Link
            href={path(`/projects/${project.slug}`)}
            className="group block"
            aria-label={`${project.title}${project.city ? `, ${project.city}` : ''}`}
        >
            <Plate
                src={project.cover_image}
                alt={project.title}
                seed={project.slug}
                priority={priority}
                sizes="(min-width: 1024px) 50vw, 100vw"
                parallax={0.08}
                className={ASPECT[aspect]}
            />

            <div className="border-line group-hover:border-gold mt-6 border-t pt-5 transition-colors duration-500">
                <div className="flex items-baseline gap-3">
                    {typeof index === 'number' && (
                        <span className="type-label numeric text-mist">
                            {pad(index + 1)}
                        </span>
                    )}
                    {project.category && (
                        <span className="type-label text-mist">
                            {project.category.name}
                        </span>
                    )}
                    {project.year && (
                        <span className="type-label numeric text-mist ml-auto">
                            {project.year}
                        </span>
                    )}
                </div>

                <h3 className="type-feature text-chalk mt-4">
                    {project.title}
                </h3>

                {project.subtitle && (
                    <p className="measure type-lead text-ash mt-3 text-pretty">
                        {project.subtitle}
                    </p>
                )}

                <div className="mt-5 flex items-center gap-3">
                    {(project.city || project.country) && (
                        <span className="type-micro text-mist">
                            {[project.city, project.country]
                                .filter(Boolean)
                                .join(', ')}
                        </span>
                    )}
                    <span className="type-label text-chalk ml-auto inline-flex items-center gap-2 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100">
                        {t('common.view')}
                        <span className="inline-block transition-transform duration-500 group-hover:translate-x-1">
                            →
                        </span>
                    </span>
                </div>
            </div>
        </Link>
    );
}
