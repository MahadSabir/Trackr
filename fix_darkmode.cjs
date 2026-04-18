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
  
  // Replace generic Tailwind background white with dark variant
  content = content.replace(/bg-white/g, 'bg-[#FFFFFF] dark:bg-[#1E1E1E]');
  content = content.replace(/bg-slate-50/g, 'bg-[#FAFAFA] dark:bg-[#111111]');
  content = content.replace(/bg-gray-50/g, 'bg-[#FAFAFA] dark:bg-[#111111]');
  
  // Text colors
  content = content.replace(/text-slate-900/g, 'text-[#374151] dark:text-[#F3F4F6]');
  content = content.replace(/text-slate-800/g, 'text-slate-800 dark:text-[#F3F4F6]');
  content = content.replace(/text-slate-700/g, 'text-[#374151] dark:text-[#E5E7EB]');
  content = content.replace(/text-slate-600/g, 'text-[#6B7280] dark:text-[#9CA3AF]');
  content = content.replace(/text-slate-500/g, 'text-[#6B7280] dark:text-[#9CA3AF]');
  content = content.replace(/text-slate-400/g, 'text-slate-400 dark:text-slate-500');
  
  // Borders
  content = content.replace(/border-slate-200/g, 'border-[#E5E7EB] dark:border-[#333333]');
  content = content.replace(/border-slate-100/g, 'border-[#E5E7EB] dark:border-[#333333]');
  
  // Inputs/Backgrounds specific to Hex
  content = content.replace(/bg-\[#FFFFFF\]/g, 'bg-[#FFFFFF] dark:bg-[#1E1E1E]');
  content = content.replace(/bg-\[#FAFAFA\]/g, 'bg-[#FAFAFA] dark:bg-[#111111]');
  content = content.replace(/text-\[#374151\]/g, 'text-[#374151] dark:text-[#F3F4F6]');
  content = content.replace(/text-\[#000000\]/g, 'text-[#000000] dark:text-[#FFFFFF]');
  content = content.replace(/text-\[#6B7280\]/g, 'text-[#6B7280] dark:text-[#9CA3AF]');
  content = content.replace(/border-\[#E5E7EB\]/g, 'border-[#E5E7EB] dark:border-[#333333]');
  
  // Remove fakes
  if(file.includes('ClientsList.tsx')) {
    content = content.replace(/toast\.error\("Failed to load clients\. Using placeholder data\."\);[\s\S]*?setClients\(\[\s*\{[\s\S]*?\}\s*\]\);/, '/* No static fallback */\n      console.error(error);');
  }
  if(file.includes('ExpensesList.tsx')) {
    content = content.replace(/toast\.error\("Failed to load expenses\."\);[\s\S]*?setExpenses\(\[\s*\{[\s\S]*?\}\s*\]\);/, '/* No static fallback */\n      console.error(error);');
  }

  // Deduplicate in case previously run
  content = content.replace(/dark:bg-\[#1E1E1E\] dark:bg-\[#1E1E1E\]/g, 'dark:bg-[#1E1E1E]');
  content = content.replace(/dark:bg-\[#111111\] dark:bg-\[#111111\]/g, 'dark:bg-[#111111]');
  content = content.replace(/dark:text-\[#FFFFFF\] dark:text-\[#FFFFFF\]/g, 'dark:text-[#FFFFFF]');
  content = content.replace(/dark:text-\[#F3F4F6\] dark:text-\[#F3F4F6\]/g, 'dark:text-[#F3F4F6]');
  content = content.replace(/dark:text-\[#9CA3AF\] dark:text-\[#9CA3AF\]/g, 'dark:text-[#9CA3AF]');
  content = content.replace(/dark:border-\[#333333\] dark:border-\[#333333\]/g, 'dark:border-[#333333]');
  
  fs.writeFileSync(file, content, 'utf8');
});

console.log("Done modifying pages for darkmode.");
