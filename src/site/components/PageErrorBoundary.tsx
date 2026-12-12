import {Component, useEffect, type ErrorInfo, type ReactNode} from 'react'
import {CloudSlashIcon} from '@phosphor-icons/react'
import {track} from '../analytics'
import {isChunkError, isReloading, reloadOnce} from '../chunkReload'
import {useSiteBanner} from './SiteBanner'

type Props = {
    children: ReactNode
    /** What stands in for what failed (nothing by default). */
    fallback?: ReactNode
    /** A change (the route) clears the failure and its banner. A reset key, not a React `key`: a key would remount the
     *  page on every change of route, and a hub's tab bar has to stay mounted for its pill to move and its pick to show. */
    resetKey?: string
}

/**
 * What a page shows when it fails to render, most often because its code didn't arrive (a lazy chunk on a flaky
 * connection, or a deploy while the tab was open): the shell stays, and the page asks the shell for its error banner.
 * A chunk that failed reloads the page once first (`chunkReload.ts`); a reload that didn't cure it lands here.
 */
export class PageErrorBoundary extends Component<Props, {failed: boolean}> {
    state = {failed: false}

    static getDerivedStateFromError() {
        return {failed: true}
    }

    componentDidUpdate(prev: Props, prevState: {failed: boolean}) {
        // Only a failure that was already showing: the change of route that failed must not clear itself and retry.
        if (prevState.failed && this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({failed: false})
    }

    componentDidCatch(error: unknown, info: ErrorInfo) {
        // A boundary keeps the error from the window's `error` event, which is where the site's client_error comes from.
        const e = error instanceof Error ? error : new Error(String(error))
        track('client_error', {message: e.message.slice(0, 200), page: location.pathname, stack_head: String(e.stack ?? info.componentStack ?? '').split('\n').slice(0, 2).join(' ').slice(0, 300)})
        if (isChunkError(error)) reloadOnce()
    }

    render() {
        if (!this.state.failed) return this.props.children
        // Reloading: the page is about to be replaced, so no banner flashes up on the way out.
        if (isReloading()) return null
        return <PageFailed>{this.props.fallback}</PageFailed>
    }
}

/** The site's error banner (docked by the shell, as every banner is) with a Reload action, plus whatever stands in for the page. */
function PageFailed({children}: {children?: ReactNode}) {
    const [, setBanner] = useSiteBanner()
    useEffect(() => {
        // The boundary has just started a reload (it decides after this rendered): the page is going, say nothing.
        if (isReloading()) return
        setBanner({id: 'page-failed', reason: 'error', icon: CloudSlashIcon, title: 'This page didn’t load.', action: {label: 'Reload', onClick: () => location.reload()}})
    }, [setBanner])
    return children ?? null
}
