const fs = require('fs');
const path = require('path');

const replacements = [
  // Literal broken strings (often ISO-8859-1 interpretation of UTF-8 bytes)
  { regex: /â€™/g, replacement: "'" },
  { regex: /â€œ/g, replacement: '"' },
  { regex: /â€ /g, replacement: '"' },
  { regex: /â€“/g, replacement: "-" },
  { regex: /Â/g, replacement: "" },
  { regex: /â€˜/g, replacement: "'" },
  { regex: /â€"/g, replacement: "-" },
  
  // Specific patterns seen in screenshots
  { regex: /Ã¢‚¬€/g, replacement: "..." }, 
  { regex: /€¦/g, replacement: "..." },
  { regex: /Ã¢€/g, replacement: " " },
  { regex: /‚¬/g, replacement: "" },
  { regex: /â€ ‚¬/g, replacement: "" },

  // Actual UTF-8 smart quotes and special characters
  { regex: /’/g, replacement: "'" },
  { regex: /‘/g, replacement: "'" },
  { regex: /“/g, replacement: '"' },
  { regex: /”/g, replacement: '"' },
  { regex: /–/g, replacement: "-" },
  { regex: /—/g, replacement: "-" },
  { regex: /\u00A0/g, replacement: " " },
];

function processDirectory(dir, isDryRun) {
  const files = fs.readdirSync(dir);
  let changedFiles = [];

  for (const file of files) {
    if (file === 'node_modules' || file === '.git' || file === 'scratch' || file === 'build' || file === 'dist' || file === '.vite') continue;
    
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      changedFiles = changedFiles.concat(processDirectory(fullPath, isDryRun));
    } else {
      const ext = path.extname(file);
      if (['.js', '.jsx', '.html', '.json', '.css'].includes(ext)) {
        let content = fs.readFileSync(fullPath, 'utf8');
        let newContent = content;

        for (const { regex, replacement } of replacements) {
          newContent = newContent.replace(regex, replacement);
        }

        if (content !== newContent) {
          changedFiles.push(fullPath);
          if (!isDryRun) {
            fs.writeFileSync(fullPath, newContent, 'utf8');
          }
        }
      }
    }
  }
  return changedFiles;
}

const action = process.argv[2];
const dirToProcess = path.resolve(__dirname, '../../');

if (action === 'check') {
  const files = processDirectory(dirToProcess, true);
  console.log('Files to be modified:');
  console.log(files.join('\n'));
} else if (action === 'fix') {
  const files = processDirectory(dirToProcess, false);
  console.log('Fixed files:');
  console.log(files.join('\n'));
} else {
  console.log('Usage: node fix_encoding.js [check|fix]');
}
