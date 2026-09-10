import {NavLink} from 'react-router-dom'
import {PageSection} from '../components/PageSection'
import {usePageTitle} from '../components/usePageTitle'
import {isInternal} from '../analytics'

/** What the site measures and what it never keeps. Reachable by its address only (Tej: no links to it in the site). */
export default function PrivacyPage() {
    usePageTitle('Privacy')
    const internal = isInternal()
    return (
        <div className="px-md py-density-12xl md:pr-4xl md:pl-md">
            <PageSection>
                <h1 className="header-xl-bold text-text-primary">Privacy</h1>
                <div className="flex flex-col gap-density-lg body-xl text-text-secondary">
                    <p className="text-text-primary">drydock.design measures how it is used so it can get better. It does that without cookies, without a consent banner, and without knowing who you are.</p>
                    <ul className="flex list-disc flex-col gap-density-sm pl-xl">
                        <li><span className="text-text-primary">No cookies, no storage.</span> Analytics identity lives only for the visit, in this tab, and is gone when you close or reload it. Nothing is set to recognize you next time.</li>
                        <li><span className="text-text-primary">No personal data.</span> A brand name you type in the Builder, a logo you upload, and anything you export stay in your browser. The site records that an export happened and which typefaces and styles it used, never what you named it.</li>
                        <li><span className="text-text-primary">No IP addresses.</span> Your address is discarded on arrival. Location is kept to the country.</li>
                        <li><span className="text-text-primary">Do Not Track is honored.</span> If your browser sends it, the site sends nothing.</li>
                        <li><span className="text-text-primary">No session recording.</span> The site records named events: which page, which tab, which control, how long. It does not record your screen or what you type.</li>
                    </ul>
                    <p>The measuring is done with <a className="text-primary-action underline hover:text-primary-action-hover" href="https://posthog.com" target="_blank" rel="noreferrer">PostHog</a> for events and <a className="text-primary-action underline hover:text-primary-action-hover" href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noreferrer">Cloudflare Web Analytics</a> for traffic and page speed, both configured as above. The Drydock npm package and the Builder's exports contain no analytics of any kind.</p>
                    <p>Questions or objections: the site is made by one person, and the <NavLink to="/" className="text-primary-action underline hover:text-primary-action-hover">home page</NavLink> is the way in.</p>
                    {internal && <p className="body-lg text-text-tertiary">This device is marked as internal traffic; its visits are excluded from every chart. Open any page with <code>?internal=0</code> to clear that.</p>}
                </div>
            </PageSection>
        </div>
    )
}
