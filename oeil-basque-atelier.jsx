import React, { useState, useEffect, useMemo } from "react";
import {
  Eye, Plus, Search, X, Copy, Check, Sparkles, Trash2, Download,
  MapPin, Phone, Mail, Instagram, Calendar, Euro, ChevronRight,
  Loader2, PenLine, Lightbulb, Send, Compass, ExternalLink, Archive, Clapperboard, Mountain,
} from "lucide-react";

/* ─────────────────────────  Identité  ───────────────────────── */
const C = {
  encre: "#1E2A23",
  basque: "#2E4A3A",
  vert2: "#3F6B52",
  mousse: "#6F8576",
  ligne: "#E4DDCC",
  creme: "#F4EFE3",
  papier: "#FFFDF8",
  rouge: "#B23A2E",
  rougeF: "#9A3025",
  ocre: "#C98A2B",
};
const F = {
  serif: "'Iowan Old Style','Palatino Linotype',Palatino,Georgia,'Times New Roman',serif",
  sans: "-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
};

const STATUSES = [
  { id: "idee",     label: "Idée",              court: "Idée",     color: "#6E8674" },
  { id: "contacte", label: "Contacté",          court: "Contacté", color: "#4F7CA6" },
  { id: "devis",    label: "Devis envoyé",      court: "Devis",    color: "#C98A2B" },
  { id: "confirme", label: "Confirmé",          court: "Confirmé", color: "#3F7D52" },
  { id: "planifie", label: "Tournage planifié", court: "Planifié", color: "#2E8C8C" },
  { id: "tourne",   label: "Tourné · à monter", court: "Tourné",   color: "#7A6BB0" },
  { id: "publie",   label: "Publié",            court: "Publié",   color: "#B23A2E" },
  { id: "paye",     label: "Payé",              court: "Payé",     color: "#2E4A3A" },
];
const stById = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0];

const CATS = ["Restaurant", "Artisan", "Producteur", "Créateur", "Boutique", "Lieu", "Autre"];
const CAT_EMOJI = {
  Restaurant: "🍽️", Artisan: "🔨", Producteur: "🌾", Créateur: "🎨",
  Boutique: "🛍️", Lieu: "📍", Autre: "✨",
};
const AMBIANCES = ["Authentique", "Chaleureux", "Gourmand", "Poétique", "Dynamique", "Brut"];

/* ─────────────────────────  Utils  ───────────────────────── */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};
const euros = (n) => {
  const v = Number(n) || 0;
  return v ? v.toLocaleString("fr-FR") + " €" : "";
};
const KEY = "oeil-basque-pepites";

async function loadPepites() {
  try {
    if (typeof window === "undefined" || !window.storage) return [];
    const r = await window.storage.get(KEY, true);
    return r && r.value ? JSON.parse(r.value) : [];
  } catch (e) {
    return [];
  }
}
async function savePepites(arr) {
  try {
    if (typeof window === "undefined" || !window.storage) return false;
    await window.storage.set(KEY, JSON.stringify(arr), true);
    return true;
  } catch (e) {
    return false;
  }
}

/* ─────────────────────────  Atomes UI  ───────────────────────── */
function Btn({ children, onClick, variant = "primary", small, style, type = "button", disabled }) {
  const base = {
    fontFamily: F.sans, fontWeight: 600, border: "none", cursor: disabled ? "default" : "pointer",
    borderRadius: 11, display: "inline-flex", alignItems: "center", justifyContent: "center",
    gap: 7, padding: small ? "8px 13px" : "12px 18px", fontSize: small ? 13 : 14.5,
    transition: "filter .15s, opacity .15s", opacity: disabled ? 0.5 : 1, lineHeight: 1.1,
  };
  const v = {
    primary: { background: C.rouge, color: "#FFF6F2" },
    green:   { background: C.basque, color: C.creme },
    ghost:   { background: "transparent", color: C.basque, border: `1px solid ${C.ligne}` },
    soft:    { background: "rgba(46,74,58,0.07)", color: C.basque },
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{ ...base, ...v, ...style }}
      onMouseDown={(e) => e.currentTarget.style.filter = "brightness(0.93)"}
      onMouseUp={(e) => e.currentTarget.style.filter = "none"}
      onMouseLeave={(e) => e.currentTarget.style.filter = "none"}>
      {children}
    </button>
  );
}

function Eyebrow({ children }) {
  return (
    <div style={{
      fontFamily: F.sans, fontSize: 11, fontWeight: 700, letterSpacing: 2,
      textTransform: "uppercase", color: C.mousse,
    }}>{children}</div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 14 }}>
      <div style={{ fontFamily: F.sans, fontSize: 12.5, fontWeight: 700, color: C.basque, marginBottom: 6 }}>{label}</div>
      {children}
    </label>
  );
}
const inputStyle = {
  width: "100%", boxSizing: "border-box", fontFamily: F.sans, fontSize: 15,
  padding: "11px 13px", border: `1px solid ${C.ligne}`, borderRadius: 10,
  background: "#FFF", color: C.encre, outline: "none",
};
const TInput = (p) => <input {...p} style={{ ...inputStyle, ...(p.style || {}) }} />;
const TArea = (p) => <textarea {...p} style={{ ...inputStyle, resize: "vertical", minHeight: 78, ...(p.style || {}) }} />;
const Sel = ({ value, onChange, options }) => (
  <select value={value} onChange={onChange} style={{ ...inputStyle, appearance: "none", background: "#FFF" }}>
    {options.map((o) => <option key={o} value={o}>{o}</option>)}
  </select>
);

function StatusBadge({ id, filled }) {
  const s = stById(id);
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      fontFamily: F.sans, fontSize: 11.5, fontWeight: 700, letterSpacing: 0.2,
      padding: "4px 9px", borderRadius: 20,
      color: filled ? "#FFF" : s.color,
      background: filled ? s.color : `${s.color}1A`,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 6, background: filled ? "#FFF" : s.color }} />
      {s.court}
    </span>
  );
}

/* ─────────────────────────  Carte pépite  ───────────────────────── */
function PepiteCard({ p, onOpen }) {
  const meta = [
    p.lieu && { icon: MapPin, txt: p.lieu },
    p.datePublication && { icon: Calendar, txt: "Mardi " + fmtDate(p.datePublication) },
    p.tarif && { icon: Euro, txt: euros(p.tarif) },
  ].filter(Boolean);
  return (
    <button onClick={() => onOpen(p)} style={{
      width: "100%", textAlign: "left", cursor: "pointer", background: C.papier,
      border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "13px 15px",
      display: "flex", flexDirection: "column", gap: 9, fontFamily: F.sans,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
          <span style={{ fontSize: 19, flexShrink: 0 }}>{CAT_EMOJI[p.categorie] || "✨"}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: F.serif, fontSize: 17.5, fontWeight: 600, color: C.encre, lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nom || "Sans nom"}</div>
            <div style={{ fontSize: 12, color: C.mousse, marginTop: 1 }}>{p.categorie}</div>
          </div>
        </div>
        <StatusBadge id={p.statut} />
      </div>
      {meta.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 13, color: C.mousse, fontSize: 12.5 }}>
          {meta.map((m, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <m.icon size={13} /> {m.txt}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}

/* ─────────────────────────  Fiche / éditeur  ───────────────────────── */
function PepiteSheet({ pepite, onSave, onDelete, onClose, onLegende, onTrame }) {
  const empty = {
    id: null, nom: "", categorie: "Restaurant", statut: "idee",
    contactNom: "", tel: "", email: "", instagram: "", lieu: "",
    tarif: "", dateTournage: "", datePublication: "", lienPost: "", notes: "",
  };
  const [d, setD] = useState(pepite ? { ...empty, ...pepite } : { ...empty });
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const isNew = !d.id;

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(24,42,35,0.45)", zIndex: 60,
      display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 0,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: C.creme, width: "100%", maxWidth: 600, maxHeight: "92vh",
        overflowY: "auto", borderRadius: "20px 20px 0 0", padding: "18px 18px 26px",
        boxShadow: "0 -8px 40px rgba(24,42,35,0.25)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <Eyebrow>{isNew ? "Nouvelle pépite" : "Modifier la pépite"}</Eyebrow>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.mousse, padding: 4 }}><X size={22} /></button>
        </div>

        <Field label="Nom de la pépite">
          <TInput value={d.nom} onChange={set("nom")} placeholder="Ex : La Ferme d'Iholdy" autoFocus />
        </Field>

        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <Field label="Catégorie"><Sel value={d.categorie} onChange={set("categorie")} options={CATS} /></Field>
          </div>
          <div style={{ flex: 1 }}>
            <Field label="Lieu"><TInput value={d.lieu} onChange={set("lieu")} placeholder="Bayonne…" /></Field>
          </div>
        </div>

        <Field label="Étape">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {STATUSES.map((s) => {
              const active = d.statut === s.id;
              return (
                <button key={s.id} onClick={() => setD({ ...d, statut: s.id })} style={{
                  fontFamily: F.sans, fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                  padding: "7px 11px", borderRadius: 20,
                  border: `1px solid ${active ? s.color : C.ligne}`,
                  background: active ? s.color : "#FFF",
                  color: active ? "#FFF" : C.encre,
                }}>{s.label}</button>
              );
            })}
          </div>
        </Field>

        <div style={{ height: 1, background: C.ligne, margin: "6px 0 16px" }} />
        <Eyebrow>Contact</Eyebrow>
        <div style={{ height: 10 }} />
        <Field label="Personne à contacter"><TInput value={d.contactNom} onChange={set("contactNom")} placeholder="Prénom Nom" /></Field>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}><Field label="Téléphone"><TInput value={d.tel} onChange={set("tel")} placeholder="06…" /></Field></div>
          <div style={{ flex: 1 }}><Field label="Instagram"><TInput value={d.instagram} onChange={set("instagram")} placeholder="@…" /></Field></div>
        </div>
        <Field label="Email"><TInput value={d.email} onChange={set("email")} placeholder="contact@…" /></Field>

        <div style={{ height: 1, background: C.ligne, margin: "6px 0 16px" }} />
        <Eyebrow>Production</Eyebrow>
        <div style={{ height: 10 }} />
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}><Field label="Date de tournage"><TInput type="date" value={d.dateTournage} onChange={set("dateTournage")} /></Field></div>
          <div style={{ flex: 1 }}><Field label="Publication (mardi)"><TInput type="date" value={d.datePublication} onChange={set("datePublication")} /></Field></div>
        </div>
        <Field label="Tarif (€)"><TInput type="number" value={d.tarif} onChange={set("tarif")} placeholder="150" /></Field>
        <Field label="Lien du post publié"><TInput value={d.lienPost} onChange={set("lienPost")} placeholder="https://instagram.com/p/…" /></Field>
        <Field label="Notes"><TArea value={d.notes} onChange={set("notes")} placeholder="Le détail qui fait la pépite, l'angle, ce qu'on a repéré…" /></Field>

        <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
          <Btn variant="green" onClick={() => onSave({ ...d, id: d.id || uid() })} style={{ flex: 1, minWidth: 130 }}>
            <Check size={17} /> Enregistrer
          </Btn>
          {!isNew && (
            <Btn variant="ghost" small onClick={() => onTrame(d)}>
              <Clapperboard size={15} /> Trame
            </Btn>
          )}
          {!isNew && (
            <Btn variant="ghost" small onClick={() => onLegende(d)}>
              <Sparkles size={15} /> Légende
            </Btn>
          )}
          {!isNew && (
            <Btn variant="ghost" small onClick={() => { if (window.confirm("Supprimer cette pépite ?")) onDelete(d.id); }}
              style={{ color: C.rouge, borderColor: "rgba(178,58,46,0.3)" }}>
              <Trash2 size={15} />
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────  Vue Pipeline  ───────────────────────── */
function Pipeline({ pepites, onOpen, onAdd, onExport }) {
  const [q, setQ] = useState("");
  const [filtre, setFiltre] = useState("tous");

  const stats = useMemo(() => {
    const enCours = ["contacte", "devis", "confirme", "planifie", "tourne"];
    return {
      idees: pepites.filter((p) => p.statut === "idee").length,
      cours: pepites.filter((p) => enCours.includes(p.statut)).length,
      publiees: pepites.filter((p) => ["publie", "paye"].includes(p.statut)).length,
      ca: pepites.filter((p) => p.statut === "paye").reduce((s, p) => s + (Number(p.tarif) || 0), 0),
    };
  }, [pepites]);

  const liste = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return pepites
      .filter((p) => filtre === "tous" || p.statut === filtre)
      .filter((p) => !ql || (p.nom + " " + p.lieu + " " + p.categorie + " " + p.contactNom).toLowerCase().includes(ql))
      .sort((a, b) => {
        const oa = STATUSES.findIndex((s) => s.id === a.statut);
        const ob = STATUSES.findIndex((s) => s.id === b.statut);
        return oa - ob || (a.nom || "").localeCompare(b.nom || "");
      });
  }, [pepites, q, filtre]);

  const Metric = ({ value, label, color }) => (
    <div style={{ flex: 1, textAlign: "center" }}>
      <div style={{ fontFamily: F.serif, fontSize: 25, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: F.sans, fontSize: 11, color: C.mousse, marginTop: 4, fontWeight: 600 }}>{label}</div>
    </div>
  );

  return (
    <div>
      {/* synthèse */}
      <div style={{
        background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 16,
        padding: "16px 12px", display: "flex", gap: 4, marginBottom: 16,
      }}>
        <Metric value={stats.idees} label="Idées" color={C.mousse} />
        <div style={{ width: 1, background: C.ligne }} />
        <Metric value={stats.cours} label="En cours" color={C.ocre} />
        <div style={{ width: 1, background: C.ligne }} />
        <Metric value={stats.publiees} label="Publiées" color={C.rouge} />
        <div style={{ width: 1, background: C.ligne }} />
        <Metric value={euros(stats.ca) || "0 €"} label="Encaissé" color={C.basque} />
      </div>

      {/* recherche + ajout */}
      <div style={{ display: "flex", gap: 9, marginBottom: 12 }}>
        <div style={{ flex: 1, position: "relative" }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 13, color: C.mousse }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une pépite…"
            style={{ ...inputStyle, paddingLeft: 36 }} />
        </div>
        <Btn onClick={onAdd}><Plus size={17} /> Ajouter</Btn>
      </div>

      {/* filtres par étape */}
      <div style={{ display: "flex", gap: 7, overflowX: "auto", paddingBottom: 6, marginBottom: 14, WebkitOverflowScrolling: "touch" }}>
        {[{ id: "tous", court: "Toutes" }, ...STATUSES].map((s) => {
          const active = filtre === s.id;
          const n = s.id === "tous" ? pepites.length : pepites.filter((p) => p.statut === s.id).length;
          const col = s.id === "tous" ? C.basque : stById(s.id).color;
          return (
            <button key={s.id} onClick={() => setFiltre(s.id)} style={{
              flexShrink: 0, fontFamily: F.sans, fontSize: 13, fontWeight: 600, cursor: "pointer",
              padding: "7px 13px", borderRadius: 20, whiteSpace: "nowrap",
              border: `1px solid ${active ? col : C.ligne}`,
              background: active ? col : "#FFF", color: active ? "#FFF" : C.encre,
            }}>
              {s.court}{n > 0 && <span style={{ opacity: 0.7, marginLeft: 5 }}>{n}</span>}
            </button>
          );
        })}
      </div>

      {/* liste */}
      {liste.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 20px", color: C.mousse }}>
          <Eye size={34} style={{ opacity: 0.5 }} />
          <div style={{ fontFamily: F.serif, fontSize: 19, color: C.basque, marginTop: 12 }}>
            {pepites.length === 0 ? "L'œil n'a encore rien repéré" : "Aucune pépite ici"}
          </div>
          <div style={{ fontSize: 13.5, marginTop: 6, maxWidth: 280, marginLeft: "auto", marginRight: "auto" }}>
            {pepites.length === 0
              ? "Ajoute ta première pépite pour lancer le suivi."
              : "Change de filtre ou ajuste ta recherche."}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {liste.map((p) => <PepiteCard key={p.id} p={p} onOpen={onOpen} />)}
        </div>
      )}

      {pepites.length > 0 && (
        <div style={{ textAlign: "center", marginTop: 22 }}>
          <button onClick={onExport} style={{
            background: "none", border: "none", cursor: "pointer", color: C.mousse,
            fontFamily: F.sans, fontSize: 12.5, fontWeight: 600,
            display: "inline-flex", alignItems: "center", gap: 6,
          }}><Download size={14} /> Exporter la base (.json)</button>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────  Générateur de légendes  ───────────────────────── */
const SYS_PROMPT = `Tu es la plume de L'Œil Basque, un média local indépendant du Pays Basque fondé par Léa et Valentin. Chaque semaine, L'Œil Basque part à la rencontre des créateurs, artisans, producteurs et adresses authentiques du territoire — des pépites souvent invisibles — pour leur offrir de la visibilité.

Style et ton :
- Chaleureux, sincère, jamais publicitaire. On partage un coup de cœur, on ne vend pas.
- Ancré dans le territoire : le Pays Basque, ses gens, leurs savoir-faire.
- Tutoiement de la communauté, phrases courtes, du rythme.
- Emojis sobres et bien choisis (2 à 4 maximum), jamais en rafale.
- On termine par une invitation douce à aller découvrir, puis les infos pratiques si elles sont fournies.

Pour la pépite décrite, tu écris trois choses :
1. "instagram" : une légende Instagram complète — une accroche qui donne envie, 2 à 4 courts paragraphes, des sauts de ligne, et les infos pratiques à la fin si fournies.
2. "tiktok" : une version courte et punchy pour TikTok (1 à 3 phrases, accroche forte).
3. "hashtags" : une seule ligne de 8 à 15 hashtags pertinents, mêlant #LoeilBasque #PaysBasque, la catégorie et le lieu si fourni.

Réponds UNIQUEMENT avec un objet JSON valide, sans aucun texte autour, sans backticks, exactement à ce format :
{"instagram": "...", "tiktok": "...", "hashtags": "..."}
Encode les retours à la ligne par \\n à l'intérieur des chaînes.`;

function ResultBlock({ titre, texte, mono }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    const tmp = document.createElement("textarea");
    tmp.value = texte; document.body.appendChild(tmp); tmp.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(tmp);
    setCopied(true); setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "14px 15px", marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 9 }}>
        <Eyebrow>{titre}</Eyebrow>
        <button onClick={copy} style={{
          background: copied ? C.basque : "rgba(46,74,58,0.08)", color: copied ? "#FFF" : C.basque,
          border: "none", borderRadius: 8, cursor: "pointer", fontFamily: F.sans,
          fontSize: 12, fontWeight: 700, padding: "5px 10px",
          display: "inline-flex", alignItems: "center", gap: 5,
        }}>{copied ? <><Check size={13} /> Copié</> : <><Copy size={13} /> Copier</>}</button>
      </div>
      <div style={{
        fontFamily: mono ? F.sans : F.sans, fontSize: mono ? 13 : 14.5, color: C.encre,
        whiteSpace: "pre-wrap", lineHeight: 1.55, wordBreak: "break-word",
        ...(mono ? { color: C.vert2 } : {}),
      }}>{texte}</div>
    </div>
  );
}

function Legendes({ prefill, onConsumePrefill }) {
  const [nom, setNom] = useState("");
  const [categorie, setCategorie] = useState("Restaurant");
  const [points, setPoints] = useState("");
  const [ambiance, setAmbiance] = useState("Authentique");
  const [infos, setInfos] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState(null);

  useEffect(() => {
    if (prefill) {
      setNom(prefill.nom || "");
      setCategorie(prefill.categorie || "Restaurant");
      const infosParts = [prefill.lieu, prefill.datePublication ? "Sortie mardi " + fmtDate(prefill.datePublication) : ""].filter(Boolean);
      setInfos(infosParts.join(" · "));
      if (prefill.notes) setPoints(prefill.notes);
      setRes(null); setErr("");
      onConsumePrefill && onConsumePrefill();
    }
  }, [prefill]);

  async function generer() {
    if (!nom.trim() && !points.trim()) { setErr("Donne au moins le nom de la pépite ou ce que tu as aimé."); return; }
    setLoading(true); setErr(""); setRes(null);
    const userMsg =
      `Pépite : ${nom || "(non précisé)"}\n` +
      `Type : ${categorie}\n` +
      `Ce qu'on a aimé / points forts : ${points || "(à toi de trouver l'angle juste)"}\n` +
      `Ambiance souhaitée : ${ambiance}\n` +
      `Infos pratiques : ${infos || "(aucune)"}`;
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: SYS_PROMPT,
          messages: [{ role: "user", content: userMsg }],
        }),
      });
      const data = await r.json();
      const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
      let parsed;
      try { parsed = JSON.parse(clean); }
      catch (e) { parsed = { instagram: clean || "L'œil a eu un trou. Réessaie dans un instant.", tiktok: "", hashtags: "" }; }
      setRes(parsed);
    } catch (e) {
      setErr("La connexion a échoué. Vérifie ta connexion et réessaie.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Eyebrow>L'atelier d'écriture</Eyebrow>
        <p style={{ fontFamily: F.sans, fontSize: 13.5, color: C.mousse, margin: "8px 0 0", lineHeight: 1.5 }}>
          Remplis l'essentiel, l'œil rédige tes légendes dans le ton de L'Œil Basque. À relire et ajuster avant de publier.
        </p>
      </div>

      <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 16, padding: "16px 16px 8px" }}>
        <Field label="Nom de la pépite"><TInput value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex : L'Atelier du Cuir, Espelette" /></Field>
        <Field label="Catégorie"><Sel value={categorie} onChange={(e) => setCategorie(e.target.value)} options={CATS} /></Field>
        <Field label="Ce qu'on a aimé / l'angle">
          <TArea value={points} onChange={(e) => setPoints(e.target.value)} placeholder="Le détail qui rend cette adresse unique : le savoir-faire, l'histoire, l'accueil, un produit phare…" />
        </Field>
        <Field label="Ambiance">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {AMBIANCES.map((a) => {
              const active = ambiance === a;
              return (
                <button key={a} onClick={() => setAmbiance(a)} style={{
                  fontFamily: F.sans, fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                  padding: "7px 12px", borderRadius: 20,
                  border: `1px solid ${active ? C.basque : C.ligne}`,
                  background: active ? C.basque : "#FFF", color: active ? "#FFF" : C.encre,
                }}>{a}</button>
              );
            })}
          </div>
        </Field>
        <Field label="Infos pratiques (optionnel)"><TInput value={infos} onChange={(e) => setInfos(e.target.value)} placeholder="Adresse, horaires, jour de sortie…" /></Field>
        <div style={{ paddingBottom: 8 }}>
          <Btn onClick={generer} disabled={loading} style={{ width: "100%" }}>
            {loading ? <><Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} /> L'œil réfléchit…</> : <><Sparkles size={17} /> Rédiger les légendes</>}
          </Btn>
        </div>
      </div>

      {err && (
        <div style={{ marginTop: 14, background: "rgba(178,58,46,0.08)", border: `1px solid rgba(178,58,46,0.25)`, borderRadius: 12, padding: "12px 14px", fontFamily: F.sans, fontSize: 13.5, color: C.rougeF }}>
          {err}
        </div>
      )}

      {res && (
        <div style={{ marginTop: 18 }}>
          <ResultBlock titre="Légende Instagram" texte={res.instagram} />
          {res.tiktok ? <ResultBlock titre="Version TikTok" texte={res.tiktok} /> : null}
          {res.hashtags ? <ResultBlock titre="Hashtags" texte={res.hashtags} mono /> : null}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────  Repérage (recherche IA)  ───────────────────────── */
const REPERAGE_SYS = `Tu es l'éclaireur de L'Œil Basque, un média local indépendant du Pays Basque qui met en lumière chaque semaine des créateurs, artisans, producteurs et adresses authentiques du territoire — des pépites souvent invisibles.

Ta mission : proposer de NOUVELLES pépites à découvrir, réelles et actuelles, situées au Pays Basque (côté français sauf indication contraire), parfaitement dans la lignée éditoriale de L'Œil Basque : authentique, locale, humaine, loin des circuits touristiques de masse.

Utilise l'outil de recherche web pour trouver des lieux et des personnes qui existent vraiment (ateliers, fermes, restaurants, boutiques, créateurs…). Privilégie les pépites discrètes plutôt que les grandes enseignes connues de tous.

On te donnera la liste des pépites déjà repérées ou contactées par L'Œil Basque : NE LES REPROPOSE JAMAIS, mais sers-t'en pour saisir le goût éditorial et rester dans la même veine.

Pour chaque suggestion, donne :
- "nom" : le nom réel de la pépite ;
- "categorie" : une seule parmi Restaurant, Artisan, Producteur, Créateur, Boutique, Lieu, Autre ;
- "lieu" : la commune ou le secteur ;
- "pourquoi" : UNE phrase courte expliquant pourquoi elle colle à la ligne de L'Œil Basque ;
- "source" : une URL où en savoir plus si tu en as une, sinon "".

Réponds UNIQUEMENT avec un objet JSON valide, sans aucun texte autour ni backticks, exactement à ce format :
{"suggestions": [{"nom": "...", "categorie": "...", "lieu": "...", "pourquoi": "...", "source": "..."}]}`;

function SuggestionCard({ s, etat, onAdopter }) {
  return (
    <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "13px 15px", marginBottom: 10 }}>
      <div style={{ display: "flex", gap: 9, minWidth: 0 }}>
        <span style={{ fontSize: 19, flexShrink: 0 }}>{CAT_EMOJI[s.categorie] || "✨"}</span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: F.serif, fontSize: 17, fontWeight: 600, color: C.encre, lineHeight: 1.2 }}>{s.nom}</div>
          <div style={{ fontSize: 12, color: C.mousse, marginTop: 2, display: "flex", gap: 9, flexWrap: "wrap" }}>
            <span>{s.categorie}</span>
            {s.lieu && <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><MapPin size={12} /> {s.lieu}</span>}
          </div>
        </div>
      </div>
      {s.pourquoi && <p style={{ fontFamily: F.sans, fontSize: 13.5, color: C.encre, lineHeight: 1.5, margin: "10px 0 0" }}>{s.pourquoi}</p>}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
        {s.source ? (
          <a href={s.source} target="_blank" rel="noopener noreferrer" style={{ fontFamily: F.sans, fontSize: 12.5, fontWeight: 600, color: C.vert2, display: "inline-flex", alignItems: "center", gap: 5, textDecoration: "none" }}>
            <ExternalLink size={13} /> En savoir plus
          </a>
        ) : <span />}
        {etat === "ajoutee" ? (
          <span style={{ fontFamily: F.sans, fontSize: 12.5, fontWeight: 700, color: C.basque, display: "inline-flex", alignItems: "center", gap: 5 }}><Check size={15} /> Ajoutée aux idées</span>
        ) : etat === "existante" ? (
          <span style={{ fontFamily: F.sans, fontSize: 12.5, fontWeight: 700, color: C.mousse, display: "inline-flex", alignItems: "center", gap: 5 }}><Check size={15} /> Déjà dans tes pépites</span>
        ) : (
          <Btn small variant="soft" onClick={onAdopter}><Plus size={15} /> Ajouter aux idées</Btn>
        )}
      </div>
    </div>
  );
}

function Reperage({ pepites, onAdopter }) {
  const [categorie, setCategorie] = useState("Tout");
  const [zone, setZone] = useState("Pays Basque");
  const [brief, setBrief] = useState("Savoir-faire artisanal, circuits courts, producteurs et créateurs locaux, adresses authentiques et humaines, hors des sentiers touristiques.");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [sugs, setSugs] = useState(null);
  const [adoptes, setAdoptes] = useState(() => new Set());

  const existing = useMemo(() => new Set(pepites.map((p) => (p.nom || "").trim().toLowerCase())), [pepites]);

  async function chercher() {
    setLoading(true); setErr(""); setSugs(null); setAdoptes(new Set());
    const deja = pepites.map((p) => `- ${p.nom}${p.categorie ? " (" + p.categorie + (p.lieu ? ", " + p.lieu : "") + ")" : ""}`).join("\n");
    const userMsg =
      `Type recherché : ${categorie === "Tout" ? "tous types de pépites" : categorie}\n` +
      `Secteur / zone : ${zone || "tout le Pays Basque"}\n` +
      `Précisions sur la lignée éditoriale : ${brief}\n` +
      `Nombre de suggestions souhaitées : ${count}\n\n` +
      `Pépites déjà repérées ou contactées (à NE PAS reproposer) :\n${deja || "(aucune pour l'instant)"}`;
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: REPERAGE_SYS,
          messages: [{ role: "user", content: userMsg }],
          tools: [{ type: "web_search_20250305", name: "web_search" }],
        }),
      });
      const data = await r.json();
      const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
      let parsed = null;
      try { parsed = JSON.parse(clean); } catch (e) { parsed = null; }
      const list = parsed && Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
      setSugs(list);
      if (list.length === 0) setErr("L'œil n'a rien rapporté cette fois. Reformule ta zone ou tes précisions, puis relance.");
    } catch (e) {
      setErr("La recherche a échoué. Vérifie ta connexion et réessaie.");
    } finally {
      setLoading(false);
    }
  }

  const adopter = (s, idx) => { onAdopter(s); setAdoptes((prev) => new Set(prev).add(idx)); };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Eyebrow>Le repérage</Eyebrow>
        <p style={{ fontFamily: F.sans, fontSize: 13.5, color: C.mousse, margin: "8px 0 0", lineHeight: 1.5 }}>
          L'œil scrute le territoire pour toi et propose de nouvelles pépites dans votre lignée — sans jamais reproposer celles que vous avez déjà repérées.
        </p>
      </div>

      <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 16, padding: "16px 16px 8px" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}><Field label="Type"><Sel value={categorie} onChange={(e) => setCategorie(e.target.value)} options={["Tout", ...CATS]} /></Field></div>
          <div style={{ flex: 1 }}><Field label="Secteur"><TInput value={zone} onChange={(e) => setZone(e.target.value)} placeholder="Bayonne, la côte, la Soule…" /></Field></div>
        </div>
        <Field label="Votre lignée éditoriale">
          <TArea value={brief} onChange={(e) => setBrief(e.target.value)} />
        </Field>
        <Field label="Nombre de pistes">
          <div style={{ display: "flex", gap: 7 }}>
            {[3, 5, 8].map((n) => {
              const active = count === n;
              return (
                <button key={n} onClick={() => setCount(n)} style={{
                  flex: 1, fontFamily: F.sans, fontSize: 13.5, fontWeight: 700, cursor: "pointer",
                  padding: "9px 0", borderRadius: 10,
                  border: `1px solid ${active ? C.basque : C.ligne}`,
                  background: active ? C.basque : "#FFF", color: active ? "#FFF" : C.encre,
                }}>{n}</button>
              );
            })}
          </div>
        </Field>
        <div style={{ paddingBottom: 8 }}>
          <Btn onClick={chercher} disabled={loading} style={{ width: "100%" }}>
            {loading ? <><Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} /> L'œil scrute le territoire…</> : <><Compass size={17} /> Lancer le repérage</>}
          </Btn>
        </div>
      </div>

      {loading && (
        <p style={{ textAlign: "center", fontFamily: F.sans, fontSize: 12.5, color: C.mousse, marginTop: 12 }}>
          La recherche web peut prendre quelques secondes.
        </p>
      )}

      {err && !loading && (
        <div style={{ marginTop: 14, background: "rgba(178,58,46,0.08)", border: `1px solid rgba(178,58,46,0.25)`, borderRadius: 12, padding: "12px 14px", fontFamily: F.sans, fontSize: 13.5, color: C.rougeF }}>
          {err}
        </div>
      )}

      {sugs && sugs.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <Eyebrow>{sugs.length} {sugs.length > 1 ? "pistes repérées" : "piste repérée"}</Eyebrow>
          <div style={{ height: 12 }} />
          {sugs.map((s, i) => {
            const etat = adoptes.has(i) ? "ajoutee" : existing.has((s.nom || "").trim().toLowerCase()) ? "existante" : "neuf";
            return <SuggestionCard key={i} s={s} etat={etat} onAdopter={() => adopter(s, i)} />;
          })}
          <p style={{ fontFamily: F.sans, fontSize: 12, color: C.mousse, lineHeight: 1.5, marginTop: 6, textAlign: "center" }}>
            Pistes générées par l'IA à partir du web — vérifie l'adresse et les coordonnées avant de contacter.
          </p>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────  Futures pépites (vivier)  ───────────────────────── */
function FuturesCard({ p, onOpen, onPromote, onDelete }) {
  return (
    <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "13px 15px", marginBottom: 10 }}>
      <div onClick={() => onOpen(p)} role="button" tabIndex={0} style={{ cursor: "pointer" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
          <span style={{ fontSize: 19, flexShrink: 0 }}>{CAT_EMOJI[p.categorie] || "✨"}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: F.serif, fontSize: 17, fontWeight: 600, color: C.encre, lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nom || "Sans nom"}</div>
            <div style={{ fontSize: 12, color: C.mousse, marginTop: 1, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span>{p.categorie}</span>
              {p.lieu && <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><MapPin size={12} /> {p.lieu}</span>}
            </div>
          </div>
        </div>
        {p.notes && <p style={{ fontFamily: F.sans, fontSize: 13, color: C.mousse, lineHeight: 1.5, margin: "9px 0 0", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.notes}</p>}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center" }}>
        <Btn small variant="green" onClick={() => onPromote(p.id)} style={{ flex: 1 }}><ChevronRight size={15} /> Lancer le suivi</Btn>
        <button onClick={() => { if (window.confirm("Supprimer cette idée ?")) onDelete(p.id); }}
          style={{ background: "rgba(178,58,46,0.08)", border: "none", borderRadius: 10, cursor: "pointer", color: C.rouge, padding: "9px 11px", display: "inline-flex", alignItems: "center" }}>
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}

function Futures({ pepites, onOpen, onQuickAdd, onPromote, onDelete, onAdopter }) {
  const [note, setNote] = useState("");
  const [radar, setRadar] = useState(false);
  const [explore, setExplore] = useState(false);
  const idees = useMemo(() => pepites.filter((p) => p.statut === "idee").sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)), [pepites]);

  const ajouter = () => { const v = note.trim(); if (!v) return; onQuickAdd(v); setNote(""); };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Eyebrow>Futures pépites</Eyebrow>
        <p style={{ fontFamily: F.sans, fontSize: 13.5, color: C.mousse, margin: "8px 0 0", lineHeight: 1.5 }}>
          Ton vivier d'idées. Note tout ce que tu repères, garde-le au chaud, et lance le suivi quand c'est le bon moment.
        </p>
      </div>

      {/* capture rapide */}
      <div style={{ display: "flex", gap: 9, marginBottom: 18 }}>
        <input value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") ajouter(); }}
          placeholder="Note une idée de pépite…" style={{ ...inputStyle, flex: 1 }} />
        <Btn onClick={ajouter}><Plus size={17} /> Noter</Btn>
      </div>

      {/* vivier */}
      {idees.length === 0 ? (
        <div style={{ textAlign: "center", padding: "36px 20px", color: C.mousse }}>
          <Lightbulb size={32} style={{ opacity: 0.5 }} />
          <div style={{ fontFamily: F.serif, fontSize: 18, color: C.basque, marginTop: 10 }}>Le vivier est vide</div>
          <div style={{ fontSize: 13.5, marginTop: 6, maxWidth: 300, marginLeft: "auto", marginRight: "auto" }}>
            Note une pépite ci-dessus, ou laisse l'œil en dénicher pour toi juste en dessous.
          </div>
        </div>
      ) : (
        <>
          <Eyebrow>{idees.length} {idees.length > 1 ? "idées en attente" : "idée en attente"}</Eyebrow>
          <div style={{ height: 10 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {idees.map((p) => <FuturesCard key={p.id} p={p} onOpen={onOpen} onPromote={onPromote} onDelete={onDelete} />)}
          </div>
        </>
      )}

      {/* radar de repérage */}
      <div style={{ marginTop: 24 }}>
        <button onClick={() => setRadar(!radar)} style={{
          width: "100%", cursor: "pointer", fontFamily: F.sans, fontSize: 14, fontWeight: 700,
          padding: "13px 16px", borderRadius: 13, border: `1px dashed ${C.mousse}`,
          background: radar ? "rgba(46,74,58,0.05)" : C.papier, color: C.basque,
          display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          <Compass size={17} /> {radar ? "Masquer le repérage" : "Laisse l'œil trouver des pépites"}
        </button>
        {radar && (
          <div style={{ marginTop: 16, paddingTop: 18, borderTop: `1px solid ${C.ligne}` }}>
            <Reperage pepites={pepites} onAdopter={onAdopter} />
          </div>
        )}
      </div>

      {/* exploration du territoire */}
      <div style={{ marginTop: 12 }}>
        <button onClick={() => setExplore(!explore)} style={{
          width: "100%", cursor: "pointer", fontFamily: F.sans, fontSize: 14, fontWeight: 700,
          padding: "13px 16px", borderRadius: 13, border: `1px dashed ${C.mousse}`,
          background: explore ? "rgba(46,74,58,0.05)" : C.papier, color: C.basque,
          display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          <Mountain size={17} /> {explore ? "Masquer l'exploration" : "Explorer une zone délaissée"}
        </button>
        {explore && (
          <div style={{ marginTop: 16, paddingTop: 18, borderTop: `1px solid ${C.ligne}` }}>
            <Exploration pepites={pepites} onAdopter={onAdopter} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────  Archives (déjà faites)  ───────────────────────── */
function ArchiveCard({ p, onOpen }) {
  return (
    <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "13px 15px", marginBottom: 10 }}>
      <div onClick={() => onOpen(p)} role="button" tabIndex={0} style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 9, minWidth: 0 }}>
          <span style={{ fontSize: 19, flexShrink: 0 }}>{CAT_EMOJI[p.categorie] || "✨"}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: F.serif, fontSize: 17, fontWeight: 600, color: C.encre, lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nom || "Sans nom"}</div>
            <div style={{ fontSize: 12, color: C.mousse, marginTop: 2, display: "flex", gap: 9, flexWrap: "wrap" }}>
              <span>{p.categorie}</span>
              {p.lieu && <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><MapPin size={12} /> {p.lieu}</span>}
            </div>
          </div>
        </div>
        <StatusBadge id={p.statut} filled={p.statut === "paye"} />
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 11, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 13, color: C.mousse, fontSize: 12.5, flexWrap: "wrap" }}>
          {p.datePublication && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Calendar size={13} /> {fmtDate(p.datePublication)}</span>}
          {p.tarif && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Euro size={13} /> {euros(p.tarif)}</span>}
        </div>
        {p.lienPost && (
          <a href={p.lienPost} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
            style={{ fontFamily: F.sans, fontSize: 12.5, fontWeight: 600, color: C.vert2, display: "inline-flex", alignItems: "center", gap: 5, textDecoration: "none" }}>
            <ExternalLink size={13} /> Voir le post
          </a>
        )}
      </div>
    </div>
  );
}

function Archives({ pepites, onOpen }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Toutes");
  const [tri, setTri] = useState("recent");

  const faites = useMemo(() => pepites.filter((p) => ["publie", "paye"].includes(p.statut)), [pepites]);
  const stats = useMemo(() => {
    const y = new Date().getFullYear();
    const annee = faites.filter((p) => p.datePublication && new Date(p.datePublication).getFullYear() === y).length;
    return { total: faites.length, annee, y };
  }, [faites]);
  const catsPresentes = useMemo(() => ["Toutes", ...CATS.filter((c) => faites.some((p) => p.categorie === c))], [faites]);
  const liste = useMemo(() => {
    const ql = q.trim().toLowerCase();
    let l = faites
      .filter((p) => cat === "Toutes" || p.categorie === cat)
      .filter((p) => !ql || (p.nom + " " + p.lieu + " " + p.categorie + " " + (p.notes || "")).toLowerCase().includes(ql));
    l = [...l].sort((a, b) => tri === "az"
      ? (a.nom || "").localeCompare(b.nom || "")
      : new Date(b.datePublication || 0) - new Date(a.datePublication || 0));
    return l;
  }, [faites, q, cat, tri]);

  const Metric = ({ value, label, color }) => (
    <div style={{ flex: 1, textAlign: "center" }}>
      <div style={{ fontFamily: F.serif, fontSize: 25, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: F.sans, fontSize: 11, color: C.mousse, marginTop: 4, fontWeight: 600 }}>{label}</div>
    </div>
  );
  const chip = { fontFamily: F.sans, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: "7px 13px", borderRadius: 20, whiteSpace: "nowrap", flexShrink: 0 };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Eyebrow>Déjà faites</Eyebrow>
        <p style={{ fontFamily: F.sans, fontSize: 13.5, color: C.mousse, margin: "8px 0 0", lineHeight: 1.5 }}>
          Ta mémoire éditoriale : tout ce que L'Œil a déjà mis en lumière. Pour ne pas te répéter — et pour t'inspirer de ce qui a marché.
        </p>
      </div>

      {faites.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 20px", color: C.mousse }}>
          <Archive size={32} style={{ opacity: 0.5 }} />
          <div style={{ fontFamily: F.serif, fontSize: 19, color: C.basque, marginTop: 12 }}>Les archives sont vides</div>
          <div style={{ fontSize: 13.5, marginTop: 6, maxWidth: 300, marginLeft: "auto", marginRight: "auto" }}>
            Dès qu'une pépite passe en « Publié », elle vient se ranger ici.
          </div>
        </div>
      ) : (
        <>
          <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 16, padding: "16px 12px", display: "flex", gap: 4, marginBottom: 16 }}>
            <Metric value={stats.total} label="Publiées" color={C.rouge} />
            <div style={{ width: 1, background: C.ligne }} />
            <Metric value={stats.annee} label={"En " + stats.y} color={C.basque} />
          </div>

          <div style={{ position: "relative", marginBottom: 12 }}>
            <Search size={16} style={{ position: "absolute", left: 12, top: 13, color: C.mousse }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher dans les archives…" style={{ ...inputStyle, paddingLeft: 36 }} />
          </div>

          <div style={{ display: "flex", gap: 7, overflowX: "auto", paddingBottom: 6, marginBottom: 8 }}>
            {catsPresentes.map((c) => {
              const active = cat === c;
              const n = c === "Toutes" ? faites.length : faites.filter((p) => p.categorie === c).length;
              return (
                <button key={c} onClick={() => setCat(c)} style={{ ...chip, border: `1px solid ${active ? C.basque : C.ligne}`, background: active ? C.basque : "#FFF", color: active ? "#FFF" : C.encre }}>
                  {c}{n > 0 && <span style={{ opacity: 0.7, marginLeft: 5 }}>{n}</span>}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
            <div style={{ display: "inline-flex", border: `1px solid ${C.ligne}`, borderRadius: 10, overflow: "hidden" }}>
              {[["recent", "Récentes"], ["az", "A → Z"]].map(([id, lab]) => {
                const active = tri === id;
                return (
                  <button key={id} onClick={() => setTri(id)} style={{ fontFamily: F.sans, fontSize: 12.5, fontWeight: 600, cursor: "pointer", padding: "6px 13px", border: "none", background: active ? C.basque : "#FFF", color: active ? "#FFF" : C.mousse }}>{lab}</button>
                );
              })}
            </div>
          </div>

          {liste.length === 0 ? (
            <p style={{ textAlign: "center", color: C.mousse, fontFamily: F.sans, fontSize: 13.5, padding: "24px 0" }}>Aucune pépite ne correspond.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {liste.map((p) => <ArchiveCard key={p.id} p={p} onOpen={onOpen} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ─────────────────────────  Trame de tournage (IA + web)  ───────────────────────── */
const TRAME_SYS = `Tu es le chef opérateur de L'Œil Basque, un média local du Pays Basque qui réalise chaque semaine un court portrait vidéo (format reel) d'un lieu, d'un artisan, d'un producteur ou d'un créateur du territoire.

On te donne un lieu à filmer. Utilise l'outil de recherche web pour découvrir ce qui le caractérise : son activité, son cadre, son histoire, ses produits, son ambiance. À partir de ça, tu prépares la trame de tournage.

Si tu ne trouves rien de fiable sur le web, dis-le clairement dans "apercu" et propose tout de même des plans adaptés au type de lieu — l'équipe complétera.

Tu fournis :
- "apercu" : 1 à 2 phrases résumant ce que tu as appris du lieu (ou indiquant que tu as trouvé peu d'informations) ;
- "angle" : en une phrase, l'angle éditorial le plus juste pour ce portrait, dans l'esprit de L'Œil Basque (authentique, humain, sensoriel) ;
- "plans" : une liste de 6 à 9 idées de plans / séquences concrètes à filmer (gestes, détails, matière, ambiance, B-roll), chacune en une ligne courte et actionnable ;
- "questions" : une liste de 3 à 5 questions à poser pour faire parler la personne avec sincérité.

Réponds UNIQUEMENT avec un objet JSON valide, sans aucun texte autour ni backticks, exactement à ce format :
{"apercu": "...", "angle": "...", "plans": ["...", "..."], "questions": ["...", "..."]}`;

function ListeBlock({ titre, items, num }) {
  return (
    <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "14px 15px", marginBottom: 12 }}>
      <Eyebrow>{titre}</Eyebrow>
      <div style={{ height: 10 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <span style={{ flexShrink: 0, fontFamily: F.serif, fontWeight: 700, color: C.rouge, fontSize: 14, minWidth: 18, textAlign: "right" }}>{num ? (i + 1) + "." : "—"}</span>
            <span style={{ fontFamily: F.sans, fontSize: 14.5, color: C.encre, lineHeight: 1.5 }}>{it}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Trame({ prefill, onConsumePrefill }) {
  const [nom, setNom] = useState("");
  const [lieu, setLieu] = useState("");
  const [categorie, setCategorie] = useState("Restaurant");
  const [manuel, setManuel] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefill) {
      setNom(prefill.nom || "");
      setLieu(prefill.lieu || "");
      setCategorie(prefill.categorie || "Restaurant");
      setManuel(prefill.notes || "");
      setRes(null); setErr("");
      onConsumePrefill && onConsumePrefill();
    }
  }, [prefill]);

  async function preparer() {
    if (!nom.trim()) { setErr("Donne au moins le nom du lieu à filmer."); return; }
    setLoading(true); setErr(""); setRes(null);
    const userMsg =
      `Lieu à filmer : ${nom}\n` +
      (lieu ? `Commune / secteur : ${lieu}\n` : "") +
      `Type : ${categorie}\n` +
      (manuel ? `Ce que l'équipe sait déjà du lieu (à prendre en compte en priorité) : ${manuel}` : "");
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: TRAME_SYS,
          messages: [{ role: "user", content: userMsg }],
          tools: [{ type: "web_search_20250305", name: "web_search" }],
        }),
      });
      const data = await r.json();
      const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
      let parsed = null;
      try { parsed = JSON.parse(clean); } catch (e) { parsed = null; }
      if (!parsed) setErr("L'œil n'a pas réussi à structurer la trame. Réessaie dans un instant.");
      else setRes(parsed);
    } catch (e) {
      setErr("La recherche a échoué. Vérifie ta connexion et réessaie.");
    } finally {
      setLoading(false);
    }
  }

  function copierTrame() {
    if (!res) return;
    const txt =
      `TRAME DE TOURNAGE — ${nom}${lieu ? " (" + lieu + ")" : ""}\n\n` +
      (res.apercu ? `Aperçu : ${res.apercu}\n\n` : "") +
      (res.angle ? `Angle : ${res.angle}\n\n` : "") +
      (Array.isArray(res.plans) ? "PLANS À FILMER\n" + res.plans.map((p, i) => `${i + 1}. ${p}`).join("\n") + "\n\n" : "") +
      (Array.isArray(res.questions) ? "QUESTIONS\n" + res.questions.map((q) => `— ${q}`).join("\n") : "");
    const tmp = document.createElement("textarea");
    tmp.value = txt; document.body.appendChild(tmp); tmp.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(tmp);
    setCopied(true); setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Eyebrow>La trame de tournage</Eyebrow>
        <p style={{ fontFamily: F.sans, fontSize: 13.5, color: C.mousse, margin: "8px 0 0", lineHeight: 1.5 }}>
          Donne le nom du lieu : l'œil cherche ce qui existe sur le web et propose des plans à filmer et des questions. S'il ne trouve rien, remplis le champ du bas pour l'aiguiller.
        </p>
      </div>

      <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 16, padding: "16px 16px 8px" }}>
        <Field label="Nom du lieu à filmer"><TInput value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex : Fromagerie Agour, Hélette" /></Field>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}><Field label="Commune / secteur"><TInput value={lieu} onChange={(e) => setLieu(e.target.value)} placeholder="Hélette…" /></Field></div>
          <div style={{ flex: 1 }}><Field label="Type"><Sel value={categorie} onChange={(e) => setCategorie(e.target.value)} options={CATS} /></Field></div>
        </div>
        <Field label="Ce que tu sais du lieu (optionnel — utile si l'IA ne trouve rien)">
          <TArea value={manuel} onChange={(e) => setManuel(e.target.value)} placeholder="Spécialité, histoire, ce qu'on veut montrer, contraintes de tournage…" />
        </Field>
        <div style={{ paddingBottom: 8 }}>
          <Btn onClick={preparer} disabled={loading} style={{ width: "100%" }}>
            {loading ? <><Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} /> L'œil prépare le tournage…</> : <><Clapperboard size={17} /> Préparer le tournage</>}
          </Btn>
        </div>
      </div>

      {loading && <p style={{ textAlign: "center", fontFamily: F.sans, fontSize: 12.5, color: C.mousse, marginTop: 12 }}>La recherche web peut prendre quelques secondes.</p>}

      {err && !loading && (
        <div style={{ marginTop: 14, background: "rgba(178,58,46,0.08)", border: `1px solid rgba(178,58,46,0.25)`, borderRadius: 12, padding: "12px 14px", fontFamily: F.sans, fontSize: 13.5, color: C.rougeF }}>{err}</div>
      )}

      {res && (
        <div style={{ marginTop: 18 }}>
          {res.apercu && (
            <div style={{ background: "rgba(46,74,58,0.06)", border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "13px 15px", marginBottom: 12 }}>
              <Eyebrow>Aperçu du lieu</Eyebrow>
              <p style={{ fontFamily: F.sans, fontSize: 14, color: C.encre, lineHeight: 1.55, margin: "8px 0 0" }}>{res.apercu}</p>
            </div>
          )}
          {res.angle && (
            <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "13px 15px", marginBottom: 12 }}>
              <Eyebrow>Angle</Eyebrow>
              <p style={{ fontFamily: F.serif, fontSize: 16, fontStyle: "italic", color: C.basque, lineHeight: 1.5, margin: "8px 0 0" }}>{res.angle}</p>
            </div>
          )}
          {Array.isArray(res.plans) && res.plans.length > 0 && <ListeBlock titre="Plans à filmer" items={res.plans} num />}
          {Array.isArray(res.questions) && res.questions.length > 0 && <ListeBlock titre="Questions à poser" items={res.questions} />}
          <Btn variant="green" onClick={copierTrame} style={{ width: "100%", marginTop: 2 }}>
            {copied ? <><Check size={16} /> Trame copiée</> : <><Copy size={16} /> Copier toute la trame</>}
          </Btn>
          <p style={{ fontFamily: F.sans, fontSize: 12, color: C.mousse, lineHeight: 1.5, marginTop: 10, textAlign: "center" }}>
            Pistes générées par l'IA à partir du web — à confirmer sur place.
          </p>
        </div>
      )}
    </div>
  );
}

function Atelier({ mode, setMode, prefill, onConsumePrefill }) {
  return (
    <div>
      <div style={{ display: "flex", gap: 6, background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 13, padding: 5, marginBottom: 20 }}>
        {[["trame", "Trame de tournage", Clapperboard], ["legende", "Légendes", PenLine]].map(([id, lab, Ic]) => {
          const active = mode === id;
          return (
            <button key={id} onClick={() => setMode(id)} style={{
              flex: 1, cursor: "pointer", fontFamily: F.sans, fontSize: 13, fontWeight: 700,
              padding: "9px 6px", border: "none", borderRadius: 9, whiteSpace: "nowrap",
              background: active ? C.basque : "transparent", color: active ? C.creme : C.mousse,
              display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
            }}><Ic size={15} /> {lab}</button>
          );
        })}
      </div>
      {mode === "trame"
        ? <Trame prefill={prefill} onConsumePrefill={onConsumePrefill} />
        : <Legendes prefill={prefill} onConsumePrefill={onConsumePrefill} />}
    </div>
  );
}

/* ─────────────────────────  Exploration du territoire (IA + web)  ───────────────────────── */
const EXPLORE_SYS = `Tu es l'éclaireur-géographe de L'Œil Basque, média local du Pays Basque qui met en lumière chaque semaine des créateurs, artisans, producteurs et adresses authentiques du territoire.

L'équipe veut SORTIR DE SES SENTIERS HABITUELS et aller filmer dans des secteurs du Pays Basque où elle est allée peu ou pas du tout.

On te donne :
- la liste des communes/secteurs déjà couverts, avec le nombre de pépites pour chacun ;
- la liste des pépites déjà repérées ou contactées (à ne JAMAIS reproposer) ;
- éventuellement une zone précise à explorer.

Ta mission :
1. Repère les secteurs du Pays Basque (côté français) peu ou pas représentés dans leur couverture — privilégie l'intérieur et les vallées souvent oubliés (Soule, Basse-Navarre, vallée des Aldudes, vallée de la Nive, etc.) plutôt que les zones déjà saturées. Si une zone précise est demandée, concentre-toi dessus.
2. Avec l'outil de recherche web, trouve des pépites réelles et actuelles à y découvrir, dans la lignée de L'Œil Basque (authentique, locale, humaine, hors tourisme de masse).

Pour chaque suggestion :
- "nom" : le nom réel de la pépite ;
- "categorie" : une seule parmi Restaurant, Artisan, Producteur, Créateur, Boutique, Lieu, Autre ;
- "lieu" : la commune ou le secteur (la zone à défricher) ;
- "pourquoi" : UNE phrase qui dit pourquoi elle vaut le détour et en quoi ce secteur change de leurs terrains habituels ;
- "source" : une URL si tu en as une, sinon "".

Réponds UNIQUEMENT avec un objet JSON valide, sans aucun texte autour ni backticks, exactement à ce format :
{"suggestions": [{"nom": "...", "categorie": "...", "lieu": "...", "pourquoi": "...", "source": "..."}]}`;

function Exploration({ pepites, onAdopter }) {
  const [zone, setZone] = useState("");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [sugs, setSugs] = useState(null);
  const [adoptes, setAdoptes] = useState(() => new Set());

  const existing = useMemo(() => new Set(pepites.map((p) => (p.nom || "").trim().toLowerCase())), [pepites]);
  const terrains = useMemo(() => {
    const m = {};
    pepites.forEach((p) => { const l = (p.lieu || "").trim(); if (!l) return; const k = l.toLowerCase(); if (!m[k]) m[k] = { nom: l, n: 0 }; m[k].n++; });
    return Object.values(m).sort((a, b) => b.n - a.n);
  }, [pepites]);

  async function explorer() {
    setLoading(true); setErr(""); setSugs(null); setAdoptes(new Set());
    const couv = terrains.length ? terrains.map((t) => `- ${t.nom} : ${t.n}`).join("\n") : "(aucun lieu renseigné pour l'instant)";
    const deja = pepites.map((p) => `- ${p.nom}${p.categorie ? " (" + p.categorie + (p.lieu ? ", " + p.lieu : "") + ")" : ""}`).join("\n");
    const userMsg =
      `Communes / secteurs déjà couverts (avec le nombre de pépites) :\n${couv}\n\n` +
      (zone ? `Zone précise à explorer en priorité : ${zone}\n\n` : "") +
      `Pépites déjà repérées ou contactées (à NE PAS reproposer) :\n${deja || "(aucune)"}\n\n` +
      `Nombre de suggestions souhaitées : ${count}`;
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: EXPLORE_SYS,
          messages: [{ role: "user", content: userMsg }],
          tools: [{ type: "web_search_20250305", name: "web_search" }],
        }),
      });
      const data = await r.json();
      const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
      let parsed = null;
      try { parsed = JSON.parse(clean); } catch (e) { parsed = null; }
      const list = parsed && Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
      setSugs(list);
      if (list.length === 0) setErr("L'œil n'a rien rapporté cette fois. Précise une zone, ou relance.");
    } catch (e) {
      setErr("La recherche a échoué. Vérifie ta connexion et réessaie.");
    } finally {
      setLoading(false);
    }
  }

  const adopter = (s, idx) => { onAdopter(s); setAdoptes((prev) => new Set(prev).add(idx)); };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Eyebrow>Explorer le territoire</Eyebrow>
        <p style={{ fontFamily: F.sans, fontSize: 13.5, color: C.mousse, margin: "8px 0 0", lineHeight: 1.5 }}>
          L'œil regarde où vous êtes déjà allés, puis part dénicher des pépites dans les secteurs que vous laissez de côté.
        </p>
      </div>

      {terrains.length > 0 && (
        <div style={{ background: "rgba(46,74,58,0.05)", border: `1px solid ${C.ligne}`, borderRadius: 14, padding: "13px 15px", marginBottom: 16 }}>
          <div style={{ fontFamily: F.sans, fontSize: 12.5, fontWeight: 700, color: C.basque, marginBottom: 9 }}>Vos terrains</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {terrains.slice(0, 12).map((t, i) => (
              <span key={i} style={{ fontFamily: F.sans, fontSize: 12.5, fontWeight: 600, color: C.encre, background: "#FFF", border: `1px solid ${C.ligne}`, borderRadius: 20, padding: "5px 11px" }}>
                {t.nom} <span style={{ color: C.rouge }}>{t.n}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div style={{ background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 16, padding: "16px 16px 8px" }}>
        <Field label="Zone à explorer (optionnel)">
          <TInput value={zone} onChange={(e) => setZone(e.target.value)} placeholder="Soule, Basse-Navarre, vallée des Aldudes… (vide = l'œil choisit)" />
        </Field>
        <Field label="Nombre de pistes">
          <div style={{ display: "flex", gap: 7 }}>
            {[3, 5, 8].map((n) => {
              const active = count === n;
              return (
                <button key={n} onClick={() => setCount(n)} style={{
                  flex: 1, fontFamily: F.sans, fontSize: 13.5, fontWeight: 700, cursor: "pointer",
                  padding: "9px 0", borderRadius: 10,
                  border: `1px solid ${active ? C.basque : C.ligne}`,
                  background: active ? C.basque : "#FFF", color: active ? "#FFF" : C.encre,
                }}>{n}</button>
              );
            })}
          </div>
        </Field>
        <div style={{ paddingBottom: 8 }}>
          <Btn onClick={explorer} disabled={loading} style={{ width: "100%" }}>
            {loading ? <><Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} /> L'œil explore le territoire…</> : <><Mountain size={17} /> Explorer</>}
          </Btn>
        </div>
      </div>

      {loading && <p style={{ textAlign: "center", fontFamily: F.sans, fontSize: 12.5, color: C.mousse, marginTop: 12 }}>La recherche web peut prendre quelques secondes.</p>}

      {err && !loading && (
        <div style={{ marginTop: 14, background: "rgba(178,58,46,0.08)", border: `1px solid rgba(178,58,46,0.25)`, borderRadius: 12, padding: "12px 14px", fontFamily: F.sans, fontSize: 13.5, color: C.rougeF }}>{err}</div>
      )}

      {sugs && sugs.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <Eyebrow>{sugs.length > 1 ? sugs.length + " pistes à défricher" : "1 piste à défricher"}</Eyebrow>
          <div style={{ height: 12 }} />
          {sugs.map((s, i) => {
            const etat = adoptes.has(i) ? "ajoutee" : existing.has((s.nom || "").trim().toLowerCase()) ? "existante" : "neuf";
            return <SuggestionCard key={i} s={s} etat={etat} onAdopter={() => adopter(s, i)} />;
          })}
          <p style={{ fontFamily: F.sans, fontSize: 12, color: C.mousse, lineHeight: 1.5, marginTop: 6, textAlign: "center" }}>
            Pistes générées par l'IA à partir du web — vérifie l'adresse et les coordonnées avant de contacter.
          </p>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────  App  ───────────────────────── */
export default function AtelierOeilBasque() {
  const [view, setView] = useState("pepites");
  const [pepites, setPepites] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [sheet, setSheet] = useState(null); // {pepite} | {nouveau:true} | null
  const [saved, setSaved] = useState(false);
  const [prefill, setPrefill] = useState(null);
  const [atelierMode, setAtelierMode] = useState("trame");

  useEffect(() => {
    loadPepites().then((arr) => { setPepites(arr); setLoaded(true); });
  }, []);

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 1500); };

  const upsert = (p) => {
    setPepites((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      const next = exists ? prev.map((x) => (x.id === p.id ? p : x)) : [{ ...p, createdAt: Date.now() }, ...prev];
      savePepites(next).then((ok) => ok && flash());
      return next;
    });
    setSheet(null);
  };
  const remove = (id) => {
    setPepites((prev) => { const next = prev.filter((x) => x.id !== id); savePepites(next).then((ok) => ok && flash()); return next; });
    setSheet(null);
  };
  const exporter = () => {
    const blob = new Blob([JSON.stringify(pepites, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "oeil-basque-pepites.json"; a.click();
    URL.revokeObjectURL(url);
  };
  const versTrame = (p) => { setPrefill(p); setAtelierMode("trame"); setSheet(null); setView("atelier"); };
  const versLegende = (p) => { setPrefill(p); setAtelierMode("legende"); setSheet(null); setView("atelier"); };
  const adopter = (sug) => {
    const p = {
      id: uid(), nom: sug.nom || "", categorie: CATS.includes(sug.categorie) ? sug.categorie : "Autre",
      statut: "idee", contactNom: "", tel: "", email: "", instagram: "", lieu: sug.lieu || "",
      tarif: "", dateTournage: "", datePublication: "",
      notes: [sug.pourquoi, sug.source].filter(Boolean).join("\n"),
      createdAt: Date.now(),
    };
    setPepites((prev) => { const next = [p, ...prev]; savePepites(next).then((ok) => ok && flash()); return next; });
  };

  const quickIdee = (nom) => {
    const p = { id: uid(), nom, categorie: "Autre", statut: "idee", contactNom: "", tel: "", email: "", instagram: "", lieu: "", tarif: "", dateTournage: "", datePublication: "", notes: "", createdAt: Date.now() };
    setPepites((prev) => { const next = [p, ...prev]; savePepites(next).then((ok) => ok && flash()); return next; });
  };
  const promouvoir = (id) => {
    setPepites((prev) => { const next = prev.map((x) => (x.id === id ? { ...x, statut: "contacte" } : x)); savePepites(next).then((ok) => ok && flash()); return next; });
  };

  const Tab = ({ id, icon: Icon, label }) => {
    const active = view === id;
    return (
      <button onClick={() => setView(id)} style={{
        flex: 1, minWidth: 0, cursor: "pointer", fontFamily: F.sans, fontSize: 12.5, fontWeight: 700,
        padding: "9px 3px", border: "none", borderRadius: 10, whiteSpace: "nowrap",
        overflow: "hidden", textOverflow: "ellipsis",
        background: active ? C.basque : "transparent", color: active ? C.creme : C.mousse,
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5,
        transition: "background .15s",
      }}><Icon size={15} style={{ flexShrink: 0 }} /> {label}</button>
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: C.creme, fontFamily: F.sans, color: C.encre }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} *::-webkit-scrollbar{height:6px}`}</style>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 16px 60px" }}>
        {/* en-tête */}
        <header style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 13, background: C.basque,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <Eye size={24} color={C.creme} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: F.serif, fontSize: 23, fontWeight: 700, color: C.encre, lineHeight: 1 }}>
              L'Œil Basque
            </div>
            <div style={{ fontSize: 11.5, letterSpacing: 1.5, textTransform: "uppercase", color: C.mousse, fontWeight: 700, marginTop: 3 }}>
              L'atelier
            </div>
          </div>
          <div style={{ marginLeft: "auto", minWidth: 64, textAlign: "right" }}>
            {saved && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: C.basque }}>
                <Check size={14} /> Sauvé
              </span>
            )}
          </div>
        </header>

        {/* onglets */}
        <div style={{ display: "flex", gap: 4, background: C.papier, border: `1px solid ${C.ligne}`, borderRadius: 14, padding: 5, marginBottom: 20 }}>
          <Tab id="pepites" icon={Eye} label="Pépites" />
          <Tab id="futures" icon={Lightbulb} label="Idées" />
          <Tab id="archives" icon={Archive} label="Archives" />
          <Tab id="atelier" icon={Sparkles} label="Atelier" />
        </div>

        {/* contenu */}
        {!loaded ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: C.mousse }}>
            <Loader2 size={26} style={{ animation: "spin 1s linear infinite" }} />
            <div style={{ marginTop: 10, fontSize: 13.5 }}>Ouverture de l'atelier…</div>
          </div>
        ) : view === "pepites" ? (
          <Pipeline
            pepites={pepites}
            onOpen={(p) => setSheet({ pepite: p })}
            onAdd={() => setSheet({ nouveau: true })}
            onExport={exporter}
          />
        ) : view === "futures" ? (
          <Futures
            pepites={pepites}
            onOpen={(p) => setSheet({ pepite: p })}
            onQuickAdd={quickIdee}
            onPromote={promouvoir}
            onDelete={remove}
            onAdopter={adopter}
          />
        ) : view === "archives" ? (
          <Archives pepites={pepites} onOpen={(p) => setSheet({ pepite: p })} />
        ) : (
          <Atelier mode={atelierMode} setMode={setAtelierMode} prefill={prefill} onConsumePrefill={() => setPrefill(null)} />
        )}
      </div>

      {sheet && (
        <PepiteSheet
          pepite={sheet.pepite || null}
          onSave={upsert}
          onDelete={remove}
          onClose={() => setSheet(null)}
          onLegende={versLegende}
          onTrame={versTrame}
        />
      )}
    </div>
  );
}
