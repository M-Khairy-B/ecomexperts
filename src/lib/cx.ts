/** Joins class names, skipping falsy ones. */
export const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ')
