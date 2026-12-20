import type { ComponentType, ReactNode } from "react";
import { notFound } from "next/navigation";
import { getAssignments } from "@/lib/ab/server";
import { AbProvider, PreviewPill } from "./AbProvider";
import { ExperimentSwitch } from "./ExperimentSwitch";

type Slot = "home" | "course" | "guide" | "mobileNav";
type Props = { name: Slot; a: ReactNode; pageProps?: Record<string, unknown> };

// Conectar aquí HomeV2, CoursePageV2, GuideLayoutV2 y MobileBottomNavV2.
// Importar cada V2 dentro de su rama del Server Component. El CTA sticky
// manda: ocultar/integrar el menú o apilarlo con --pbi-bottom-offset
// (safe-area incluida), reservado en SSR. Solo móvil, nav accesible y motion-safe.
const designs: Partial<Record<Slot, ComponentType<Pick<Props, "pageProps">>>> = {};

export function DesignSlot({ name, a, pageProps }: Props) {
  const V2 = designs[name];
  return <ExperimentSwitch experiment="redesign_2026" a={a} b={V2 ? <V2 pageProps={pageProps} /> : undefined} />;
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
