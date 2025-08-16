import SectionedPane, {Section} from "@/components/ui/sectioned-pane";
import {Archive, Cog, LockKeyhole, Logs, TriangleAlert} from "lucide-react";

export default function UtilitiesPane() {

    const sections: Section[] = [
        {
            title: "General",
            description: "General utilities/config for the platform",
            icon: Cog,
            content: [
                {
                    key: "settings",
                    title: "Settings",
                    description: "Platform settings and configurations",
                    href: "/utilities/settings",
                    icon: Cog,
                    label: "Settings"
                },
                {
                    key: "logs",
                    title: "Logs",
                    description: "View system logs and events",
                    href: "/utilities/logs",
                    icon: Logs,
                    label: "Logs"
                },
                {
                    key: "maintenance",
                    title: "Maintenance",
                    description: "Perform maintenance tasks",
                    href: "/utilities/maintenance",
                    icon: TriangleAlert,
                    label: "Maintenance"
                },
                {
                    key: "backup",
                    title: "Backup",
                    description: "Manage system backups",
                    href: "/utilities/backup",
                    icon: Archive,
                    label: "Backup"
                }

            ]
        }
    ]

    return (
        <SectionedPane title="Utilities" description="General utilities/config for the platform" icon={Cog} sections={sections} />
    );
}