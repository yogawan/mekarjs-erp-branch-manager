// @/app/sistem-manajemen-website/[id]/update/page.tsx
"use client";

import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/organisms/Sidebar";
import {
  createLandingPage,
  getLandingPage,
  updateLandingPage,
} from "@/lib/actions/landingPage";
import type {
  NavbarMenu,
  ProductItem,
  SocialLink,
  UpdateLandingPageData,
} from "@/types/landingPage";

export default function UpdateSistemManajemenWebsitePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"create" | "update">("update");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const [formData, setFormData] = useState<UpdateLandingPageData>({
    navbar: {
      logo: "",
      menus: [],
    },
    hero: {
      title: "",
      subtitle: "",
      description: "",
      backgroundImage: "",
      cta: {
        label: "",
        link: "",
      },
    },
    about: {
      title: "",
      description: "",
      image: "",
    },
    products: {
      title: "",
      description: "",
      items: [],
    },
    footer: {
      description: "",
      socialLinks: [],
      copyright: "",
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getLandingPage();
        const data = response.data;

        if (id === "new" || data._id !== id) {
          router.replace(`/sistem-manajemen-website/${data._id}/update`);
          return;
        }

        setMode("update");
        setFormData({
          navbar: {
            logo: data.navbar.logo,
            menus: data.navbar.menus.map((m) => ({
              label: m.label,
              link: m.link,
            })),
          },
          hero: {
            title: data.hero.title,
            subtitle: data.hero.subtitle,
            description: data.hero.description,
            backgroundImage: data.hero.backgroundImage,
            cta: {
              label: data.hero.cta.label,
              link: data.hero.cta.link,
            },
          },
          about: {
            title: data.about.title,
            description: data.about.description,
            image: data.about.image,
          },
          products: {
            title: data.products.title,
            description: data.products.description,
            items: data.products.items.map((p) => ({
              name: p.name,
              description: p.description,
              price: p.price,
              image: p.image,
            })),
          },
          footer: {
            description: data.footer.description,
            socialLinks: data.footer.socialLinks.map((s) => ({
              platform: s.platform,
              url: s.url,
            })),
            copyright: data.footer.copyright,
          },
        });
        setLoading(false);
      } catch (error) {
        const errorDetails =
          typeof error === "object" && error !== null
            ? (error as { status?: number; message?: string })
            : undefined;

        if (errorDetails?.status === 401) {
          router.replace("/");
          return;
        }

        if (errorDetails?.status === 404) {
          if (id !== "new") {
            router.replace("/sistem-manajemen-website/new/update");
            return;
          }

          setMode("create");
          setMessage({
            type: "info",
            text: "Landing page belum ada. Lengkapi form ini untuk membuat dokumen pertama.",
          });
          setLoading(false);
          return;
        }

        setMessage({
          type: "error",
          text:
            error instanceof Error
              ? error.message
              : "Gagal memuat data landing page",
        });
        setLoading(false);
      }
    };

    fetchData();
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      if (mode === "create") {
        await createLandingPage(formData);
      } else {
        await updateLandingPage(formData);
      }

      setMessage({
        type: "success",
        text:
          mode === "create"
            ? "Landing page berhasil dibuat!"
            : "Landing page berhasil diperbarui!",
      });
      setTimeout(() => {
        router.push("/sistem-manajemen-website");
      }, 1500);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : mode === "create"
              ? "Gagal membuat landing page"
              : "Gagal memperbarui landing page",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Navbar Menu Handlers
  const addMenu = () => {
    setFormData({
      ...formData,
      navbar: {
        ...formData.navbar,
        menus: [...formData.navbar.menus, { label: "", link: "" }],
      },
    });
  };

  const removeMenu = (index: number) => {
    setFormData({
      ...formData,
      navbar: {
        ...formData.navbar,
        menus: formData.navbar.menus.filter((_, i) => i !== index),
      },
    });
  };

  const updateMenu = (
    index: number,
    field: keyof NavbarMenu,
    value: string,
  ) => {
    const newMenus = [...formData.navbar.menus];
    newMenus[index] = { ...newMenus[index], [field]: value };
    setFormData({
      ...formData,
      navbar: { ...formData.navbar, menus: newMenus },
    });
  };

  // Product Handlers
  const addProduct = () => {
    setFormData({
      ...formData,
      products: {
        ...formData.products,
        items: [
          ...formData.products.items,
          { name: "", description: "", price: 0, image: "" },
        ],
      },
    });
  };

  const removeProduct = (index: number) => {
    setFormData({
      ...formData,
      products: {
        ...formData.products,
        items: formData.products.items.filter((_, i) => i !== index),
      },
    });
  };

  const updateProduct = (
    index: number,
    field: keyof ProductItem,
    value: string | number,
  ) => {
    const newItems = [...formData.products.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({
      ...formData,
      products: { ...formData.products, items: newItems },
    });
  };

  // Social Link Handlers
  const addSocialLink = () => {
    setFormData({
      ...formData,
      footer: {
        ...formData.footer,
        socialLinks: [
          ...formData.footer.socialLinks,
          { platform: "", url: "" },
        ],
      },
    });
  };

  const removeSocialLink = (index: number) => {
    setFormData({
      ...formData,
      footer: {
        ...formData.footer,
        socialLinks: formData.footer.socialLinks.filter((_, i) => i !== index),
      },
    });
  };

  const updateSocialLink = (
    index: number,
    field: keyof SocialLink,
    value: string,
  ) => {
    const newLinks = [...formData.footer.socialLinks];
    newLinks[index] = { ...newLinks[index], [field]: value };
    setFormData({
      ...formData,
      footer: { ...formData.footer, socialLinks: newLinks },
    });
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 lg:ml-64 p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">
            {mode === "create" ? "Buat Landing Page" : "Edit Landing Page"}
          </h1>
          <p className="text-text-secondary mt-1">
            {mode === "create"
              ? "Isi konten website Anda untuk membuat landing page pertama"
              : "Perbarui konten website Anda"}
          </p>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-2xl ${
              message.type === "success"
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                : message.type === "info"
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                  : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Navbar Section */}
          <section className="bg-background p-6 rounded-3xl border border-card-border">
            <h2 className="text-xl font-bold text-foreground mb-4">Navbar</h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="field-289"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Logo URL
                </label>
                <input
                  id="field-289"
                  type="text"
                  value={formData.navbar.logo}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      navbar: { ...formData.navbar, logo: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="field-308"
                    className="block text-sm font-medium text-text-secondary"
                  >
                    Menu Items
                  </label>
                  <button
                    type="button"
                    onClick={addMenu}
                    className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Menu
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.navbar.menus.map((menu, index) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                      key={index}
                      className="flex gap-2 items-start bg-background p-3 rounded-2xl border-1 border-card-border"
                    >
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          placeholder="Label"
                          value={menu.label}
                          onChange={(e) =>
                            updateMenu(index, "label", e.target.value)
                          }
                          className="w-full px-3 py-2 bg-background border-1 border-card-border text-foreground rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Link"
                          value={menu.link}
                          onChange={(e) =>
                            updateMenu(index, "link", e.target.value)
                          }
                          className="w-full px-3 py-2 bg-background border-1 border-card-border text-foreground rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                          required
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMenu(index)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Hero Section */}
          <section className="bg-background p-6 rounded-3xl border border-card-border">
            <h2 className="text-xl font-bold text-foreground mb-4">
              Hero Section
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="field-369"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Title
                </label>
                <input
                  id="field-369"
                  type="text"
                  value={formData.hero.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hero: { ...formData.hero, title: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="field-386"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Subtitle
                </label>
                <input
                  id="field-386"
                  type="text"
                  value={formData.hero.subtitle}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hero: { ...formData.hero, subtitle: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="field-403"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Description
                </label>
                <textarea
                  id="field-403"
                  value={formData.hero.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hero: { ...formData.hero, description: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={3}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="field-420"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Background Image URL
                </label>
                <input
                  id="field-420"
                  type="text"
                  value={formData.hero.backgroundImage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hero: {
                        ...formData.hero,
                        backgroundImage: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="field-441"
                    className="block text-sm font-medium text-text-secondary mb-2"
                  >
                    CTA Label
                  </label>
                  <input
                    id="field-441"
                    type="text"
                    value={formData.hero.cta.label}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        hero: {
                          ...formData.hero,
                          cta: { ...formData.hero.cta, label: e.target.value },
                        },
                      })
                    }
                    className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="field-461"
                    className="block text-sm font-medium text-text-secondary mb-2"
                  >
                    CTA Link
                  </label>
                  <input
                    id="field-461"
                    type="text"
                    value={formData.hero.cta.link}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        hero: {
                          ...formData.hero,
                          cta: { ...formData.hero.cta, link: e.target.value },
                        },
                      })
                    }
                    className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          {/* About Section */}
          <section className="bg-background p-6 rounded-3xl border border-card-border">
            <h2 className="text-xl font-bold text-foreground mb-4">
              About Section
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="field-491"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Title
                </label>
                <input
                  id="field-491"
                  type="text"
                  value={formData.about.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      about: { ...formData.about, title: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="field-508"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Description
                </label>
                <textarea
                  id="field-508"
                  value={formData.about.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      about: { ...formData.about, description: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={3}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="field-525"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Image URL
                </label>
                <input
                  id="field-525"
                  type="text"
                  value={formData.about.image}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      about: { ...formData.about, image: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>
            </div>
          </section>

          {/* Products Section */}
          <section className="bg-background p-6 rounded-3xl border border-card-border">
            <h2 className="text-xl font-bold text-foreground mb-4">
              Products Section
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="field-551"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Title
                </label>
                <input
                  id="field-551"
                  type="text"
                  value={formData.products.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      products: { ...formData.products, title: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="field-568"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Description
                </label>
                <textarea
                  id="field-568"
                  value={formData.products.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      products: {
                        ...formData.products,
                        description: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={2}
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="field-590"
                    className="block text-sm font-medium text-text-secondary"
                  >
                    Product Items
                  </label>
                  <button
                    type="button"
                    onClick={addProduct}
                    className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Produk
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.products.items.map((product, index) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                      key={index}
                      className="bg-background p-4 rounded-2xl border-1 border-card-border space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-text-secondary">
                          Produk #{index + 1}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeProduct(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Nama Produk"
                        value={product.name}
                        onChange={(e) =>
                          updateProduct(index, "name", e.target.value)
                        }
                        className="w-full px-3 py-2 bg-background border-1 border-card-border text-foreground rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                      <textarea
                        placeholder="Deskripsi"
                        value={product.description}
                        onChange={(e) =>
                          updateProduct(index, "description", e.target.value)
                        }
                        className="w-full px-3 py-2 bg-background border-1 border-card-border text-foreground rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                        rows={2}
                        required
                      />
                      <input
                        type="number"
                        placeholder="Harga"
                        value={product.price}
                        onChange={(e) =>
                          updateProduct(
                            index,
                            "price",
                            Number.parseInt(e.target.value, 10),
                          )
                        }
                        className="w-full px-3 py-2 bg-background border-1 border-card-border text-foreground rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Image URL"
                        value={product.image}
                        onChange={(e) =>
                          updateProduct(index, "image", e.target.value)
                        }
                        className="w-full px-3 py-2 bg-background border-1 border-card-border text-foreground rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Footer Section */}
          <section className="bg-background p-6 rounded-3xl border border-card-border">
            <h2 className="text-xl font-bold text-foreground mb-4">Footer</h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="field-676"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Description
                </label>
                <textarea
                  id="field-676"
                  value={formData.footer.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      footer: {
                        ...formData.footer,
                        description: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={2}
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="field-698"
                    className="block text-sm font-medium text-text-secondary"
                  >
                    Social Links
                  </label>
                  <button
                    type="button"
                    onClick={addSocialLink}
                    className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Link
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.footer.socialLinks.map((link, index) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: index key is acceptable here
                      key={index}
                      className="flex gap-2 items-start bg-background p-3 rounded-2xl border-1 border-card-border"
                    >
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          placeholder="Platform (e.g., Facebook)"
                          value={link.platform}
                          onChange={(e) =>
                            updateSocialLink(index, "platform", e.target.value)
                          }
                          className="w-full px-3 py-2 bg-background border-1 border-card-border text-foreground rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                          required
                        />
                        <input
                          type="text"
                          placeholder="URL"
                          value={link.url}
                          onChange={(e) =>
                            updateSocialLink(index, "url", e.target.value)
                          }
                          className="w-full px-3 py-2 bg-background border-1 border-card-border text-foreground rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                          required
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSocialLink(index)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="field-751"
                  className="block text-sm font-medium text-text-secondary mb-2"
                >
                  Copyright
                </label>
                <input
                  id="field-751"
                  type="text"
                  value={formData.footer.copyright}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      footer: { ...formData.footer, copyright: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 bg-background border-1 border-card-border text-foreground rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>
            </div>
          </section>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {mode === "create" ? "Buat Landing Page" : "Simpan Perubahan"}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => router.push("/sistem-manajemen-website")}
              className="px-6 py-3 bg-background border-1 border-card-border text-foreground rounded-full hover:bg-primary/5 transition font-medium"
            >
              Batal
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
