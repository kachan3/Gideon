import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { buildWiki, filterMarkdown, slug } from './build.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const { marked } = createRequire(import.meta.url)('./marked.js');
const output = mkdtempSync(join(tmpdir(), 'gideon-wiki-'));
const { articles, manifest } = buildWiki(root, output);
const get = suffix => articles.find(a => a.id.endsWith(suffix));

test('publica los módulos vigentes completos, incluidos los que no tienen H2', () => {
  assert.ok(articles.length > 90);
  for (const path of ['Sistema_1d100.md', 'Coberturas.md', 'Dano_de_Caida.md', 'Combos.md', 'Herramientas_del_Lanzador.md', 'Accion_Denme_Algo_de_Tiempo.md', 'Ojos_para_las_Eras.md']) {
    assert.ok(get(path)?.body.length > 100, path);
  }
  assert.match(get('Herramientas_del_Lanzador.md').body, /Desventaja 5/);
  assert.match(get('Ojos_para_las_Eras.md').body, /Reconstrucción/);
  assert.match(get('Sistema_1d100.md').body, /igual o menor/);
  assert.match(get('Vida_y_Salud.md').body, /¼ MH/);
  assert.equal(articles.filter(a => a.category === 'Linajes').length, 8);
});

test('excluye lore, esqueletos, propuestas, control, resúmenes obsoletos y archivos históricos', () => {
  assert.equal(new Set(articles.map(a => a.id)).size, articles.length);
  for (const a of articles) {
    assert.match(a.id, /^(10_Reglas|20_Contenido)\//);
    assert.doesNotMatch(a.id, /_esqueleto|_00_|BORRADOR|CONSOLIDADO|Core_11_/i);
    assert.doesNotMatch(a.body, /\[ESQUELETO|_esqueleto|EN CUARENTENA|<details>|Motor anterior de armaduras|<summary>|Naya'il como diosa|La Conciencia de Yrgrammar|La competencia técnica del Silente es herencia directa/);
  }
  assert.match(get('Berserker_04_Multiclase_e_Integracion.md').body, /El Trance impone/);
  assert.doesNotMatch(get('Berserker_04_Multiclase_e_Integracion.md').body, /fragmento de Ira/);
});

test('preserva la tabla de armas y los perfiles finales de armaduras', () => {
  const equipment = get('Core_14_Equipamiento.md');
  const html = marked.parse(equipment.body);
  assert.ok((html.match(/<table>/g) ?? []).length >= 5);
  assert.match(html, /<td>0,5<\/td>/);
  assert.match(html, /<td>1,5<\/td>/);
  assert.doesNotMatch(html, /Motor anterior|base \+ puntos/);
});

test('retira la sección completa y mantiene los hermanos y sus párrafos iniciales', () => {
  const source = '# Salud\n\nRegla inicial válida.\n\n## Pendiente [ESQUELETO]\nTexto sin marca que tampoco debe publicarse.\n### Hijo\nDetalle incompleto.\n## Curación\nRecupera 1 herida.';
  const result = filterMarkdown(source, '10_Reglas/prueba.md');
  assert.match(result, /Regla inicial válida/);
  assert.match(result, /Recupera 1 herida/);
  assert.doesNotMatch(result, /Pendiente|Texto sin marca|Hijo|Detalle incompleto/);
});

test('retira filas y elementos pendientes sin dejar parámetros parciales ni romper tablas', () => {
  const source = '# Equipo\n\n| Arma | Daño |\n|---|---|\n| Lanza | 2 |\n| Prototipo | [ESQUELETO] |\n| Maza | 3 |\n\n- Completa: 2 PA.\n- Incompleta [ESQUELETO: coste].\n  Esta continuación también se excluye.\n- Otra completa: 1 PA.';
  const result = filterMarkdown(source, '20_Contenido/prueba.md');
  const html = marked.parse(result);
  assert.equal((html.match(/<table>/g) ?? []).length, 1);
  assert.match(html, /<td>Lanza<\/td>/);
  assert.match(html, /<td>Maza<\/td>/);
  assert.doesNotMatch(result, /Prototipo|Incompleta|continuación/);
  assert.match(result, /Otra completa/);
});

test('elimina bloques históricos HTML incluidos sus subtítulos', () => {
  const result = filterMarkdown('# Armaduras\n\nPerfil vigente.\n\n<details>\n<summary>Motor histórico sin vigencia</summary>\n\n## Fórmula vieja\nRegla eliminada.\n</details>\n\n## Precio actual\n200 oro.', '20_Contenido/prueba.md');
  assert.match(result, /Perfil vigente/);
  assert.match(result, /200 oro/);
  assert.doesNotMatch(result, /Fórmula vieja|Regla eliminada/);
});

test('todos los enlaces publicados llevan a artículos existentes sin salir de la Wiki', () => {
  const ids = new Set(articles.map(a => a.id));
  let count = 0;
  for (const article of articles) {
    for (const [, target] of article.body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      if (/^https?:/.test(target)) continue;
      assert.ok(target.startsWith('#doc='), `${article.id}: ${target}`);
      const params = new URLSearchParams(target.slice(1));
      assert.ok(ids.has(params.get('doc')), target);
      if (params.has('section')) {
        const doc = articles.find(a => a.id === params.get('doc'));
        const anchors = [slug(doc.title), ...[...doc.body.matchAll(/^#{1,6} (.+)$/gm)].map(m => slug(m[1])), ...[...doc.body.matchAll(/<a\s+id="([^"]+)"/g)].map(m => m[1])];
        assert.ok(anchors.includes(params.get('section')), `${article.id}: ${target}`);
      }
      count++;
    }
  }
  assert.ok(count > 100);
  // Removing an unfinished target must not remove a prerequisite of a published feat.
  assert.match(get('Corpse_Tailor.md').body, /Prerrequisito.*Memento Mori/);
});

test('data.js carga offline y todas las fuentes coinciden con el proyecto actual', () => {
  const data = vm.runInNewContext(readFileSync(join(output, 'data.js'), 'utf8') + ';wikiArticles');
  assert.equal(data.length, articles.length);
  for (const item of manifest.sources) {
    const raw = readFileSync(resolve(root, item.path), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    assert.equal(createHash('sha256').update(raw).digest('hex'), item.sha256, item.path);
  }
});
