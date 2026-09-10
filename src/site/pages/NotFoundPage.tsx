import {CompassRoseIcon} from '@phosphor-icons/react'
import {NavLink} from 'react-router-dom'
import {Button} from '../../Components/UI/Button/Button'
import {usePageTitle} from '../components/usePageTitle'

/** The catch-all route: the SPA fallback serves index.html for any path, so a wrong address lands here. */
export default function NotFoundPage() {
    usePageTitle('Page Not Found')
    return (
        <div className="px-md py-density-22xl md:pr-4xl md:pl-md">
            <section className="mx-auto flex max-w-[640px] flex-col items-center gap-density-lg rounded-xl bg-surface-primary-elevation-2 px-3xl py-density-12xl text-center">
                <CompassRoseIcon size={64} weight="light" className="text-primary-action" aria-hidden />
                <h1 className="display-md-semibold text-text-primary">Lost at Sea</h1>
                <p className="body-xl text-text-secondary">There is no page at this address. The current will carry you back to the docks.</p>
                <Button hierarchy="primary" size="md" render={<NavLink to="/" />}>Back to Home</Button>
            </section>
        </div>
    )
}
