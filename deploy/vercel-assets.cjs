'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const output = path.join(root, 'public');
fs.mkdirSync(output, {recursive:true});
for (const asset of ['images','style.css','script.js','reviews.js','site/redesign.css','site/redesign.js','site/admin.js','projects/project.css']) {
  const destination = path.join(output, asset);
  fs.mkdirSync(path.dirname(destination), {recursive:true});
  fs.cpSync(path.join(root, asset), destination, {recursive:true});
}
