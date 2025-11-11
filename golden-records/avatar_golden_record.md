# Avatar Component - Golden Record

## Metadata
- **Component Name:** Avatar
- **Design System:** Material Design 3
- **Category:** User Representation
- **Status:** Stable
- **Figma ID:** 50731:13713
- **Last Updated:** 2025-11-12

## Description
Avatars represent users or entities in the interface. They can display images, monograms, or status indicators.

## Specifications

### Dimensions
- **Default Size:** 40px × 40px
- **Aspect Ratio:** 1:1

### Shape
- **Type:** Circle
- **Corner Radius:** 100px
- **Clips Content:** Yes

## Variants

| Variant | Type | Description | Figma ID |
|---------|------|-------------|----------|
| Avatar | Image | Displays user profile image | 50731:13713 |
| Monogram | Text | Displays user initials when no image is available | 50731:13717 |
| Check | Status | Displays checkmark or status indicator | 50731:13723 |

## Design Tokens

### Colors
- **Background:** M3/sys/light/primary-container
  - Style ID: `53699:35830`
  - Value: `rgba(234, 221, 255, 1.0)`
  - Hex: `#EADDFF`

## Accessibility

- **Role:** img
- **ARIA Label:** User avatar
- **Alt Text:** Required
- **Contrast Requirements:** Minimum 3:1 (WCAG AA)

## Platform Implementations

### Web
**Package:** Native HTML
**Template:**
```html
<div className='{{styles}} mdc-avatar m3-avatar' role='img' aria-label='{{ariaLabel}}'>
  <img src='{{src}}' alt='{{alt}}' />
</div>
```

### React
**Package:** @mui/material
**Template:**
```jsx
<Avatar className='{{styles}}' src='{{src}}' alt='{{alt}}' sx={{ width: 40, height: 40 }} />
```

### Android (Jetpack Compose)
**Package:** androidx.compose.material3
**Template:**
```kotlin
Avatar(
  modifier = Modifier.size(40.dp),
  contentDescription = "{{contentDescription}}"
) {
  AsyncImage(model = "{{imageUrl}}", contentDescription = null)
}
```

### Flutter
**Package:** material
**Template:**
```dart
CircleAvatar(
  radius: 20,
  backgroundImage: NetworkImage('{{imageUrl}}'),
  child: {{fallbackChild}},
)
```

### Vue
**Package:** vuetify
**Template:**
```vue
<v-avatar :class='{{styles}}' size='40'>
  <v-img :src='{{src}}' :alt='{{alt}}' />
</v-avatar>
```

## Usage Guidelines

### When to Use
- Representing a user in navigation or profile sections
- Displaying multiple users in a list or grid
- Showing user presence in chat or collaboration features

### When Not to Use
- For decorative purposes unrelated to user identity
- When the user identity is not relevant to the context

### Best Practices
- Use high-quality, clear images that are recognizable at small sizes
- Fall back to monogram (initials) when image is unavailable
- Maintain consistent sizing within the same context
- Ensure adequate contrast for accessibility

## Assets
- **3D Avatars:** 30 pre-designed illustrations available

## Related Components
- Badge
- Chip
- List Item

## References
- [Material Design 3 Specification](https://m3.material.io/components/avatar)
- [Figma File](https://www.figma.com/file/O9dL51Ri3LD8yURGPvtiuy)

---

*This golden record was generated from Figma API data on 2025-11-12*
