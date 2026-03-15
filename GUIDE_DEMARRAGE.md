# 🚀 Guide de Démarrage - Pine Script v6 pour Claude

Ce guide vous explique comment utiliser l'environnement Pine Script v6 optimisé pour Claude Code avec Skills et MCP.

---

## 📋 Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Configuration](#configuration)
3. [Les 5 Skills Pine Script](#les-5-skills-pine-script)
4. [Le Serveur MCP](#le-serveur-mcp)
5. [Exemples d'utilisation](#exemples-dutilisation)
6. [Workflows recommandés](#workflows-recommandés)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Vue d'ensemble

Vous disposez maintenant de **2 systèmes complémentaires** pour travailler avec Pine Script v6:

### 1. **Skills Claude Code** (`.claude/skills/`)
- Agents spécialisés qui lisent la documentation au besoin
- Utilisent les fichiers markdown directement
- Parfaits pour le développement interactif dans Claude Code

### 2. **Serveur MCP** (`pinescriptv6-mcp/`)
- Serveur qui indexe toute la documentation en mémoire
- Expose 5 outils programmables pour Claude Desktop
- Ultra-rapide, pas de lecture de fichiers répétée

---

## ⚙️ Configuration

### Vérification de l'installation

#### Skills (Claude Code)
```bash
# Vérifier que les skills existent
ls .claude/skills/

# Vous devriez voir:
# - pinescript-indicator.md
# - pinescript-strategy.md
# - pinescript-visual.md
# - pinescript-debug.md
# - pinescript-docs.md
```

#### Serveur MCP (Claude Desktop)
```bash
# Vérifier que le serveur est compilé
ls pinescriptv6-mcp/build/

# Vous devriez voir: index.js et autres fichiers
```

**Configuration Claude Desktop:**
- Fichier: `%APPDATA%\Claude\claude_desktop_config.json`
- Le serveur `pinescript-v6` doit être présent
- Redémarrer Claude Desktop après toute modification

---

## 🎨 Les 5 Skills Pine Script

### Comment activer un skill?

Dans Claude Code, utilisez la commande `/skill`:

```
/skill pinescript-indicator
```

Une fois activé, le skill prend le contrôle et devient expert dans son domaine.

---

### 1️⃣ **pinescript-indicator** - Créer des Indicateurs

**Quand l'utiliser?**
- Créer des indicateurs techniques personnalisés
- Utiliser RSI, SMA, EMA, MACD, etc.
- Afficher des signaux et des lignes sur le graphique

**Activation:**
```
/skill pinescript-indicator
```

**Exemples de demandes:**
```
"Crée un indicateur RSI avec zones de surachat/survente"
"Indicateur de croisement de moyennes mobiles 9/21"
"Triple EMA avec signaux de tendance"
"Bollinger Bands avec alertes"
```

**Ce que le skill fait:**
1. Lit `reference/functions/ta.md` pour les fonctions techniques
2. Lit `reference/functions/drawing.md` pour l'affichage
3. Génère du code Pine Script v6 propre et testé
4. Explique le code et propose des améliorations

**Template généré:**
```pinescript
//@version=6
indicator("Mon Indicateur", overlay=true)

// Inputs
length = input.int(14, "Période")

// Calculs
value = ta.sma(close, length)

// Affichage
plot(value, "MA", color.blue)
```

---

### 2️⃣ **pinescript-strategy** - Créer des Stratégies

**Quand l'utiliser?**
- Créer des stratégies de trading backtestables
- Ajouter des ordres d'entrée/sortie
- Implémenter stop loss et take profit
- Gérer le risk management

**Activation:**
```
/skill pinescript-strategy
```

**Exemples de demandes:**
```
"Stratégie de croisement de moyennes mobiles"
"Stratégie RSI mean reversion avec stops ATR"
"Breakout strategy avec trailing stop"
"Stratégie de suivi de tendance avec EMA"
```

**Ce que le skill fait:**
1. Lit `reference/functions/strategy.md` pour les ordres
2. Lit `reference/functions/ta.md` pour les indicateurs
3. Génère une stratégie complète avec backtesting
4. Inclut stop loss, take profit, et position sizing
5. Ajoute des paramètres réalistes (commission, slippage)

**Template généré:**
```pinescript
//@version=6
strategy("Ma Stratégie",
     overlay=true,
     initial_capital=10000,
     commission_type=strategy.commission.percent,
     commission_value=0.1)

// Conditions
longCondition = ta.crossover(ta.sma(close, 10), ta.sma(close, 20))

// Entrée
if longCondition
    strategy.entry("Long", strategy.long)

// Sortie avec stops
if strategy.position_size > 0
    stopPrice = strategy.position_avg_price * 0.98
    targetPrice = strategy.position_avg_price * 1.04
    strategy.exit("Exit", "Long", stop=stopPrice, limit=targetPrice)
```

---

### 3️⃣ **pinescript-visual** - Créer des Visuels

**Quand l'utiliser?**
- Dessiner des lignes, boxes, labels
- Créer des dashboards avec tables
- Ajouter des shapes et des marqueurs
- Créer des polylines et formes complexes
- Colorer le background

**Activation:**
```
/skill pinescript-visual
```

**Exemples de demandes:**
```
"Dessine des lignes de support/résistance automatiques"
"Crée un dashboard avec statistiques en temps réel"
"Labels de signaux buy/sell sur le graphique"
"Boxes autour des sessions de trading"
"Table avec RSI, MACD, et prix actuel"
```

**Ce que le skill fait:**
1. Lit `reference/functions/drawing.md` pour les fonctions de dessin
2. Lit tous les fichiers dans `visuals/` pour les techniques
3. Génère du code avec plots, shapes, labels, tables
4. Utilise des couleurs et styles professionnels

**Exemple de dashboard:**
```pinescript
//@version=6
indicator("Dashboard Stats", overlay=true)

var table statsTable = table.new(position.top_right, 2, 4)

if barstate.islast
    table.cell(statsTable, 0, 0, "Metric", bgcolor=color.blue)
    table.cell(statsTable, 1, 0, "Value", bgcolor=color.blue)

    table.cell(statsTable, 0, 1, "Price")
    table.cell(statsTable, 1, 1, str.tostring(close, "#.##"))

    table.cell(statsTable, 0, 2, "RSI")
    table.cell(statsTable, 1, 2, str.tostring(ta.rsi(close, 14), "#.#"))
```

---

### 4️⃣ **pinescript-debug** - Déboguer et Corriger

**Quand l'utiliser?**
- Vous avez une erreur de compilation
- Votre code ne fonctionne pas comme prévu
- Variables qui se réinitialisent
- Problèmes de performance
- Repainting

**Activation:**
```
/skill pinescript-debug
```

**Exemples de demandes:**
```
"J'ai l'erreur 'Cannot call with series string'"
"Ma variable se réinitialise à chaque barre"
"Erreur 'Undeclared identifier'"
"Mon script est trop lent, optimise-le"
"Comment éviter le repainting avec request.security?"
```

**Ce que le skill fait:**
1. Lit `concepts/common_errors.md` pour les erreurs courantes
2. Lit `writing_scripts/debugging.md` pour les techniques
3. Diagnostique le problème
4. Propose une solution avec explication
5. Ajoute du code de débogage si nécessaire

**Erreurs courantes résolues:**
- Type errors (series vs simple)
- Scope issues
- max_bars_back
- Lookahead bias
- Performance issues

---

### 5️⃣ **pinescript-docs** - Assistant Documentation

**Quand l'utiliser?**
- Chercher une fonction spécifique
- Comprendre un concept Pine Script
- Explorer les namespaces (ta, strategy, request)
- Apprendre comment fonctionne Pine Script

**Activation:**
```
/skill pinescript-docs
```

**Exemples de demandes:**
```
"Comment fonctionne ta.rsi?"
"Explique-moi l'execution model de Pine Script"
"Quelles fonctions sont dans le namespace 'ta'?"
"Comment utiliser request.security sans repainting?"
"Montre-moi toutes les fonctions de tableau (array)"
```

**Ce que le skill fait:**
1. Utilise `LLM_MANIFEST.md` pour router intelligemment
2. Lit SEULEMENT les fichiers pertinents
3. Retourne la documentation exacte
4. Donne des exemples de code
5. Suggère des fonctions connexes

**Routing intelligent:**
```
Question: "ta.rsi" → Lit reference/functions/ta.md
Question: "execution model" → Lit concepts/execution_model.md
Question: "strategy.entry" → Lit reference/functions/strategy.md
Question: "Erreur series" → Lit concepts/common_errors.md
```

---

## 🔧 Le Serveur MCP

### Qu'est-ce que c'est?

Un serveur qui tourne en arrière-plan dans Claude Desktop et expose 5 outils programmables.

### Les 5 Outils MCP

#### 1. `search_pinescript_function`
**Cherche une fonction Pine Script spécifique**

```json
{
  "function_name": "rsi",
  "namespace": "ta"
}
```

**Retourne:** Signature, description, paramètres, exemples

#### 2. `search_pinescript_concept`
**Cherche un concept ou explication**

```json
{
  "concept_name": "execution_model"
}
```

**Retourne:** Documentation complète du concept

#### 3. `get_pinescript_examples`
**Obtient des exemples de code**

```json
{
  "pattern_type": "indicator",
  "topic": "rsi"
}
```

**Retourne:** Exemples de code fonctionnels

#### 4. `search_pinescript_error`
**Trouve la solution à une erreur**

```json
{
  "error_message": "Cannot call with series string"
}
```

**Retourne:** Explication et solution

#### 5. `list_pinescript_functions`
**Liste toutes les fonctions disponibles**

```json
{
  "namespace": "ta",
  "limit": 50
}
```

**Retourne:** Liste des fonctions avec descriptions

### Comment Claude utilise les outils MCP?

**Automatiquement!** Vous n'avez rien à faire.

Quand vous demandez:
> "Comment utiliser ta.rsi?"

Claude Desktop utilise automatiquement `search_pinescript_function` en arrière-plan.

---

## 💡 Exemples d'Utilisation

### Scénario 1: Créer un indicateur RSI simple

**Dans Claude Code:**
```
/skill pinescript-indicator

Crée un indicateur RSI avec:
- Période de 14
- Ligne de surachat à 70
- Ligne de survente à 30
- Background coloré quand overbought/oversold
```

**Résultat:**
```pinescript
//@version=6
indicator("RSI Enhanced", overlay=false)

length = input.int(14, "RSI Période")
obLevel = input.int(70, "Surachat")
osLevel = input.int(30, "Survente")

rsi = ta.rsi(close, length)

plot(rsi, "RSI", color.purple, linewidth=2)
hline(obLevel, "Surachat", color.red, linestyle=hline.style_dashed)
hline(osLevel, "Survente", color.green, linestyle=hline.style_dashed)

bgcolor(rsi > obLevel ? color.new(color.red, 90) : na)
bgcolor(rsi < osLevel ? color.new(color.green, 90) : na)
```

---

### Scénario 2: Créer une stratégie de trading

**Dans Claude Code:**
```
/skill pinescript-strategy

Stratégie breakout:
- Entrée: quand le prix casse le plus haut des 20 dernières barres
- Stop loss: 2x ATR
- Take profit: 4x ATR
- Trailing stop après 2x ATR de profit
```

**Résultat:** Code complet de stratégie avec gestion des risques

---

### Scénario 3: Déboguer une erreur

**Dans Claude Code:**
```
/skill pinescript-debug

J'ai cette erreur:
"Cannot call 'plot' with argument 'title'='myticker'.
An argument of 'series string' type was used but a 'simple string' is expected"

Mon code:
plot(close, title=syminfo.ticker)
```

**Résultat:**
- Explication de l'erreur (series vs simple)
- Code corrigé
- Techniques pour déboguer à l'avenir

---

### Scénario 4: Recherche dans la doc

**Dans Claude Desktop:**
```
Comment fonctionne request.security pour éviter le repainting?
```

**Claude utilise automatiquement:** `search_pinescript_concept` → lit `concepts/timeframes.md`

**Retour:** Explication complète avec exemples

---

## 🎯 Workflows Recommandés

### Workflow 1: Développement d'indicateur complet

```
1. /skill pinescript-indicator
   "Crée un indicateur de [description]"

2. /skill pinescript-visual
   "Ajoute un dashboard avec [statistiques]"

3. /skill pinescript-debug
   "Teste et optimise le code"
```

### Workflow 2: Stratégie de trading

```
1. /skill pinescript-strategy
   "Crée une stratégie [type]"

2. /skill pinescript-debug
   "Vérifie le repainting et optimise"

3. /skill pinescript-visual
   "Ajoute des marqueurs visuels pour les trades"
```

### Workflow 3: Apprentissage

```
1. /skill pinescript-docs
   "Explique le concept X"

2. /skill pinescript-indicator
   "Crée un exemple utilisant X"

3. Tester et modifier
```

---

## 🔍 Différences: Skills vs MCP

| Aspect | Skills (Claude Code) | MCP (Claude Desktop) |
|--------|---------------------|---------------------|
| **Où?** | Claude Code CLI | Claude Desktop app |
| **Activation** | `/skill nom-skill` | Automatique |
| **Documentation** | Lit fichiers au besoin | Indexé en mémoire |
| **Vitesse** | Moyen (lit fichiers) | Ultra rapide (cache) |
| **Contexte** | Utilise des tokens | Minimal |
| **Usage** | Développement interactif | Recherche rapide |
| **Personnalisation** | Facile (éditer .md) | Code TypeScript |

### Quand utiliser quoi?

**Skills (Claude Code):**
- ✅ Développement de code complet
- ✅ Workflows multi-étapes
- ✅ Besoin de context et d'itération
- ✅ Modification de code existant

**MCP (Claude Desktop):**
- ✅ Recherche rapide dans la doc
- ✅ Questions ponctuelles
- ✅ Lookup de fonctions
- ✅ Résolution d'erreurs rapides

---

## 🐛 Troubleshooting

### Les skills ne fonctionnent pas

**Vérifications:**
```bash
# Vérifier que les skills existent
ls .claude/skills/

# Vérifier le format du frontmatter
head -5 .claude/skills/pinescript-indicator.md
```

**Solution:** Les skills doivent avoir le frontmatter YAML avec `skill:` et `description:`

---

### Le serveur MCP ne démarre pas

**Vérifications:**
```bash
# Tester le serveur manuellement
node pinescriptv6-mcp/build/index.js

# Devrait afficher:
# [PineScript MCP] Starting server...
# [PineScript MCP] Loaded X functions and Y concepts
```

**Logs Claude Desktop:**
- Windows: `%APPDATA%\Claude\logs\`
- Chercher les erreurs MCP

**Solutions communes:**
1. Recompiler: `cd pinescriptv6-mcp && npm run build`
2. Vérifier le chemin dans `claude_desktop_config.json`
3. Redémarrer Claude Desktop complètement

---

### Les outils MCP ne sont pas appelés

**Cause:** Claude Desktop n'est pas redémarré

**Solution:**
1. Quitter complètement Claude Desktop (pas juste fermer)
2. Relancer l'application
3. Créer une **nouvelle conversation**

---

### Erreur "DOCS_PATH not found"

**Cause:** Variable d'environnement mal configurée

**Solution:**
```json
{
  "mcpServers": {
    "pinescript-v6": {
      "env": {
        "DOCS_PATH": "C:/Users/Ne0R1g/Desktop/pinescriptv6-main"
      }
    }
  }
}
```

Utilisez le chemin ABSOLU, pas relatif.

---

## 📚 Ressources

### Documentation Pine Script v6
- `README.md` - Vue d'ensemble
- `LLM_MANIFEST.md` - Carte de navigation
- `reference/` - API complète
- `concepts/` - Explications détaillées
- `visuals/` - Techniques visuelles

### Fichiers importants
- `.claude/skills/` - Définitions des skills
- `pinescriptv6-mcp/` - Serveur MCP
- `claude_desktop_config.json` - Configuration

---

## 🎓 Prochaines Étapes

1. **Testez chaque skill** avec des exemples simples
2. **Créez votre premier indicateur** complet
3. **Développez une stratégie** de trading
4. **Explorez la documentation** avec pinescript-docs
5. **Combinez plusieurs skills** dans un workflow

---

## 💬 Questions Fréquentes

### Puis-je modifier les skills?

**Oui!** Les skills sont des fichiers markdown:
```bash
# Éditer un skill
notepad .claude/skills/pinescript-indicator.md
```

Ajoutez vos propres templates, exemples, ou instructions.

### Puis-je créer mes propres skills?

**Absolument!** Créez un nouveau fichier `.md` dans `.claude/skills/`:

```markdown
---
skill: mon-skill-custom
description: Mon skill personnalisé
tags: [pinescript, custom]
---

# Mon Skill

Instructions pour le skill...
```

### Le serveur MCP consomme-t-il beaucoup de ressources?

**Non.** Il indexe la doc au démarrage (~1-2 secondes) puis reste en mémoire (~10-20 MB).

### Puis-je utiliser les deux systèmes en même temps?

**Oui!** Ils sont complémentaires:
- Skills dans Claude Code pour développer
- MCP dans Claude Desktop pour rechercher

---

**Créé avec ❤️ pour optimiser votre workflow Pine Script v6**

*Dernière mise à jour: Décembre 2024*
