import { cn } from '@/lib/utils';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

interface RevealProps {
    children: ReactNode;
    className?: string;
    /** Stagger offset in seconds, for sequencing sibling reveals. */
    delay?: number;
    as?: 'div' | 'section' | 'article' | 'li' | 'span';
    y?: number;
}

/**
 * The site's single scroll-reveal primitive. Everything animates the same way
 * — a short rise and fade on first entry — so the page reads as one system
 * rather than a collection of effects.
 */
export default function Reveal({
    children,
    className,
    delay = 0,
    as = 'div',
    y = 28,
}: RevealProps) {
    const reduced = useReducedMotion();
    const MotionTag = motion[as];

    const variants: Variants = {
        hidden: { opacity: 0, y: reduced ? 0 : y },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: reduced ? 0 : 0.9,
                delay: reduced ? 0 : delay,
                ease: [0.16, 1, 0.3, 1],
            },
        },
    };

    return (
        <MotionTag
            className={cn(className)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
            variants={variants}
        >
            {children}
        </MotionTag>
    );
}

/**
 * Splits a headline into lines that wipe up from a mask — the one deliberately
 * theatrical moment, reserved for page titles.
 */
export function RevealLines({
    lines,
    className,
    lineClassName,
    delay = 0,
}: {
    lines: string[];
    className?: string;
    lineClassName?: string;
    delay?: number;
}) {
    const reduced = useReducedMotion();

    return (
        <span className={cn('block', className)}>
            {lines.map((line, i) => (
                /* The padding/margin pair keeps the mask from clipping
                   descenders — the display italic descends a long way. */
                <span
                    key={i}
                    className="-mb-[0.16em] block overflow-hidden pb-[0.16em]"
                >
                    <motion.span
                        className={cn('block', lineClassName)}
                        initial={{ y: reduced ? 0 : '110%' }}
                        animate={{ y: 0 }}
                        transition={{
                            duration: reduced ? 0 : 1.1,
                            delay: reduced ? 0 : delay + i * 0.09,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                    >
                        {line}
                    </motion.span>
                </span>
            ))}
        </span>
    );
}
