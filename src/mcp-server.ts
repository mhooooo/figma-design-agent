#!/usr/bin/env node

/**
 * Figma Design Agent MCP Server
 *
 * Provides tools for component matching and token resolution
 * based on the pre-built knowledge base.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Types
interface FigmaNode {
  name: string;
  type?: string;
  [key: string]: any;
}

interface ComponentData {
  name: string;
  category?: string;
  description?: string;
  variants: Array<{
    name: string;
    type: string;
    description?: string;
    defaultState: boolean;
  }>;
  designTokens: any;
  templates: Record<string, any>;
  propsMapping: Record<string, any>;
  accessibility?: any;
  specifications?: any;
}

interface ComponentsKB {
  version: string;
  generatedAt: string;
  knownComponents: string[];
  components: Record<string, ComponentData>;
}

interface TokensKB {
  version: string;
  generatedAt: string;
  tokens: Record<string, string>;
}

// In-memory knowledge base
let componentsKB: ComponentsKB | null = null;
let tokensKB: TokensKB | null = null;

/**
 * Load knowledge base files into memory on startup
 */
function loadKnowledgeBase(): void {
  console.error('🚀 Loading Knowledge Base...');

  try {
    // Load components
    const componentsPath = join(__dirname, '../kb/components.agent.json');
    const componentsData = readFileSync(componentsPath, 'utf-8');
    componentsKB = JSON.parse(componentsData);
    console.error(`  ✓ Loaded ${componentsKB!.knownComponents.length} component(s)`);

    // Load tokens
    const tokensPath = join(__dirname, '../kb/tokens.agent.json');
    const tokensData = readFileSync(tokensPath, 'utf-8');
    tokensKB = JSON.parse(tokensData);
    console.error(`  ✓ Loaded ${Object.keys(tokensKB!.tokens).length} token(s)`);

    console.error('✅ Knowledge Base loaded successfully!\n');
  } catch (error) {
    console.error('❌ Failed to load knowledge base:', error);
    throw error;
  }
}

/**
 * Find the longest matching component name from a Figma node name
 * Example: "M3/Navigation/NavigationRail/ActiveIndicator" -> "NavigationRail"
 */
function findMatchingComponent(nodeName: string): {
  componentName: string | null;
  remainder: string | null;
} {
  if (!componentsKB) {
    return { componentName: null, remainder: null };
  }

  // Split the name into segments
  const segments = nodeName.split('/').filter(s => s.length > 0);

  // Try to find the longest matching component name
  let bestMatch: string | null = null;
  let bestMatchIndex = -1;

  for (const knownComponent of componentsKB.knownComponents) {
    for (let i = 0; i < segments.length; i++) {
      if (segments[i] === knownComponent) {
        if (i > bestMatchIndex) {
          bestMatch = knownComponent;
          bestMatchIndex = i;
        }
      }
    }
  }

  if (bestMatch) {
    // Extract the remainder (potential variant/state info)
    const remainder = segments.slice(bestMatchIndex + 1).join('/');
    return { componentName: bestMatch, remainder: remainder || null };
  }

  return { componentName: null, remainder: null };
}

/**
 * Parse variant and props from the remainder of the name
 */
function parseVariantAndProps(
  remainder: string | null,
  component: ComponentData
): {
  variant: any | null;
  props: Record<string, any>;
} {
  if (!remainder) {
    // Return default variant
    const defaultVariant = component.variants.find(v => v.defaultState);
    return {
      variant: defaultVariant || component.variants[0] || null,
      props: {}
    };
  }

  // Try to match remainder to a variant name
  const matchedVariant = component.variants.find(
    v => v.name.toLowerCase() === remainder.toLowerCase()
  );

  if (matchedVariant) {
    return { variant: matchedVariant, props: {} };
  }

  // If no exact match, return default with remainder as a prop
  const defaultVariant = component.variants.find(v => v.defaultState);
  return {
    variant: defaultVariant || component.variants[0] || null,
    props: { state: remainder }
  };
}

/**
 * Extract design tokens referenced in the component
 */
function extractReferencedTokens(component: ComponentData): string[] {
  const tokenNames: string[] = [];

  function traverse(obj: any): void {
    if (typeof obj === 'object' && obj !== null) {
      if ('token' in obj && typeof obj.token === 'string') {
        tokenNames.push(obj.token);
      }
      for (const value of Object.values(obj)) {
        traverse(value);
      }
    }
  }

  traverse(component.designTokens);
  return [...new Set(tokenNames)]; // Remove duplicates
}

/**
 * Tool: matchComponent
 * Smart component matching with name-based lookup and variant detection
 */
async function matchComponent(figmaNode: FigmaNode): Promise<any> {
  if (!componentsKB) {
    throw new Error('Knowledge base not loaded');
  }

  const nodeName = figmaNode.name;

  // Step 1: Name-based matching
  const { componentName, remainder } = findMatchingComponent(nodeName);

  if (!componentName) {
    // TODO: v2 - Implement semantic/RAG fallback
    return {
      matched: false,
      reason: 'No matching component found in knowledge base',
      nodeName: nodeName,
      suggestion: 'Component name does not match known patterns. Consider adding to golden records.'
    };
  }

  // Load component data
  const component = componentsKB.components[componentName];

  if (!component) {
    return {
      matched: false,
      reason: 'Component data not found',
      componentName: componentName
    };
  }

  // Step 2: Parse variant and props
  const { variant, props } = parseVariantAndProps(remainder, component);

  // Step 3: Extract referenced tokens
  const referencedTokens = extractReferencedTokens(component);

  // Return matched component data
  return {
    matched: true,
    component: {
      name: component.name,
      category: component.category,
      description: component.description
    },
    variant: variant,
    props: props,
    templates: component.templates,
    referencedTokens: referencedTokens,
    specifications: component.specifications,
    accessibility: component.accessibility
  };
}

/**
 * Tool: resolveToken
 * Simple key-value lookup for design tokens
 */
async function resolveToken(tokenName: string): Promise<any> {
  if (!tokensKB) {
    throw new Error('Knowledge base not loaded');
  }

  const resolvedValue = tokensKB.tokens[tokenName];

  if (!resolvedValue) {
    return {
      resolved: false,
      tokenName: tokenName,
      reason: 'Token not found in knowledge base'
    };
  }

  return {
    resolved: true,
    tokenName: tokenName,
    value: resolvedValue
  };
}

/**
 * Main server setup
 */
async function main() {
  // Load knowledge base into memory
  loadKnowledgeBase();

  // Create MCP server
  const server = new Server(
    {
      name: 'figma-design-agent',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: 'matchComponent',
          description: 'Match a Figma node to a known component and extract variant/props information. Returns component templates, referenced tokens, and specifications.',
          inputSchema: {
            type: 'object',
            properties: {
              figmaNode: {
                type: 'object',
                description: 'The Figma node to match',
                properties: {
                  name: {
                    type: 'string',
                    description: 'The name of the Figma node (e.g., "M3/Navigation/NavigationRail/ActiveIndicator")'
                  },
                  type: {
                    type: 'string',
                    description: 'The type of the Figma node (optional)'
                  }
                },
                required: ['name']
              }
            },
            required: ['figmaNode']
          }
        },
        {
          name: 'resolveToken',
          description: 'Resolve a design token name to its code value (e.g., Tailwind class). Simple key-value lookup.',
          inputSchema: {
            type: 'object',
            properties: {
              tokenName: {
                type: 'string',
                description: 'The design token name to resolve (e.g., "M3/sys/light/primary-container")'
              }
            },
            required: ['tokenName']
          }
        }
      ]
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      if (!args) {
        throw new Error('Missing arguments');
      }

      if (name === 'matchComponent') {
        const result = await matchComponent(args.figmaNode as FigmaNode);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2)
            }
          ]
        };
      }

      if (name === 'resolveToken') {
        const result = await resolveToken(args.tokenName as string);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2)
            }
          ]
        };
      }

      throw new Error(`Unknown tool: ${name}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ error: errorMessage }, null, 2)
          }
        ],
        isError: true
      };
    }
  });

  // Start server
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('🎯 Figma Design Agent MCP Server running');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
