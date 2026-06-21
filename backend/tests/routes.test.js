const assert = require('assert');

const modules = [
  '../routes/companies',
  '../routes/jobs',
  '../routes/applications',
  '../routes/placement-drives',
  '../routes/interviews',
  '../routes/selection-rounds'
];

for (const modulePath of modules) {
  require(modulePath);
}

console.log('route modules loaded');
