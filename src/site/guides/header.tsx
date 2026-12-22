import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {SiteHeader, type SiteHeaderPage, type SiteLink} from '../components/SiteHeader'
import {useStoredTheme} from '../components/storedTheme'
import {ThemeControls} from '../components/ThemeSwitch'
import {GITHUB_URL, isPageActive, SITE_PAGES, STORYBOOK_URL} from '../siteNav'

/**
 * The usage guide pages' header (scripts/guide-pages.mjs): the site's own header in the Builder's layout, with the same
 * links as every other page (siteNav.ts), mounted on its own on a page that has no app. The switchers are the theme
 * alone, saved where the rest of the site reads it. No analytics. The prerender writes the same markup into each page
 * for the first paint and for readers without scripts, and this replaces it.
 */

const pages: SiteHeaderPage[] = SITE_PAGES.map(({match, ...page}) => ({...page, active: isPageActive(match, window.location.pathname)}))

/** A page of the site, as a plain link: there is no router here. */
const PageLink: SiteLink = ({to, ...props}) => <a href={to} {...props} />

function GuideHeader() {
    const [theme, setTheme] = useStoredTheme()
    return (
        <SiteHeader
            layout="guides"
            link={PageLink}
            pages={pages}
            external={[{href: STORYBOOK_URL, label: 'Storybook'}, {href: GITHUB_URL, label: 'GitHub'}]}
            controls={<ThemeControls theme={theme} onChange={setTheme} />}
            drawerControls={<ThemeControls layout="stack" theme={theme} onChange={setTheme} className="mt-density-xl" />}
        />
    )
}

const container = document.getElementById('site-header')
if (container) createRoot(container).render(<StrictMode><GuideHeader /></StrictMode>)
