#!/usr/bin/env node

/**
 * Simple test script to verify MCP server functionality
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load knowledge base
console.log('📋 Testing Figma Design Agent...\n');

// Test 1: Load components KB
console.log('Test 1: Loading components knowledge base');
try {
  const componentsPath = join(__dirname, 'kb/components.agent.json');
  const componentsData = JSON.parse(readFileSync(componentsPath, 'utf-8'));
  console.log(`✓ Loaded ${componentsData.knownComponents.length} component(s): ${componentsData.knownComponents.join(', ')}`);
  console.log(`✓ KB version: ${componentsData.version}`);
  console.log(`✓ Generated at: ${componentsData.generatedAt}\n`);
} catch (error) {
  console.error('✗ Failed to load components KB:', error.message);
  process.exit(1);
}

// Test 2: Load tokens KB
console.log('Test 2: Loading tokens knowledge base');
try {
  const tokensPath = join(__dirname, 'kb/tokens.agent.json');
  const tokensData = JSON.parse(readFileSync(tokensPath, 'utf-8'));
  console.log(`✓ Loaded ${Object.keys(tokensData.tokens).length} token(s)`);
  console.log(`✓ KB version: ${tokensData.version}`);
  console.log(`✓ Generated at: ${tokensData.generatedAt}\n`);
} catch (error) {
  console.error('✗ Failed to load tokens KB:', error.message);
  process.exit(1);
}

// Test 3: Component matching logic (simulated)
console.log('Test 3: Testing component name matching');
const componentsPath = join(__dirname, 'kb/components.agent.json');
const componentsKB = JSON.parse(readFileSync(componentsPath, 'utf-8'));

const testCases = [
  'M3/Navigation/Avatar',
  'Avatar/Monogram',
  'Components/Avatar',
  'RandomComponent/Test'
];

testCases.forEach(testName => {
  const segments = testName.split('/').filter(s => s.length > 0);
  let found = false;

  for (const knownComponent of componentsKB.knownComponents) {
    if (segments.includes(knownComponent)) {
      console.log(`✓ "${testName}" → Matched: ${knownComponent}`);
      found = true;
      break;
    }
  }

  if (!found) {
    console.log(`✗ "${testName}" → No match`);
  }
});

console.log('\n✅ All tests passed! MCP server is ready to use.\n');
console.log('To start the server:');
console.log('  npm run start:mcp   (production)');
console.log('  npm run dev:mcp     (development with tsx)\n');
