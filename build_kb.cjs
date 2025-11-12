#!/usr/bin/env node

/**
 * Knowledge Base Build Script
 *
 * Transforms human-readable Golden Records into agent-optimized files:
 * - components.agent.json: Unified component knowledge base
 * - tokens.agent.json: Optimized token mappings
 */

const fs = require('fs');
const path = require('path');

// Paths
const GOLDEN_RECORDS_DIR = path.join(__dirname, 'golden-records');
const TOKENS_FILE = path.join(GOLDEN_RECORDS_DIR, 'tokens.json');
const OUTPUT_DIR = path.join(__dirname, 'kb');
const COMPONENTS_OUTPUT = path.join(OUTPUT_DIR, 'components.agent.json');
const TOKENS_OUTPUT = path.join(OUTPUT_DIR, 'tokens.agent.json');

/**
 * Extract agent-actionable fields from a golden record
 */
function extractAgentFields(goldenRecord) {
  const component = goldenRecord.component;

  if (!component || !component.name) {
    console.warn('Skipping invalid golden record (missing component.name)');
    return null;
  }

  // Extract only the fields agents need to generate code
  const agentData = {
    name: component.name,
    category: component.category,
    description: component.description,

    // Variants are critical for agents to understand component options
    variants: (component.variants || []).map(v => ({
      name: v.name,
      type: v.type,
      description: v.description,
      defaultState: v.defaultState || false
    })),

    // Design tokens mapped to code values
    designTokens: component.designTokens || {},

    // Platform-specific code templates
    templates: {},

    // Props mapping for code generation
    propsMapping: {}
  };

  // Extract templates from platformImplementations
  if (component.platformImplementations) {
    Object.entries(component.platformImplementations).forEach(([platform, impl]) => {
      if (impl.template) {
        agentData.templates[platform] = {
          template: impl.template,
          component: impl.component,
          package: impl.package,
          element: impl.element,
          classes: impl.classes
        };
      }
    });
  }

  // Extract accessibility requirements for code generation
  if (component.accessibility) {
    agentData.accessibility = {
      role: component.accessibility.role,
      ariaLabel: component.accessibility.ariaLabel,
      altTextRequired: component.accessibility.altTextRequired
    };
  }

  // Extract specifications needed for styling
  if (component.specifications) {
    agentData.specifications = {
      dimensions: component.specifications.dimensions,
      shape: component.specifications.shape
    };
  }

  return agentData;
}

/**
 * Read all golden record JSON files
 */
function readGoldenRecords() {
  console.log('📖 Reading golden records...');

  const files = fs.readdirSync(GOLDEN_RECORDS_DIR)
    .filter(file => file.endsWith('.json') && file !== 'tokens.json');

  console.log(`Found ${files.length} golden record file(s)`);

  const components = {};
  const knownComponents = [];

  files.forEach(file => {
    const filePath = path.join(GOLDEN_RECORDS_DIR, file);
    console.log(`  - Processing ${file}...`);

    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const goldenRecord = JSON.parse(content);

      const agentData = extractAgentFields(goldenRecord);

      if (agentData) {
        components[agentData.name] = agentData;
        knownComponents.push(agentData.name);
        console.log(`    ✓ Extracted: ${agentData.name}`);
      }
    } catch (error) {
      console.error(`    ✗ Error processing ${file}: ${error.message}`);
    }
  });

  return { components, knownComponents };
}

/**
 * Read and process tokens
 */
function readTokens() {
  console.log('\n🎨 Reading tokens...');

  if (!fs.existsSync(TOKENS_FILE)) {
    console.warn('  ⚠ tokens.json not found, skipping...');
    return {};
  }

  try {
    const content = fs.readFileSync(TOKENS_FILE, 'utf-8');
    const tokens = JSON.parse(content);
    console.log(`  ✓ Loaded ${Object.keys(tokens).length} token(s)`);
    return tokens;
  } catch (error) {
    console.error(`  ✗ Error reading tokens: ${error.message}`);
    return {};
  }
}

/**
 * Write agent-optimized files
 */
function writeAgentFiles(components, knownComponents, tokens) {
  console.log('\n📦 Generating agent-optimized files...');

  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`  ✓ Created output directory: ${OUTPUT_DIR}`);
  }

  // Write components.agent.json
  const componentsData = {
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    knownComponents: knownComponents.sort(),
    components: components
  };

  fs.writeFileSync(
    COMPONENTS_OUTPUT,
    JSON.stringify(componentsData, null, 2),
    'utf-8'
  );
  console.log(`  ✓ Generated: ${COMPONENTS_OUTPUT}`);
  console.log(`    - ${knownComponents.length} component(s)`);

  // Write tokens.agent.json
  const tokensData = {
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    tokens: tokens
  };

  fs.writeFileSync(
    TOKENS_OUTPUT,
    JSON.stringify(tokensData, null, 2),
    'utf-8'
  );
  console.log(`  ✓ Generated: ${TOKENS_OUTPUT}`);
  console.log(`    - ${Object.keys(tokens).length} token(s)`);
}

/**
 * Main build function
 */
function build() {
  console.log('🏗️  Building Knowledge Base...\n');
  console.log('='.repeat(50));

  try {
    // Read golden records
    const { components, knownComponents } = readGoldenRecords();

    // Read tokens
    const tokens = readTokens();

    // Write agent-optimized files
    writeAgentFiles(components, knownComponents, tokens);

    console.log('='.repeat(50));
    console.log('\n✅ Knowledge Base build complete!\n');

  } catch (error) {
    console.error('\n❌ Build failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the build
build();
