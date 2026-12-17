import {CompassRoseIcon} from '@phosphor-icons/react'
import {NavLink} from 'react-router-dom'
import {Button} from '../../Components/UI/Button/Button'
import {useEffect} from 'react'
import {track} from '../analytics'
import {usePageTitle} from '../components/usePageTitle'

/** The catch-all route. The server answers a wrong address with 404.html (this page, prerendered) and a 404 status;
 *  the router shows it for a wrong address reached inside the app. */
export default function NotFoundPage() {
    usePageTitle('Page Not Found')
    useEffect(() => { track('not_found_viewed', {path: location.pathname, referrer: document.referrer}) }, [])
    return (
        <div className="px-md py-density-22xl md:pr-4xl md:pl-md">
            <section className="mx-auto flex max-w-[640px] flex-col items-center gap-density-lg rounded-xl bg-surface-primary-elevation-2 px-3xl py-density-12xl text-center">
                <CompassRoseIcon size={64} weight="light" className="text-primary-action" aria-hidden />
                <h1 className="display-6xl-semibold text-text-primary">Lost at Sea</h1>
                <p className="body-md text-text-secondary">There is no page at this address. The current will carry you back to the docks.</p>
                <Button hierarchy="primary" size="md" render={<NavLink to="/" />}>Back to Home</Button>
                <NavLink to="/privacy" className="body-sm text-text-tertiary underline hover:text-text-secondary">Privacy</NavLink>
            </section>
        </div>
    )
}
