interface AccordionConnectorProps {
    className?: string
    style?: React.CSSProperties
    fill?: string
    hoverFill?: string
    showHover?: boolean
}

const CONNECTOR_PATH = "M154.381 0C137.92 0 122.785 4.94896 110.829 13.2326C110.742 13.2943 110.652 13.3526 110.565 13.4143C94.1435 24.7311 70.8604 24.7311 54.4387 13.4143C54.3522 13.3526 54.2617 13.2943 54.1751 13.2326C42.2188 4.94896 27.0836 0 10.6226 0H0V122H10.6226C25.0417 122 38.4458 118.203 49.5838 111.694C53.3332 109.504 57.1927 107.486 61.1467 105.642C74.48 99.4281 90.52 99.4281 103.853 105.642C107.807 107.486 111.671 109.504 115.416 111.694C126.554 118.203 139.958 122 154.377 122H165V0H154.377H154.381Z"

export function AccordionConnector({className, style, fill, hoverFill, showHover}: AccordionConnectorProps) {
    return (
        <svg className={className} style={style} viewBox="0 0 165 122" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d={CONNECTOR_PATH}
                  style={{fill: fill || "var(--dd-surface-primary-elevation-2)", transition: 'fill 500ms ease-in-out'}}/>
            {hoverFill && (
                <path d={CONNECTOR_PATH}
                      style={{fill: hoverFill, opacity: showHover ? 1 : 0, transition: 'opacity 300ms ease-in-out'}}/>
            )}
        </svg>
    )
}
