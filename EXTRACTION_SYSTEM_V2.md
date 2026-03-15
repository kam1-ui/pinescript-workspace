# Système d'Extraction Intelligent v2 - Pine Script v6

## Architecture 2-Phases (Workflow Séparé)

Le système utilise **2 commandes indépendantes** pour un contrôle total utilisateur:

1. **`/extract-inputs`** - Phase extraction (manuel, contrôle total)
2. **`/create-indicator`** - Phase création (automatique)

```
PHASE 1: EXTRACTION (Manuel, Contrôle Total)
═══════════════════════════════════════════════

📸 Screenshot + 📄 Texte
         ↓
  /extract-inputs "description" [screenshot]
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
  📄 JSON AFFICHÉ À L'UTILISATEUR
{
  "identification": {...},
  "parameters": {...},
  "visuals": {...},
  "logic": {...}
}
         ↓
👤 USER MODIFIE JSON
   • Supprime éléments inutiles
   • Ajuste valeurs (périodes, seuils, etc.)
   • Focus sur spécifications précises
   • Simplifie au maximum
         ↓
  📋 JSON MODIFIÉ (copié par user)


PHASE 2: CRÉATION (Automatique)
═══════════════════════════════════════════════

  /create-indicator <JSON_modifié>
         ↓
    ✅ Validation JSON
    (type + periods requis)
         ↓
    🤖 Agent SDK
    indicator-orchestrator
    • État 3: Documentation search
    • État 4: Code generation
    • État 5: Conflict resolution
    • État 6: Testing
    • État 7-8: Debugging
    • État 9: Finalization
         ↓
  📝 Code Pine Script v6 final
```

---

## Commandes Disponibles

### 1. `/extract-inputs` - Extraction Pure

**Commande:**
```bash
/extract-inputs "description" [screenshot]
```

**Rôle:**
- Extraire inputs structurés depuis description/screenshot
- **NE CRÉE PAS** l'indicateur
- Affiche JSON pour modification utilisateur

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
    "colors": {"overbought": "red", "oversold": "green"},
    "lineStyles": {"width": 2},
    "background": true
  },
  "logic": {
    "crossovers": ["RSI/50"],
    "alerts": ["threshold_breach"]
  }
}
```

**Enrichissements Automatiques:**
- RSI → thresholds 70/30, niveau 50, couleurs rouge/vert
- MACD → périodes 12,26,9, couleurs histogram
- Stochastic → périodes 14,3,3, thresholds 80/20

**Utilisateur Peut:**
- ✏️ Modifier valeurs
- 🗑️ Supprimer sections inutiles
- 🎯 Focus sur l'essentiel
- 💾 Sauvegarder comme template

---

### 2. `/create-indicator` - Création Pure

**Commande:**
```bash
/create-indicator <inputs_json>
```

**Rôle:**
- Créer indicateur depuis inputs JSON validés
- **PAS d'extraction** - inputs déjà fournis
- Lance orchestrateur directement

**Input Minimal:**
```json
{
  "identification": {"type": "RSI", "name": "My RSI"},
  "parameters": {"periods": [14]}
}
```

**Validation:**
- ✅ `identification.type` requis
- ✅ `parameters.periods` requis et non vide
- ⚠️ Si validation échoue → erreur explicite

**Workflow:**
```
JSON validé
    ↓
Orchestrateur (États 3-9)
    ↓
Code Pine Script v6
```

---

### 3. `/create-from-description` - [LEGACY] Raccourci

**Commande:**
```bash
/create-from-description "description" [screenshot]
```

**Rôle:**
- Combine extraction + création automatiquement
- Affiche JSON, demande confirmation
- Crée si confirmé

**⚠️ LEGACY:** Utilisez `/extract-inputs` + `/create-indicator` pour contrôle total

**Workflow:**
```
Description
    ↓
Extraction auto
    ↓
Affiche JSON + Demande confirmation
    ↓
Si OUI: Crée indicateur
Si MODIFIER: Arrête, user copie JSON
Si ANNULER: Arrête
```

---

## Workflow Recommandé

### Scénario 1: Contrôle Total (Recommandé)

```bash
# Étape 1: Extraction
$ /extract-inputs "RSI avec zones overbought/oversold" rsi.png

✅ Extraction Complète!
{
  "identification": {"type": "RSI", "name": "RSI Enhanced"},
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 70, "oversold": 30},
    "levels": [50]
  },
  "visuals": {
    "colors": {"overbought": "red", "oversold": "green", "midline": "gray"},
    "background": true
  },
  "logic": {
    "crossovers": ["RSI/50"],
    "alerts": ["threshold_breach"]
  }
}

💡 Copiez ce JSON, modifiez-le, puis utilisez:
   /create-indicator <votre_json_modifié>
```

```bash
# Étape 2: Modification par l'utilisateur
# User copie et simplifie:
{
  "identification": {"type": "RSI", "name": "Simple RSI"},
  "parameters": {
    "periods": [21],
    "thresholds": {"overbought": 75, "oversold": 25}
  }
}
```

```bash
# Étape 3: Création
$ /create-indicator {"identification":{"type":"RSI","name":"Simple RSI"},"parameters":{"periods":[21],"thresholds":{"overbought":75,"oversold":25}}}

🚀 Création d'Indicateur...
[États 3-9 exécutés]
✅ Code Pine Script généré!
```

---

### Scénario 2: Inputs Directs (Avancés)

```bash
# User connaît déjà ses inputs, pas d'extraction
$ /create-indicator {"identification":{"type":"RSI","name":"Fast RSI"},"parameters":{"periods":[7]}}

🚀 Création directe...
✅ Code généré!
```

---

### Scénario 3: Raccourci Legacy

```bash
# Workflow automatique avec confirmation
$ /create-from-description "RSI simple"

[Extraction → Affiche JSON → Demande confirmation → Crée si OUI]
```

---

## Comparaison Workflows

| Workflow | Étapes | Contrôle | Flexibilité | Utilisation |
|----------|--------|----------|-------------|-------------|
| **extract + create** | 2 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Recommandé |
| **create seul** | 1 | ⭐⭐⭐⭐ | ⭐⭐⭐ | Utilisateurs avancés |
| **create-from-desc** | 1 | ⭐⭐ | ⭐⭐ | Legacy/Raccourci |

---

## Avantages Architecture 2-Phases

### ✅ Séparation des Responsabilités
- Extraction ≠ Création
- Chaque phase testable indépendamment
- Debugging facilité

### ✅ Contrôle Utilisateur Maximal
- Voit JSON avant création
- Modifie selon besoins
- Supprime éléments inutiles
- Focus sur spécifications

### ✅ Réutilisabilité
- Sauvegarde JSON comme template
- Partage JSON entre équipe
- Réutilise JSON modifiés

### ✅ Flexibilité
- Peut sauter extraction si inputs connus
- Peut itérer sur JSON sans re-extraire
- Peut combiner templates JSON

### ✅ Debuggabilité
- Si extraction échoue: debug phase 1
- Si création échoue: debug phase 2
- JSON intermédiaire = point de contrôle

---

## Exemples Complets

### Exemple 1: RSI Simple

**Étape 1 - Extraction:**
```bash
/extract-inputs "RSI période 14"
```

**Output:**
```json
{
  "identification": {"type": "RSI", "name": "RSI Enhanced"},
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 70, "oversold": 30},
    "levels": [50]
  },
  "visuals": {"colors": {"overbought": "red", "oversold": "green"}},
  "logic": {"crossovers": ["RSI/50"], "alerts": ["threshold_breach"]}
}
```

**Étape 2 - Modification user:**
```json
{
  "identification": {"type": "RSI", "name": "My RSI"},
  "parameters": {"periods": [14]}
}
```

**Étape 3 - Création:**
```bash
/create-indicator {"identification":{"type":"RSI","name":"My RSI"},"parameters":{"periods":[14]}}
```

---

### Exemple 2: MACD Complexe

**Étape 1 - Extraction:**
```bash
/extract-inputs "MACD 12,26,9 avec histogram coloré et divergences bullish/bearish" macd.png
```

**Output:**
```json
{
  "identification": {"type": "MACD", "name": "MACD Advanced"},
  "parameters": {"periods": [12, 26, 9], "levels": [0]},
  "visuals": {"colors": {"positive": "green", "negative": "red"}},
  "logic": {"divergences": ["bullish", "bearish"]}
}
```

**Étape 2 - Modification user (focus divergences):**
```json
{
  "identification": {"type": "MACD", "name": "MACD Divergence Detector"},
  "parameters": {"periods": [12, 26, 9]},
  "logic": {"divergences": ["bullish", "bearish"]}
}
```

**Étape 3 - Création:**
```bash
/create-indicator <JSON_modifié>
```

---

### Exemple 3: Template Réutilisable

**Créer template RSI custom:**
```json
// rsi_custom_template.json
{
  "identification": {"type": "RSI", "name": "Custom RSI"},
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 80, "oversold": 20}
  },
  "visuals": {
    "colors": {"overbought": "orange", "oversold": "blue"}
  }
}
```

**Réutiliser:**
```bash
/create-indicator $(cat rsi_custom_template.json)
```

---

## Fichiers Créés/Modifiés

### Nouveaux (2):
1. `.claude/commands/extract-inputs.md` - Commande extraction
2. `.claude/commands/create-indicator.md` - Commande création

### Modifiés (2):
1. `.claude/commands/create-from-description.md` - Marqué [LEGACY]
2. `.claude-plugin/plugin.json` - 3 commandes déclarées

---

## Migration depuis v1

### Ancien Workflow:
```bash
/create-from-description "RSI avec zones"
[Tout automatique, pas de contrôle]
```

### Nouveau Workflow:
```bash
/extract-inputs "RSI avec zones"
[Copier JSON, modifier]
/create-indicator <JSON_modifié>
```

### Compatibilité:
✅ `/create-from-description` reste disponible (legacy)
✅ Nouveaux workflows recommandés dans docs
✅ Migration douce sans rupture

---

## Version

**Version:** 2.0.0
**Date:** 2025-12-17
**Statut:** ✅ Implémenté - Architecture 2-phases

**Changelog:**
- v1.0.0: Architecture monolithique (create-from-description seul)
- v2.0.0: Architecture 2-phases (extract-inputs + create-indicator)

---

*Système d'extraction intelligent v2 avec séparation extraction/création pour contrôle utilisateur maximal*
