import type { ComponentType, ReactNode } from "react";
import { notFound } from "next/navigation";
import { getAssignments } from "@/lib/ab/server";
import { AbProvider, PreviewPill } from "./AbProvider";
import { ExperimentSwitch } from "./ExperimentSwitch";

export type PublicPage = "catalog" | "course" | "business" | "guide" | "data" | "resources";
type Slot = "home" | PublicPage | "mobileNav";
type DesignProps = { children: ReactNode; pageProps?: { params: Promise<{ pais?: string }> } };
type Props = { name: Slot; a: ReactNode; pageProps?: DesignProps["pageProps"] };

// Los imports se ejecutan solo si ExperimentSwitch renderiza B. A mantiene
// sus componentes originales y en escritorio B conserva el mismo contenido.
async function VariantB({ name, pageProps, children }: DesignProps & { name: Slot }) {
  if (name === "mobileNav") {
    const { default: styles } = await import("./mobile/Header.module.css");
    return <span className={styles.brand} aria-hidden hidden />;
  }
  if (!pageProps) return children;
  if (name === "home") {
    const { HomeV2 } = await import("./mobile/HomeV2");
    return <HomeV2 params={pageProps.params} />;
  }
  const { PublicPageV2 } = await import("./mobile/PublicPageV2");
  return <PublicPageV2 kind={name} params={pageProps.params}>{children}</PublicPageV2>;
}

export function DesignSlot({ name, a, pageProps }: Props) {
  return <ExperimentSwitch experiment="redesign_2026" a={a} b={<VariantB name={name} pageProps={pageProps}>{a}</VariantB>} />;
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
