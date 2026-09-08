import {PaintBrushIcon} from '@phosphor-icons/react'
import {Modal} from '../../Components/UI/Modal/Modal'

/** Figma 3470:11405 — the welcome dialogue (copy verbatim, the export line updated to what Export produces now). */
export function WelcomeModal({open, onOpenChange}: {open: boolean; onOpenChange: (open: boolean) => void}) {
    return (
        <Modal
            open={open}
            onOpenChange={onOpenChange}
            width="wide"
            icon={PaintBrushIcon}
            title="Welcome to the Drydock Design System Builder!"
            cancel={false}
            confirm={{label: 'Start Creating'}}
        >
            <div className="flex flex-col gap-density-lg body-lg text-text-secondary">
                <div className="flex flex-col gap-density-xs">
                    <p className="body-lg-semibold text-text-primary">So... What is this?</p>
                    <ul className="flex list-disc flex-col gap-density-2xs pl-xl">
                        <li>The DDSS allows you to build a fully customized design system faster than ever before.</li>
                        <li>With our easy to use interface, you can customize your design system the same way you would customize a car.</li>
                        <li>You have control over typefaces, color tokens, size tokens, and drop shadow styles.</li>
                        <li>Customize all of these to create a completely bespoke UI look and feel, not quite like any others out there.</li>
                    </ul>
                </div>
                <div className="flex flex-col gap-density-xs">
                    <p className="body-lg-semibold text-text-primary">How does it work?</p>
                    <ol className="flex list-decimal flex-col gap-density-2xs pl-xl">
                        <li>Use the customization panel on the right side of the screen to start updating variables to your liking.</li>
                        <li>Watch in real time as the interface updates to reflect your selections.</li>
                        <li>Optionally, use the “Add Brand to This Site” button to set up your customizations as a custom theme on the entire site and see how all of the components across the site look with your styling.</li>
                        <li>Then, when you’re completely satisfied with how everything looks, use the “Export Tokens” button in the top right to download a zip with your tokens, a ready-to-load stylesheet, a Figma variables file and step-by-step instructions for your coding agent.</li>
                        <li>From there, apply the tokens to code or import them to Figma and start building with your new design system!</li>
                    </ol>
                </div>
            </div>
        </Modal>
    )
}
