-- The repertoire points to existing actions and prayers; it never grants them.
CREATE TABLE IF NOT EXISTS capacidades_devocionales (
 codigo TEXT PRIMARY KEY,
 dogma_rasgo_id INTEGER NOT NULL REFERENCES rasgos(id),
 accion_id INTEGER UNIQUE REFERENCES acciones(id),
 plegaria_id INTEGER UNIQUE REFERENCES hierophant_passives(id),
 acceso TEXT NOT NULL CHECK(acceso IN ('Inicial','Dote','Avanzada')),
 fuente TEXT NOT NULL,
 CHECK((accion_id IS NOT NULL) + (plegaria_id IS NOT NULL) = 1)
);
INSERT OR IGNORE INTO schema_migrations(version) VALUES(44);
