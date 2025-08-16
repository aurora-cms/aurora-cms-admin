import {ComponentType} from "react";
import {AppIcon} from "@/components/ui/app-icon";

type IconType = ComponentType<{ className?: string }>;

type PaneProps = {
    title: string;
    description: string;
    icon: IconType;
    sections: Section[];
}

export type Section = {
    title: string;
    description: string;
    icon: IconType;
    content: SectionItem[];
}

type SectionItem = {
    title: string;
    description: string;
    icon: IconType;
    key: unknown;
    href: string;
    label: string;
}

export default function SectionedPane({title, description, icon, sections}: PaneProps) {
    const IconComponent = icon;
    return (
        <div className="p-4 h-full overflow-y-auto">
            <div className="border-b pb-1">
                <h2 className="text-3xl font-semibold mb-4 px-2 flex items-center">
                    <IconComponent className="mr-2 h-5 w-5"/>
                    {title}
                </h2>
                <p className="text-sm text-muted-foreground mb-6 px-2">{description}</p>
            </div>
            {sections.map((section) => (
                <PaneSection key={section.title} title={section.title} description={section.description}
                             icon={section.icon} content={section.content}/>
            ))}
        </div>
    );
}

function PaneSection({title, description, icon: IconComponent, content}: Section) {
    return (
        <div className="mb-6">
            <div className="border-b pb-4 mb-12 mt-8 pt-8">
                <h3 className="text-xl font-medium mb-5 px-2 flex items-center">
                    <IconComponent className="mr-2 h-5 w-5"/>
                    {title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 px-2">{description}</p>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-4">
                {content.map((item) => (
                    <AppIcon key={item.key as string} href={item.href} icon={<item.icon/>} label={item.label}/>
                ))}
            </div>
        </div>
    );
}