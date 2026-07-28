# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## About Mol*

Mol* is a comprehensive macromolecular visualization library serving as the foundation for next-generation structural data delivery and analysis tools. It combines the strengths of LiteMol (PDBe) and NGL (RCSB PDB) viewers into a unified platform.

**Requirements:** Node.js >= 18.0.0

## Development Commands

### Build Commands
- `npm run build` - Full production build (apps + lib)
- `npm run build:apps` - Build applications only
- `npm run build:lib` - Build library only
- `npm run rebuild` - Clean and full rebuild

### Development Commands
- `npm run dev` - Watch mode for default targets
- `npm run dev:all` - Watch mode for all apps and examples
- `npm run dev:viewer` - Watch mode for viewer app only
- `npm run dev:apps` - Watch mode for all apps
- `npm run dev:examples` - Watch mode for examples
- `DEBUG=molstar npm run dev:viewer` - Watch mode with debug enabled

### Testing and Quality
- `npm test` - Run full test suite (lint + jest)
- `npm run jest` - Run Jest tests only
- `npm run jest -- --testPathPattern=mol-math` - Run tests matching a pattern
- `npm run lint` - Run ESLint
- `npm run lint-fix` - Fix ESLint issues automatically

### Utility Commands
- `npm run clean` - Clean build artifacts
- `npm run serve` - Start HTTP server on port 1338
- `npm run model-server` - Start model server
- `npm run plugin-state` - Start plugin state server

## Architecture Overview

Mol* follows a modular architecture with clear separation of concerns:

### Core Modules (src/mol-*)

**Foundation Layer:**
- `mol-task` - Computation abstraction with progress tracking and cancellation
- `mol-data` - Collections, integer-based sets, column/table interfaces
- `mol-math` - Mathematical algorithms and data structures
- `mol-util` - General utilities and helper functions

**Data Processing:**
- `mol-io` - Format parsers for coordinate, experimental, and annotation data
- `mol-model` - Data structures for molecular data representation and querying
- `mol-model-formats` - Format-specific parsers for mol-model
- `mol-model-props` - Common custom properties for molecular models

**Visualization Core:**
- `mol-geo` - Geometry creation for molecular structures
- `mol-gl` - WebGL wrapper and rendering primitives
- `mol-canvas3d` - Low-level 3D view component
- `mol-theme` - Theming system for structures, volumes, and shapes
- `mol-repr` - Molecular representations (structures, volumes, shapes)

**Plugin System:**
- `mol-state` - State management with automatic updates and serialization
- `mol-script` - Scripting language and MolQL query system
- `mol-plugin` - Core plugin architecture and modular instances
- `mol-plugin-state` - State transformations and managers
- `mol-plugin-ui` - React-based UI components

### Applications and Tools

**Web Applications (src/apps/):**
- `viewer/` - Main Mol* viewer application
- `mesoscale-explorer/` - Specialized mesoscale visualization
- `docking-viewer/` - Molecular docking visualization
- `mvs-stories/` - Molecular visualization stories

**Command Line Tools (src/cli/):**
- `cif2bcif/` - CIF to BinaryCIF converter
- `cifschema/` - CIF schema tools
- `mvs/` - MVS validation and rendering tools

**Servers (src/servers/):**
- `model/` - Coordinate and annotation data server
- `volume/` - Volumetric experimental data server
- `plugin-state/` - Plugin state storage server

### Extension System (src/extensions/)

Extensions provide specialized functionality:
- `alpha-orbitals/` - Alpha orbital visualization
- `interactions/` - Non-covalent interactions
- `mvs/` - Molecular Visualization Stories format
- `geo-export/` - 3D geometry export (GLB, OBJ, STL, etc.)
- `pdbe/`, `rcsb/` - Database-specific integrations

## Key Build Configurations

### TypeScript
- Target: ES2018
- Strict mode enabled with null checks
- Module: ESNext with node resolution
- Source maps disabled for production
- Outputs to `lib/` directory

### ESLint
- No default exports allowed - use named exports only
- `prefer-const` enforced for all non-reassigned variables
- Strict spacing rules: `object-curly-spacing`, `array-bracket-spacing`, `no-trailing-spaces`

## Development Guidelines

### Module Structure
- Each `mol-*` module is self-contained with clear responsibilities
- Use dependency injection patterns for extensibility
- State management through `mol-state` for complex data flows
- Reactive patterns with RxJS for event handling

### Testing
- Jest for unit tests with TypeScript support
- Test files follow `*.spec.ts` pattern
- Browser tests available in `src/tests/browser/`
- Performance tests in `perf-tests/`

### Code Generation
- CIF schemas generated via CLI tools
- Lipid, ion, and saccharide names auto-generated
- Chemical component bond tables created on demand

### File Formats
- Primary support for mmCIF, PDB, CIF
- Binary formats: BinaryCIF (BCIF)
- Volume formats: CCP4, DSN6, DX
- Export formats: GLB, OBJ, STL, MP4

## Common Development Tasks

### Adding New Representations
1. Create geometry in `mol-geo/geometry/`
2. Add WebGL renderable in `mol-gl/renderable/`
3. Implement visual in `mol-repr/structure/` or `mol-repr/volume/`
4. Register in appropriate registry

### Adding New Data Formats
1. Create parser in `mol-io/reader/`
2. Add format provider in `mol-plugin-state/formats/`
3. Register with format registry
4. Add tests and examples

### Extending Plugin Functionality
1. Create behavior in `mol-plugin/behavior/`
2. Define state transformers in `mol-plugin-state/transforms/`
3. Add UI components in `mol-plugin-ui/`
4. Register with plugin spec

### Server Development
- Model server: handles coordinate/annotation data
- Volume server: manages volumetric experimental data
- Plugin state server: stores and retrieves plugin states
- All servers support configuration via environment variables