import type { ComponentType, ReactNode } from "react";
import { notFound } from "next/navigation";
import { getAssignments } from "@/lib/ab/server";
import { AbProvider, PreviewPill } from "./AbProvider";
import { ExperimentSwitch } from "./ExperimentSwitch";

type Slot = "home" | "course" | "guide" | "mobileNav";
type DesignProps = { children: ReactNode; pageProps?: { params: Promise<{ pais?: string }> } };
type Props = { name: Slot; a: ReactNode; pageProps?: DesignProps["pageProps"] };

// Los imports se ejecutan solo si ExperimentSwitch renderiza B. A mantiene
// sus componentes originales y en escritorio B conserva el mismo contenido.
const designs: Partial<Record<Slot, ComponentType<DesignProps>>> = {
  async home({ pageProps, children }) {
    if (!pageProps) return children;
    const { HomeV2 } = await import("./mobile/HomeV2");
    return <HomeV2 params={pageProps.params} />;
  },
};

export function DesignSlot({ name, a, pageProps }: Props) {
  const V2 = designs[name];
  return <ExperimentSwitch experiment="redesign_2026" a={a} b={V2 ? <V2 pageProps={pageProps}>{a}</V2> : undefined} />;
}

type LayoutProps = { children: ReactNode; params: Promise<Record<string, string>> };

export async function AbRoot({ layout: Layout, layoutProps }: {
  layout: ComponentType<LayoutProps>; layoutProps: LayoutProps;
}) {
  const assignments = await getAssignments();
  if (!Object.keys(assignments).length) notFound();
  const preview = Object.values(assignments).find(value => value.isPreview);
  return (
    <AbProvider assignments={assignments}>
      <Layout {...layoutProps}>
        {layoutProps.children}
        <DesignSlot name="mobileNav" a={null} />
        {preview && <PreviewPill variant={preview.variant} />}
      </Layout>
    </AbProvider>
  );
}
