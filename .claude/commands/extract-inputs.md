---
command: extract-inputs
description: Extrait inputs structurés depuis description et/ou screenshot pour indicateur Pine Script
args:
  - name: description
    description: Description textuelle de l'indicateur à créer
    required: true
  - name: screenshot
    description: Chemin vers screenshot des paramètres (optionnel)
    required: false
---

# Extraction d'Inputs Pine Script v6

Cette commande extrait et enrichit les inputs depuis votre description et/ou screenshot, sans créer l'indicateur.

## Input Utilisateur

**Description:** {{args.description}}

{{#if args.screenshot}}
**Screenshot:** {{args.screenshot}}
{{/if}}

---

## Action: Extraction et Enrichissement

Invoquer le skill `pinescript-extraction` pour extraire les inputs structurés.

### Process
Le skill va:
1. **Appeler MCP Tool** `extract_pinescript_inputs` pour extraction technique
2. **Enrichir** avec valeurs par défaut intelligentes selon le type d'indicateur
3. **Regrouper** par catégories (identification, paramètres, visuels, logique)
4. **Valider** la cohérence sémantique
5. **Filtrer** pour garder uniquement les inputs pertinents

---

## Output Format

Afficher le JSON structuré complet avec explications:

```
✅ Extraction Complète!

📊 Inputs Détectés et Enrichis:

{
  "identification": {
    "type": "RSI",
    "name": "RSI Enhanced"
  },
  "parameters": {
    "periods": [14],
    "thresholds": {
      "overbought": 70,
      "oversold": 30
    },
    "levels": [50],
    "timeframes": []
  },
  "visuals": {
    "colors": {
      "overbought": "red",
      "oversold": "green",
      "midline": "gray"
    },
    "lineStyles": {
      "width": 2,
      "style": "dashed"
    },
    "background": true,
    "dashboard": null
  },
  "logic": {
    "crossovers": ["RSI/50"],
    "divergences": [],
    "alerts": ["threshold_breach"]
  }
}

🤖 Enrichissements Appliqués:
   • Nom: "RSI Enhanced" (généré)
   • Thresholds: 70/30 (standards RSI)
   • Niveau médian: 50 (ajouté)
   • Couleurs: rouge/vert/gris (suggérées)
   • Background: activé (détecté "zones")
   • Croisement: RSI/50 (inféré)
   • Alerte: seuils franchis (suggérée)

✔️  Validation: Aucune erreur détectée
```

---

## Instructions pour l'Utilisateur

Après affichage du JSON:

### Étape 1: Copier le JSON
Copiez le JSON complet affiché ci-dessus.

### Étape 2: Modifier selon vos besoins

**Simplifier (garder l'essentiel):**
```json
{
  "identification": {"type": "RSI", "name": "Simple RSI"},
  "parameters": {"periods": [21], "thresholds": {"overbought": 75, "oversold": 25}}
}
```

**Ajuster les valeurs:**
```json
{
  "identification": {"type": "RSI", "name": "My Custom RSI"},
  "parameters": {
    "periods": [14],
    "thresholds": {"overbought": 80, "oversold": 20}
  },
  "visuals": {
    "colors": {"overbought": "orange", "oversold": "blue"}
  }
}
```

**Focus sur une spécification:**
```json
{
  "identification": {"type": "RSI", "name": "RSI Divergence Detector"},
  "parameters": {"periods": [14]},
  "logic": {"divergences": ["bullish", "bearish"]}
}
```

### Étape 3: Utiliser avec `/create-indicator`

Une fois le JSON modifié selon vos besoins:

```bash
/create-indicator <votre_json_modifié>
```

---

## Exemples d'Utilisation

### Exemple 1: RSI Simple
```bash
/extract-inputs "RSI période 14 avec zones overbought/oversold"
```

### Exemple 2: MACD avec Screenshot
```bash
/extract-inputs "MACD avec histogram coloré" ~/macd_screenshot.png
```

### Exemple 3: Indicateur Composite
```bash
/extract-inputs "Indicateur composite: RSI + Stochastic + Volume avec scoring 0-100"
```

---

## Cas Particuliers

### Si extraction échoue
Si le type d'indicateur n'est pas détecté:
```
❌ ERREUR: Type d'indicateur non détecté
💡 Veuillez spécifier explicitement le type (RSI, MACD, Stochastic, etc.)
```

Ajoutez le type explicitement:
```bash
/extract-inputs "RSI avec mes paramètres custom"
```

### Si vous voulez créer directement
Si vous connaissez déjà vos inputs et ne voulez pas d'extraction:
```bash
/create-indicator {"identification":{"type":"RSI"},"parameters":{"periods":[14]}}
```

---

## Workflow Complet

```
1. /extract-inputs "description" [screenshot]
       ↓
   JSON affiché avec enrichissements
       ↓
2. Copier et modifier JSON
       ↓
3. /create-indicator <JSON_modifié>
       ↓
   Code Pine Script v6 généré
```

---

## Avantages de ce Workflow

✅ **Contrôle total** - Vous voyez et modifiez tout
✅ **Simplicité** - Supprimez ce qui est inutile
✅ **Focus** - Gardez uniquement vos spécifications
✅ **Réutilisable** - Sauvegardez JSON pour réutilisation
✅ **Partageable** - Partagez JSON comme templates
✅ **Debuggable** - Validation avant création

---

**Cette commande ne crée PAS l'indicateur - elle extrait uniquement les inputs structurés.**

**Pour créer l'indicateur, utilisez:** `/create-indicator <JSON>`
