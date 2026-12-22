import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, relative, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const defaultSource = existsSync(resolve(here, '../10_Reglas/Index.md')) ? resolve(here, '..') : resolve(here, '../Gideon');
const read = path => readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const slug = text => text.toLowerCase().replace(/<[^>]*>/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[^\p{L}\p{N}_ -]/gu, '').trim().replace(/ +/g, '-');
const plain = text => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '').trim();
const skeleton = text => /(?:_esqueleto|\[esqueleto\b|estado\s*:\s*esqueleto)/i.test(text.replace(/\\_/g, '_'));

// The active index is the entry point, not a recursive scan of the repository.
// These files are historical navigation, control material, or narrative only.
const omittedFiles = new Set([
  '10_Reglas/Core_11_Nucleo_del_Sistema_1d100.md',
  '10_Reglas/Dano_Psiquico.md',
  '20_Contenido/Core_19_Milagro_y_Pecado.md',
]);
const sectionRules = {
  '10_Reglas/Core_13_Sistema_de_Magia_y_Energia.md': [
    /^13\.3\.[34]\b/, // Cosmology and the incomplete Paradox subsystem.
    /^13\.[58]\b/, // Removed mechanics.
    /^13\.9\.[1-6]\b/, // Old recipes explicitly pending modular migration.
    /^13\.10\b/, // Sacrifice still explicitly marked as a mechanical skeleton.
  ],
  '20_Contenido/Core_12_Sendas_Mecanicas.md': [
    /^12\.[123567]\b/, // Detailed, newer path modules take precedence over summaries.
    /^12\.11\b/,
  ],
  '20_Contenido/Core_17_Ritos.md': [/^17\.\d/], // Individual rites have incomplete mechanics.
  '20_Contenido/Senda_Sombra/Sombra_01_Habilidades_Insignia.md': [/^Herencia operativa/],
  '20_Contenido/Senda_Arcanista/Arcanista_02_Dotes_de_Senda.md': [
    /^Especializacion Arcana/, /^Catalogo de "Chiches"/,
  ],
  '20_Contenido/Senda_Arcanista/Arcanista_03_Epifanias_y_Artefactos.md': [
    /^Catalogo de Artefactos Arcanos Iniciales/,
  ],
  '20_Contenido/Senda_Arcanista/Arcanista_04_Multiclase_e_Integracion.md': [
    /^Con Elementalista/, /^Con Heraldo/,
  ],
  '20_Contenido/Senda_Valor/Valor_03_Multiclase_e_Integracion.md': [
    /^Ficha Pregenerada/, /^Sinergias de Linaje/, /^Valor \+ Honor/,
  ],
};
const forbiddenHeading = /esqueleto|cuarentena|descartad|eliminad|versiones anteriores|contenido en revision|en revision y adaptacion|contexto narrativo|conexion cosmologica|conexion con (?:alioth|gawain|veritae)|filosofico:|propuesta base|^implicaciones$|con sombra \/ silente/;
const editorialBlock = /modulo (?:extraido literalmente|canonico).*senda|modulo extraido literalmente|separado para revision|canonizado\s*[-–]|actualizacion canonica\s*[-–]|nota de lore|\*\*lore\.|\*\*nota filosofica|\*\*fuente canonica de poder|\*\*nota canonica sobre mirra|\*\*labor imperial|\*\*afinidad natural|\*\*tension metafisica|\*\*integracion practica|\*\*sinergia diplomatica|\*\*que es la magia en kindremor|\*\*naya'il como diosa|definicion canonica de magia|esto resuelve una falencia|formula x a actualizar|vigor deprecado|a nivel narrativo, el hierofante|reformulacion canonica pendiente|pendiente de (?:diseno|redefinir|reformulacion|migracion)|propuesta de hechizos|alcance del desarrollo inicial|nota de gestion|propuesta.*no es un hechizo disponible/;

function parseTree(text) {
  const root = { level: 0, title: '', lines: [], children: [] };
  const stack = [root];
  let fence = false;
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) fence = !fence;
    const match = !fence && line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (!match) { stack.at(-1).lines.push(line); continue; }
    const node = { level: match[1].length, title: match[2], lines: [], children: [] };
    while (stack.at(-1).level >= node.level) stack.pop();
    stack.at(-1).children.push(node);
    stack.push(node);
  }
  return root;
}

// Keep complete paragraphs and complete list entries. Removing just the marker
// would publish an unfinished rule as though its missing parameters were defined.
export function filterMarkdown(text, source, excluded = []) {
  // Archived HTML disclosures may contain their own Markdown headings. Remove
  // the entire disclosure before parsing so none of its old formulas survive.
  text = text.replace(/<details\b[^>]*>[\s\S]*?<\/details>/gi, block => {
    if (/historico|sin vigencia|anterior|esqueleto|cuarentena/.test(normalize(block))) {
      excluded.push({ source, reason: 'archivo-historico', title: plain(block.match(/<summary>(.*?)<\/summary>/s)?.[1] ?? 'details') });
      return '';
    }
    return block;
  });
  const tree = parseTree(text);
  const note = (reason, title) => excluded.push({ source, reason, title: plain(title).slice(0, 180) });
  function cleanLines(lines) {
    const units = [];
    let block = [];
    const flush = () => { if (block.length) units.push(block.join('\n')); block = []; };
    for (const line of lines) {
      if (!line.trim()) { flush(); continue; }
      // Table rows and sibling list items are independently filterable, while
      // continuation lines and nested lists belong to the preceding item.
      if (/^\s*\|/.test(line) || /^[-*+]\s|^\d+\.\s/.test(line)) flush();
      block.push(line);
      if (/^\s*\|/.test(line)) flush();
    }
    flush();
    const result = [];
    for (const unit of units) {
      const n = normalize(unit);
      if (source.endsWith('Core_13_Sistema_de_Magia_y_Energia.md') && /los \*\*niveles de conjuro de m/.test(n)) {
        note('recetas-historicas', unit); continue;
      }
      if (/^>\s*\*[^*]/.test(unit) && !/^>\s*\*(?:ejemplo|nota)/i.test(unit)) {
        note('prosa-narrativa', unit); continue;
      }
      const linkOnly = /^\s*(?:>\s*)?[-*+]\s+\[[^\]]+\]\([^\n]+\)\s*$/.test(unit);
      const catalogRow = /^\s*\|/.test(unit) && skeleton(unit);
      const marker = /\[(?:esqueleto\b|decision pendiente|pendiente de ratificar)|estado\s*:\s*esqueleto/i.test(normalize(unit));
      const excludedReference = skeleton(unit) && (linkOnly || catalogRow);
      if (marker || excludedReference || editorialBlock.test(n) || /~~/.test(unit) || /^\s*>?\s*\*?"/.test(unit) || /\*\*lore\s*\(/.test(n) || /revision parcial.*2026|tirada (?:d100|aleatoria de nacimiento):.*pendiente/.test(n)) {
        note(marker || excludedReference ? 'esqueleto' : 'lore-o-editorial', unit);
        continue;
      }
      if (/cuarentena|\besqueleto\b|prefijo _esqueleto/.test(n)) {
        note('contenido-inactivo', unit);
        continue;
      }
      // Explicit setting history; preserve gameplay labels such as Demesteria
      // and Daemonis when required by a mechanical effect or restriction.
      if (/fragmento de (?:ira|naya)|diosa de la magia|lluvia de estrellas|era de los heroes|alzamiento de los cherax|primigeni[oa].*(?:valian|diana|alioth)|economia del alma/.test(n)) {
        note('lore', unit); continue;
      }
      if (source.endsWith('Arcanista_01_Habilidades_Insignia.md') && /\*\*(?:herencia institucional|deber militar|linaje familiar|legado de un maestro)\*\*/.test(n)) {
        note('origen-narrativo', unit); continue;
      }
      if (source.endsWith('Core_12_Sendas_Mecanicas.md') && /\bnv\s*\d|descubierta por gideon/.test(n)) {
        note('resumen-pendiente-de-migracion', unit); continue;
      }
      if (/^\*\*Nivel [123]/.test(unit) && unit.replace(/^\*\*Nivel [123][^\n]*\*\*:?/, '').trim() === '') continue;
      result.push(unit.replace(/\s*\*?\[Resuelve INCONG[^\]]*\]\*?/gi, '').replace(/El artefacto puede provenir de:/g, ''));
    }
    return result.reduce((all, unit, i) => all + (i ? (/\|\s*$/.test(result[i - 1]) && /^\s*\|/.test(unit) ? '\n' : '\n\n') : '') + unit, '');
  }
  function visit(node) {
    const title = normalize(plain(node.title));
    if (node.level && ((node.level > 1 && forbiddenHeading.test(title)) || skeleton(node.title) || (sectionRules[source] ?? []).some(re => re.test(plain(node.title).normalize('NFD').replace(/\p{M}/gu, ''))))) {
      note('seccion-excluida', node.title); return '';
    }
    const content = cleanLines(node.lines);
    const children = node.children.map(visit).filter(Boolean);
    if (!content.replace(/---|<a[^>]*><\/a>/g, '').trim() && !children.length) return '';
    const heading = node.level ? '#'.repeat(node.level) + ' ' + node.title + '\n\n' : '';
    return heading + [content, ...children].filter(Boolean).join('\n\n');
  }
  return visit(tree).replace(/(?:\n\n---)+(?=\n\n---)/g, '').trim();
}

export function buildWiki(sourceRoot = defaultSource, output = here) {
  const selected = new Map();
  const excluded = [];
  const add = (file, title, category) => {
    const id = file.replace(/\\/g, '/');
    if (!/^(?:10_Reglas|20_Contenido)\//.test(id) || omittedFiles.has(id) || skeleton(id) || /BORRADOR|CONSOLIDADO|ELIMINADA|_00_|Honor_04_/.test(id)) return;
    if (!selected.has(id)) selected.set(id, { id, title, category });
  };
  const index = read(resolve(sourceRoot, '10_Reglas/Index.md')).split('## Contenido en revisión')[0];
  let category = '';
  for (const line of index.split('\n')) {
    if (line.startsWith('## ')) category = line.slice(3);
    const match = line.match(/^- \[([^\]]+)\]\(([^)]+\.md)\)/);
    if (match) add(relative(sourceRoot, resolve(sourceRoot, '10_Reglas', match[2])), match[1], category);
  }
  for (const catalog of ['20_Contenido/Dotes/Index.md', '20_Contenido/Linajes_Jugables.md']) {
    for (const match of read(resolve(sourceRoot, catalog)).matchAll(/^- \[([^\]]+)\]\(([^)]+\.md)\)/gm)) {
      add(relative(sourceRoot, resolve(sourceRoot, dirname(catalog), match[2])), match[1], catalog.includes('/Dotes/') ? 'Dotes y epifanías' : 'Linajes');
    }
  }
  // Gameplay modules are separate from each path's *_00_Filosofia* documents.
  for (const dir of readdirSync(resolve(sourceRoot, '20_Contenido'), { withFileTypes: true }).filter(d => d.isDirectory() && d.name.startsWith('Senda_'))) {
    for (const file of readdirSync(resolve(sourceRoot, '20_Contenido', dir.name)).filter(f => f.endsWith('.md') && !/_00_|Honor_04_/.test(f))) {
      const path = `20_Contenido/${dir.name}/${file}`;
      const heading = read(resolve(sourceRoot, path)).match(/^# (.+)$/m)?.[1];
      add(path, heading ?? basename(file, '.md').replace(/_/g, ' '), 'Senda ' + dir.name.slice(6));
    }
  }
  const articles = [];
  const sources = [];
  for (const doc of selected.values()) {
    const raw = read(resolve(sourceRoot, doc.id));
    const text = filterMarkdown(raw, doc.id, excluded);
    if (!text) continue;
    // Follow references in published mechanics, including recently split files
    // which have not yet been added to the central index.
    for (const match of text.matchAll(/\[[^\]]+\]\(([^)#]+\.md)(?:#[^)]*)?\)/g)) {
      const target = decodeURIComponent(match[1]);
      const file = resolve(sourceRoot, dirname(doc.id), target);
      if (!existsSync(file)) continue;
      const id = relative(sourceRoot, file).replace(/\\/g, '/');
      const title = read(file).match(/^#{1,2} (.+)$/m)?.[1] ?? basename(file, '.md').replace(/_/g, ' ');
      add(id, title, doc.category);
    }
    let body = text;
    const firstHeading = body.match(/^#{1,2} (.+)$/m);
    // The article's title is displayed by the reader, so omit that duplicate.
    if (firstHeading && body.slice(0, firstHeading.index).trim() === '') body = body.slice(firstHeading[0].length).trim();
    if (!body) continue;
    articles.push({ ...doc, source: doc.id, body });
    sources.push({ path: doc.id, sha256: createHash('sha256').update(raw).digest('hex') });
  }
  const ids = new Set(articles.map(a => a.id));
  const sectionIds = new Map(articles.map(a => [a.id, [
    slug(a.title),
    ...[...a.body.matchAll(/^#{1,6} (.+)$/gm)].map(m => slug(m[1])),
    ...[...a.body.matchAll(/<a\s+id="([^"]+)"/g)].map(m => m[1]),
  ]]));
  // Internal references remain usable offline; excluded references become plain
  // labels, so prerequisites never disappear when their target is unpublished.
  for (const article of articles) {
    article.body = article.body.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (all, label, target) => {
      if (/^https?:\/\//.test(target)) return all;
      let url;
      try { url = new URL(target, 'https://wiki.local/' + article.id); } catch { return label; }
      const path = decodeURIComponent(url.pathname.slice(1));
      if (!ids.has(path)) return label;
      const requested = decodeURIComponent(url.hash.slice(1));
      const anchors = sectionIds.get(path);
      const section = requested && (anchors.find(s => normalize(s) === normalize(requested)) ?? anchors.find(s => normalize(s).startsWith(normalize(requested) + '-') || normalize(s).endsWith('-' + normalize(requested))));
      return `[${label}](#doc=${encodeURIComponent(path)}${section ? '&section=' + encodeURIComponent(section) : ''})`;
    });
  }
  mkdirSync(output, { recursive: true });
  const data = 'const wikiArticles = ' + JSON.stringify(articles, null, 2) + ';\n';
  const leaked = articles.flatMap(a => a.body.split('\n').filter(line => /\[esqueleto\b|_esqueleto|30_Propuestas_No_Ratificadas\/|40_Mundo\/|99_Archivo\//i.test(line)).map(line => `${a.id}: ${line}`));
  if (leaked.length) throw new Error('Excluded content leaked into wiki data:\n' + leaked.join('\n'));
  writeFileSync(resolve(output, 'data.js'), data, 'utf8');
  const manifest = { generatedAt: new Date().toISOString(), articleCount: articles.length, sourceCount: sources.length, sources, excluded };
  writeFileSync(resolve(output, 'build-manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return { articles, manifest };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  const option = name => args.includes(name) ? resolve(args[args.indexOf(name) + 1]) : undefined;
  const { manifest } = buildWiki(option('--source'), option('--out'));
  console.log(`Gideon Wiki: ${manifest.articleCount} artículos de reglas vigentes; ${manifest.excluded.length} exclusiones registradas.`);
}
