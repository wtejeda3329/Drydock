interface BracketProps {
    className?: string
}

export function Bracket({ className }: BracketProps) {
    return (
        <svg className={className} viewBox="0 0 136 253" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 132.845H102M102 132.845V8.5C102 4.08172 105.582 0.5 110 0.5H136M102 132.845V244.5C102 248.918 105.582 252.5 110 252.5H136" style={{stroke: "var(--dd-primary-action)"}}/>
        </svg>
    )
}
