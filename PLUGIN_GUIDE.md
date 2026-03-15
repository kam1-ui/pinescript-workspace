# 🎯 Guide du Plugin Pine Script v6 Expert

## Vue d'Ensemble

Ce plugin transforme votre environnement Claude en un **système d'orchestration intelligent** pour créer des indicateurs Pine Script v6.

### Architecture

```
Agent Orchestrateur (Smart)
    ↓
┌───────────────────────────────────────┐
│  Workflow State Machine               │
│                                       │
│  EXTRACTION → DOC_SEARCH →           │
│  CODE_GEN → [CONFLICT?] →            │
│  TESTING → [ERROR?] → DEBUG →        │
│  FINALIZATION                        │
└───────────────────────────────────────┘
    ↓
Invoque automatiquement les Skills:
- pinescript-docs (recherche)
- pinescript-indicator (génération)
- pinescript-debug (correction)
- pinescript-visual (affichage)
```

---

## 🚀 Installation

### Méthode 1: Clone Complet (Recommandé)

```bash
# 1. Cloner le repository
git clone https://github.com/kam1-ui/pinescriptv6-main.git

# 2. Le plugin est déjà configuré!
cd pinescriptv6-main

# 3. Installer le serveur MCP
cd pinescriptv6-mcp
npm install
npm run build
```

### Méthode 2: Activation dans Claude Desktop

Le plugin s'active automatiquement si vous avez:
- Le dossier `.claude-plugin/` présent
- Le fichier `plugin.json` valide

---

## 🎯 Utilisation

### Commande Principale: `/create-from-description`

**Syntaxe:**
```
/create-from-description "description de l'indicateur" [screenshot optionnel]
```

**Exemples:**

#### 1. RSI Simple
```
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

#### 2. MACD Complexe
```
/create-from-description "MACD avec périodes 12,26,9. Histogram coloré (vert positif, rouge négatif). Labels sur divergences bullish/bearish. Alertes sur croisements"
```

**L'orchestrateur va:**
1. Extraire: MACD(12,26,9), histogram, divergences, alertes
2. Chercher fonctions appropriées
3. Générer code avec détection de divergences
4. Corriger erreurs de logique
5. Optimiser affichage histogram
6. Finaliser avec alertes

#### 3. Indicateur Composite avec Screenshot
```
/create-from-description "Indicateur composite RSI+Stochastic+Volume avec scoring 0-100" ~/screenshot.png
```

L'orchestrateur analysera aussi le screenshot pour:
- Paramètres visibles
- Couleurs exactes
- Disposition des éléments

---

## 🔄 Workflow Automatique

### États du State Machine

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

## 🎨 Hooks Automatiques

### Hook 1: Détection de Conflits de Fonctions

**Trigger:** Après CODE_GENERATION

**Conflits Détectés:**

| Problème | Détection | Solution |
|----------|-----------|----------|
| `hline()` sans thickness | Analyse paramètres | Utilise `line.new()` |
| `security()` déprécié | Check v6 compliance | Utilise `request.security()` |
| Series string dans title | Type checking | Utilise simple string |

**Action:**
```
⚠️  HOOK: Conflit détecté!
    └─> Transition: CONFLICT_RESOLUTION
    └─> Invoke: pinescript-docs
    └─> Action: Trouver alternatives
```

### Hook 2: Détection d'Erreurs de Compilation

**Trigger:** Pendant TESTING

**Erreurs Détectées:**
- Variables non déclarées
- Types incompatibles
- Syntaxe incorrecte
- Fonctions obsolètes

**Action:**
```
❌ HOOK: Erreur compilation!
    └─> Transition: DEBUG_COMPILATION
    └─> Invoke: pinescript-debug
    └─> Action: Corriger code
```

### Hook 3: Détection de Problèmes d'Affichage

**Trigger:** Pendant TESTING

**Problèmes Détectés:**
- Couleurs incorrectes
- Épaisseurs manquantes
- Overlay incorrect
- Positions de labels

**Action:**
```
🎨 HOOK: Problème affichage!
    └─> Transition: DEBUG_VISUAL
    └─> Invoke: pinescript-visual
    └─> Action: Corriger visuels
```

---

## 📊 Exemple de Sortie

```
🚀 Création d'Indicateur Pine Script v6

📝 Description: RSI 14 avec zones overbought/oversold

─────────────────────────────────────────────

🔄 Iteration 1: EXTRACTION
   ✅ Paramètres extraits:
      - Type: RSI
      - Période: 14
      - Overbought: 70 (rouge)
      - Oversold: 30 (vert)
      - Background: oui

🔄 Iteration 2: DOCUMENTATION_SEARCH
   ✅ Fonctions trouvées:
      - ta.rsi()
      - hline()
      - bgcolor()

🔄 Iteration 3: CODE_GENERATION
   ✅ Code généré (45 lignes)

⚠️  HOOK: Conflit détecté!
   Problème: hline() ne supporte pas linewidth
   Action: Recherche d'alternatives...

🔄 Iteration 4: CONFLICT_RESOLUTION
   ✅ Alternative trouvée: line.new()

🔄 Iteration 5: CODE_GENERATION
   ✅ Code régénéré avec line.new() (52 lignes)

🔄 Iteration 6: TESTING
   ✅ Compilation: OK
   ✅ Affichage: OK
   ✅ Logique: OK

🔄 Iteration 7: FINALIZATION
   ✅ Code finalisé et documenté

─────────────────────────────────────────────

✅ Indicateur Créé avec Succès!

📊 Statistiques:
   - Itérations totales: 7
   - États visités: EXTRACTION → DOC_SEARCH → CODE_GEN → CONFLICT_RES → CODE_GEN → TESTING → FINALIZATION
   - Problèmes résolus: 1 (conflit hline)
   - Lignes de code: 52

🔧 Corrections Appliquées:
   1. Remplacé hline() par line.new() pour support linewidth

📝 Code Final:

//@version=6
indicator("RSI Enhanced", overlay=false)

// Inputs
length = input.int(14, "RSI Period", minval=1)
obLevel = input.int(70, "Overbought", minval=50, maxval=100)
osLevel = input.int(30, "Oversold", minval=0, maxval=50)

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

// Background colors
bgcolor(rsi > obLevel ? color.new(color.red, 90) : na)
bgcolor(rsi < osLevel ? color.new(color.green, 90) : na)

💡 Instructions d'Utilisation:
1. Copier le code ci-dessus
2. Ouvrir TradingView Pine Editor
3. Coller et sauvegarder
4. Ajouter au graphique
5. Configurer les paramètres si nécessaire

─────────────────────────────────────────────
```

---

## ⚙️ Configuration

### Plugin Manifest (`.claude-plugin/plugin.json`)

Le manifest déclare:
- **Skills disponibles** (5 skills)
- **Agent orchestrateur** (1 agent)
- **Commandes** (1 slash command)
- **Serveur MCP** (configuration automatique)

### Personnalisation

Vous pouvez modifier:

**Nombre d'itérations max:**
```markdown
# Dans .claude/agents/indicator-orchestrator.md
max_iterations: 10  # Changer cette valeur
```

**Verbosité du reporting:**
```markdown
# Dans .claude/commands/create-from-description.md
## Reporting
Affiche la progression à chaque étape majeure  # Modifier selon besoin
```

---

## 🐛 Troubleshooting

### Le plugin ne s'active pas

**Vérification:**
```bash
# Vérifier présence du manifest
ls .claude-plugin/plugin.json

# Vérifier structure
cat .claude-plugin/plugin.json
```

### La commande `/create-from-description` n'existe pas

**Solution:**
```bash
# Vérifier présence
ls .claude/commands/create-from-description.md

# Redémarrer Claude Desktop
```

### L'orchestrateur boucle indéfiniment

**Cause:** Conflit non résolu

**Solution:** Augmenter les logs de debug dans l'agent

### Les skills ne sont pas invoqués

**Vérification:**
```bash
# Vérifier que les skills existent
ls .claude/skills/
```

---

## 📚 Composants du Plugin

### 1. Plugin Manifest
`.claude-plugin/plugin.json` - Configuration principale

### 2. Agent Orchestrateur
`.claude/agents/indicator-orchestrator.md` - State machine intelligent

### 3. Slash Command
`.claude/commands/create-from-description.md` - Point d'entrée utilisateur

### 4. Skills (5)
- `pinescript-indicator.md`
- `pinescript-strategy.md`
- `pinescript-visual.md`
- `pinescript-debug.md`
- `pinescript-docs.md`

### 5. Serveur MCP
`pinescriptv6-mcp/` - Backend documentation

---

## 🎓 Cas d'Usage Avancés

### 1. Indicateur Multi-Timeframe

```
/create-from-description "RSI sur 3 timeframes (5min, 15min, 1h). Dashboard table affichant les 3 valeurs. Background coloré si les 3 sont alignés bullish/bearish"
```

### 2. Système de Scoring

```
/create-from-description "Système composite: RSI(14) + Stochastic(14,3,3) + ADX(14). Score de 0-100 avec: 0-30=bearish fort, 30-45=bearish, 45-55=neutre, 55-70=bullish, 70-100=bullish fort. Affiche score dans label + background coloré"
```

### 3. Détection de Patterns

```
/create-from-description "Détecteur de divergences RSI bullish/bearish. Labels sur graphique aux points de divergence. Alertes quand divergence détectée. Table avec statistiques (nombre de divergences, taux de réussite estimé)"
```

---

## 🚀 Évolutions Futures

Améliorations possibles:
- [ ] Support des stratégies (pas juste indicateurs)
- [ ] Import de code existant pour amélioration
- [ ] Export direct vers TradingView API
- [ ] Backtesting automatique avec rapports

---

## 📞 Support

**Documentation:**
- README.md
- GUIDE_DEMARRAGE.md
- CACHE_PERFORMANCE.md

**Problèmes:**
- GitHub Issues: https://github.com/kam1-ui/pinescriptv6-main/issues

---

**Créé avec ❤️ pour automatiser la création d'indicateurs Pine Script v6**

*Version: 1.0.0 - Plugin Agent SDK*
