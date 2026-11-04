import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { SettingsView } from "@/components/settings/SettingsView";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Settings" title="Settings" description="Preferences are saved on this device." />
      <SettingsView />
    </div>
  );
}
