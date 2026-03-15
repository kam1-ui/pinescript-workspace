---
command: create-from-description
description: "[LEGACY] Raccourci extraction + création automatique - Utilisez /extract-inputs puis /create-indicator pour contrôle total"
args:
  - name: description
    description: Description de l'indicateur à créer
    required: true
  - name: screenshot
    description: Chemin vers screenshot des paramètres (optionnel)
    required: false
---

# [LEGACY] Créer Indicateur Pine Script v6 (Raccourci)

⚠️  **RECOMMANDATION:** Pour un contrôle total sur l'extraction et la création, utilisez plutôt:

```
1. /extract-inputs "description" [screenshot]
   → Affiche JSON, vous modifiez

2. /create-indicator <JSON_modifié>
   → Crée l'indicateur
```

---

## Ce Que Fait Cette Commande

Cette commande combine automatiquement:
1. **Extraction** via `pinescript-extraction`
2. **Création** via `indicator-orchestrator`

**Workflow automatique:**
```
Description + Screenshot
    ↓
Extraction automatique
    ↓
Affichage JSON
    ↓
Demande confirmation utilisateur
    ↓
Création indicateur (si confirmé)
```

---

## Input Utilisateur

**Description:** {{args.description}}

{{#if args.screenshot}}
**Screenshot:** {{args.screenshot}}
{{/if}}

---

## ÉTAPE 1: Extraction Automatique

Invoquer le skill `pinescript-extraction` avec:
```javascript
{
  screenshot: "{{args.screenshot}}"{{#unless args.screenshot}} // null{{/unless}},
  textDescription: "{{args.description}}"
}
```

Le skill va extraire et enrichir les inputs automatiquement.

### Affichage des Inputs Extraits

```
✅ Extraction Complète!

📊 Inputs Détectés:
{
  "identification": {"type": "RSI", "name": "RSI Enhanced"},
  "parameters": {"periods": [14], "thresholds": {...}},
  "visuals": {...},
  "logic": {...}
}

🤖 Enrichissements Appliqués:
   • Nom: "RSI Enhanced"
   • Thresholds: 70/30
   • Couleurs: rouge/vert/gris
   • etc.
```

---

## ÉTAPE 2: Confirmation Utilisateur

**Afficher le message suivant:**

```
📝 Inputs extraits ci-dessus.

Voulez-vous créer l'indicateur avec ces inputs?

Options:
  1. ✅ OUI - Créer avec ces inputs
  2. ✏️  MODIFIER - Je veux ajuster les inputs d'abord
  3. ❌ ANNULER - Annuler la création

💡 Si vous choisissez MODIFIER:
   - Copiez le JSON ci-dessus
   - Modifiez-le selon vos besoins
   - Utilisez: /create-indicator <JSON_modifié>
```

### Si Utilisateur Confirme "OUI"

Passer directement à l'**ÉTAPE 3: Création Indicateur**

### Si Utilisateur Choisit "MODIFIER"

```
💡 Pour modifier les inputs:

1. Copiez le JSON affiché ci-dessus
2. Modifiez-le (simplifier, ajuster valeurs, etc.)
3. Utilisez: /create-indicator <votre_json_modifié>

Exemple de simplification:
{
  "identification": {"type": "RSI", "name": "Simple RSI"},
  "parameters": {"periods": [21], "thresholds": {"overbought": 75}}
}
```

**ARRÊTER l'exécution** - ne pas passer à l'étape 3

### Si Utilisateur Choisit "ANNULER"

```
❌ Création annulée.

💡 Vous pouvez:
   - /extract-inputs "..." pour réessayer l'extraction
   - /create-indicator {...} pour créer avec inputs directs
```

**ARRÊTER l'exécution**

---

## ÉTAPE 3: Création Indicateur (Si Confirmé)

Lancer l'agent `indicator-orchestrator` avec les inputs extraits.

### États Exécutés (3-9)

**États 1-2 SAUTÉS** (extraction déjà faite)

1. **DOCUMENTATION_SEARCH** - Rechercher fonctions (pine-docs)
2. **CODE_GENERATION** - Générer code (pine-indicator)
3. **CONFLICT_RESOLUTION** - Résoudre conflits (si nécessaire)
4. **TESTING** - Tester compilation/affichage
5. **DEBUG_COMPILATION** - Corriger erreurs (si nécessaire)
6. **DEBUG_VISUAL** - Corriger visuels (si nécessaire)
7. **FINALIZATION** - Finaliser code

---

## Reporting

Afficher progression comme dans `/create-indicator`:

```
🚀 Création d'Indicateur...

🔄 État 3: DOCUMENTATION_SEARCH
   ✅ Fonctions trouvées

🔄 État 4: CODE_GENERATION
   ✅ Code généré (52 lignes)

🔄 État 6: TESTING
   ✅ Validation réussie

🔄 État 9: FINALIZATION
   ✅ Code finalisé

─────────────────────────────────────────────

✅ Indicateur Créé avec Succès!

📝 Code Final:
[Code Pine Script v6]
```

---

## Exemples d'Utilisation

### Exemple 1: RSI Simple
```bash
/create-from-description "RSI avec zones overbought/oversold"
```

### Exemple 2: MACD avec Screenshot
```bash
/create-from-description "MACD histogram coloré" ~/macd.png
```

### Exemple 3: Indicateur Composite
```bash
/create-from-description "RSI + Stochastic avec dashboard scoring"
```

---

## Gestion des Erreurs

### Si Extraction Échoue

```
❌ ERREUR: Impossible d'extraire les inputs

Problème: Type d'indicateur non détecté

💡 Solutions:
1. Spécifier explicitement le type:
   /create-from-description "Indicateur RSI avec mes paramètres"

2. Utiliser workflow manuel:
   /extract-inputs "..." [screenshot]
   → modifier JSON
   /create-indicator <JSON>
```

### Si Création Échoue

Afficher meilleur code obtenu + instructions comme dans `/create-indicator`

---

## Pourquoi C'est [LEGACY]?

Cette commande est pratique mais **limite le contrôle utilisateur**:

❌ Pas de visibilité complète sur extraction
❌ Pas de modification facile des inputs
❌ Tout ou rien (confirmer ou annuler)

### Workflow Recommandé (2 Commandes)

✅ **Plus de contrôle** - Voyez et modifiez tout
✅ **Plus flexible** - Focus sur ce qui compte
✅ **Plus réutilisable** - Sauvegardez JSON
✅ **Plus debuggable** - Testez chaque phase

```
/extract-inputs "description" → JSON
   ↓ (vous modifiez)
/create-indicator <JSON> → Code
```

---

## Migration

**Cette commande restera disponible** pour compatibilité et utilisateurs préférant le workflow automatique.

**Pour nouveaux workflows:** Utilisez `/extract-inputs` + `/create-indicator`

---

**Cette commande combine extraction et création en un seul workflow automatique.**

**Pour contrôle total, utilisez les commandes séparées.**
