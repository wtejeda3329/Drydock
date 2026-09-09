import type {SVGProps} from 'react'

/**
 * The Tokens hero's stacked sheets — Figma 3330:6899 exported as one SVG (so every layer keeps its exact place),
 * fills re-bound to tokens (secondary surface elevations 1–4, primary-action for the dimension line, the unchanging
 * white for the edges, the themed shadow color for the drop shadows), the frame-level layer blur dropped. Parts carry
 * data-part (slab, sheet-1..3, line) for the hero's animation. Place at (93, 119) of the comp's 568×548 card.
 */
export function TokensStack(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 367 330" fill="none" {...props}>
        <g id="Layer_1">
        <g id="Vector" data-part="slab" filter="url(#filter1_dd_dd_tokens)">
        <path d="M350.594 177.545C350.594 177.545 350.569 177.532 350.556 177.52L325.516 163.081L212.192 97.7159C212.192 97.7159 212.141 97.6905 212.116 97.6778C212.103 97.6778 212.09 97.6651 212.078 97.6651C207.932 95.657 203.088 95.6443 198.93 97.6524L197.903 98.2497L60.4385 177.52C57.3956 179.273 56.1784 182.629 56.787 185.666C56.7997 185.705 56.7997 185.73 56.8124 185.768L57.5224 188.92L65.472 224.011C65.472 224.011 65.4847 224.075 65.4974 224.113C65.8144 225.816 66.7526 227.43 68.3121 228.549L198.308 304.069C198.308 304.069 198.448 304.158 198.524 304.184C202.898 306.624 208.236 306.611 212.585 304.107C212.61 304.095 212.636 304.082 212.661 304.069L342.657 228.549C344.217 227.443 345.168 225.841 345.485 224.138C345.485 224.1 345.51 224.062 345.51 224.037C345.523 223.999 345.523 223.973 345.535 223.935L353.46 188.92L354.17 185.781C354.17 185.781 354.182 185.717 354.195 185.692C354.816 182.667 353.612 179.312 350.582 177.545H350.594ZM350.873 189.746L212.737 269.995C208.337 272.524 202.848 272.549 198.308 270.02L60.0835 189.733H60.0582C58.1944 188.348 57.1547 186.124 57.2688 183.76C57.3956 181.345 58.6635 179.273 60.7555 178.066L198.22 98.7962C202.708 96.2035 208.287 96.1908 212.762 98.7962L350.176 178.028L350.277 178.091C352.331 179.299 353.625 181.434 353.726 183.811C353.827 186.175 352.762 188.386 350.873 189.746Z" fill="var(--dd-surface-secondary-elevation-1)"/>
        </g>
        <g id="Group" data-part="sheet-1">
        <path id="Vector_2" d="M198.411 270.084L197.815 271.202C197.815 271.202 197.802 271.189 197.789 271.189L197.549 271.062L59.6025 190.928L59.4504 190.839L60.0843 189.733L198.309 270.02L198.411 270.084Z" fill="var(--dd-unchanging-white)"/>
        <path id="Vector_3" d="M350.975 177.024L212.408 97.1059L212.268 97.0423H212.23C207.907 94.9833 202.962 94.9961 198.613 97.0931L197.586 97.6905L60.122 176.96C57.6876 178.371 56.1535 180.888 56.014 183.696C55.9126 185.603 56.4578 187.433 57.5228 188.92C58.03 189.632 58.6512 190.28 59.3866 190.801L59.45 190.839L59.5641 190.928H59.6022L197.548 271.062L197.789 271.189C197.789 271.189 197.789 271.202 197.814 271.202C200.185 272.524 202.861 273.185 205.511 273.185C208.16 273.185 210.924 272.498 213.321 271.113L351.533 190.839L351.584 190.801C352.319 190.28 352.966 189.645 353.473 188.92C354.525 187.446 355.083 185.641 354.994 183.76C354.868 180.964 353.371 178.46 350.975 177.024ZM350.874 189.746L212.737 269.995C208.338 272.524 202.848 272.549 198.309 270.02L60.084 189.733H60.0586C58.1948 188.348 57.1551 186.124 57.2692 183.76C57.396 181.345 58.6639 179.273 60.7559 178.066L198.22 98.7962L199.209 98.2243C203.216 96.2924 207.805 96.2924 211.812 98.237L350.176 178.028L350.278 178.091C352.332 179.299 353.625 181.434 353.726 183.811C353.828 186.175 352.763 188.386 350.874 189.746Z" fill="var(--dd-unchanging-white)"/>
        <g id="Group_2">
        <path id="Vector_4" d="M350.975 177.024L213.397 97.6905C208.528 94.8689 202.468 94.8689 197.586 97.6905L60.122 176.96C57.6876 178.371 56.1535 180.888 56.014 183.696C55.9126 185.603 56.4578 187.433 57.5228 188.92C58.03 189.632 58.6512 190.28 59.3866 190.801L59.45 190.839L59.5641 190.928H59.6022L197.548 271.062L197.789 271.189C197.789 271.189 197.789 271.202 197.814 271.202C200.185 272.524 202.861 273.185 205.511 273.185C208.16 273.185 210.924 272.498 213.321 271.113L351.533 190.839L351.584 190.801C352.319 190.28 352.966 189.645 353.473 188.92C354.525 187.446 355.083 185.641 354.994 183.76C354.868 180.964 353.371 178.46 350.975 177.024ZM350.874 189.746L212.737 269.995C208.338 272.524 202.848 272.549 198.309 270.02L60.084 189.733H60.0586C58.1948 188.348 57.1551 186.124 57.2692 183.76C57.396 181.345 58.6639 179.273 60.7559 178.066L198.22 98.7962C202.709 96.2035 208.287 96.1907 212.763 98.7962L350.176 178.028L350.278 178.091C352.332 179.299 353.625 181.434 353.726 183.811C353.828 186.175 352.763 188.386 350.874 189.746Z" fill="var(--dd-unchanging-white)"/>
        <g id="Vector_5" filter="url(#filter2_dd_dd_tokens)">
        <path d="M353.727 183.811C353.828 186.175 352.763 188.386 350.874 189.746L212.738 269.995C208.338 272.524 202.848 272.549 198.309 270.02L60.0841 189.733H60.0587C58.1949 188.348 57.1553 186.124 57.2694 183.76C57.3961 181.345 58.664 179.273 60.756 178.066L198.22 98.7962C202.709 96.2035 208.287 96.1907 212.763 98.7962L350.177 178.028L350.278 178.091C352.332 179.299 353.625 181.434 353.727 183.811Z" fill="var(--dd-surface-secondary-elevation-2)"/>
        </g>
        </g>
        </g>
        <g id="Group_3" data-part="sheet-2">
        <path id="Vector_6" d="M198.411 236.429L197.815 237.547C197.815 237.547 197.802 237.534 197.789 237.534L197.549 237.407L59.6025 157.273L59.4504 157.184L60.0843 156.078L198.309 236.365L198.411 236.429Z" fill="var(--dd-unchanging-white)"/>
        <path id="Vector_7" d="M350.975 143.369L212.408 63.4508L212.268 63.3873H212.23C207.907 61.3283 202.962 61.341 198.613 63.4381L197.586 64.0355L60.122 143.305C57.6876 144.716 56.1535 147.233 56.014 150.041C55.9126 151.948 56.4578 153.778 57.5228 155.265C58.03 155.977 58.6512 156.625 59.3866 157.146L59.45 157.184L59.5641 157.273H59.6022L197.548 237.407L197.789 237.534C197.789 237.534 197.789 237.547 197.814 237.547C200.185 238.869 202.861 239.53 205.511 239.53C208.16 239.53 210.924 238.843 213.321 237.458L351.533 157.184L351.584 157.146C352.319 156.625 352.966 155.989 353.473 155.265C354.525 153.791 355.083 151.986 354.994 150.105C354.868 147.309 353.371 144.805 350.975 143.369ZM350.874 156.091L212.737 236.34C208.338 238.869 202.848 238.894 198.309 236.365L60.084 156.078H60.0586C58.1948 154.693 57.1551 152.469 57.2692 150.105C57.396 147.69 58.6639 145.618 60.7559 144.411L198.22 65.1412L199.209 64.5693C203.216 62.6374 207.805 62.6374 211.812 64.582L350.176 144.373L350.278 144.436C352.332 145.644 353.625 147.779 353.726 150.156C353.828 152.52 352.763 154.731 350.874 156.091Z" fill="var(--dd-unchanging-white)"/>
        <g id="Group_4">
        <path id="Vector_8" d="M350.975 143.369L213.397 64.0355C208.528 61.2139 202.468 61.2139 197.586 64.0355L60.122 143.305C57.6876 144.716 56.1535 147.233 56.014 150.041C55.9126 151.948 56.4578 153.778 57.5228 155.265C58.03 155.977 58.6512 156.625 59.3866 157.146L59.45 157.184L59.5641 157.273H59.6022L197.548 237.407L197.789 237.534C197.789 237.534 197.789 237.547 197.814 237.547C200.185 238.869 202.861 239.53 205.511 239.53C208.16 239.53 210.924 238.843 213.321 237.458L351.533 157.184L351.584 157.146C352.319 156.625 352.966 155.989 353.473 155.265C354.525 153.791 355.083 151.986 354.994 150.105C354.868 147.309 353.371 144.805 350.975 143.369ZM350.874 156.091L212.737 236.34C208.338 238.869 202.848 238.894 198.309 236.365L60.084 156.078H60.0586C58.1948 154.693 57.1551 152.469 57.2692 150.105C57.396 147.69 58.6639 145.618 60.7559 144.411L198.22 65.1412C202.709 62.5484 208.287 62.5357 212.763 65.1412L350.176 144.373L350.278 144.436C352.332 145.644 353.625 147.779 353.726 150.156C353.828 152.52 352.763 154.731 350.874 156.091Z" fill="var(--dd-unchanging-white)"/>
        <g id="Vector_9" filter="url(#filter3_dd_dd_tokens)">
        <path d="M353.727 150.156C353.828 152.52 352.763 154.731 350.874 156.091L212.738 236.34C208.338 238.869 202.848 238.894 198.309 236.365L60.0841 156.078H60.0587C58.1949 154.693 57.1553 152.469 57.2694 150.105C57.3961 147.69 58.664 145.618 60.756 144.411L198.22 65.1412C202.709 62.5484 208.287 62.5357 212.763 65.1412L350.177 144.373L350.278 144.436C352.332 145.644 353.625 147.779 353.727 150.156Z" fill="var(--dd-surface-secondary-elevation-3)"/>
        </g>
        </g>
        </g>
        <g id="Group_5" data-part="sheet-3">
        <path id="Vector_10" d="M198.411 178.574L197.815 179.693C197.815 179.693 197.802 179.68 197.789 179.68L197.549 179.553L59.6025 99.419L59.4504 99.3301L60.0843 98.2243L198.309 178.511L198.411 178.574Z" fill="var(--dd-unchanging-white)"/>
        <path id="Vector_11" d="M350.975 85.5148L212.408 5.59681L212.268 5.53326H212.23C207.907 3.47431 202.962 3.48702 198.613 5.5841L197.586 6.18145L60.122 85.4513C57.6876 86.8621 56.1535 89.3786 56.014 92.1874C55.9126 94.0938 56.4578 95.924 57.5228 97.411C58.03 98.1228 58.6512 98.771 59.3866 99.2921L59.45 99.3302L59.5641 99.4192H59.6022L197.548 179.553L197.789 179.68C197.789 179.68 197.789 179.693 197.814 179.693C200.185 181.015 202.861 181.676 205.511 181.676C208.16 181.676 210.924 180.989 213.321 179.604L351.533 99.3302L351.584 99.2921C352.319 98.771 352.966 98.1355 353.473 97.411C354.525 95.9367 355.083 94.132 354.994 92.2509C354.868 89.4548 353.371 86.951 350.975 85.5148ZM350.874 98.2372L212.737 178.486C208.338 181.015 202.848 181.04 198.309 178.511L60.084 98.2245H60.0586C58.1948 96.8391 57.1551 94.6149 57.2692 92.2509C57.396 89.8361 58.6639 87.7644 60.7559 86.557L198.22 7.28719L199.209 6.71526C203.216 4.7834 207.805 4.7834 211.812 6.72797L350.176 86.5189L350.278 86.5825C352.332 87.7899 353.625 89.9251 353.726 92.3018C353.828 94.6658 352.763 96.8772 350.874 98.2372Z" fill="var(--dd-unchanging-white)"/>
        <g id="Group_6">
        <path id="Vector_12" d="M350.975 85.5147L213.397 6.18132C208.528 3.35979 202.468 3.35979 197.586 6.18132L60.122 85.4512C57.6876 86.8619 56.1535 89.3784 56.014 92.1872C55.9126 94.0937 56.4578 95.9239 57.5228 97.4109C58.03 98.1226 58.6512 98.7708 59.3866 99.2919L59.45 99.33L59.5641 99.419H59.6022L197.548 179.553L197.789 179.68C197.789 179.68 197.789 179.693 197.814 179.693C200.185 181.015 202.861 181.676 205.511 181.676C208.16 181.676 210.924 180.989 213.321 179.604L351.533 99.33L351.584 99.2919C352.319 98.7708 352.966 98.1353 353.473 97.4109C354.525 95.9366 355.083 94.1318 354.994 92.2508C354.868 89.4547 353.371 86.9509 350.975 85.5147ZM350.874 98.237L212.737 178.486C208.338 181.015 202.848 181.04 198.309 178.511L60.084 98.2243H60.0586C58.1948 96.839 57.1551 94.6148 57.2692 92.2508C57.396 89.836 58.6639 87.7643 60.7559 86.5569L198.22 7.28706C202.709 4.6943 208.287 4.68159 212.763 7.28706L350.176 86.5188L350.278 86.5823C352.332 87.7897 353.625 89.9249 353.726 92.3016C353.828 94.6656 352.763 96.8771 350.874 98.237Z" fill="var(--dd-unchanging-white)"/>
        <g id="Vector_13" filter="url(#filter4_dd_dd_tokens)">
        <path d="M353.727 92.3016C353.828 94.6656 352.763 96.8771 350.874 98.237L212.738 178.485C208.338 181.015 202.848 181.04 198.309 178.511L60.0841 98.2243H60.0587C58.1949 96.839 57.1553 94.6148 57.2694 92.2508C57.3961 89.836 58.664 87.7643 60.756 86.5569L198.22 7.28706C202.709 4.6943 208.287 4.68159 212.763 7.28706L350.177 86.5188L350.278 86.5823C352.332 87.7897 353.625 89.9249 353.727 92.3016Z" fill="var(--dd-surface-secondary-elevation-4)"/>
        </g>
        </g>
        </g>
        <path id="Vector_14" data-part="line" d="M50.6036 277.228H27.8919V11.9607C27.8919 11.9004 27.8558 11.8521 27.8196 11.7918H50.6036C50.8203 11.7918 51.001 11.6108 51.001 11.3936C51.001 11.1764 50.8203 10.9954 50.6036 10.9954H4.39747C4.18071 10.9954 4.00008 11.1764 4.00008 11.3936C4.00008 11.6108 4.18071 11.7918 4.39747 11.7918H27.1814C27.1814 11.7918 27.1092 11.9004 27.1092 11.9607V277.228H4.39747C4.18071 277.228 4.00008 277.409 4.00008 277.626C4.00008 277.844 4.18071 278.025 4.39747 278.025H50.6156C50.8324 278.025 51.013 277.844 51.013 277.626C51.013 277.409 50.8324 277.228 50.6156 277.228H50.6036Z" fill="var(--dd-primary-action)"/>
        </g>
        <defs>
        <filter id="filter1_dd_dd_tokens" x="44.6346" y="96.1526" width="321.719" height="233.847" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood floodOpacity="0" result="BackgroundImageFix"/>
        <feMorphology radius="2" operator="erode" in="SourceAlpha" result="effect1_shape"/>
        <feOffset dy="4" in="effect1_shape" result="effect1_offset"/>
        <feGaussianBlur stdDeviation="3" in="effect1_offset" result="effect1_blur"/>
        <feFlood style={{floodColor: 'var(--dd-shadow-colors-themed-shadow-color)'}} result="effect1_color"/>
        <feComposite in="effect1_color" in2="effect1_blur" operator="in" result="effect1_tinted"/>
        <feBlend mode="normal" in="effect1_tinted" in2="BackgroundImageFix" result="effect1_dropShadow_dd_tokens"/>
        <feMorphology radius="4" operator="erode" in="SourceAlpha" result="effect2_shape"/>
        <feOffset dy="12" in="effect2_shape" result="effect2_offset"/>
        <feGaussianBlur stdDeviation="8" in="effect2_offset" result="effect2_blur"/>
        <feFlood style={{floodColor: 'var(--dd-shadow-colors-themed-shadow-color)'}} result="effect2_color"/>
        <feComposite in="effect2_color" in2="effect2_blur" operator="in" result="effect2_tinted"/>
        <feBlend mode="normal" in="effect2_tinted" in2="effect1_dropShadow_dd_tokens" result="effect2_dropShadow_dd_tokens"/>
        <feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_dd_tokens" result="shape"/>
        </filter>
        <filter id="filter2_dd_dd_tokens" x="45.2606" y="96.8469" width="320.473" height="199.058" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood floodOpacity="0" result="BackgroundImageFix"/>
        <feMorphology radius="2" operator="erode" in="SourceAlpha" result="effect1_shape"/>
        <feOffset dy="4" in="effect1_shape" result="effect1_offset"/>
        <feGaussianBlur stdDeviation="3" in="effect1_offset" result="effect1_blur"/>
        <feFlood style={{floodColor: 'var(--dd-shadow-colors-themed-shadow-color)'}} result="effect1_color"/>
        <feComposite in="effect1_color" in2="effect1_blur" operator="in" result="effect1_tinted"/>
        <feBlend mode="normal" in="effect1_tinted" in2="BackgroundImageFix" result="effect1_dropShadow_dd_tokens"/>
        <feMorphology radius="4" operator="erode" in="SourceAlpha" result="effect2_shape"/>
        <feOffset dy="12" in="effect2_shape" result="effect2_offset"/>
        <feGaussianBlur stdDeviation="8" in="effect2_offset" result="effect2_blur"/>
        <feFlood style={{floodColor: 'var(--dd-shadow-colors-themed-shadow-color)'}} result="effect2_color"/>
        <feComposite in="effect2_color" in2="effect2_blur" operator="in" result="effect2_tinted"/>
        <feBlend mode="normal" in="effect2_tinted" in2="effect1_dropShadow_dd_tokens" result="effect2_dropShadow_dd_tokens"/>
        <feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_dd_tokens" result="shape"/>
        </filter>
        <filter id="filter3_dd_dd_tokens" x="45.2606" y="63.1918" width="320.473" height="199.058" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood floodOpacity="0" result="BackgroundImageFix"/>
        <feMorphology radius="2" operator="erode" in="SourceAlpha" result="effect1_shape"/>
        <feOffset dy="4" in="effect1_shape" result="effect1_offset"/>
        <feGaussianBlur stdDeviation="3" in="effect1_offset" result="effect1_blur"/>
        <feFlood style={{floodColor: 'var(--dd-shadow-colors-themed-shadow-color)'}} result="effect1_color"/>
        <feComposite in="effect1_color" in2="effect1_blur" operator="in" result="effect1_tinted"/>
        <feBlend mode="normal" in="effect1_tinted" in2="BackgroundImageFix" result="effect1_dropShadow_dd_tokens"/>
        <feMorphology radius="4" operator="erode" in="SourceAlpha" result="effect2_shape"/>
        <feOffset dy="12" in="effect2_shape" result="effect2_offset"/>
        <feGaussianBlur stdDeviation="8" in="effect2_offset" result="effect2_blur"/>
        <feFlood style={{floodColor: 'var(--dd-shadow-colors-themed-shadow-color)'}} result="effect2_color"/>
        <feComposite in="effect2_color" in2="effect2_blur" operator="in" result="effect2_tinted"/>
        <feBlend mode="normal" in="effect2_tinted" in2="effect1_dropShadow_dd_tokens" result="effect2_dropShadow_dd_tokens"/>
        <feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_dd_tokens" result="shape"/>
        </filter>
        <filter id="filter4_dd_dd_tokens" x="45.2606" y="5.33772" width="320.473" height="199.058" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood floodOpacity="0" result="BackgroundImageFix"/>
        <feMorphology radius="2" operator="erode" in="SourceAlpha" result="effect1_shape"/>
        <feOffset dy="4" in="effect1_shape" result="effect1_offset"/>
        <feGaussianBlur stdDeviation="3" in="effect1_offset" result="effect1_blur"/>
        <feFlood style={{floodColor: 'var(--dd-shadow-colors-themed-shadow-color)'}} result="effect1_color"/>
        <feComposite in="effect1_color" in2="effect1_blur" operator="in" result="effect1_tinted"/>
        <feBlend mode="normal" in="effect1_tinted" in2="BackgroundImageFix" result="effect1_dropShadow_dd_tokens"/>
        <feMorphology radius="4" operator="erode" in="SourceAlpha" result="effect2_shape"/>
        <feOffset dy="12" in="effect2_shape" result="effect2_offset"/>
        <feGaussianBlur stdDeviation="8" in="effect2_offset" result="effect2_blur"/>
        <feFlood style={{floodColor: 'var(--dd-shadow-colors-themed-shadow-color)'}} result="effect2_color"/>
        <feComposite in="effect2_color" in2="effect2_blur" operator="in" result="effect2_tinted"/>
        <feBlend mode="normal" in="effect2_tinted" in2="effect1_dropShadow_dd_tokens" result="effect2_dropShadow_dd_tokens"/>
        <feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_dd_tokens" result="shape"/>
        </filter>
        </defs>
        </svg>
    )
}
