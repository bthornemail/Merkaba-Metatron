#!/usr/bin/env ts-node

/**
 * MCH Framework Implementation Verification Script
 * 
 * Verifies that all MCH framework components are properly implemented
 * and can be imported without errors.
 */

import * as fs from 'fs';
import * as path from 'path';

interface VerificationResult {
  file: string;
  status: 'ok' | 'error' | 'missing';
  message?: string;
}

const results: VerificationResult[] = [];

function checkFile(filePath: string, description: string): VerificationResult {
  const fullPath = path.join(process.cwd(), filePath);
  if (fs.existsSync(fullPath)) {
    try {
      // Try to require/import the file
      require(fullPath);
      return { file: filePath, status: 'ok', message: description };
    } catch (error: any) {
      return { file: filePath, status: 'error', message: error.message };
    }
  }
  return { file: filePath, status: 'missing', message: 'File not found' };
}

console.log('MCH Framework Implementation Verification\n');
console.log('='.repeat(50));

// Check TypeScript files
console.log('\n📁 TypeScript Implementation:');
results.push(checkFile('src/types/mch-types.ts', 'MCH type definitions'));
results.push(checkFile('src/client/mch-framework-client.ts', 'MCH framework client'));
results.push(checkFile('src/integration/mch-hopf-integration.ts', 'Hopf integration bridge'));
results.push(checkFile('src/utils/mch-helpers.ts', 'MCH helper utilities'));

// Check Racket files
console.log('\n📁 Racket Modules:');
results.push(checkFile('racket-modules/mch-framework.rkt', 'MCH Racket module'));
results.push(checkFile('racket-modules/merkaba-primitives.rkt', 'Merkaba primitives module'));
results.push(checkFile('racket-modules/rpc-handlers.md', 'RPC handlers documentation'));

// Check documentation
console.log('\n📁 Documentation:');
results.push(checkFile('docs/MCH-FRAMEWORK-COMPLETE.md', 'Complete framework documentation'));
results.push(checkFile('docs/MCH-INTEGRATION-ARCHITECTURE.md', 'Integration architecture'));
results.push(checkFile('docs/MCH-FRAMEWORK-USAGE.md', 'Usage guide'));
results.push(checkFile('docs/MCH-QUICK-REFERENCE.md', 'Quick reference'));

// Check tests and examples
console.log('\n📁 Tests & Examples:');
results.push(checkFile('src/tests/mch-framework.test.ts', 'Test suite'));
results.push(checkFile('src/examples/mch-examples.ts', 'Usage examples'));

// Print results
console.log('\n' + '='.repeat(50));
console.log('\nVerification Results:\n');

let okCount = 0;
let errorCount = 0;
let missingCount = 0;

for (const result of results) {
  const icon = result.status === 'ok' ? '✅' : result.status === 'error' ? '❌' : '⚠️';
  console.log(`${icon} ${result.file}`);
  if (result.message) {
    console.log(`   ${result.message}`);
  }
  
  if (result.status === 'ok') okCount++;
  else if (result.status === 'error') errorCount++;
  else missingCount++;
}

console.log('\n' + '='.repeat(50));
console.log(`\nSummary:`);
console.log(`  ✅ OK: ${okCount}`);
console.log(`  ❌ Errors: ${errorCount}`);
console.log(`  ⚠️  Missing: ${missingCount}`);
console.log(`  Total: ${results.length}`);

// Check exports
console.log('\n📦 Export Verification:');
try {
  const index = require('./src/index.ts');
  const exports = Object.keys(index);
  const mchExports = exports.filter(e => 
    e.includes('MCH') || 
    e.includes('Merkaba') || 
    e.includes('Hopf') ||
    e.includes('Betti') ||
    e.includes('Octonionic')
  );
  
  console.log(`  Found ${mchExports.length} MCH-related exports:`);
  mchExports.forEach(exp => console.log(`    - ${exp}`));
} catch (error: any) {
  console.log(`  ❌ Error checking exports: ${error.message}`);
}

// Final status
console.log('\n' + '='.repeat(50));
if (errorCount === 0 && missingCount === 0) {
  console.log('\n✅ All checks passed! MCH Framework implementation is complete.');
  process.exit(0);
} else {
  console.log('\n⚠️  Some issues found. Please review the results above.');
  process.exit(1);
}

