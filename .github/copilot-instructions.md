# Copilot Instructions for Photo Gallery & Portfolio

## Project Overview
This is a Photo Gallery & Portfolio application built with Next.js 15, TypeScript, and Tailwind CSS. The application follows a component-driven architecture with:

- **Client-Side Interactions** using React hooks and Framer Motion animations
- **Smart UI Components** for consistent layout and styling
- **Mock Data Pattern** for development and testing
- **Responsive Design System** using Tailwind CSS

## Architecture

### Core Components
1. **Layout Components** (`src/components/ui/layout/`)
   - `Hero.tsx` - Page headers with title and description
   - `SectionContainer.tsx` - Consistent section wrappers
   - `SectionTitle.tsx` - Section headers with optional "View All" links

2. **Feature Components**
   - `UploadZone.tsx` - Drag & drop file upload with real-time preview
   - `GalleryGrid.tsx` - Responsive photo grid with filtering
   - `StatsGrid.tsx` - Dashboard statistics display
   - `FeatureCard.tsx` - Reusable feature highlight cards

### Data Flow
- Mock data is stored in `src/lib/` for development
- State management uses React hooks
- Component props follow strict TypeScript interfaces
- Data transformations happen at the component level

### Project Structure
```
src/
├── app/                # Next.js 15 App Router pages
├── components/
│   ├── ui/            # Reusable UI components
│   ├── gallery/       # Gallery-specific components
│   └── upload/        # Upload-specific components
└── lib/               # Mock data and utilities
```

## Component Patterns

### UI Components
1. **Layout Components**: Use `<SectionContainer>` and `<SectionTitle>` for consistent page structure
```tsx
<SectionContainer>
  <SectionTitle title="Section Name" viewAllLink="/optional-link" />
  {/* Content */}
</SectionContainer>
```

2. **Feature Cards**: Use for highlighting features or actions
```tsx
<FeatureCard
  icon={IconComponent}
  title="Feature Title"
  description="Feature description"
  iconColor="text-blue-600"
/>
```

3. **Stats Display**: Use `<StatsGrid>` for metric displays
```tsx
<StatsGrid stats={[
  {
    label: "Metric Name",
    value: "123",
    icon: IconComponent,
    color: 'blue' | 'green' | 'purple' | 'orange'
  }
]} />
```

### Styling Conventions
1. Use Tailwind's color scale with dark mode support
   ```tsx
   className="text-slate-900 dark:text-white"
   className="bg-white dark:bg-slate-800"
   ```

2. Follow gradient background pattern
   ```tsx
   className="page-gradient" // Defined in globals.css
   ```

3. Use consistent spacing and layout classes
   ```tsx
   "container mx-auto px-4"  // Container
   "grid md:grid-cols-3 gap-6" // Responsive grid
   ```

## Development Workflow

### Running the Project
```bash
npm run dev  # Starts development server with Turbopack
```

### Key Files to Reference
- `COMPONENT_USAGE_GUIDE.md` - Examples of component usage
- `mock-*-data.ts` files - Data structure examples
- `page.tsx` files - Page layout patterns

## Best Practices

1. **TypeScript Usage**

   Always define typed interfaces for component props and extracted data structures:
   ```tsx
   // ✅ Named interface for every component
   interface PhotoCardProps {
     photo: Photo;
     index: number;
     isLiked: boolean;
     onLike: () => void;
   }

   // ✅ Named interface for utility return values
   interface PaginationResult {
     displayedPhotos: Photo[];
     hasMore: boolean;
     totalPhotos: number;
   }
   ```

   Use `readonly` to signal immutability for array parameters:
   ```tsx
   // ✅ Immutable array parameters
   const filterPhotos = (
     photos: readonly Photo[],
     selectedTags: readonly string[]
   ): Photo[] => { ... };
   ```

   Use `as const` for fixed string arrays to get tuple literal types:
   ```tsx
   // ✅ Const assertion for tuples
   const GRADIENT_PATTERNS = [
     'bg-gradient-to-br from-blue-400 to-blue-600',
     'bg-gradient-to-br from-green-400 to-green-600',
   ] as const;
   ```

   Use union types for status/variant fields instead of plain strings:
   ```tsx
   // ✅ Explicit union types
   status: 'uploading' | 'success' | 'error';
   color: 'blue' | 'green' | 'purple' | 'orange';
   ```

   Use optional chaining and nullish coalescing over manual null checks:
   ```tsx
   // ✅ Optional chaining + nullish coalescing
   photo.photographer?.toLowerCase() ?? false

   // ❌ Avoid verbose manual checks
   photo.photographer && photo.photographer.toLowerCase()
   ```

   Add JSDoc comments to extracted utility functions and public component APIs:
   ```tsx
   /**
    * Checks if a photo matches the tag filter.
    * Returns true if no tags are selected (show all).
    */
   const matchesTags = (photo: Photo, selectedTags: readonly string[]): boolean => {
     if (selectedTags.length === 0) return true;
     return selectedTags.some(tag => photo.tags.includes(tag.toLowerCase()));
   };
   ```

2. **Performance Patterns**

   Memoize expensive calculations with `useMemo`:
   ```tsx
   // ✅ Memoize derived data
   const filteredPhotos = useMemo(
     () => filterPhotos(mockPhotos, selectedTags, searchQuery),
     [selectedTags, searchQuery]
   );
   ```

   Stabilize callbacks with `useCallback` to prevent child re-renders:
   ```tsx
   // ✅ Stable callback reference
   const toggleLike = useCallback((photoId: string) => {
     setLikedPhotos(prev => {
       const newLiked = new Set(prev);
       newLiked.has(photoId) ? newLiked.delete(photoId) : newLiked.add(photoId);
       return newLiked;
     });
   }, []);
   ```

   Extract utility functions outside of component scope so they are not re-created on every render:
   ```tsx
   // ✅ Outside component — created once
   const getGradientClass = (index: number): string =>
     GRADIENT_PATTERNS[index % GRADIENT_PATTERNS.length];

   export function GalleryGrid(...) { ... }
   ```

3. **Component Design**
   - Keep components focused and single-purpose
   - Extract sub-components (e.g., `EmptyState`, `LoadMoreButton`) within the same file for scope clarity
   - Use composition over inheritance
   - Follow the existing naming conventions (PascalCase components, camelCase functions)

4. **State Management**
   - Use React hooks for local state
   - Keep state close to where it's used
   - Follow immutability patterns (never mutate state directly)

5. **Styling**
   - Use Tailwind classes for styling
   - Follow dark mode patterns (`dark:` variants for all color utilities)
   - Maintain responsive design (`sm:`, `md:`, `lg:` breakpoint prefixes)
