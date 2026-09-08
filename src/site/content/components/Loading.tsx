import {useState} from 'react'
import {DownloadSimpleIcon} from '@phosphor-icons/react'
import {CJLightsInline} from '../../../Components/Brand/CJLights/CJLightsInline'
import {Button} from '../../../Components/UI/Button/Button'
import {Loader} from '../../../Components/UI/Loader/Loader'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example} from '../shared'

/** Components → Loading. Copy from Figma (3341:8342), the two unfinished sentences completed. */
export default function LoadingContent() {
    const [loading, setLoading] = useState(false)
    return (
        <>
            <PageSection>
                <p>Drydock has two loaders. A standard spinning loader and the “Light Loader”, which has several different variations on its own.</p>
                <p>The Light Loader should only be used if it is fitting of the brand, as it is a more expressive and non-typical loading visual, otherwise, the standard loader gets the job done just fine.</p>
            </PageSection>

            <PageSection title="Standard Loader">
                <p>A spinning gap in the brand's action colour. Five sizes match the icon sizes of the buttons it stands in for, and it can carry a label and a caption when the wait needs explaining. On CombJelly, every standard loader becomes the Light Loader automatically — switch the brand in the header to see it.</p>
                <DemoCard contentClassName="items-end gap-xl">
                    {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Example key={s} label={s}><Loader size={s} /></Example>)}
                </DemoCard>
                <DemoCard contentClassName="gap-xl">
                    <Loader label="Transaction in Progress" caption="Please don't close this window until it finishes." />
                    <Example label="inside a button">
                        <Button loading={loading} leadingIcon={DownloadSimpleIcon} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1800) }}>{loading ? 'Downloading…' : 'Download'}</Button>
                    </Example>
                </DemoCard>
            </PageSection>

            <PageSection title="Light Loader">
                <p>Inspired by the natural lights of comb jellies, the Light Loader runs a wave of light along a strip of bars. It is CombJelly's loader wherever a spinner would be — buttons included — and the light loader can also be used as a divider or a progress indicator.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-lg">
                    <Example label="strip"><CJLightsInline style={{height: 24}} /></Example>
                    <Example label="as a divider"><CJLightsInline className="w-full" style={{height: 12}} /></Example>
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
