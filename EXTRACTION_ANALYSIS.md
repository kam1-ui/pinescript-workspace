# Analyse Pro/Con: Méthodes d'Extraction pour Agent SDK

## Contexte

**Workflow cible:**
1. **Input utilisateur:** Screenshot + Document texte/résumé
2. **Extraction:** Analyse conforme aux inputs INPUTS_GUIDE.md
3. **Regroupement:** Grouper inputs par catégories communes
4. **Décision:** Déterminer inputs pertinents pour Agent SDK
5. **Exécution:** Passer au système orchestrateur

**Options disponibles:**
- **Prompt** (instructions directes)
- **Skill** (compétence auto-invocable)
- **MCP Tool** (outil serveur externe)
- **Combinaisons** de ces approches

---

## Groupes d'Inputs à Extraire

D'après INPUTS_GUIDE.md, les inputs sont structurés en **5 groupes majeurs:**

### Groupe 1: IDENTIFICATION
- Type d'indicateur (RSI, MACD, etc.)
- Nom/titre de l'indicateur

### Groupe 2: PARAMÈTRES TECHNIQUES
- Périodes numériques (14, 12,26,9, etc.)
- Seuils (70, 30, etc.)
- Niveaux/zones (50, 20-80, etc.)
- Multi-timeframes (5m, 15m, 1h)

### Groupe 3: VISUELS
- Couleurs (rouge, vert, #FF0000, etc.)
- Styles de lignes (épaisse, pointillée, etc.)
- Shapes (triangles, cercles, etc.)
- Labels/étiquettes
- Background/fond
- Dashboard/tables

### Groupe 4: LOGIQUE & CONDITIONS
- Croisements (crossover)
- Divergences (bullish/bearish)
- Alertes/notifications
- Conditions (si/quand)

### Groupe 5: MÉTADONNÉES
- Screenshot fourni (oui/non)
- Complexité estimée (simple/intermédiaire/avancé)
- Overlay (true/false)

---

## Option 1: PROMPT Simple

### Description
Instructions directes dans le slash command `/create-from-description` pour extraire les inputs.

### Architecture
```
User Input (screenshot + texte)
    ↓
Prompt avec instructions d'extraction
    ↓
Analyse inline par l'orchestrateur
    ↓
Agent SDK (state machine)
```

### Implémentation
```markdown
# Dans .claude/commands/create-from-description.md

Avant de lancer l'orchestrateur:

1. Analyser le screenshot et le document texte
2. Extraire les inputs selon INPUTS_GUIDE.md:
   - Groupe IDENTIFICATION: type, nom
   - Groupe PARAMÈTRES: périodes, seuils, niveaux
   - Groupe VISUELS: couleurs, lignes, shapes
   - Groupe LOGIQUE: conditions, alertes
   - Groupe MÉTADONNÉES: complexité, overlay
3. Regrouper par pertinence:
   - ESSENTIELS (type, paramètres techniques)
   - IMPORTANTS (visuels, logique)
   - OPTIONNELS (métadonnées)
4. Passer uniquement ESSENTIELS + IMPORTANTS à l'orchestrateur
```

### PRO ✅
| Avantage | Impact | Score |
|----------|--------|-------|
| **Simplicité** | Pas de code supplémentaire | ⭐⭐⭐⭐⭐ |
| **Rapidité d'implémentation** | 5 minutes de modification | ⭐⭐⭐⭐⭐ |
| **Transparence** | Tout visible dans le prompt | ⭐⭐⭐⭐ |
| **Coût en tokens** | Économique (pas de round-trip) | ⭐⭐⭐⭐ |
| **Maintenance** | Facile à modifier | ⭐⭐⭐⭐ |

### CON ❌
| Inconvénient | Impact | Score |
|--------------|--------|-------|
| **Reproductibilité** | Extraction peut varier | ⭐⭐ |
| **Complexité limitée** | Difficile pour screenshots complexes | ⭐⭐ |
| **Pas de cache** | Re-analyse à chaque fois | ⭐⭐ |
| **Couplage fort** | Logique dans le command | ⭐⭐⭐ |
| **Pas de réutilisation** | Limité à ce command | ⭐⭐ |

### Score Global: 6.5/10

---

## Option 2: SKILL Dédié

### Description
Créer un skill `pinescript-extraction.md` qui se spécialise dans l'extraction d'inputs depuis screenshots/documents.

### Architecture
```
User Input (screenshot + texte)
    ↓
Slash command invoque skill
    ↓
Skill: pinescript-extraction
    ↓
Inputs structurés extraits
    ↓
Agent SDK (state machine)
```

### Implémentation
```markdown
# .claude/skills/pinescript-extraction.md
---
skill: pinescript-extraction
description: Expert extraction d'inputs Pine Script depuis screenshots et documents
---

# Pine Script Input Extractor

## Mission
Extraire inputs structurés depuis screenshots et documents texte conformément à INPUTS_GUIDE.md.

## Process

### Phase 1: Analyse Screenshot
Si screenshot fourni:
- Détecter valeurs numériques visibles (périodes, seuils)
- Identifier couleurs exactes (RGB/hex)
- Reconnaître styles de lignes
- Position des éléments (overlay, dashboard)

### Phase 2: Analyse Texte
Parser le document/résumé pour:
- Type d'indicateur (mots-clés: RSI, MACD, etc.)
- Paramètres numériques (regex: \d+)
- Mots-clés visuels (rouge, vert, épaisse, etc.)
- Conditions logiques (croisement, divergence, etc.)

### Phase 3: Regroupement
Organiser par groupes:

**GROUPE 1 - IDENTIFICATION** (priorité: CRITIQUE)
- type: [RSI|MACD|custom|...]
- name: [nom de l'indicateur]

**GROUPE 2 - PARAMÈTRES** (priorité: CRITIQUE)
- periods: [14, 12,26,9, etc.]
- thresholds: [70, 30, etc.]
- levels: [50, 20-80, etc.]
- timeframes: [5m, 15m, 1h] (si multi-TF)

**GROUPE 3 - VISUELS** (priorité: IMPORTANTE)
- colors: {main: "rouge", secondary: "vert"}
- lineStyles: {width: 2, style: "dashed"}
- shapes: ["triangles", "labels"]
- background: true/false
- dashboard: {enabled: true, position: "top-right"}

**GROUPE 4 - LOGIQUE** (priorité: IMPORTANTE)
- crossovers: ["RSI/50", "EMA 20/50"]
- divergences: ["bullish", "bearish"]
- alerts: ["crossover", "threshold breach"]

**GROUPE 5 - MÉTADONNÉES** (priorité: OPTIONNELLE)
- complexity: [simple|intermediate|advanced]
- overlay: true/false
- screenshot_provided: true/false

### Phase 4: Filtrage
Décision de pertinence par groupe:

```javascript
if (GROUPE_1.type === null || GROUPE_2.periods === null) {
  return ERROR: "Inputs critiques manquants";
}

const inputsToPass = {
  ...GROUPE_1,  // Toujours inclus
  ...GROUPE_2,  // Toujours inclus
  ...GROUPE_3,  // Inclus si non vide
  ...GROUPE_4,  // Inclus si non vide
  // GROUPE_5 exclu (métadonnées internes)
};

return inputsToPass;
```

### Output Format
```json
{
  "identification": {
    "type": "RSI",
    "name": "RSI Enhanced"
  },
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 70, "oversold": 30},
    "levels": [],
    "timeframes": []
  },
  "visuals": {
    "colors": {"overbought": "red", "oversold": "green"},
    "lineStyles": {"width": 2, "style": "dashed"},
    "background": true,
    "dashboard": null
  },
  "logic": {
    "crossovers": [],
    "divergences": [],
    "alerts": ["threshold_breach"]
  },
  "metadata": {
    "complexity": "simple",
    "overlay": false
  }
}
```
```

### PRO ✅
| Avantage | Impact | Score |
|----------|--------|-------|
| **Réutilisabilité** | Utilisable dans autres workflows | ⭐⭐⭐⭐⭐ |
| **Spécialisation** | Expertise dédiée à l'extraction | ⭐⭐⭐⭐⭐ |
| **Structure claire** | Output JSON standardisé | ⭐⭐⭐⭐⭐ |
| **Évolutivité** | Facile d'ajouter nouvelles règles | ⭐⭐⭐⭐ |
| **Testabilité** | Peut être testé indépendamment | ⭐⭐⭐⭐ |
| **Auto-invocable** | Claude l'utilise automatiquement si contexte approprié | ⭐⭐⭐⭐ |

### CON ❌
| Inconvénient | Impact | Score |
|--------------|--------|-------|
| **Coût en tokens** | Round-trip supplémentaire | ⭐⭐⭐ |
| **Temps de réponse** | +2-3 secondes | ⭐⭐⭐ |
| **Pas de validation stricte** | Toujours basé sur LLM | ⭐⭐ |
| **Complexité ajoutée** | Un fichier de plus à maintenir | ⭐⭐⭐ |

### Score Global: 8/10

---

## Option 3: MCP Tool

### Description
Ajouter un outil `extract_pinescript_inputs` au serveur MCP existant pour extraction structurée.

### Architecture
```
User Input (screenshot + texte)
    ↓
Slash command appelle MCP tool
    ↓
MCP: extract_pinescript_inputs
    ↓
TypeScript/Python: OCR + parsing
    ↓
Inputs structurés validés
    ↓
Agent SDK (state machine)
```

### Implémentation
```typescript
// pinescriptv6-mcp/src/tools/extract-inputs.ts

import Tesseract from 'tesseract.js';

interface ExtractedInputs {
  identification: {
    type: string | null;
    name: string | null;
  };
  parameters: {
    periods: number[];
    thresholds: Record<string, number>;
    levels: number[];
    timeframes: string[];
  };
  visuals: {
    colors: Record<string, string>;
    lineStyles: Record<string, any>;
    background: boolean;
    dashboard: any | null;
  };
  logic: {
    crossovers: string[];
    divergences: string[];
    alerts: string[];
  };
  metadata: {
    complexity: 'simple' | 'intermediate' | 'advanced';
    overlay: boolean;
  };
}

export async function extractPineScriptInputs(
  args: {
    screenshot?: string;
    textDescription: string;
  }
): Promise<ExtractedInputs> {

  const inputs: ExtractedInputs = {
    identification: { type: null, name: null },
    parameters: { periods: [], thresholds: {}, levels: [], timeframes: [] },
    visuals: { colors: {}, lineStyles: {}, background: false, dashboard: null },
    logic: { crossovers: [], divergences: [], alerts: [] },
    metadata: { complexity: 'simple', overlay: false }
  };

  // PHASE 1: Screenshot Analysis (OCR)
  if (args.screenshot) {
    const { data: { text } } = await Tesseract.recognize(args.screenshot, 'eng');

    // Extract numeric values
    const numbers = text.match(/\d+/g)?.map(Number) || [];
    inputs.parameters.periods = numbers.filter(n => n >= 1 && n <= 500);

    // Color detection would require image processing
    // (Simplified here)
  }

  // PHASE 2: Text Parsing
  const text = args.textDescription.toLowerCase();

  // Detect indicator type
  const indicatorTypes = ['rsi', 'macd', 'stochastic', 'bollinger', 'ema', 'sma'];
  for (const type of indicatorTypes) {
    if (text.includes(type)) {
      inputs.identification.type = type.toUpperCase();
      break;
    }
  }

  // Extract periods (numbers after indicator name)
  const periodMatch = text.match(/(\d+)/g);
  if (periodMatch) {
    inputs.parameters.periods = periodMatch.map(Number).slice(0, 3);
  }

  // Extract thresholds
  if (text.includes('overbought')) {
    const match = text.match(/overbought\s*(?:à|at|:)?\s*(\d+)/);
    if (match) inputs.parameters.thresholds.overbought = Number(match[1]);
  }
  if (text.includes('oversold')) {
    const match = text.match(/oversold\s*(?:à|at|:)?\s*(\d+)/);
    if (match) inputs.parameters.thresholds.oversold = Number(match[1]);
  }

  // Detect colors
  const colorMap: Record<string, string> = {
    'rouge': 'red', 'red': 'red',
    'vert': 'green', 'green': 'green',
    'bleu': 'blue', 'blue': 'blue'
  };
  for (const [key, value] of Object.entries(colorMap)) {
    if (text.includes(key)) {
      inputs.visuals.colors.main = value;
      break;
    }
  }

  // Detect background
  inputs.visuals.background = text.includes('background') || text.includes('fond');

  // Detect logic keywords
  if (text.includes('croisement') || text.includes('crossover')) {
    inputs.logic.crossovers.push('detected');
  }
  if (text.includes('divergence')) {
    inputs.logic.divergences.push('bullish', 'bearish');
  }
  if (text.includes('alerte') || text.includes('alert')) {
    inputs.logic.alerts.push('threshold_breach');
  }

  // PHASE 3: Complexity estimation
  const elementCount =
    inputs.parameters.periods.length +
    Object.keys(inputs.parameters.thresholds).length +
    inputs.logic.crossovers.length +
    inputs.logic.divergences.length;

  if (elementCount <= 3) {
    inputs.metadata.complexity = 'simple';
  } else if (elementCount <= 7) {
    inputs.metadata.complexity = 'intermediate';
  } else {
    inputs.metadata.complexity = 'advanced';
  }

  // PHASE 4: Validation
  if (!inputs.identification.type) {
    throw new Error('CRITICAL: Indicator type not detected');
  }
  if (inputs.parameters.periods.length === 0) {
    throw new Error('CRITICAL: No periods detected');
  }

  // PHASE 5: Filter irrelevant groups
  const relevantInputs: any = {
    identification: inputs.identification,
    parameters: inputs.parameters
  };

  if (Object.keys(inputs.visuals.colors).length > 0 || inputs.visuals.background) {
    relevantInputs.visuals = inputs.visuals;
  }

  if (inputs.logic.crossovers.length > 0 ||
      inputs.logic.divergences.length > 0 ||
      inputs.logic.alerts.length > 0) {
    relevantInputs.logic = inputs.logic;
  }

  // metadata excluded from output (internal use only)

  return relevantInputs;
}
```

### Configuration MCP
```json
// pinescriptv6-mcp/src/index.ts
{
  "name": "extract_pinescript_inputs",
  "description": "Extrait inputs structurés depuis screenshot/texte pour orchestrateur Pine Script",
  "inputSchema": {
    "type": "object",
    "properties": {
      "screenshot": {
        "type": "string",
        "description": "Chemin vers screenshot (optionnel)"
      },
      "textDescription": {
        "type": "string",
        "description": "Description textuelle de l'indicateur (requis)"
      }
    },
    "required": ["textDescription"]
  }
}
```

### PRO ✅
| Avantage | Impact | Score |
|----------|--------|-------|
| **Validation stricte** | TypeScript avec types | ⭐⭐⭐⭐⭐ |
| **OCR intégré** | Extraction screenshot fiable | ⭐⭐⭐⭐⭐ |
| **Performance** | Traitement rapide (< 1s) | ⭐⭐⭐⭐⭐ |
| **Cache possible** | Résultats mis en cache | ⭐⭐⭐⭐⭐ |
| **Testable unitairement** | Tests Jest/Mocha | ⭐⭐⭐⭐⭐ |
| **Déterministe** | Résultats reproductibles | ⭐⭐⭐⭐⭐ |
| **Évolutif** | Peut ajouter ML/AI | ⭐⭐⭐⭐⭐ |

### CON ❌
| Inconvénient | Impact | Score |
|--------------|--------|-------|
| **Complexité implémentation** | Code TypeScript + dépendances | ⭐ |
| **Temps de développement** | 2-4 heures | ⭐ |
| **Dépendances externes** | Tesseract.js, image libs | ⭐⭐ |
| **Maintenance** | Code à maintenir | ⭐⭐ |
| **Build requis** | npm run build à chaque modif | ⭐⭐ |

### Score Global: 9/10

---

## Option 4: COMBINAISON Skill + MCP

### Description
Utiliser un **Skill léger** qui appelle un **MCP Tool** pour la partie technique.

### Architecture
```
User Input (screenshot + texte)
    ↓
Slash command invoque Skill
    ↓
Skill: pinescript-extraction (orchestration)
    ↓
Appelle MCP Tool: extract_pinescript_inputs
    ↓
MCP fait OCR + parsing structuré
    ↓
Skill enrichit/valide le résultat
    ↓
Inputs finaux groupés et filtrés
    ↓
Agent SDK (state machine)
```

### Implémentation

#### Skill (orchestration)
```markdown
# .claude/skills/pinescript-extraction.md
---
skill: pinescript-extraction
description: Orchestre l'extraction d'inputs Pine Script via MCP et enrichit les résultats
---

# Pine Script Input Extractor (Skill)

## Process

### Phase 1: Extraction Brute (MCP)
Appeler le MCP tool `extract_pinescript_inputs`:
- Fournir screenshot (si disponible)
- Fournir description textuelle
- Obtenir inputs structurés bruts

### Phase 2: Enrichissement (Skill)
Analyser le contexte pour:
- Détecter intentions implicites
- Inférer paramètres manquants
- Suggérer valeurs par défaut

Exemple:
```
Input MCP: {type: "RSI", periods: [14]}
Enrichissement: {
  type: "RSI",
  periods: [14],
  thresholds: {overbought: 70, oversold: 30},  // ← suggéré
  name: "RSI Enhanced"  // ← généré
}
```

### Phase 3: Regroupement & Filtrage
Organiser par priorité:
- GROUPE 1 + 2: Toujours inclus
- GROUPE 3: Si au moins 1 visuel défini
- GROUPE 4: Si au moins 1 condition définie
- GROUPE 5: Exclu de l'output

### Phase 4: Validation Sémantique
Vérifier cohérence:
- RSI doit avoir periods ∈ [2, 100]
- Overbought > 50, Oversold < 50
- Couleurs sont valides
- Pas de contradictions (overlay + histogram)

### Output
Inputs validés, enrichis et filtrés prêts pour orchestrateur
```

#### MCP Tool (traitement technique)
```typescript
// Même implémentation que Option 3
// Focus sur extraction brute et déterministe
```

### PRO ✅
| Avantage | Impact | Score |
|----------|--------|-------|
| **Meilleur des deux mondes** | Précision MCP + Intelligence Skill | ⭐⭐⭐⭐⭐ |
| **Validation double** | Technique (MCP) + Sémantique (Skill) | ⭐⭐⭐⭐⭐ |
| **Enrichissement intelligent** | Inférence de paramètres | ⭐⭐⭐⭐⭐ |
| **Flexibilité** | MCP pour extraction, Skill pour contexte | ⭐⭐⭐⭐⭐ |
| **Évolutivité** | Chaque partie évolue indépendamment | ⭐⭐⭐⭐⭐ |
| **Robustesse** | Fallback si MCP échoue | ⭐⭐⭐⭐ |

### CON ❌
| Inconvénient | Impact | Score |
|--------------|--------|-------|
| **Complexité maximale** | Deux composants à maintenir | ⭐ |
| **Coût en tokens** | MCP call + Skill invocation | ⭐⭐ |
| **Temps de réponse** | ~3-5 secondes total | ⭐⭐ |
| **Courbe d'apprentissage** | Comprendre les deux systèmes | ⭐⭐ |

### Score Global: 9.5/10

---

## Comparaison Finale

| Critère | Prompt | Skill | MCP | Skill+MCP |
|---------|--------|-------|-----|-----------|
| **Simplicité** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| **Rapidité implémentation** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| **Reproductibilité** | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Précision extraction** | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Réutilisabilité** | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Performance** | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Maintenance** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ |
| **Enrichissement** | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Validation** | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Coût tokens** | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **SCORE GLOBAL** | **6.5/10** | **8/10** | **9/10** | **9.5/10** |

---

## Recommandation: 🏆 CHAMPION

### **OPTION 4: SKILL + MCP (Combinaison)**

### Justification

#### Pourquoi pas les autres?

**Prompt seul (❌):**
- Trop variable, manque de structure
- Pas réutilisable
- Extraction imprécise sur screenshots complexes

**Skill seul (⚠️):**
- Bon compromis mais limité par capacités LLM
- Pas d'OCR natif pour screenshots
- Extraction de couleurs/positions approximative

**MCP seul (⚠️):**
- Excellent techniquement MAIS:
- Manque d'enrichissement contextuel
- Pas d'inférence intelligente
- Rigid (suit règles strictes)

#### Pourquoi Skill + MCP? ✅

1. **Division des responsabilités claire:**
   - MCP: Extraction technique (OCR, parsing, validation stricte)
   - Skill: Enrichissement sémantique (inférence, suggestions, contexte)

2. **Robustesse maximale:**
   - Si screenshot flou → MCP extrait ce qu'il peut
   - Skill comble les trous avec intelligence contextuelle
   - Double validation (technique + sémantique)

3. **Évolutivité:**
   - Améliorer MCP sans toucher Skill (et vice-versa)
   - Ajouter ML/AI côté MCP dans le futur
   - Ajouter règles métier côté Skill

4. **Expérience utilisateur optimale:**
   - Extraction précise ET intelligente
   - Suggestions de paramètres manquants
   - Validation en amont (moins d'erreurs downstream)

---

## Plan d'Implémentation Recommandé

### Phase 1: MCP Tool (2-3h)
```bash
cd pinescriptv6-mcp/src/tools
# Créer extract-inputs.ts
npm install tesseract.js sharp
npm run build
```

### Phase 2: Skill (30min)
```bash
# Créer .claude/skills/pinescript-extraction.md
# Définir orchestration et enrichissement
```

### Phase 3: Intégration (30min)
```bash
# Modifier .claude/commands/create-from-description.md
# Invoquer skill pinescript-extraction en premier
```

### Phase 4: Tests (1h)
```bash
# Tester avec 5 exemples:
# 1. RSI simple (texte seul)
# 2. MACD complexe (texte + screenshot)
# 3. Custom composite (description longue)
# 4. Screenshot seul (minimal texte)
# 5. Edge case (inputs manquants)
```

### Temps total: **4-5 heures**

---

## Exemple de Workflow Final

### Input Utilisateur
```bash
/create-from-description "RSI avec zones" ~/rsi_screenshot.png
```

### Étape 1: Skill invoqué
```
Skill: pinescript-extraction détecté pertinent
Action: Appel MCP extract_pinescript_inputs
```

### Étape 2: MCP extrait
```json
{
  "identification": {"type": "RSI", "name": null},
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 70, "oversold": 30},
    "levels": [],
    "timeframes": []
  },
  "visuals": {
    "colors": {"overbought": "red", "oversold": "green"},
    "lineStyles": {},
    "background": false
  },
  "logic": {"crossovers": [], "divergences": [], "alerts": []}
}
```

### Étape 3: Skill enrichit
```json
{
  "identification": {
    "type": "RSI",
    "name": "RSI with Zones"  // ← généré par Skill
  },
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 70, "oversold": 30},
    "levels": [50],  // ← ajouté par Skill (niveau médian standard)
    "timeframes": []
  },
  "visuals": {
    "colors": {
      "overbought": "red",
      "oversold": "green",
      "midline": "gray"  // ← suggéré par Skill
    },
    "lineStyles": {"width": 2, "style": "dashed"},  // ← défauts
    "background": true  // ← inféré de "zones"
  },
  "logic": {
    "crossovers": ["RSI/50"],  // ← suggéré (croisement midline)
    "divergences": [],
    "alerts": ["threshold_breach"]  // ← suggéré
  }
}
```

### Étape 4: Regroupement et filtrage
```
GROUPE 1 (IDENTIFICATION): ✅ Inclus (type défini)
GROUPE 2 (PARAMÈTRES): ✅ Inclus (periods défini)
GROUPE 3 (VISUELS): ✅ Inclus (3 couleurs + background)
GROUPE 4 (LOGIQUE): ✅ Inclus (1 crossover + 1 alert)
GROUPE 5 (MÉTADONNÉES): ❌ Exclu (usage interne)
```

### Étape 5: Passage à Agent SDK
```
Orchestrateur reçoit inputs structurés et validés
→ État EXTRACTION bypassed (déjà fait)
→ Démarre directement à DOCUMENTATION_SEARCH
→ Gains de temps: -1 itération
```

---

## Conclusion

**Champion: SKILL + MCP** avec score **9.5/10**

Cette combinaison offre:
- ✅ Extraction technique précise (MCP)
- ✅ Enrichissement intelligent (Skill)
- ✅ Validation double (technique + sémantique)
- ✅ Regroupement et filtrage optimisés
- ✅ Expérience utilisateur fluide
- ✅ Évolutivité maximale

**Investissement:** 4-5h de développement
**Retour:** Extraction fiable et intelligente à vie pour tous les workflows Pine Script

---

**Recommandation finale:** Implémenter **SKILL + MCP** en priorité. 🚀
