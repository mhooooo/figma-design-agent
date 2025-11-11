# Component Knowledge Base - Golden Record

This directory contains the golden record for the Avatar component, which serves as a reference template for all future component documentation.

## Files Generated

### 1. `avatar_golden_record.json`
Complete structured data in JSON format containing:
- Metadata and versioning
- Component specifications
- Design tokens
- Accessibility guidelines
- Platform implementations
- Usage guidelines

### 2. `avatar_golden_record.md`
Human-readable markdown documentation with:
- Visual tables and formatted sections
- Code examples for each platform
- Clear usage guidelines
- Reference links

### 3. `component_golden_record_schema.json`
JSON Schema definition that can be used to:
- Validate future component entries
- Generate documentation automatically
- Ensure consistency across all components
- Enable tooling and automation

## Golden Record Structure

```
Golden Record
├── Knowledge Base Metadata
│   ├── Version
│   ├── Last Updated
│   └── Source (Figma file info)
├── Component Information
│   ├── Basic Info (name, category, status)
│   ├── Specifications (dimensions, shape, etc.)
│   ├── Variants
│   ├── Design Tokens
│   ├── Accessibility
│   ├── Platform Implementations
│   ├── Usage Guidelines
│   ├── Related Components
│   └── References
```

## Key Features

### ✅ Comprehensive Coverage
- All design specifications extracted from Figma
- Cross-platform implementation references
- Accessibility requirements included
- Usage guidelines with examples

### ✅ Traceable
- Figma file ID and version tracked
- Style IDs linked to design tokens
- Component IDs for all variants

### ✅ Maintainable
- JSON Schema for validation
- Semantic versioning
- Timestamp tracking
- Source attribution

### ✅ Reusable
- Template can be applied to any component
- Automated extraction possible
- Consistent structure across all entries

## Next Steps

1. **Validate**: Use the schema to validate the golden record
2. **Replicate**: Apply this structure to other components
3. **Automate**: Build scripts to extract data from Figma API
4. **Extend**: Add additional fields as needed

## Example Usage

### Validate a component entry
```bash
# Using ajv-cli or similar JSON Schema validator
ajv validate -s component_golden_record_schema.json -d avatar_golden_record.json
```

### Query component data
```bash
# Get component name and status
jq '.component | {name, status}' avatar_golden_record.json

# Get all variants
jq '.component.variants[]' avatar_golden_record.json

# Get design tokens
jq '.component.designTokens' avatar_golden_record.json
```

### Generate documentation
Use the JSON data to programmatically generate:
- Component libraries
- Design system websites
- Developer documentation
- Storybook stories

## Schema Version
Current Schema Version: **1.0.0**

---

*Generated from Material 3 Design Kit (Community)*
*Figma File ID: O9dL51Ri3LD8yURGPvtiuy*
