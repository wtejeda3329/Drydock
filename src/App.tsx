import "./drydock.css"
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom'
import Layout from './site/Layout'
import HomePage from './site/pages/HomePage'
import HubPage from './site/pages/HubPage'
import BuilderPage from './site/builder/BuilderPage'
import NotFoundPage from './site/pages/NotFoundPage'
import PrivacyPage from './site/pages/PrivacyPage'
import {ANCHOR_PAGES, COMPONENT_PAGES} from './site/pages/hubs'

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
                    <Route path="playground" element={<BuilderPage/>}/>
                    <Route path="privacy" element={<PrivacyPage/>}/>
                    <Route path="*" element={<NotFoundPage/>}/>
                </Route>
            </Routes>
        </BrowserRouter>
    )
}
