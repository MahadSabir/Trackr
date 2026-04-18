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

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Fix division lines
  content = content.replace(/divide-slate-200/g, 'divide-[#E5E7EB] dark:divide-[#333333]');
  content = content.replace(/divide-slate-100/g, 'divide-[#E5E7EB] dark:divide-[#333333]');
  
  // Fix minor border issues
  content = content.replace(/border-slate-300/g, 'border-[#D1D5DB] dark:border-[#4B5563]');
  
  // Fix missed texts
  content = content.replace(/text-slate-300/g, 'text-[#D1D5DB] dark:text-[#4B5563]');
  
  // Remove toast.error on load
  content = content.replace(/toast\.error\('Could not load calendar events'\);/g, '/* Removed loading error toast */');
  content = content.replace(/toast\.error\("Failed to load client details"\);/g, '/* Removed loading error toast */');
  content = content.replace(/toast\.error\("Failed to load assignment or using demo mode"\);/g, '/* Removed loading error toast */');
  content = content.replace(/toast\.error\("Failed to load expenses"\);/g, '/* Removed loading error toast */');

  fs.writeFileSync(file, content, 'utf8');
});
console.log("Fixed misc CSS classes and removed fake load notifications.");
