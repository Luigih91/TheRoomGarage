async function loadEditor() {
  const local = document.body.dataset.localMode === "true";
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  if (local && !loopback) throw new Error("Modalità locale consentita solo su loopback.");
  const response = await fetch("/admin/config.yml", { credentials: "same-origin" });
  if (!response.ok) throw new Error("Configurazione editoriale non disponibile.");
  const config = await response.json();
  const archive = await fetch("/admin/protected-demo.json", { credentials: "same-origin" });
  if (!archive.ok) throw new Error("Inventario DEMO non disponibile.");
  const demo = new Set(await archive.json());
  config.backend.base_url = location.origin;
  if (local) {
    config.local_backend = { url: "http://localhost:8081/api/v1" };
    config.publish_mode = "simple";
  }

  const { CMS, createClass, h } = window;
  CMS.registerPreviewStyle("/admin/preview.css");
  function preview(podcast) {
    return createClass({
      render() {
        const { entry, getAsset } = this.props;
        const data = entry.get("data").toJS();
        let image;
        if (typeof data.image_url === "string" && data.image_url.startsWith("/media/")) {
          image = getAsset(data.image_url)?.toString() || data.image_url;
        }
        return h("main", { className: "editor-preview" },
          h("p", null, data.editorial_status === "demo" ? "DEMO · Anteprima redazionale" : "Anteprima redazionale"),
          ...["it", "en"].map(lang => h("article", { key: lang, lang },
            h("h1", null, data.title?.[lang] || (lang === "it" ? "Titolo" : "Title")),
            h("p", null, (podcast ? data.description : data.excerpt)?.[lang]),
            image && h("figure", null,
              h("img", { src: image, alt: data.image_alt?.[lang] || "" }),
              h("figcaption", null, data.image_credit?.[lang])),
            ...((Array.isArray(data.body?.[lang]) ? data.body[lang] : []).map((p, index) =>
              h("p", { key: index }, p))),
          )));
      },
    });
  }
  CMS.registerPreviewTemplate("articles", preview(false));
  CMS.registerPreviewTemplate("podcast", preview(true));
  CMS.registerEventListener({
    name: "prePublish",
    handler: ({ entry }) => {
      if (local || entry.get("collection") !== "articles") return;
      const slug = entry.get("slug");
      const status = entry.getIn(["data", "editorial_status"]);
      if (demo.has(slug) || status === "demo") throw new Error("Gli articoli DEMO sono protetti.");
      if (entry.get("status") !== "pending_publish") {
        throw new Error("Sposta la bozza in Pronto prima della pubblicazione.");
      }
      if (!["published", "withdrawn"].includes(status)) {
        throw new Error("Imposta la visibilità dopo la pubblicazione e salva prima di pubblicare.");
      }
    },
  });
  CMS.registerEventListener({
    name: "preUnpublish",
    handler: ({ entry }) => {
      if (entry.get("collection") === "articles") {
        throw new Error("Seleziona Ritirato e fai approvare la modifica nel flusso editoriale.");
      }
    },
  });
  CMS.registerEventListener({
    name: "preSave",
    handler: ({ entry }) => {
      const file = entry.get("path");
      const data = entry.get("data").toJS();
      if (entry.get("collection") === "articles" &&
          demo.has(data.slug) !== (data.editorial_status === "demo")) {
        throw new Error("Gli articoli DEMO non possono cambiare visibilità.");
      }
      const filename = data.year ? `${data.year}-${data.slug}.json` : `${data.slug}.json`;
      if (data.slug && file && file.split("/").at(-1) !== filename) {
        throw new Error("Lo slug di un contenuto esistente è permanente. Usa il comando per creare una nuova scheda.");
      }
      if (data.image_url && !/^\/media\/[a-zA-Z0-9_/-]+\.(avif|gif|jpe?g|png|webp)$/i.test(data.image_url)) {
        throw new Error("La copertina deve essere un’immagine raster nella cartella media.");
      }
      if (data.audio_url && !/^\/media\/[a-zA-Z0-9_/-]+\.mp3$/i.test(data.audio_url)) {
        throw new Error("L’episodio deve avere un file MP3 nella cartella media.");
      }
    },
  });
  CMS.init({ config: { ...config, load_config_file: false } });
  document.getElementById("cms-status").remove();
}

loadEditor().catch(error => {
  document.getElementById("cms-status").textContent = error.message;
});
