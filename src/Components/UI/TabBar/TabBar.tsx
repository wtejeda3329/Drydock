import {cva, type VariantProps} from "class-variance-authority";
import type {FC} from "react";

const tabVariants = cva(
    "header-lg bg-surface-primary-elevation-1",
    {
        variants: {
            size: {
                large: "header-lg",
                medium: "header-sm",
                small: "header-sm",
            },
            state: {
                large: "header-lg",
                medium: "header-sm",
                small: "header-sm",
            },
        },
        defaultVariants: {
            size: "large",
        },
    }
);

interface TabProps extends VariantProps<typeof tabVariants> {
}

const TabBar: FC<TabProps> = ({size}) => {
    return <div className={tabVariants({size})}>text</div>;
};

export default TabBar;