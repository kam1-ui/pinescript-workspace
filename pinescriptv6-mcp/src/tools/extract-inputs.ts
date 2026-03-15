/**
 * Pine Script Input Extractor
 * Extracts structured inputs from screenshots and text descriptions
 */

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
    screenshot_provided: boolean;
  };
}

interface ExtractInputsArgs {
  screenshot?: string;
  textDescription: string;
}

export async function extractPineScriptInputs(
  args: ExtractInputsArgs
): Promise<string> {

  const inputs: ExtractedInputs = {
    identification: { type: null, name: null },
    parameters: { periods: [], thresholds: {}, levels: [], timeframes: [] },
    visuals: { colors: {}, lineStyles: {}, background: false, dashboard: null },
    logic: { crossovers: [], divergences: [], alerts: [] },
    metadata: { complexity: 'simple', overlay: false, screenshot_provided: false }
  };

  // PHASE 1: Screenshot Analysis (if provided)
  if (args.screenshot) {
    inputs.metadata.screenshot_provided = true;

    // Note: Full OCR with Tesseract would go here
    // For now, we'll extract from filename patterns and rely on text description
    const screenshotName = args.screenshot.toLowerCase();

    // Try to detect indicator type from screenshot filename
    if (screenshotName.includes('rsi')) inputs.identification.type = 'RSI';
    if (screenshotName.includes('macd')) inputs.identification.type = 'MACD';
    if (screenshotName.includes('stoch')) inputs.identification.type = 'Stochastic';
  }

  // PHASE 2: Text Parsing
  const text = args.textDescription.toLowerCase();

  // GROUPE 1: IDENTIFICATION
  // Detect indicator type
  const indicatorPatterns = [
    { pattern: /\brsi\b/i, type: 'RSI' },
    { pattern: /\bmacd\b/i, type: 'MACD' },
    { pattern: /\bstochastic\b/i, type: 'Stochastic' },
    { pattern: /\bbollinger\b/i, type: 'Bollinger Bands' },
    { pattern: /\bema\b/i, type: 'EMA' },
    { pattern: /\bsma\b/i, type: 'SMA' },
    { pattern: /\bwma\b/i, type: 'WMA' },
    { pattern: /\batr\b/i, type: 'ATR' },
    { pattern: /\badx\b/i, type: 'ADX' },
    { pattern: /\bcci\b/i, type: 'CCI' },
    { pattern: /\bobv\b/i, type: 'OBV' },
    { pattern: /\bvwap\b/i, type: 'VWAP' },
    { pattern: /\bsupertrend\b/i, type: 'SuperTrend' },
  ];

  for (const { pattern, type } of indicatorPatterns) {
    if (pattern.test(text)) {
      inputs.identification.type = type;
      break;
    }
  }

  // Extract name from description or generate from type
  const nameMatch = text.match(/(?:indicateur|indicator|indic)\s+["\']?([^"\']+)["\']?/i);
  if (nameMatch) {
    inputs.identification.name = nameMatch[1].trim();
  }

  // GROUPE 2: PARAMÈTRES TECHNIQUES

  // Extract periods (numbers in context)
  const periodPatterns = [
    /(?:période|period|length)\s*(?:de|of|:)?\s*(\d+)/gi,
    /(?:rsi|ema|sma|wma)\s*\(?(\d+)\)?/gi,
    /macd\s*\(?\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)?/i,
  ];

  const allPeriods: number[] = [];
  for (const pattern of periodPatterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      for (let i = 1; i < match.length; i++) {
        if (match[i]) {
          const num = parseInt(match[i], 10);
          if (num >= 1 && num <= 500) {
            allPeriods.push(num);
          }
        }
      }
    }
  }
  inputs.parameters.periods = [...new Set(allPeriods)]; // Remove duplicates

  // Extract thresholds
  const thresholdPatterns = [
    { pattern: /(?:overbought|surachat)\s*(?:à|at|:)?\s*(\d+)/i, key: 'overbought' },
    { pattern: /(?:oversold|survente)\s*(?:à|at|:)?\s*(\d+)/i, key: 'oversold' },
    { pattern: /(?:niveau|level|seuil|threshold)\s*(?:à|at|:)?\s*(\d+)/gi, key: 'level' },
  ];

  for (const { pattern, key } of thresholdPatterns) {
    const match = text.match(pattern);
    if (match) {
      inputs.parameters.thresholds[key] = parseInt(match[1], 10);
    }
  }

  // Extract levels/zones
  const zoneMatch = text.match(/zone\s*(\d+)\s*-\s*(\d+)/i);
  if (zoneMatch) {
    inputs.parameters.levels.push(parseInt(zoneMatch[1], 10));
    inputs.parameters.levels.push(parseInt(zoneMatch[2], 10));
  }

  // Extract timeframes
  const timeframePattern = /(\d+\s*(?:m|min|h|hour|d|day|w|week))/gi;
  let tfMatch;
  while ((tfMatch = timeframePattern.exec(text)) !== null) {
    inputs.parameters.timeframes.push(tfMatch[1].replace(/\s+/g, ''));
  }

  // GROUPE 3: VISUELS

  // Extract colors
  const colorPatterns = [
    { pattern: /(?:ligne|line|couleur|color)?\s*(?:rouge|red)/i, name: 'red' },
    { pattern: /(?:ligne|line|couleur|color)?\s*(?:vert|green)/i, name: 'green' },
    { pattern: /(?:ligne|line|couleur|color)?\s*(?:bleu|blue)/i, name: 'blue' },
    { pattern: /(?:ligne|line|couleur|color)?\s*(?:orange)/i, name: 'orange' },
    { pattern: /(?:ligne|line|couleur|color)?\s*(?:jaune|yellow)/i, name: 'yellow' },
    { pattern: /#([0-9A-Fa-f]{6})/g, name: 'hex' },
  ];

  let colorIndex = 0;
  for (const { pattern, name } of colorPatterns) {
    if (pattern.test(text)) {
      const colorKey = colorIndex === 0 ? 'main' : `color${colorIndex}`;
      inputs.visuals.colors[colorKey] = name;
      colorIndex++;
    }
  }

  // Detect line styles
  if (/(?:épaisse|thick|épais)/i.test(text)) {
    inputs.visuals.lineStyles.width = 2;
  } else if (/(?:fine|thin)/i.test(text)) {
    inputs.visuals.lineStyles.width = 1;
  }

  if (/(?:pointillée?|dashed|dotted)/i.test(text)) {
    inputs.visuals.lineStyles.style = 'dashed';
  } else if (/(?:continue|solid)/i.test(text)) {
    inputs.visuals.lineStyles.style = 'solid';
  }

  // Detect shapes
  if (/triangle/i.test(text)) {
    inputs.visuals.lineStyles.shapes = inputs.visuals.lineStyles.shapes || [];
    inputs.visuals.lineStyles.shapes.push('triangle');
  }
  if (/cercle|circle/i.test(text)) {
    inputs.visuals.lineStyles.shapes = inputs.visuals.lineStyles.shapes || [];
    inputs.visuals.lineStyles.shapes.push('circle');
  }

  // Detect background
  inputs.visuals.background = /(?:background|fond|bg)\s*color/i.test(text);

  // Detect dashboard/table
  if (/(?:dashboard|table|tableau)/i.test(text)) {
    inputs.visuals.dashboard = { enabled: true };

    const posMatch = text.match(/(?:en haut|top|haut)\s*(?:à droite|right|droite)/i);
    if (posMatch) {
      inputs.visuals.dashboard.position = 'top-right';
    }
  }

  // GROUPE 4: LOGIQUE & CONDITIONS

  // Detect crossovers
  if (/(?:croisement|crossover|cross)/i.test(text)) {
    const crossMatch = text.match(/(?:croisement|crossover)\s+([A-Za-z0-9\s/]+)/i);
    if (crossMatch) {
      inputs.logic.crossovers.push(crossMatch[1].trim());
    } else {
      inputs.logic.crossovers.push('detected');
    }
  }

  // Detect divergences
  if (/divergence/i.test(text)) {
    if (/bullish/i.test(text)) inputs.logic.divergences.push('bullish');
    if (/bearish/i.test(text)) inputs.logic.divergences.push('bearish');
    if (inputs.logic.divergences.length === 0) {
      inputs.logic.divergences.push('bullish', 'bearish');
    }
  }

  // Detect alerts
  if (/(?:alerte|alert|notification)/i.test(text)) {
    if (/croisement|crossover/i.test(text)) {
      inputs.logic.alerts.push('crossover');
    }
    if (/seuil|threshold/i.test(text)) {
      inputs.logic.alerts.push('threshold_breach');
    }
    if (inputs.logic.alerts.length === 0) {
      inputs.logic.alerts.push('general');
    }
  }

  // GROUPE 5: MÉTADONNÉES

  // Estimate complexity
  const elementCount =
    inputs.parameters.periods.length +
    Object.keys(inputs.parameters.thresholds).length +
    inputs.parameters.timeframes.length +
    inputs.logic.crossovers.length +
    inputs.logic.divergences.length;

  if (elementCount <= 3) {
    inputs.metadata.complexity = 'simple';
  } else if (elementCount <= 7) {
    inputs.metadata.complexity = 'intermediate';
  } else {
    inputs.metadata.complexity = 'advanced';
  }

  // Detect overlay
  inputs.metadata.overlay = /overlay/i.test(text) ||
                           inputs.identification.type === 'EMA' ||
                           inputs.identification.type === 'SMA' ||
                           inputs.identification.type === 'Bollinger Bands';

  // PHASE 3: Validation
  if (!inputs.identification.type) {
    throw new Error('CRITICAL: Indicator type not detected. Please specify indicator type (RSI, MACD, etc.) in description.');
  }

  if (inputs.parameters.periods.length === 0) {
    // Try to infer default periods based on indicator type
    const defaults: Record<string, number[]> = {
      'RSI': [14],
      'MACD': [12, 26, 9],
      'Stochastic': [14, 3, 3],
      'EMA': [20],
      'SMA': [20],
      'ATR': [14],
      'ADX': [14],
    };

    if (inputs.identification.type && defaults[inputs.identification.type]) {
      inputs.parameters.periods = defaults[inputs.identification.type];
    } else {
      throw new Error('CRITICAL: No periods detected and no defaults available. Please specify period(s) in description.');
    }
  }

  // PHASE 4: Filter irrelevant groups
  const relevantInputs: any = {
    identification: inputs.identification,
    parameters: inputs.parameters
  };

  // Include visuals if at least one visual element is defined
  if (Object.keys(inputs.visuals.colors).length > 0 ||
      inputs.visuals.background ||
      inputs.visuals.dashboard ||
      Object.keys(inputs.visuals.lineStyles).length > 0) {
    relevantInputs.visuals = inputs.visuals;
  }

  // Include logic if at least one logic element is defined
  if (inputs.logic.crossovers.length > 0 ||
      inputs.logic.divergences.length > 0 ||
      inputs.logic.alerts.length > 0) {
    relevantInputs.logic = inputs.logic;
  }

  // Metadata excluded from final output (internal use only)
  // But we'll include it in a separate section for debugging
  relevantInputs._metadata = inputs.metadata;

  // Return formatted JSON
  return JSON.stringify(relevantInputs, null, 2);
}
