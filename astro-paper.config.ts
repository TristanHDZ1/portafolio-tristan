import { defineAstroPaperConfig } from "./src/core/ports/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://portafolio-tristan-lake.vercel.app/",
    title: "Portafolio | Tristan Javier",
    description: "Blog y Portafolio de Tristan Javier — Software Engineer enfocado en Backend, Automatización de Pruebas y Agentes de IA.",
    author: "Tristan Javier Cruz Hernandez",
    ogImage: "default-og.jpg",
    lang: "es",
    timezone: "America/Mexico_City",
    dir: "ltr",
  },
  posts: {
    perPage: 4,
    perIndex: 4,
    scheduledPostMargin: 15 * 60 * 1000,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: false,
    },
    search: "pagefind",
  },
  socials: [
    { name: "github",   url: "https://github.com/TristanHDZ1" },
    { name: "linkedin", url: "https://www.linkedin.com/in/tristan-javier-cruz-hernandez-330217284/" },
    { name: "mail",     url: "mailto:cruz.hernandez.javier40@gmail.com" },
    { name: "whatsapp", url: "https://wa.me/525621312385" },
  ],
  shareLinks: [
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "facebook", url: "https://www.facebook.com/sharer.php?u=" },
    { name: "x",        url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "pinterest", url: "https://pinterest.com/pin/create/button/?url=" },
    { name: "mail",     url: "mailto:?subject=See%20this%20post&body=" },
  ],
});