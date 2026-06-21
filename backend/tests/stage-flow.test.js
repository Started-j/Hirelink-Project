const assert = require('assert');
const Application = require('../models/Application');

const stagePath = Application.schema.paths.stage;
assert.ok(stagePath, 'Application model should define a stage field');
assert.deepStrictEqual(stagePath.enumValues, [
  'Applied',
  'Aptitude Cleared',
  'GD Cleared',
  'Technical Interview',
  'HR Interview',
  'Selected',
  'Rejected'
]);
assert.strictEqual(stagePath.defaultValue, 'Applied');

console.log('stage-flow test passed');
