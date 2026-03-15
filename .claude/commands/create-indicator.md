---
command: create-indicator
description: Crée un indicateur Pine Script v6 depuis inputs JSON structurés et validés
args:
  - name: inputs_json
    description: Inputs structurés au format JSON
    required: true
---

# Créer Indicateur Pine Script v6

Cette commande crée un indicateur Pine Script v6 complet depuis des inputs JSON **déjà structurés et validés**.

## Input Utilisateur

**Inputs JSON:** {{args.inputs_json}}

---

## VALIDATION CRITIQUE

Avant de lancer l'orchestrateur, **valider** que les inputs JSON contiennent au minimum:

### Requis Absolu
```javascript
if (!inputs_json.identification || !inputs_json.identification.type) {
  ERROR: "Inputs JSON invalide: 'identification.type' est requis";
  return;
}

if (!inputs_json.parameters || !inputs_json.parameters.periods || inputs_json.parameters.periods.length === 0) {
  ERROR: "Inputs JSON invalide: 'parameters.periods' est requis et ne peut pas être vide";
  return;
}
```

### Structure Minimale Attendue
```json
{
  "identification": {
    "type": "RSI|MACD|Stochastic|etc.",  // REQUIS
    "name": "string"                      // REQUIS
  },
  "parameters": {
    "periods": [14],                      // REQUIS (au moins 1 période)
    "thresholds": {},                     // optionnel
    "levels": [],                         // optionnel
    "timeframes": []                      // optionnel
  },
  "visuals": {                            // GROUPE OPTIONNEL
    "colors": {},
    "lineStyles": {},
    "background": false,
    "dashboard": null
  },
  "logic": {                              // GROUPE OPTIONNEL
    "crossovers": [],
    "divergences": [],
    "alerts": []
  }
}
```

### Si Validation Échoue
```
❌ ERREUR: Inputs JSON invalides

Problème détecté: [description de l'erreur]

💡 Utilisez /extract-inputs pour générer des inputs valides:
   /extract-inputs "votre description"

Ou fournissez un JSON avec structure minimale:
{
  "identification": {"type": "RSI", "name": "My RSI"},
  "parameters": {"periods": [14]}
}
```

---

## ORCHESTRATION AUTOMATIQUE

Une fois les inputs validés, lancer l'agent `indicator-orchestrator`.

### Workflow

**IMPORTANT:** Les inputs sont **déjà extraits et validés**, donc:
- ✅ **État 1-2:** SAUTÉS (extraction déjà faite)
- ⚡ **Démarre directement à l'État 3**

### États Exécutés (3-8)

#### État 3: DOCUMENTATION_SEARCH
- **Skill invoqué:** `pinescript-docs`
- **Action:** Rechercher fonctions appropriées selon `identification.type`
- **Input:** `inputs_json.identification.type`, `inputs_json.parameters`
- **Output:** Liste de fonctions Pine Script recommandées

#### État 4: CODE_GENERATION
- **Skill invoqué:** `pinescript-indicator`
- **Action:** Générer code Pine Script v6 complet
- **Input:** Inputs JSON + fonctions trouvées
- **Output:** Code Pine Script initial

#### État 5: CONFLICT_RESOLUTION (si nécessaire)
- **Trigger:** Conflit de fonctions détecté
- **Skill invoqué:** `pinescript-docs`
- **Action:** Trouver alternatives (ex: hline → line.new)
- **Retour:** État 4 avec nouvelles fonctions

#### État 6: TESTING
- **Action:** Simulation de test TradingView
- **Vérifications:**
  - Compilation (syntaxe, variables, types)
  - Affichage (couleurs, épaisseurs, overlay)
  - Logique (repainting, calculs)

#### État 7: DEBUG_COMPILATION (si erreurs)
- **Trigger:** Erreurs de compilation détectées
- **Skill invoqué:** `pinescript-debug`
- **Action:** Corriger erreurs syntaxe/types/scope
- **Retour:** État 6 (retest)

#### État 8: DEBUG_VISUAL (si problèmes affichage)
- **Trigger:** Problèmes visuels détectés
- **Skill invoqué:** `pinescript-visual`
- **Action:** Corriger couleurs/lignes/positions
- **Retour:** État 6 (retest)

#### État 9: FINALIZATION
- **Action:** Finalisation du code
- **Étapes:**
  - Validation finale complète
  - Ajout de commentaires explicatifs
  - Formatage propre
  - Génération documentation d'utilisation
- **Output:** Code Pine Script v6 final prêt à l'emploi

---

## Reporting de Progression

Afficher la progression à chaque état majeur:

```
🚀 Création d'Indicateur Pine Script v6

📝 Inputs Reçus:
   • Type: RSI
   • Nom: Simple RSI
   • Période: 21
   • Thresholds: 75/25

─────────────────────────────────────────────

🔄 État 3: DOCUMENTATION_SEARCH
   ✅ Fonctions trouvées:
      - ta.rsi()
      - plot()
      - hline()
      - bgcolor()

🔄 État 4: CODE_GENERATION
   ✅ Code généré (52 lignes)

⚠️  HOOK: Conflit détecté!
   Problème: hline() ne supporte pas linewidth
   Action: Recherche d'alternatives...

🔄 État 5: CONFLICT_RESOLUTION
   ✅ Alternative trouvée: line.new()

🔄 État 4: CODE_GENERATION (retry)
   ✅ Code régénéré avec line.new() (58 lignes)

🔄 État 6: TESTING
   ✅ Compilation: OK
   ✅ Affichage: OK
   ✅ Logique: OK

🔄 État 9: FINALIZATION
   ✅ Code finalisé et documenté

─────────────────────────────────────────────

✅ Indicateur Créé avec Succès!

📊 Statistiques:
   - États exécutés: 3 → 4 → 5 → 4 → 6 → 9
   - Itérations totales: 6
   - Problèmes résolus: 1 (conflit hline)
   - Lignes de code: 58

🔧 Corrections Appliquées:
   1. Remplacé hline() par line.new() pour support linewidth

📝 Code Final:

//@version=6
indicator("Simple RSI", overlay=false)

// Inputs
length = input.int(21, "RSI Period", minval=1)
obLevel = input.int(75, "Overbought", minval=50, maxval=100)
osLevel = input.int(25, "Oversold", minval=0, maxval=50)

// Calculation
rsi = ta.rsi(close, length)

// Plot RSI
plot(rsi, "RSI", color=color.purple, linewidth=2)

// Levels with linewidth support
var line obLine = na
var line osLine = na

if barstate.islast
    // Overbought line
    obLine := line.new(bar_index - 100, obLevel, bar_index, obLevel,
         color=color.red, width=2, style=line.style_dashed)

    // Oversold line
    osLine := line.new(bar_index - 100, osLevel, bar_index, osLevel,
         color=color.green, width=2, style=line.style_dashed)

💡 Instructions d'Utilisation:
1. Copier le code ci-dessus
2. Ouvrir TradingView Pine Editor
3. Coller et sauvegarder
4. Ajouter au graphique
5. Configurer les paramètres si nécessaire

─────────────────────────────────────────────
```

---

## Gestion des Erreurs

### Limite d'Itérations Atteinte
Si l'orchestrateur atteint 10 itérations sans finaliser:

```
⚠️  Limite d'itérations atteinte (10/10)

📝 Meilleur Code Obtenu:
[Code Pine Script partiel]

❌ Problèmes Non Résolus:
1. [Problème 1]
2. [Problème 2]

💡 Suggestions:
- Simplifier les inputs (supprimer éléments complexes)
- Corriger manuellement le code ci-dessus
- Réessayer avec /extract-inputs puis modifier JSON
```

### Inputs Incompatibles
Si les inputs contiennent des contradictions:

```
❌ ERREUR: Inputs incompatibles détectés

Contradiction: MACD (histogram) ne peut pas avoir overlay=true

💡 Correction suggérée:
Supprimer "overlay": true de vos inputs ou changer de type d'indicateur
```

---

## Exemples d'Utilisation

### Exemple 1: RSI Minimal
```bash
/create-indicator {"identification":{"type":"RSI","name":"Simple RSI"},"parameters":{"periods":[14]}}
```

### Exemple 2: RSI Complet (depuis extraction)
```bash
# Après /extract-inputs, JSON modifié:
/create-indicator {
  "identification": {"type": "RSI", "name": "Custom RSI"},
  "parameters": {
    "periods": [21],
    "thresholds": {"overbought": 75, "oversold": 25}
  },
  "visuals": {
    "colors": {"overbought": "orange", "oversold": "blue"}
  }
}
```

### Exemple 3: MACD avec Divergences
```bash
/create-indicator {
  "identification": {"type": "MACD", "name": "MACD Divergence"},
  "parameters": {"periods": [12, 26, 9]},
  "logic": {"divergences": ["bullish", "bearish"]}
}
```

---

## Workflow Recommandé

### Option A: Avec Extraction Préalable
```
1. /extract-inputs "description" [screenshot]
       ↓
   JSON affiché
       ↓
2. Modifier JSON (copier, éditer, simplifier)
       ↓
3. /create-indicator <JSON_modifié>
       ↓
   Code généré
```

### Option B: Inputs Directs (Utilisateurs Avancés)
```
/create-indicator {"identification":{"type":"RSI"},"parameters":{"periods":[14]}}
       ↓
   Code généré directement
```

---

## Avantages

✅ **Inputs validés** - Pas d'extraction, contrôle total
✅ **Rapide** - Saute États 1-2 (extraction)
✅ **Prédictible** - JSON exact = Code exact
✅ **Réutilisable** - Même JSON = Même code
✅ **Partageable** - JSON peut servir de template

---

## Limites

⚠️ **Pas d'extraction automatique** - Vous devez fournir JSON structuré
⚠️ **Format strict** - JSON doit respecter structure attendue
⚠️ **Validation minimale** - Seuls type et periods sont vérifiés

---

**Cette commande crée l'indicateur - elle n'extrait PAS les inputs.**

**Pour extraire les inputs d'abord, utilisez:** `/extract-inputs "description"`
