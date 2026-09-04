import "./drydock.css"
import {BrowserRouter, Route, Routes} from 'react-router-dom'
import Layout from './site/Layout'
import HomePage from './site/pages/HomePage'
import AnchorsPage from './site/pages/AnchorsPage'
import ComponentsPage from './site/pages/ComponentsPage'
import PlaygroundPage from './site/pages/PlaygroundPage'

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout/>}>
                    <Route index element={<HomePage/>}/>
                    <Route path="anchors" element={<AnchorsPage/>}/>
                    <Route path="components" element={<ComponentsPage/>}/>
                    <Route path="playground" element={<PlaygroundPage/>}/>
                </Route>
            </Routes>
        </BrowserRouter>
    )
}
