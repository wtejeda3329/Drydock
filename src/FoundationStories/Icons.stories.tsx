import {Fragment} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types';
import {
    ArrowLeftIcon, ArrowRightIcon, BellIcon, CalendarIcon, CaretDownIcon, CaretUpIcon, ChatCircleIcon, CheckCircleIcon,
    CheckIcon, ClockIcon, CopyIcon, DotsThreeIcon, DownloadSimpleIcon, EnvelopeIcon, EyeIcon, EyeSlashIcon, FunnelIcon,
    GearIcon, HeartIcon, HouseIcon, InfoIcon, LinkIcon, ListIcon, LockIcon, MagnifyingGlassIcon, MapPinIcon,
    PencilSimpleIcon, PlusIcon, ShareNetworkIcon, SquaresFourIcon, StarIcon, TrashIcon, UploadSimpleIcon, UserIcon,
    WarningCircleIcon, WarningIcon, XCircleIcon, XIcon,
} from '@phosphor-icons/react';

const icons: [string, Icon][] = [
    ['House', HouseIcon], ['MagnifyingGlass', MagnifyingGlassIcon], ['Gear', GearIcon], ['Bell', BellIcon], ['User', UserIcon],
    ['Heart', HeartIcon], ['Star', StarIcon], ['Plus', PlusIcon], ['X', XIcon], ['Check', CheckIcon],
    ['ArrowRight', ArrowRightIcon], ['ArrowLeft', ArrowLeftIcon], ['CaretDown', CaretDownIcon], ['CaretUp', CaretUpIcon],
    ['Trash', TrashIcon], ['PencilSimple', PencilSimpleIcon], ['Copy', CopyIcon], ['Link', LinkIcon], ['ShareNetwork', ShareNetworkIcon],
    ['DownloadSimple', DownloadSimpleIcon], ['UploadSimple', UploadSimpleIcon], ['Calendar', CalendarIcon], ['Clock', ClockIcon],
    ['MapPin', MapPinIcon], ['Envelope', EnvelopeIcon], ['ChatCircle', ChatCircleIcon], ['Info', InfoIcon], ['Warning', WarningIcon],
    ['WarningCircle', WarningCircleIcon], ['CheckCircle', CheckCircleIcon], ['XCircle', XCircleIcon], ['Eye', EyeIcon],
    ['EyeSlash', EyeSlashIcon], ['Lock', LockIcon], ['Funnel', FunnelIcon], ['DotsThree', DotsThreeIcon], ['List', ListIcon],
    ['SquaresFour', SquaresFourIcon],
];
const weights: IconWeight[] = ['thin', 'light', 'regular', 'bold', 'fill', 'duotone'];
const sizes = [14, 20, 24, 32, 48];

function IconsPage() {
    return (
        <div>
            <h1 className="display-7xl-bold" style={{marginBottom: 8}}>Icons (Phosphor)</h1>
            <p className="body-sm" style={{color: 'var(--dd-text-secondary)', marginBottom: 8, maxWidth: 720}}>
                Drydock uses <a href="https://phosphoricons.com" className="text-text-link underline hover:text-text-primary">Phosphor</a> exclusively.
                Import named icons from <code>@phosphor-icons/react</code>; they inherit <code>currentColor</code>, so color them with text tokens.
                Buttons size icons 32 / 28 / 24 / 20 / 14 / 12 for xl / lg / md / sm / xs / 2xs.
            </p>
            <p className="body-sm" style={{color: 'var(--dd-text-tertiary)', marginBottom: 40}}>
                DeadByte swaps in its own 8-bit set natively (see DrydockKit); on the web every brand uses Phosphor.
            </p>

            <h2 className="header-xl-semibold" style={{marginBottom: 12, color: 'var(--dd-text-secondary)'}}>Weights</h2>
            <div style={{display: 'grid', gridTemplateColumns: `120px repeat(${weights.length}, 64px)`, alignItems: 'center', rowGap: 8, marginBottom: 40}}>
                <span />
                {weights.map((w) => <code key={w} className="body-sm" style={{color: 'var(--dd-text-tertiary)'}}>{w}</code>)}
                {icons.slice(0, 6).map(([name, I]) => (
                    <Fragment key={name}>
                        <code className="body-sm">{name}</code>
                        {weights.map((w) => <span key={w} className="text-text-primary"><I size={24} weight={w} /></span>)}
                    </Fragment>
                ))}
            </div>

            <h2 className="header-xl-semibold" style={{marginBottom: 12, color: 'var(--dd-text-secondary)'}}>Sizes</h2>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 24, marginBottom: 40}} className="text-text-primary">
                {sizes.map((s) => (
                    <div key={s} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
                        <HeartIcon size={s} />
                        <span className="body-sm" style={{color: 'var(--dd-text-tertiary)'}}>{s}</span>
                    </div>
                ))}
            </div>

            <h2 className="header-xl-semibold" style={{marginBottom: 12, color: 'var(--dd-text-secondary)'}}>Common set (regular)</h2>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 12}} className="text-text-primary">
                {icons.map(([name, I]) => (
                    <div key={name} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: 12, borderRadius: 'var(--dd-corner-sm)', border: '1px solid var(--dd-stroke-subtle)'}}>
                        <I size={24} />
                        <code className="body-sm" style={{color: 'var(--dd-text-tertiary)'}}>{name}</code>
                    </div>
                ))}
            </div>
        </div>
    );
}

const meta: Meta = {title: 'Anchors/Icons (Phosphor)', parameters: {layout: 'padded'}};
export default meta;
type Story = StoryObj;
export const Overview: Story = {render: () => <IconsPage />};
