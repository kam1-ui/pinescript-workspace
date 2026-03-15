# Guide Complet des Inputs - Pine Script v6 Orchestrator

## Table des Matières

1. [Inputs Disponibles](#inputs-disponibles)
2. [Slash Command](#slash-command)
3. [Description Textuelle](#description-textuelle)
4. [Screenshot](#screenshot)
5. [Configuration Orchestrateur](#configuration-orchestrateur)
6. [Variables Contextuelles](#variables-contextuelles)
7. [Patterns de Description](#patterns-de-description)
8. [Inputs pour Skills](#inputs-pour-skills)
9. [Mots-Clés Détectés](#mots-clés-détectés)
10. [Exemples Complets](#exemples-complets)

---

## 1. Inputs Disponibles

L'orchestrateur Pine Script v6 accepte plusieurs types d'inputs pour créer des indicateurs personnalisés automatiquement.

---

## 2. Slash Command: `/create-from-description`

### Arguments

#### `args.description` (REQUIS)
- Description textuelle de l'indicateur à créer
- Peut inclure: type, paramètres, couleurs, lignes, alertes

#### `args.screenshot` (OPTIONNEL)
- Chemin vers un fichier image (PNG, JPG)
- Utilisé pour extraire paramètres visuels additionnels

### Exemples d'Utilisation

```bash
# Simple
/create-from-description "RSI 14 avec overbought 70 rouge et oversold 30 vert"

# Avec screenshot
/create-from-description "MACD avec histogram coloré" ~/screenshot.png

# Complexe
/create-from-description "Indicateur composite RSI+Stochastic+Volume avec scoring 0-100 et dashboard"
```

---

## 3. Description Textuelle - Éléments Détectables

### Type d'Indicateur
- RSI, MACD, Stochastic, Bollinger Bands
- Moving Averages (SMA, EMA, WMA)
- Volume indicators
- Custom composite

### Paramètres Numériques

**Périodes:**
- "RSI **14**"
- "MACD **12,26,9**"
- "EMA **20**"

**Seuils:**
- "overbought à **70**"
- "oversold à **30**"

**Niveaux:**
- "niveau **50**"
- "zone **20-80**"

### Éléments Visuels

#### Couleurs
- Noms: "rouge", "vert", "bleu", "orange"
- Pine Script: "color.red", "color.green"
- RGB/Hex: "#FF0000", "rgb(255,0,0)"
- Transparence: "rouge avec 80% transparence"

#### Lignes
- "ligne épaisse" → linewidth=2
- "ligne fine" → linewidth=1
- "ligne pointillée" → style=line.style_dashed
- "ligne continue" → style=line.style_solid

#### Shapes
- "triangles sur croisements"
- "cercles aux sommets"
- "croix aux divergences"

#### Labels
- "labels avec valeur"
- "étiquettes sur signaux"

#### Background
- "background coloré"
- "fond vert si bullish, rouge si bearish"

#### Dashboard/Table
- "table affichant scores"
- "dashboard avec 3 colonnes"

### Conditions et Logique

#### Croisements
- "croisement RSI et niveau 50"
- "crossover EMA 20/50"

#### Divergences
- "divergences bullish/bearish"
- "détection de divergences RSI"

#### Alertes
- "alerte sur croisement"
- "notification quand RSI > 70"

#### Multi-timeframe
- "RSI sur 3 timeframes (5m, 15m, 1h)"
- "compare daily et weekly"

---

## 4. Screenshot - Informations Extractibles

Si vous fournissez un screenshot, l'orchestrateur analyse:

### Paramètres Visibles
- Valeurs dans les inputs TradingView
- Périodes affichées
- Seuils numériques

### Couleurs Exactes
- Couleur des lignes principales
- Couleur des niveaux
- Background colors
- Histogram colors

### Styles Graphiques
- Épaisseur des lignes (thin/thick)
- Style (solid/dashed/dotted)
- Positions des éléments

### Disposition
- Overlay=true/false
- Position des labels
- Structure du dashboard

---

## 5. Configuration de l'Orchestrateur

### Dans `.claude/agents/indicator-orchestrator.md`

```yaml
max_iterations: 10
  # Nombre max de boucles avant arrêt
  # Modifiable: 5 (rapide) à 20 (très approfondi)

tools:
  - Read: Lecture de fichiers
  - Skill: Invocation de skills
  # Ajoutez d'autres tools si nécessaire
```

### Dans `.claude/commands/create-from-description.md`

```yaml
Reporting Verbosity:
  # Ligne 59-64: Format de progression
  # Modifiable pour plus/moins de détails

Exemples d'Usage:
  # Ligne 94-108: Templates d'exemples
  # Ajoutez vos propres templates
```

---

## 6. Variables Contextuelles Automatiques

L'orchestrateur capture automatiquement:

### userInput
- `description`: Texte de description
- `screenshot`: Chemin image (si fourni)

### requirements (extrait)
- `type`: Type d'indicateur
- `parameters`: Dict des paramètres
- `visual`: Dict des exigences visuelles
- `alerts`: Dict des conditions d'alerte

### functions (trouvées)
- `technical`: ta.rsi(), ta.ema(), etc.
- `display`: plot(), plotshape(), etc.
- `helpers`: line.new(), label.new(), etc.

### code (généré)
- `version`: Toujours v6
- `lines`: Nombre de lignes
- `state`: État de validation

### testResults
- `compilationErrors`: Liste d'erreurs
- `displayIssues`: Problèmes visuels
- `logicWarnings`: Avertissements logiques

---

## 7. Patterns de Description Recommandés

### Template Simple
```
[TYPE] [PÉRIODES] avec [NIVEAUX/SEUILS], [COULEURS], [ÉLÉMENTS VISUELS]
```

**Exemple:**
```
RSI 14 avec overbought 70 rouge et oversold 30 vert, background coloré
```

### Template Intermédiaire
```
[TYPE] [PÉRIODES]. [VISUALISATION]. [CONDITIONS]. [ALERTES]
```

**Exemple:**
```
MACD 12,26,9. Histogram vert si positif, rouge si négatif. Labels sur divergences. Alertes croisements
```

### Template Avancé
```
[INDICATEUR COMPOSITE]: [COMPOSANTS]. [SCORING/DASHBOARD]. [VISUALISATION]. [CONDITIONS COMPLEXES]
```

**Exemple:**
```
Indicateur composite: RSI(14) + Stochastic(14,3,3) + ADX(14). Score 0-100 dans dashboard. Background coloré selon force. Alertes sur score extrêmes
```

---

## 8. Inputs pour Skills Individuels

### `pinescript-docs`

```yaml
action:
  - "find_functions": Recherche de fonctions
  - "find_alternatives": Trouver alternatives
  - "explain_concept": Expliquer un concept

requirements:
  - Query de recherche ou dict de besoins

conflict (pour alternatives):
  - Description du conflit détecté
```

### `pinescript-indicator`

```yaml
requirements:
  - Dict extrait en phase EXTRACTION

functions:
  - Liste de fonctions recommandées

context (optionnel):
  - Informations additionnelles
```

### `pinescript-debug`

```yaml
code:
  - Code à déboguer

errors:
  - Liste d'erreurs de compilation

action:
  - "fix_compilation": Corriger compilation
  - "fix_logic": Corriger logique
```

### `pinescript-visual`

```yaml
code:
  - Code à corriger visuellement

issues:
  - Liste de problèmes d'affichage

action:
  - "fix_display": Corriger affichage
  - "optimize_colors": Optimiser couleurs
```

---

## 9. Mots-Clés Détectés Automatiquement

### Indicateurs Techniques
```
RSI, MACD, Stochastic, Bollinger Bands, EMA, SMA, WMA,
ATR, ADX, CCI, OBV, Volume, VWAP, Pivot Points,
Ichimoku, Fibonacci, Parabolic SAR
```

### Actions Visuelles
```
plot, ligne, courbe, histogram, bar, shape, label,
étiquette, table, dashboard, background, fond, couleur,
épaisseur, pointillé, continu
```

### Conditions
```
croisement, crossover, divergence, signal, alerte,
notification, condition, si, quand, trigger, bullish,
bearish, hausse, baisse
```

### Niveaux
```
overbought, oversold, surachat, survente, niveau,
seuil, zone, range, limite
```

---

## 10. Exemples Complets

### Exemple 1: RSI Simple

```bash
/create-from-description "RSI période 14 avec overbought à 70 (ligne rouge) et oversold à 30 (ligne verte), background coloré"
```

**L'orchestrateur va:**
1. Extraire: RSI(14), niveaux 70/30, couleurs rouge/vert, background
2. Chercher fonctions: ta.rsi(), hline(), bgcolor()
3. Générer code initial
4. Détecter: hline() ne supporte pas linewidth
5. Corriger: Utiliser line.new() à la place
6. Tester: Vérifier compilation et affichage
7. Finaliser: Code prêt!

### Exemple 2: MACD Complexe

```bash
/create-from-description "MACD avec périodes 12,26,9. Histogram coloré (vert positif, rouge négatif). Labels sur divergences bullish/bearish. Alertes sur croisements"
```

**L'orchestrateur va:**
1. Extraire: MACD(12,26,9), histogram, divergences, alertes
2. Chercher fonctions appropriées
3. Générer code avec détection de divergences
4. Corriger erreurs de logique
5. Optimiser affichage histogram
6. Finaliser avec alertes

### Exemple 3: Indicateur Composite

```bash
/create-from-description "Indicateur composite RSI+Stochastic+Volume avec scoring 0-100" ~/screenshot.png
```

L'orchestrateur analysera aussi le screenshot pour:
- Paramètres visibles
- Couleurs exactes
- Disposition des éléments

### Exemple 4: SuperTrend Multi-Timeframe

```bash
/create-from-description "
Indicateur SuperTrend Multi-Timeframe:

Composants:
- SuperTrend sur 3 timeframes (5m, 15m, 1h)
- Périodes: 10, 3 (multiplier)

Visualisation:
- Ligne principale épaisse (2px)
- Vert si bullish, rouge si bearish
- Pointillés pour timeframes secondaires
- Background vert léger si 3 timeframes alignés bullish
- Background rouge léger si 3 timeframes alignés bearish

Dashboard:
- Table 3x3 en haut à droite
- Affiche valeur SuperTrend par timeframe
- Couleur des cellules selon tendance

Alertes:
- Changement de tendance sur 1h
- Alignement des 3 timeframes

Paramètres configurables:
- Périodes (défaut 10)
- Multiplier (défaut 3)
- Timeframes (5m, 15m, 1h)
" ~/supertrend_example.png
```

---

## Tableau Récapitulatif

| Input | Type | Requis | Usage |
|-------|------|--------|-------|
| `description` | string | ✅ | Description textuelle complète |
| `screenshot` | filepath | ❌ | Chemin vers image de référence |
| Type indicateur | keyword | Auto | RSI, MACD, custom, etc. |
| Paramètres numériques | numbers | Auto | Périodes, seuils, niveaux |
| Couleurs | keywords/hex | Auto | rouge, #FF0000, color.red |
| Styles visuels | keywords | Auto | épaisse, pointillée, etc. |
| Conditions | keywords | Auto | croisement, divergence, etc. |
| Alertes | keywords | Auto | alerte, notification, etc. |

---

## Workflow Automatique

```
1. EXTRACTION
   └─> Analyse la description
   └─> Extrait paramètres

2. DOCUMENTATION_SEARCH
   └─> Invoke: pinescript-docs
   └─> Trouve fonctions appropriées

3. CODE_GENERATION
   └─> Invoke: pinescript-indicator
   └─> Génère code initial

4. CONFLICT_RESOLUTION (si conflit détecté)
   └─> HOOK activé!
   └─> Invoke: pinescript-docs
   └─> Trouve alternatives
   └─> Retour à CODE_GENERATION

5. TESTING
   └─> Simule test TradingView
   └─> Vérifie compilation + affichage

6. DEBUG_COMPILATION (si erreur)
   └─> HOOK activé!
   └─> Invoke: pinescript-debug
   └─> Corrige erreurs
   └─> Retour à TESTING

7. DEBUG_VISUAL (si problème affichage)
   └─> HOOK activé!
   └─> Invoke: pinescript-visual
   └─> Corrige couleurs/lignes
   └─> Retour à TESTING

8. FINALIZATION
   └─> Code final validé
   └─> Documentation générée
   ✅ TERMINÉ!
```

---

## Hooks Automatiques

### Hook 1: Détection de Conflits de Fonctions

**Trigger:** Après CODE_GENERATION

**Conflits Détectés:**

| Problème | Détection | Solution |
|----------|-----------|----------|
| `hline()` sans thickness | Analyse paramètres | Utilise `line.new()` |
| `security()` déprécié | Check v6 compliance | Utilise `request.security()` |
| Series string dans title | Type checking | Utilise simple string |

### Hook 2: Détection d'Erreurs de Compilation

**Trigger:** Pendant TESTING

**Erreurs Détectées:**
- Variables non déclarées
- Types incompatibles
- Syntaxe incorrecte
- Fonctions obsolètes

### Hook 3: Détection de Problèmes d'Affichage

**Trigger:** Pendant TESTING

**Problèmes Détectés:**
- Couleurs incorrectes
- Épaisseurs manquantes
- Overlay incorrect
- Positions de labels

---

## Conseils d'Utilisation

### Pour Meilleurs Résultats

1. **Soyez précis** dans vos descriptions
2. **Incluez les valeurs numériques** (périodes, seuils)
3. **Spécifiez les couleurs** souhaitées
4. **Décrivez la logique** (conditions, alertes)
5. **Utilisez des screenshots** pour référence visuelle

### Évitez

1. Descriptions trop vagues ("un bon indicateur")
2. Contradictions ("overlay et non-overlay")
3. Fonctionnalités impossibles ("prédire le futur")
4. Trop de complexité en une fois (divisez en étapes)

---

**Version:** 1.0.0
**Date:** 2025-12-17
**Créé avec:** Claude Agent SDK

---

*Ce guide vous permet de configurer vos prompts pour créer des indicateurs Pine Script v6 parfaitement adaptés à vos besoins via l'orchestrateur intelligent.*
