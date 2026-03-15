# Optimisations de Cache - Pine Script MCP Server

## 📊 Analyse des performances actuelles

### Cache actuel (Implémenté)
- **Fichiers documentation**: Tous en RAM (~32KB pour ta.md)
- **Index fonctions**: Map<string, FunctionDoc> (~118 entrées)
- **Index concepts**: Map<string, ConceptDoc> (~6 entrées)
- **Taille totale**: ~10-20 MB
- **Temps d'indexation**: ~1-2 secondes au démarrage

---

## 🎯 Opportunités d'optimisation

### 1. **Cache de résultats de recherche** ⭐ RECOMMANDÉ

**Problème actuel:**
Chaque recherche identique re-exécute la même logique.

**Solution:**
```typescript
private searchCache: Map<string, { result: string; timestamp: number }> = new Map();
private CACHE_TTL = 1000 * 60 * 60; // 1 heure

searchFunction(query: string): string {
  const cacheKey = `func:${query.toLowerCase()}`;
  const cached = this.searchCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
    return cached.result; // Hit cache!
  }

  const result = this.performSearch(query);
  this.searchCache.set(cacheKey, { result, timestamp: Date.now() });
  return result;
}
```

**Gains:**
- ✅ Recherches répétées: **instant** (0ms au lieu de ~10-50ms)
- ✅ Utilisation mémoire: +5-10 MB max
- ✅ Particulièrement utile pour les requêtes fréquentes

**Quand c'est utile:**
- Recherche de fonctions populaires (ta.rsi, ta.sma, etc.)
- Documentation consultée plusieurs fois
- Lors de l'apprentissage (même question répétée)

---

### 2. **Cache de parsing markdown** ⭐⭐ TRÈS UTILE

**Problème actuel:**
Les regex et l'extraction de code s'exécutent à chaque requête.

**Solution:**
```typescript
interface ParsedSection {
  title: string;
  description: string;
  example: string;
  signature: string;
  returns: string;
}

private parsedCache: Map<string, ParsedSection[]> = new Map();

parseMarkdown(filePath: string, content: string): ParsedSection[] {
  if (this.parsedCache.has(filePath)) {
    return this.parsedCache.get(filePath)!;
  }

  const sections = this.extractSections(content);
  this.parsedCache.set(filePath, sections);
  return sections;
}
```

**Gains:**
- ✅ Parsing: **0ms** (déjà fait au startup)
- ✅ Regex complexes: exécutées 1 seule fois
- ✅ Extraction code: pré-calculée
- ✅ +5-10 MB mémoire

---

### 3. **Cache d'exemples de code** ⭐ UTILE

**Problème actuel:**
`get_pinescript_examples` re-parcourt tout le fichier à chaque fois.

**Solution:**
```typescript
interface ExampleCache {
  indicator: CodeExample[];
  strategy: CodeExample[];
  visual: CodeExample[];
  general: CodeExample[];
}

private exampleCache: ExampleCache = {
  indicator: [],
  strategy: [],
  visual: [],
  general: []
};

// Pré-extraire tous les exemples au startup
initializeExampleCache() {
  this.exampleCache.indicator = this.extractAllExamples('ta.md');
  this.exampleCache.strategy = this.extractAllExamples('strategy.md');
  // etc.
}
```

**Gains:**
- ✅ get_pinescript_examples: **instant**
- ✅ Pas de regex répétées
- ✅ +2-5 MB mémoire

---

### 4. **Cache LRU (Least Recently Used)** ⭐⭐⭐ AVANCÉ

**Pour quoi?**
Limiter la taille du cache pour éviter la surcharge mémoire.

**Solution:**
```typescript
class LRUCache<K, V> {
  private cache: Map<K, V>;
  private maxSize: number;

  constructor(maxSize: number = 100) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value) {
      // Move to end (most recent)
      this.cache.delete(key);
      this.cache.set(key, value);
    }
    return value;
  }

  set(key: K, value: V): void {
    if (this.cache.size >= this.maxSize) {
      // Remove oldest (first entry)
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}
```

**Gains:**
- ✅ Mémoire contrôlée (max 100 entrées)
- ✅ Performance: garde les requêtes fréquentes
- ✅ Évite les fuites mémoire

---

### 5. **Pre-computation au startup** ⭐⭐ RECOMMANDÉ

**Problème actuel:**
Certains calculs sont faits à la demande.

**Solution:**
```typescript
async initialize() {
  await this.loadAllDocs();
  await this.buildIndices();

  // NOUVEAU: Pré-calculs
  await this.precomputeCommonSearches();
  await this.buildSearchIndex();
  await this.extractAllExamples();

  console.log('[MCP] Pre-computation complete!');
}

precomputeCommonSearches() {
  // Fonctions les plus utilisées
  const popular = ['rsi', 'sma', 'ema', 'macd', 'crossover', 'strategy.entry'];

  popular.forEach(func => {
    this.searchFunction({ function_name: func });
  });
}
```

**Gains:**
- ✅ Première requête: **instant** pour fonctions populaires
- ✅ Startup: +500ms-1s (acceptable)
- ✅ +5 MB mémoire

---

### 6. **Index de recherche full-text** ⭐⭐⭐ AVANCÉ

**Problème actuel:**
Recherche linéaire dans les strings.

**Solution avec Fuse.js:**
```typescript
import Fuse from 'fuse.js';

private searchIndex: Fuse<FunctionDoc>;

buildSearchIndex() {
  const allFunctions = this.getAllFunctions();

  this.searchIndex = new Fuse(allFunctions, {
    keys: ['name', 'namespace', 'description'],
    threshold: 0.3,
    includeScore: true
  });
}

fuzzySearchFunction(query: string): FunctionDoc[] {
  return this.searchIndex.search(query).map(r => r.item);
}
```

**Gains:**
- ✅ Recherche fuzzy: "cross" trouve "crossover", "crossunder"
- ✅ Typos tolérés: "sma" trouve même avec fautes
- ✅ Performance: O(log n) au lieu de O(n)
- ✅ +10-15 MB mémoire pour l'index

---

## 📈 Tableau comparatif

| Optimisation | Gain Performance | Mémoire Ajoutée | Complexité | Priorité |
|--------------|------------------|----------------|------------|----------|
| **Cache résultats** | ⭐⭐⭐ 90%+ | +5 MB | Faible | ⭐⭐⭐ |
| **Cache parsing** | ⭐⭐⭐ 95%+ | +10 MB | Moyenne | ⭐⭐⭐ |
| **Cache exemples** | ⭐⭐ 80%+ | +5 MB | Faible | ⭐⭐ |
| **LRU Cache** | ⭐⭐ Variable | Contrôlée | Moyenne | ⭐⭐ |
| **Pre-computation** | ⭐⭐⭐ Instant | +5 MB | Faible | ⭐⭐⭐ |
| **Fuse.js index** | ⭐⭐⭐ 70%+ | +15 MB | Élevée | ⭐⭐ |

---

## 🎯 Recommandations par usage

### Pour développeur occasionnel
**Implémenter:**
1. Cache de résultats (priorité 1)
2. Pre-computation des fonctions populaires

**Gain:** 80% d'amélioration pour 90% des cas
**Mémoire:** +10 MB total
**Startup:** +500ms

### Pour développeur intensif
**Implémenter tout:**
1. Cache de résultats
2. Cache parsing markdown
3. Cache exemples
4. LRU pour limiter la mémoire
5. Pre-computation au startup
6. Index Fuse.js pour fuzzy search

**Gain:** 95%+ d'amélioration
**Mémoire:** +40 MB total
**Startup:** +2-3 secondes

### Pour usage en production
**Implémenter:**
1. Tous les caches ci-dessus
2. LRU obligatoire (limite mémoire)
3. Métriques de performance
4. Cache persistence sur disque (optionnel)

---

## 💾 Cache persistence (Avancé)

### Sauvegarder le cache sur disque

**Pourquoi?**
Éviter de reconstruire l'index à chaque restart.

**Solution:**
```typescript
async saveCacheToFile() {
  const cacheData = {
    functions: Array.from(this.functionIndex.entries()),
    concepts: Array.from(this.conceptIndex.entries()),
    timestamp: Date.now()
  };

  await fs.writeFile(
    'cache/mcp-cache.json',
    JSON.stringify(cacheData)
  );
}

async loadCacheFromFile(): Promise<boolean> {
  try {
    const data = JSON.parse(
      await fs.readFile('cache/mcp-cache.json', 'utf-8')
    );

    // Vérifier si le cache est encore valide (< 24h)
    if (Date.now() - data.timestamp < 86400000) {
      this.functionIndex = new Map(data.functions);
      this.conceptIndex = new Map(data.concepts);
      return true;
    }
  } catch {}
  return false;
}

async initialize() {
  const cacheLoaded = await this.loadCacheFromFile();

  if (!cacheLoaded) {
    await this.loadAllDocs();
    await this.buildIndices();
    await this.saveCacheToFile();
  }
}
```

**Gains:**
- ✅ Startup: **100ms au lieu de 1-2s** (10-20x plus rapide!)
- ✅ Cache invalide après 24h (reste à jour)
- ✅ Pas de régression si le fichier cache n'existe pas

---

## 🔧 Implémentation recommandée (Phase 1)

### Ajouter au package.json:
```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.4",
    "fuse.js": "^7.0.0"
  }
}
```

### Créer un nouveau fichier cache-manager.ts:
```typescript
export class CacheManager {
  private resultCache: Map<string, CachedResult> = new Map();
  private TTL = 1000 * 60 * 60; // 1 heure

  get(key: string): string | null {
    const cached = this.resultCache.get(key);
    if (cached && Date.now() - cached.timestamp < this.TTL) {
      return cached.value;
    }
    return null;
  }

  set(key: string, value: string): void {
    this.resultCache.set(key, {
      value,
      timestamp: Date.now()
    });
  }

  clear(): void {
    this.resultCache.clear();
  }

  getStats() {
    return {
      size: this.resultCache.size,
      memoryMB: (JSON.stringify([...this.resultCache.entries()]).length / 1024 / 1024).toFixed(2)
    };
  }
}
```

---

## 📊 Métriques de performance

### Ajouter du monitoring:
```typescript
class PerformanceMonitor {
  private metrics: Map<string, number[]> = new Map();

  track(operation: string, duration: number) {
    if (!this.metrics.has(operation)) {
      this.metrics.set(operation, []);
    }
    this.metrics.get(operation)!.push(duration);
  }

  getStats(operation: string) {
    const durations = this.metrics.get(operation) || [];
    const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
    const min = Math.min(...durations);
    const max = Math.max(...durations);

    return { avg, min, max, count: durations.length };
  }

  report() {
    console.error('[Performance Report]');
    for (const [op, durations] of this.metrics.entries()) {
      const stats = this.getStats(op);
      console.error(`  ${op}: avg=${stats.avg.toFixed(2)}ms, min=${stats.min}ms, max=${stats.max}ms (${stats.count} calls)`);
    }
  }
}
```

---

## 🎯 Conclusion

### Vaut-il la peine d'augmenter le cache?

**OUI, mais de manière ciblée:**

1. **Cache de résultats**: ⭐⭐⭐ **Absolument recommandé**
   - Implémentation simple
   - Gains énormes (90%+ pour requêtes répétées)
   - Coût mémoire faible

2. **Pre-computation**: ⭐⭐⭐ **Fortement recommandé**
   - Startup +500ms acceptable
   - Première requête instantanée
   - Excellent pour UX

3. **Cache parsing**: ⭐⭐ **Utile pour usage intensif**
   - Gains significatifs
   - Coût mémoire modéré

4. **Fuse.js**: ⭐ **Pour cas avancés**
   - Fuzzy search puissant
   - Coût mémoire élevé
   - Seulement si recherche floue nécessaire

### Performance actuelle vs optimisée:

| Opération | Actuel | Avec cache | Gain |
|-----------|--------|------------|------|
| Recherche fonction | ~10-20ms | ~0.1ms | **100-200x** |
| Get examples | ~50-100ms | ~1ms | **50-100x** |
| Search error | ~30-50ms | ~0.5ms | **60-100x** |
| Startup | ~1-2s | ~100ms* | **10-20x** |

*Avec cache persistence sur disque

---

**Voulez-vous que j'implémente une ou plusieurs de ces optimisations?**
