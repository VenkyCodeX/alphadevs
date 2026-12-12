'use strict';
// Read from stdin to avoid writing the secret to command-line history.
const { makePasswordHash } = require('./security');
let input='';
process.stdin.setEncoding('utf8');
process.stdin.on('data',part=>{input+=part;if(input.length>258){console.error('Invalid password length.');process.exit(1);}});
process.stdin.on('end',async()=>{
  try{console.log(await makePasswordHash(input.replace(/\r?\n$/,'')));}
  catch(err){console.error(err.message);process.exitCode=1;}
});
