const fs = require('fs');
const path = require('path');

function getFiles(dir, files = []) {
  fs.readdirSync(dir).forEach(file => {
    let full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) getFiles(full, files);
    else if (full.endsWith('.tsx') || full.endsWith('.ts')) files.push(full);
  });
  return files;
}

const files = getFiles('src/pages');
files.push('src/components/layout/AppLayout.tsx');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Fix the duplication:
  content = content.replace(/dark:bg-\[#FFFFFF\] dark:bg-\[#1E1E1E\]/g, 'dark:bg-[#FFFFFF]');
  content = content.replace(/dark:text-\[#000000\] dark:text-\[#FFFFFF\]/g, 'dark:text-[#000000]');
  
  // Fix remaining buttons missing darkmode and the bg-[#000000] -> white map:
  content = content.replace(/ className="(.*?)bg-\[#000000\]( hover:bg-\[#333333\])?"/g, (match, p1, p2) => {
    if (match.includes('dark:bg-')) return match; // Skip if already fixed
    return ` className="${p1}bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]"`;
  });

  // some buttons have w-full before bg
  content = content.replace(/ className="w-full bg-\[#000000\]( hover:bg-\[#333333\])?"/g, ' className="w-full bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]"');

  fs.writeFileSync(file, content, 'utf8');
});

console.log("Fixed botch and buttons");
