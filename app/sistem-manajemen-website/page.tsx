// @/app/sistem-manajemen-website/page.tsx

import {
  AlertTriangle,
  Edit,
  Globe,
  Image,
  Menu,
  MessageSquare,
  Plus,
  ShoppingBag,
} from "lucide-react";
import NextImage from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getLandingPage } from "@/lib/actions/landingPage";
import type { LandingPage } from "@/types/landingPage";

type LandingPageActionErrorShape = Error & {
  status: number;
  operation?: string;
  name?: string;
};

function isLandingPageActionError(
  error: unknown,
): error is LandingPageActionErrorShape {
  if (!(error instanceof Error)) {
    return false;
  }

  const errorDetails = error as Partial<LandingPageActionErrorShape>;

  return (
    errorDetails.name === "LandingPageActionError" &&
    typeof errorDetails.status === "number"
  );
}

type PageState =
  | {
      kind: "loaded";
      landingPage: LandingPage;
    }
  | {
      kind: "empty" | "error";
      title: string;
      description: string;
    };

function getPageStateFromError(
  error: unknown,
): Extract<PageState, { kind: "empty" | "error" }> {
  if (isLandingPageActionError(error) && error.status === 404) {
    return {
      kind: "empty",
      title: "Landing page belum tersedia",
      description: error.message,
    };
  }

  if (error instanceof Error) {
    return {
      kind: "error",
      title: "Gagal memuat landing page",
      description: error.message,
    };
  }

  return {
    kind: "error",
    title: "Gagal memuat landing page",
    description: "Terjadi kesalahan tak terduga saat mengambil data website",
  };
}

export default async function SistemManajemenWebsitePage() {
  let pageState: PageState;

  try {
    const response = await getLandingPage();
    pageState = {
      kind: "loaded",
      landingPage: response.data,
    };
  } catch (error) {
    if (isLandingPageActionError(error) && error.status === 401) {
      redirect("/");
    }

    pageState = getPageStateFromError(error);
  }

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (pageState.kind !== "loaded") {
    const isEmpty = pageState.kind === "empty";

    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">
              Sistem Manajemen Website
            </h1>
            <p className="text-text-secondary mt-1">
              Kelola konten landing page website Anda
            </p>
          </div>

          <section className="bg-card-bg p-8 rounded-3xl border border-card-border shadow-sm max-w-2xl">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-3">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">
                    {pageState.title}
                  </h2>
                  <p className="text-text-secondary mt-2">
                    {pageState.description}
                  </p>
                </div>

                <Link
                  href={
                    isEmpty
                      ? "/sistem-manajemen-website/new/update"
                      : "/sistem-manajemen-website"
                  }
                  className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-primary/80 transition-colors"
                >
                  {isEmpty ? (
                    <Plus className="w-5 h-5" />
                  ) : (
                    <Edit className="w-5 h-5" />
                  )}
                  {isEmpty ? "Buat Landing Page" : "Coba Lagi"}
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const { landingPage } = pageState;

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Sistem Manajemen Website
            </h1>
            <p className="text-text-secondary mt-1">
              Kelola konten landing page website Anda
            </p>
          </div>
          <Link
            href={`/sistem-manajemen-website/${landingPage._id}/update`}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-primary/80 transition-colors"
          >
            <Edit className="w-5 h-5" />
            Edit Website
          </Link>
        </div>

        {/* Preview Sections */}
        <div className="space-y-6">
          {/* Navbar Section */}
          <section className="bg-card-bg p-6 rounded-3xl border border-card-border shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Menu className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Navbar</h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-text-secondary mb-1">Logo</p>
                <div className="flex items-center gap-3">
                  <NextImage
                    src={landingPage.navbar.logo}
                    alt="Logo"
                    width={48}
                    height={48}
                    className="w-12 h-12 object-contain bg-background rounded-lg p-2"
                    unoptimized
                  />
                  <p className="text-sm text-foreground font-mono break-all">
                    {landingPage.navbar.logo}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-2">
                  Menu Items ({landingPage.navbar.menus.length})
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {landingPage.navbar.menus.map((menu, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                    <div key={index} className="bg-background p-3 rounded-2xl">
                      <p className="font-semibold text-sm text-foreground">
                        {menu.label}
                      </p>
                      <p className="text-xs text-text-muted font-mono">
                        {menu.link}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Hero Section */}
          <section className="bg-card-bg p-6 rounded-3xl border border-card-border shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">
                Hero Section
              </h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-text-secondary mb-1">Title</p>
                <p className="text-lg font-bold text-foreground">
                  {landingPage.hero.title}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Subtitle</p>
                <p className="text-base text-foreground">
                  {landingPage.hero.subtitle}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Description</p>
                <p className="text-sm text-foreground">
                  {landingPage.hero.description}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">
                  Background Image
                </p>
                <p className="text-sm text-foreground font-mono break-all">
                  {landingPage.hero.backgroundImage}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">
                  Call to Action
                </p>
                <div className="bg-background p-3 rounded-2xl inline-block">
                  <p className="font-semibold text-sm text-foreground">
                    {landingPage.hero.cta.label}
                  </p>
                  <p className="text-xs text-text-muted font-mono">
                    {landingPage.hero.cta.link}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* About Section */}
          <section className="bg-card-bg p-6 rounded-3xl border border-card-border shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">
                About Section
              </h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-text-secondary mb-1">Title</p>
                <p className="text-lg font-bold text-foreground">
                  {landingPage.about.title}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Description</p>
                <p className="text-sm text-foreground">
                  {landingPage.about.description}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Image</p>
                <div className="flex items-center gap-3">
                  <NextImage
                    src={landingPage.about.image}
                    alt="About"
                    width={48}
                    height={48}
                    className="w-12 h-12 object-contain bg-background rounded-lg p-2"
                    unoptimized
                  />
                  <p className="text-sm text-foreground font-mono break-all">
                    {landingPage.about.image}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Products Section */}
          <section className="bg-card-bg p-6 rounded-3xl border border-card-border shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <ShoppingBag className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">
                Products Section
              </h2>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-text-secondary mb-1">Title</p>
                <p className="text-lg font-bold text-foreground">
                  {landingPage.products.title}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Description</p>
                <p className="text-sm text-foreground">
                  {landingPage.products.description}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-2">
                  Products ({landingPage.products.items.length})
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {landingPage.products.items.map((product, index) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                      key={index}
                      className="bg-background p-4 rounded-2xl border border-card-border"
                    >
                      <NextImage
                        src={product.image}
                        alt={product.name}
                        width={300}
                        height={128}
                        className="w-full h-32 object-contain bg-card-bg rounded-lg mb-3"
                        unoptimized
                      />
                      <p className="font-semibold text-foreground">
                        {product.name}
                      </p>
                      <p className="text-xs text-text-secondary mt-1">
                        {product.description}
                      </p>
                      <p className="text-sm font-bold text-primary mt-2">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Footer Section */}
          <section className="bg-card-bg p-6 rounded-3xl border border-card-border shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Image className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Footer</h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-text-secondary mb-1">Description</p>
                <p className="text-sm text-foreground">
                  {landingPage.footer.description}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-2">
                  Social Links ({landingPage.footer.socialLinks.length})
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {landingPage.footer.socialLinks.map((link, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                    <div key={index} className="bg-background p-3 rounded-2xl">
                      <p className="font-semibold text-sm text-foreground">
                        {link.platform}
                      </p>
                      <p className="text-xs text-text-muted font-mono break-all">
                        {link.url}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Copyright</p>
                <p className="text-sm text-foreground">
                  {landingPage.footer.copyright}
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
