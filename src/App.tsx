import "./drydock.css"
import {Suspense} from 'react'
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom'
import Layout from './site/Layout'
import NotFoundPage from './site/pages/NotFoundPage'
import PrivacyPage from './site/pages/PrivacyPage'
import {ANCHOR_PAGES, COMPONENT_PAGES} from './site/pages/hubs'
import {BuilderPage, HomePage, HubPage} from './site/pages/lazyPages'

// The home page, the hubs and the Builder (the heaviest, with its font library and export pipeline) each load when
// first visited: site/pages/lazyPages.ts.
export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout/>}>
                    <Route index element={<HomePage/>}/>
                    <Route path="anchors" element={<Navigate to={`/anchors/${ANCHOR_PAGES[0]!.value}`} replace/>}/>
                    <Route path="anchors/:tab" element={<HubPage hub="anchors"/>}/>
                    <Route path="components" element={<Navigate to={`/components/${COMPONENT_PAGES[0]!.value}`} replace/>}/>
                    <Route path="components/:tab" element={<HubPage hub="components"/>}/>
                    <Route path="playground" element={<Suspense fallback={null}><BuilderPage/></Suspense>}/>
                    <Route path="privacy" element={<PrivacyPage/>}/>
                    <Route path="*" element={<NotFoundPage/>}/>
                </Route>
            </Routes>
        </BrowserRouter>
    )
}
