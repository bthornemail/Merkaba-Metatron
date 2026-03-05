#!/bin/bash
# Compile Scheme to WebAssembly
# This script attempts to compile the_logos_complete_system.scm to WASM
# using available Scheme→WASM compilers

SCHEME_FILE="../docs/the_logos_complete_system.scm"
OUTPUT_FILE="../portal/src/core/logos.wasm"

echo "Compiling Scheme to WebAssembly..."

# Check for Hoot (Racket-based WASM compiler)
if command -v hoot &> /dev/null; then
    echo "Using Hoot compiler..."
    hoot compile --target wasm "$SCHEME_FILE" -o "$OUTPUT_FILE"
    exit $?
fi

# Check for Guile-WASM
if command -v guile &> /dev/null && guile -c "(use-modules (wasm))" 2>/dev/null; then
    echo "Using Guile-WASM..."
    guile --r7rs -c "(compile-to-wasm '${SCHEME_FILE}' '${OUTPUT_FILE}')"
    exit $?
fi

# Check for Chibi-Scheme WASM
if command -v chibi-scheme &> /dev/null; then
    echo "Using Chibi-Scheme..."
    # Chibi-Scheme WASM compilation would go here
    echo "Chibi-Scheme WASM support not yet implemented"
    exit 1
fi

echo "No Scheme→WASM compiler found."
echo "Please install one of: Hoot, Guile-WASM, or Chibi-Scheme"
echo ""
echo "For now, we'll use TypeScript implementations as fallback."
echo "Creating placeholder WASM file..."
touch "$OUTPUT_FILE"
echo "Placeholder created. TypeScript fallback will be used."

exit 0



