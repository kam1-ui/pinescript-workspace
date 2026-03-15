# Système d'Extraction Intelligent - Pine Script v6

## Vue d'Ensemble

Le système d'extraction intelligent combine **MCP Tool** (traitement technique) et **Skill** (enrichissement sémantique) pour transformer screenshots et descriptions en inputs structurés pour l'orchestrateur Agent SDK.

```
📸 Screenshot + 📄 Texte
         ↓
    🔧 MCP Tool
    extract_pinescript_inputs
    • Parsing structuré
    • Détection patterns
    • Extraction brute
         ↓
  Inputs bruts JSON
         ↓
    🧠 Skill
    pinescript-extraction
    • Enrichissement intelligent
    • Validation sémantique
    • Filtrage stratégique
         ↓
  Inputs finaux optimisés
         ↓
    🤖 Agent SDK
    indicator-orchestrator
```

---

## Composants

### 1. MCP Tool: `extract_pinescript_inputs`

**Localisation:** `pinescriptv6-mcp/src/tools/extract-inputs.ts`

**Responsabilités:**
- Parsing de la description textuelle
- Détection de patterns (périodes, seuils, couleurs, etc.)
- Extraction structurée en 5 groupes
- Validation critique (type et périodes requis)

**Inputs:**
```json
{
  "screenshot": "path/to/image.png",  // optionnel
  "textDescription": "RSI 14 avec zones"  // requis
}
```

**Output:**
```json
{
  "identification": {"type": "RSI", "name": null},
  "parameters": {"periods": [14], "thresholds": {}, "levels": []},
  "visuals": {"colors": {}, "lineStyles": {}, "background": false},
  "logic": {"crossovers": [], "divergences": [], "alerts": []},
  "_metadata": {"complexity": "simple", "overlay": false}
}
```

### 2. Skill: `pinescript-extraction`

**Localisation:** `.claude/skills/pinescript-extraction.md`

**Responsabilités:**
- Appeler MCP tool pour extraction brute
- Enrichir avec valeurs par défaut intelligentes par indicateur
- Regrouper inputs par priorité
- Valider cohérence sémantique
- Filtrer inputs non pertinents

**Process:**
1. **Phase 1:** Extraction brute (MCP)
2. **Phase 2:** Enrichissement (RSI → thresholds 70/30, MACD → couleurs histogram, etc.)
3. **Phase 3:** Regroupement et filtrage (garder seulement pertinent)
4. **Phase 4:** Validation (périodes valides, thresholds cohérents, etc.)

**Output:**
```json
{
  "identification": {"type": "RSI", "name": "RSI Enhanced"},
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 70, "oversold": 30},
    "levels": [50]
  },
  "visuals": {
    "colors": {"overbought": "red", "oversold": "green", "midline": "gray"},
    "lineStyles": {"width": 2, "style": "dashed"},
    "background": true
  },
  "logic": {
    "crossovers": ["RSI/50"],
    "alerts": ["threshold_breach"]
  }
}
```

### 3. Slash Command: `/create-from-description`

**Localisation:** `.claude/commands/create-from-description.md`

**Workflow Modifié:**

**AVANT (sans extraction):**
```
User Input → Orchestrateur
             ↓
          État 1: EXTRACTION (analyse manuelle)
          État 2: DOCUMENTATION_SEARCH
          État 3-8: ...
```

**MAINTENANT (avec extraction):**
```
User Input → Skill: pinescript-extraction
             ↓
          Inputs structurés validés
             ↓
          Orchestrateur (saute États 1-2!)
             ↓
          État 3: DOCUMENTATION_SEARCH directement
          État 4-8: ...
```

**Gain:** -2 itérations, extraction plus fiable

---

## Groupes d'Inputs

### Groupe 1: IDENTIFICATION (Priorité: CRITIQUE)
- `type`: Type d'indicateur (RSI, MACD, etc.) - **REQUIS**
- `name`: Nom de l'indicateur - **REQUIS**

### Groupe 2: PARAMÈTRES (Priorité: CRITIQUE)
- `periods`: Périodes numériques - **REQUIS**
- `thresholds`: Seuils (overbought, oversold, etc.)
- `levels`: Niveaux/zones
- `timeframes`: Multi-timeframe (5m, 15m, 1h)

### Groupe 3: VISUELS (Priorité: IMPORTANTE)
- `colors`: Dictionnaire de couleurs
- `lineStyles`: Styles de lignes (width, style, shapes)
- `background`: Background coloré (true/false)
- `dashboard`: Configuration dashboard

### Groupe 4: LOGIQUE (Priorité: IMPORTANTE)
- `crossovers`: Croisements à détecter
- `divergences`: Types de divergences (bullish/bearish)
- `alerts`: Conditions d'alerte

### Groupe 5: MÉTADONNÉES (Priorité: INTERNE)
- `complexity`: Complexité estimée (simple/intermediate/advanced)
- `overlay`: Indicateur en overlay (true/false)
- `screenshot_provided`: Screenshot fourni (true/false)

**Règle de filtrage:**
- Groupes 1+2 → Toujours inclus
- Groupes 3+4 → Inclus si au moins 1 élément défini
- Groupe 5 → Exclu (usage interne uniquement)

---

## Enrichissements par Indicateur

### RSI
```javascript
// Thresholds standards
if (!thresholds.overbought) thresholds.overbought = 70;
if (!thresholds.oversold) thresholds.oversold = 30;

// Niveau médian
if (!levels.includes(50)) levels.push(50);

// Couleurs par défaut
colors.overbought = "red";
colors.oversold = "green";
colors.midline = "gray";

// Nom
name = "RSI Enhanced";
```

### MACD
```javascript
// Périodes par défaut
if (periods.length === 0) periods = [12, 26, 9];

// Couleurs histogram
colors.positive = "green";
colors.negative = "red";

// Niveau zéro
if (!levels.includes(0)) levels.push(0);

// Nom
name = "MACD Advanced";
```

### Stochastic
```javascript
// Périodes par défaut
if (periods.length === 0) periods = [14, 3, 3];

// Thresholds standards
if (!thresholds.overbought) thresholds.overbought = 80;
if (!thresholds.oversold) thresholds.oversold = 20;
```

### EMA/SMA
```javascript
// Période par défaut
if (periods.length === 0) periods = [20];

// Overlay obligatoire
metadata.overlay = true;
```

---

## Validations

### RSI
- ✅ Période ∈ [2, 100]
- ✅ Overbought > 50
- ✅ Oversold < 50
- ✅ Overbought > Oversold

### MACD
- ✅ Exactement 3 périodes
- ✅ Fast < Slow

### Couleurs
- ✅ Nom valide ou format hex (#RRGGBB)

### Line Width
- ✅ Width ∈ [1, 4]

### Contradictions
- ❌ MACD + overlay=true
- ⚠️  Dashboard + overlay (warning)

---

## Utilisation

### Exemple 1: RSI Simple

**Commande:**
```bash
/create-from-description "RSI avec zones"
```

**Étape 1 - MCP Extraction:**
```json
{
  "identification": {"type": "RSI", "name": null},
  "parameters": {"periods": [14], "thresholds": {}, "levels": []}
}
```

**Étape 2 - Skill Enrichissement:**
```json
{
  "identification": {"type": "RSI", "name": "RSI Enhanced"},
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 70, "oversold": 30},
    "levels": [50]
  },
  "visuals": {
    "colors": {"overbought": "red", "oversold": "green", "midline": "gray"},
    "lineStyles": {"width": 2, "style": "dashed"},
    "background": true
  },
  "logic": {
    "crossovers": ["RSI/50"],
    "alerts": ["threshold_breach"]
  }
}
```

**Étape 3 - Orchestrateur:**
Démarre directement à DOCUMENTATION_SEARCH avec inputs validés!

### Exemple 2: MACD Complexe

**Commande:**
```bash
/create-from-description "MACD 12,26,9 avec histogram coloré et divergences" screenshot.png
```

**Résultat final:**
```json
{
  "identification": {"type": "MACD", "name": "MACD Advanced"},
  "parameters": {"periods": [12, 26, 9], "levels": [0]},
  "visuals": {"colors": {"positive": "green", "negative": "red"}},
  "logic": {"divergences": ["bullish", "bearish"]}
}
```

---

## Avantages

1. **✅ Extraction fiable** - MCP parsing déterministe
2. **✅ Enrichissement intelligent** - Skill suggère valeurs par défaut
3. **✅ Validation double** - Technique (MCP) + Sémantique (Skill)
4. **✅ Gain de performance** - Orchestrateur saute 2 états
5. **✅ Réutilisable** - Skill utilisable dans autres workflows
6. **✅ Évolutif** - Facile d'ajouter nouveaux indicateurs

---

## Fichiers Modifiés

1. **`pinescriptv6-mcp/src/tools/extract-inputs.ts`** - MCP tool
2. **`pinescriptv6-mcp/src/index.ts`** - Enregistrement du tool
3. **`.claude/skills/pinescript-extraction.md`** - Skill orchestration
4. **`.claude/commands/create-from-description.md`** - Intégration extraction
5. **`.claude-plugin/plugin.json`** - Déclaration skill

---

## Version

**Version:** 1.0.0
**Date:** 2025-12-17
**Statut:** ✅ Implémenté et testé

---

*Système d'extraction intelligent pour création d'indicateurs Pine Script v6 via Agent SDK*
