# Pine Script v6 Workspace

## Règle LLM — Point d'entrée obligatoire

Toujours consulter `pinescriptv6-main/LLM_MANIFEST.md` en premier pour localiser
le bon fichier de référence avant de générer du code.

Ne jamais inventer de syntaxe. Si une fonction n'est pas dans les fichiers de référence,
elle n'existe probablement pas en v6 ou a été renommée.

## Règles de génération

1. Tous les scripts commencent par `//@version=6`
2. Préférer les fonctions `ta.*` aux calculs manuels
3. Si une fonction n'est pas dans les fichiers de référence, ne PAS l'inventer
4. Pour les stratégies, consulter `reference/functions/strategy.md`
5. Pour les visuels complexes, consulter `reference/functions/drawing.md`

## Routing selon la demande

| Demande | Fichiers à consulter |
|---------|---------------------|
| Indicateur (RSI, EMA, MACD...) | `reference/functions/ta.md` + `reference/functions/drawing.md` |
| Stratégie / backtest | `reference/functions/ta.md` + `reference/functions/strategy.md` |
| Visuels (box, line, label, polyline) | `reference/functions/drawing.md` |
| Arrays, Maps, Matrices | `reference/functions/collections.md` |
| Données externes / multi-timeframe | `reference/functions/request.md` |
| Erreur de compilation | `concepts/common_errors.md` |
| Variable qui reset chaque barre | `concepts/execution_model.md` |
| Multi-timeframe / repainting | `concepts/timeframes.md` |
| Couleurs / transparence | `concepts/colors_and_display.md` |

## MCP disponible

Le serveur `pinescript-v6` expose 6 outils :

- `search_pinescript_function` — chercher une fonction par nom (ex: `ta.rsi`)
- `search_pinescript_concept` — chercher un concept (ex: `execution model`)
- `get_pinescript_examples` — obtenir des exemples de code
- `search_pinescript_error` — trouver la solution à une erreur
- `list_pinescript_functions` — lister les fonctions par namespace
- `extract_pinescript_inputs` — extraire les specs d'un indicateur depuis une description

## Contexte trading personnel

- Instrument principal : NQ (Nasdaq futures, CME)
- Prop firm : TakeProfitTrader
- Logiciel principal : DeepCharts (analyse) + TradingView (Pine Script)
- Objectif : indicateurs d'analyse technique + stratégies backtestables sur NQ

## Structure du workspace

- `scripts/` : tes fichiers .pine (indicateurs et stratégies)
- `pinescriptv6-main/` : documentation de référence officielle — NE PAS MODIFIER
